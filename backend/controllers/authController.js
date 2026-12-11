import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signAuthToken } from '../middleware/auth.js';
import { isValidPublicHttpUrl, isValidThumbnailOrAsset, sanitizeText } from '../middleware/validation.js';

function sanitizeUserResponse(userDoc) {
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

export async function register(req, res, next) {
  try {
    const username = sanitizeText(req.body.username, 24);
    const displayName = sanitizeText(req.body.displayName, 50) || username;
    const email = sanitizeText(req.body.email, 120).toLowerCase();
    const password = String(req.body.password || '');
    const bio = sanitizeText(req.body.bio, 400);
    const avatarRaw = sanitizeText(req.body.avatar, 500);

    if (!/^[a-zA-Z0-9_-]{3,24}$/.test(username)) {
      return res.status(400).json({
        message: 'Username must be 3–24 characters using letters, numbers, underscores, or hyphens.',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({
      $or: [{ usernameLower: username.toLowerCase() }, { email }],
    });
    if (existing) {
      return res.status(409).json({ message: 'Username or email is already registered.' });
    }

    const skills = Array.isArray(req.body.skills)
      ? req.body.skills.map((s) => sanitizeText(s, 30)).filter(Boolean).slice(0, 12)
      : [];

    const rawSocial = req.body.socialLinks || {};
    const socialLinks = {
      github: isValidPublicHttpUrl(rawSocial.github) ? rawSocial.github.trim() : '',
      website: isValidPublicHttpUrl(rawSocial.website) ? rawSocial.website.trim() : '',
      twitter: isValidPublicHttpUrl(rawSocial.twitter) ? rawSocial.twitter.trim() : '',
    };

    const passwordHash = await bcrypt.hash(password, 10);
    const avatar = isValidThumbnailOrAsset(avatarRaw) ? avatarRaw : '/covers/midnight-compile.svg';

    const user = await User.create({
      username,
      displayName,
      email,
      passwordHash,
      bio,
      avatar,
      skills,
      socialLinks,
    });

    const token = signAuthToken(user._id);
    return res.status(201).json({
      token,
      user: sanitizeUserResponse(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const identifier = sanitizeText(req.body.identifier || req.body.email || req.body.username, 120).toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { usernameLower: identifier }],
    }).select('+passwordHash +email');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signAuthToken(user._id);
    return res.json({
      token,
      user: sanitizeUserResponse(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return res.json({
    user: sanitizeUserResponse(req.user),
  });
}
