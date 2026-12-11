import crypto from 'node:crypto';
import { ALLOWED_CATEGORIES, Project } from '../models/Project.js';
import { User } from '../models/User.js';
import {
  isValidPublicHttpUrl,
  isValidThumbnailOrAsset,
  sanitizeText,
} from '../middleware/validation.js';

function getActorLikeKey(req) {
  if (req.user?._id) {
    return `user:${req.user._id}`;
  }
  const ip = req.ip || req.socket?.remoteAddress || 'anon';
  const hash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
  return `ip:${hash}`;
}

function serializeProject(doc, actorKey) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const likedBy = Array.isArray(obj.likedBy) ? obj.likedBy : [];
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
    likedByUser: actorKey ? likedBy.includes(actorKey) : false,
    createdAt: obj.createdAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getProjects(req, res, next) {
  try {
    const search = sanitizeText(req.query.search, 100);
    const category = sanitizeText(req.query.category, 40);
    const tech = sanitizeText(req.query.tech, 40);
    const sort = req.query.sort === 'popular' ? 'popular' : 'newest';

    const query = {};
    if (category && category !== 'All' && ALLOWED_CATEGORIES.includes(category)) {
      query.category = category;
    }
    if (tech && tech !== 'All') {
      query.technologies = { $regex: new RegExp(`^${escapeRegex(tech)}$`, 'i') };
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { developerUsername: regex },
        { technologies: regex },
      ];
    }

    const sortSpec = sort === 'popular' ? { likesCount: -1, createdAt: -1 } : { createdAt: -1 };
    const actorKey = getActorLikeKey(req);

    const docs = await Project.find(query).select('+likedBy').sort(sortSpec).limit(120);
    const projects = docs.map((doc) => serializeProject(doc, actorKey));

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const actorKey = getActorLikeKey(req);
    const doc = await Project.findById(req.params.id).select('+likedBy');
    if (!doc) {
      return res.status(404).json({ message: 'Project not found.' });
    }
    return res.json({ project: serializeProject(doc, actorKey) });
  } catch (err) {
    return next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const title = sanitizeText(req.body.title, 80);
    const developerUsername = sanitizeText(
      req.user?.username || req.body.developerUsername,
      30
    );
    const description = sanitizeText(req.body.description, 600);
    const websiteUrl = sanitizeText(req.body.websiteUrl, 2048);
    const githubUrl = sanitizeText(req.body.githubUrl, 2048);
    const category = sanitizeText(req.body.category, 40);

    let technologies = req.body.technologies;
    if (typeof technologies === 'string') {
      try {
        technologies = JSON.parse(technologies);
      } catch {
        technologies = technologies.split(',').map((t) => t.trim());
      }
    }
    technologies = Array.isArray(technologies)
      ? technologies.map((t) => sanitizeText(String(t), 30)).filter(Boolean).slice(0, 8)
      : [];

    if (title.length < 2) {
      return res.status(400).json({ message: 'Project name must be at least 2 characters.' });
    }
    if (!/^[a-zA-Z0-9_.-]{2,30}$/.test(developerUsername)) {
      return res.status(400).json({ message: 'Invalid developer username format.' });
    }
    if (description.length < 15) {
      return res.status(400).json({ message: 'Project description must be at least 15 characters.' });
    }
    if (!isValidPublicHttpUrl(websiteUrl)) {
      return res.status(400).json({
        message: 'Website URL must be a valid public http:// or https:// address.',
      });
    }
    if (githubUrl && !isValidPublicHttpUrl(githubUrl)) {
      return res.status(400).json({
        message: 'GitHub URL must be a valid public http:// or https:// address.',
      });
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid project category selected.' });
    }
    if (technologies.length === 0) {
      return res.status(400).json({ message: 'Select at least one technology.' });
    }

    let thumbnail = '/projects/synthscape-os.svg';
    if (req.file) {
      thumbnail = `/uploads/${req.file.filename}`;
    } else if (req.body.thumbnail) {
      const candidate = sanitizeText(req.body.thumbnail, 2_500_000);
      if (!isValidThumbnailOrAsset(candidate)) {
        return res.status(400).json({ message: 'Invalid thumbnail image URL or format.' });
      }
      thumbnail = candidate;
    }

    let authorId = req.user?._id || null;
    if (!authorId) {
      const matchedUser = await User.findOne({ usernameLower: developerUsername.toLowerCase() });
      if (matchedUser) authorId = matchedUser._id;
    }

    const actorKey = getActorLikeKey(req);
    const created = await Project.create({
      title,
      developerUsername,
      author: authorId,
      description,
      websiteUrl,
      githubUrl,
      thumbnail,
      technologies,
      category,
      likesCount: 1,
      likedBy: [actorKey],
    });

    return res.status(201).json({
      message: 'Project published to FreeWill.',
      project: serializeProject(created, actorKey),
    });
  } catch (err) {
    return next(err);
  }
}

export async function toggleLikeProject(req, res, next) {
  try {
    const actorKey = getActorLikeKey(req);
    const project = await Project.findById(req.params.id).select('+likedBy');
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const hasLiked = project.likedBy.includes(actorKey);
    if (hasLiked) {
      project.likedBy = project.likedBy.filter((k) => k !== actorKey);
      project.likesCount = Math.max(0, project.likesCount - 1);
    } else {
      project.likedBy.push(actorKey);
      project.likesCount += 1;
    }

    await project.save();
    return res.json({ project: serializeProject(project, actorKey) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!project.author || String(project.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own projects.' });
    }

    await project.deleteOne();
    return res.json({ message: 'Project deleted.' });
  } catch (err) {
    return next(err);
  }
}
