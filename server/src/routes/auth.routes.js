import express from 'express';
import AuthController from '../controllers/AuthController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', AuthController.register.bind(AuthController));
router.post('/login', AuthController.login.bind(AuthController));
router.get('/verify-email', AuthController.verifyEmail.bind(AuthController));
router.post('/logout', authMiddleware, AuthController.logout.bind(AuthController));
router.get('/me', authMiddleware, AuthController.getMe.bind(AuthController));
router.post('/refresh', AuthController.refreshToken.bind(AuthController));
router.post('/forgot-password', AuthController.forgotPassword.bind(AuthController));
router.post('/reset-password', AuthController.resetPassword.bind(AuthController));

export default router;