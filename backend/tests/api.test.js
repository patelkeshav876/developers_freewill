import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabaseIfEmpty } from '../seed/seedData.js';
import { createApp } from '../server.js';

let server;
let baseUrl;
let authToken;
let createdProjectId;

before(async () => {
  process.env.ALLOW_INMEMORY_DB = 'true';
  await connectDatabase();
  await seedDatabaseIfEmpty();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test('GET /api/health responds ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('GET /api/projects returns seeded projects and supports search/filter/sort', async () => {
  const res = await fetch(`${baseUrl}/api/projects?sort=popular`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data.projects));
  assert.ok(data.projects.length >= 6);
  assert.ok(data.projects[0].likesCount >= data.projects[1].likesCount);

  const filtered = await fetch(`${baseUrl}/api/projects?category=Games`);
  const filteredData = await filtered.json();
  assert.ok(filteredData.projects.every((p) => p.category === 'Games'));
});

test('Auth registration, login, and profile update lifecycle', async () => {
  const unique = `dev_${Date.now()}`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: unique,
      displayName: 'Test Creator',
      email: `${unique}@example.com`,
      password: 'password123',
      bio: 'Building audio visualizers.',
      skills: ['React', 'WebGL'],
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.token);
  assert.equal(regData.user.username, unique);
  authToken = regData.token;

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${authToken}` },
  });
  assert.equal(meRes.status, 200);

  const updateRes = await fetch(`${baseUrl}/api/users/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      bio: 'Updated creative developer bio.',
      skills: ['React', 'Three.js'],
      socialLinks: { github: 'https://github.com/test-creator' },
    }),
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.user.bio, 'Updated creative developer bio.');
});

test('POST /api/projects blocks malicious URLs and persists valid projects', async () => {
  const badRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      title: 'XSS Probe',
      developerUsername: 'probe',
      description: 'Attempting an invalid javascript protocol URL.',
      websiteUrl: 'javascript:alert(1)',
      technologies: ['HTML'],
      category: 'Experiments',
    }),
  });
  assert.equal(badRes.status, 400);

  const ssrfRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      title: 'Local Probe',
      developerUsername: 'probe',
      description: 'Attempting a private loopback IP address URL.',
      websiteUrl: 'http://127.0.0.1:8080/internal',
      technologies: ['HTML'],
      category: 'Experiments',
    }),
  });
  assert.equal(ssrfRes.status, 400);

  const goodRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      title: 'Aurora Synth Canvas',
      description: 'An interactive dark-mode audio reactive canvas built with Web Audio API.',
      websiteUrl: 'https://aurora-synth.example.com',
      githubUrl: 'https://github.com/example/aurora-synth',
      technologies: ['React', 'Web Audio', 'Canvas API'],
      category: 'Creative Websites',
    }),
  });
  assert.equal(goodRes.status, 201);
  const goodData = await goodRes.json();
  createdProjectId = goodData.project._id;
  assert.equal(goodData.project.likesCount, 1);
  assert.equal(goodData.project.likedByUser, true);
});

test('POST /api/projects/:id/like toggles likes and DELETE removes owned project', async () => {
  const unlikeRes = await fetch(`${baseUrl}/api/projects/${createdProjectId}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
  });
  assert.equal(unlikeRes.status, 200);
  const unlikeData = await unlikeRes.json();
  assert.equal(unlikeData.project.likesCount, 0);
  assert.equal(unlikeData.project.likedByUser, false);

  const relikeRes = await fetch(`${baseUrl}/api/projects/${createdProjectId}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
  });
  assert.equal(relikeRes.status, 200);
  const relikeData = await relikeRes.json();
  assert.equal(relikeData.project.likesCount, 1);

  const delRes = await fetch(`${baseUrl}/api/projects/${createdProjectId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${authToken}` },
  });
  assert.equal(delRes.status, 200);
});
