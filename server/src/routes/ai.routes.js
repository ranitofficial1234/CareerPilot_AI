import express from 'express';
import AIController from '../controllers/AIController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/analyze-resume', authMiddleware, AIController.analyzeResume.bind(AIController));
router.post('/generate-roadmap', authMiddleware, AIController.generateRoadmap.bind(AIController));
router.post('/generate-questions', authMiddleware, AIController.generateInterviewQuestions.bind(AIController));
router.post('/evaluate-answer', authMiddleware, AIController.evaluateAnswer.bind(AIController));
router.post('/evaluate-code', authMiddleware, AIController.evaluateCode.bind(AIController));
router.post('/chat', authMiddleware, AIController.chat.bind(AIController));
router.get('/chat-history', authMiddleware, AIController.getChatHistory.bind(AIController));

export default router;