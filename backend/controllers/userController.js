import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { isValidPublicHttpUrl, isValidThumbnailOrAsset, sanitizeText } from '../middleware/validation.js';

function getActorLikeKey(req) {
  if (req.user?._id) return `user:${req.user._id}`;
  const ip = req.ip || req.socket?.remoteAddress || 'anon';
  const hash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
  return `ip:${hash}`;
}

function formatPublicUser(userDoc) {
  return {
    _id: userDoc._id,
    username: userDoc.username,
    displayName: userDoc.displayName || userDoc.username,
    avatar: userDoc.avatar,
    bio: userDoc.bio,
    skills: userDoc.skills || [],
    socialLinks: userDoc.socialLinks || {},
    createdAt: userDoc.createdAt,
  };
}

export async function listDevelopers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(80);
    const projects = await Project.find().select('developerUsername likesCount');

    const statsByUser = new Map();
    for (const p of projects) {
      const key = p.developerUsername.toLowerCase();
      const entry = statsByUser.get(key) || { projectCount: 0, totalLikes: 0 };
      entry.projectCount += 1;
      entry.totalLikes += p.likesCount || 0;
      statsByUser.set(key, entry);
    }

    const enriched = users.map((u) => {
      const stats = statsByUser.get(u.usernameLower) || { projectCount: 0, totalLikes: 0 };
      return {
        ...formatPublicUser(u),
        ...stats,
      };
    });

    return res.json({ users: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function getDeveloperProfile(req, res, next) {
  try {
    const username = sanitizeText(req.params.username, 30);
    const lower = username.toLowerCase();
    const actorKey = getActorLikeKey(req);

    const userDoc = await User.findOne({ usernameLower: lower });
    const docs = await Project.find({
      developerUsername: new RegExp(`^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    })
      .select('+likedBy')
      .sort({ createdAt: -1 });

    if (!userDoc && docs.length === 0) {
      return res.status(404).json({ message: 'Developer profile not found.' });
    }

    const projects = docs.map((doc) => {
      const obj = doc.toObject();
      return {
        _id: obj._id,
        title: obj.title,
        developerUsername: obj.developerUsername,
        author: obj.author,
        description: obj.description,
        websiteUrl: obj.websiteUrl,
        githubUrl: obj.githubUrl || '',
        thumbnail: obj.thumbnail,
        technologies: obj.technologies || [],
        category: obj.category,
        likesCount: obj.likesCount || 0,
        likedByUser: Array.isArray(obj.likedBy) ? obj.likedBy.includes(actorKey) : false,
        createdAt: obj.createdAt,
      };
    });

    const totalLikes = projects.reduce((sum, item) => sum + (item.likesCount || 0), 0);

    return res.json({
      user: userDoc
        ? formatPublicUser(userDoc)
        : {
            username,
            displayName: username,
            avatar: '/covers/obsidian-drift.svg',
            bio: 'Independent developer sharing creations on FreeWill.',
            skills: [],
            socialLinks: {},
          },
      projects,
      totalLikes,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const user = req.user;
    if (typeof req.body.displayName === 'string') {
      user.displayName = sanitizeText(req.body.displayName, 50) || user.username;
    }
    if (typeof req.body.bio === 'string') {
      user.bio = sanitizeText(req.body.bio, 400);
    }
    if (Array.isArray(req.body.skills)) {
      user.skills = req.body.skills
        .map((s) => sanitizeText(String(s), 30))
        .filter(Boolean)
        .slice(0, 12);
    }
    if (req.file) {
      user.avatar = `/uploads/${req.file.filename}`;
    } else if (typeof req.body.avatar === 'string' && req.body.avatar.trim()) {
      const avatar = sanitizeText(req.body.avatar, 500);
      if (!isValidThumbnailOrAsset(avatar)) {
        return res.status(400).json({ message: 'Invalid avatar URL.' });
      }
      user.avatar = avatar;
    }

    if (req.body.socialLinks && typeof req.body.socialLinks === 'object') {
      const s = req.body.socialLinks;
      user.socialLinks = {
        github: isValidPublicHttpUrl(s.github) ? s.github.trim() : '',
        website: isValidPublicHttpUrl(s.website) ? s.website.trim() : '',
        twitter: isValidPublicHttpUrl(s.twitter) ? s.twitter.trim() : '',
      };
    }

    await user.save();
    return res.json({ user: formatPublicUser(user) });
  } catch (err) {
    return next(err);
  }
}
