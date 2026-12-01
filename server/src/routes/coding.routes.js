import express from 'express';
import CodingController from '../controllers/CodingController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/questions', authMiddleware, CodingController.getQuestions.bind(CodingController));
router.get('/questions/:id', authMiddleware, CodingController.getQuestionById.bind(CodingController));
router.post('/submit', authMiddleware, CodingController.submitCode.bind(CodingController));
router.get('/submissions', authMiddleware, CodingController.getSubmissions.bind(CodingController));

export default router;