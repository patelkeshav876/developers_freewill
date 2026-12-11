const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:']);

function isPrivateHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '0.0.0.0' || h.endsWith('.local') || h.endsWith('.internal')) {
    return true;
  }
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (!SAFE_URL_PROTOCOLS.has(parsed.protocol)) return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    if (isPrivateHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function isValidImageSrc(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (
    trimmed.startsWith('/projects/') ||
    trimmed.startsWith('/covers/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..');
  }
  return isValidHttpUrl(trimmed);
}

export function validateProjectForm(values) {
  const errors = {};

  if (!values.title || values.title.trim().length < 2) {
    errors.title = 'Project name must be at least 2 characters.';
  } else if (values.title.trim().length > 80) {
    errors.title = 'Project name cannot exceed 80 characters.';
  }

  if (!values.developerUsername || values.developerUsername.trim().length < 2) {
    errors.developerUsername = 'Developer name or username is required.';
  } else if (!/^[a-zA-Z0-9_.-]{2,30}$/.test(values.developerUsername.trim())) {
    errors.developerUsername = 'Use 2–30 letters, numbers, underscores, dots, or hyphens.';
  }

  if (!values.description || values.description.trim().length < 15) {
    errors.description = 'Share at least 15 characters describing your creation.';
  } else if (values.description.trim().length > 600) {
    errors.description = 'Description cannot exceed 600 characters.';
  }

  if (!isValidHttpUrl(values.websiteUrl)) {
    errors.websiteUrl = 'Enter a valid public https:// or http:// website URL (e.g. https://mysite.dev).';
  }

  if (values.githubUrl && values.githubUrl.trim() !== '') {
    if (!isValidHttpUrl(values.githubUrl)) {
      errors.githubUrl = 'Enter a valid https:// or http:// repository URL.';
    }
  }

  if (!values.thumbnailFile && values.thumbnailUrl && !isValidImageSrc(values.thumbnailUrl)) {
    errors.thumbnailUrl = 'Enter a valid https:// image URL or upload an image file.';
  }

  if (!values.technologies || values.technologies.length === 0) {
    errors.technologies = 'Select or add at least one technology.';
  }

  if (!values.category) {
    errors.category = 'Please choose a project category.';
  }

  return errors;
}
