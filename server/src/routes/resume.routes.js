import express from 'express';
import ResumeController from '../controllers/ResumeController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

router.post('/upload', authMiddleware, upload.single('resume'), ResumeController.uploadResume.bind(ResumeController));
router.get('/', authMiddleware, ResumeController.getResume.bind(ResumeController));
router.delete('/', authMiddleware, ResumeController.deleteResume.bind(ResumeController));

export default router;