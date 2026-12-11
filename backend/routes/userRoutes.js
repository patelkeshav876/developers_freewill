import { Router } from 'express';
import {
  getDeveloperProfile,
  listDevelopers,
  updateMyProfile,
} from '../controllers/userController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', listDevelopers);
router.put('/me', requireAuth, uploadImage.single('avatarFile'), updateMyProfile);
router.get('/:username', optionalAuth, getDeveloperProfile);

export default router;
