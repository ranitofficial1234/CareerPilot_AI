import express from 'express';
import DashboardController from '../controllers/DashboardController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, DashboardController.getDashboard.bind(DashboardController));
router.get('/progress', authMiddleware, DashboardController.getProgress.bind(DashboardController));

export default router;