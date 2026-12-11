import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  toggleLikeProject,
} from '../controllers/projectController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', optionalAuth, getProjects);
router.get('/:id', optionalAuth, getProjectById);
router.post('/', optionalAuth, uploadImage.single('thumbnailFile'), createProject);
router.post('/:id/like', optionalAuth, toggleLikeProject);
router.delete('/:id', requireAuth, deleteProject);

export default router;
