import express from 'express';
import CareerController from '../controllers/CareerController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/select-role', authMiddleware, CareerController.selectRole.bind(CareerController));
router.get('/roadmap', authMiddleware, CareerController.getRoadmap.bind(CareerController));
router.put('/update-progress', authMiddleware, CareerController.updateProgress.bind(CareerController));
router.get('/roles', authMiddleware, CareerController.getAvailableRoles.bind(CareerController));

export default router;