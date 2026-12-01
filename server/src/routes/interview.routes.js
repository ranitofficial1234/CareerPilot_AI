import express from 'express';
import InterviewController from '../controllers/InterviewController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/start', authMiddleware, InterviewController.startInterview.bind(InterviewController));
router.post('/answer', authMiddleware, InterviewController.submitAnswer.bind(InterviewController));
router.post('/complete/:sessionId', authMiddleware, InterviewController.completeInterview.bind(InterviewController));
router.get('/history', authMiddleware, InterviewController.getInterviewHistory.bind(InterviewController));
router.get('/:id', authMiddleware, InterviewController.getInterviewById.bind(InterviewController));

export default router;