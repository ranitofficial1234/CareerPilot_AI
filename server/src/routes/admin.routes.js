import express from 'express';
import AdminController from '../controllers/AdminController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { adminMiddleware } from '../middlewares/admin.middleware.js';

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/dashboard', AdminController.getDashboard.bind(AdminController));

router.get('/users', AdminController.getUsers.bind(AdminController));
router.get('/users/:id', AdminController.getUserById.bind(AdminController));
router.delete('/users/:id', AdminController.deleteUser.bind(AdminController));

router.get('/resumes', AdminController.getResumes.bind(AdminController));
router.delete('/resumes/:id', AdminController.deleteResume.bind(AdminController));

router.get('/interviews', AdminController.getInterviews.bind(AdminController));
router.delete('/interviews/:id', AdminController.deleteInterview.bind(AdminController));

router.post('/questions', AdminController.createQuestion.bind(AdminController));
router.put('/questions/:id', AdminController.updateQuestion.bind(AdminController));
router.delete('/questions/:id', AdminController.deleteQuestion.bind(AdminController));

router.post('/roles', AdminController.createRole.bind(AdminController));
router.get('/roles', AdminController.getRoles.bind(AdminController));
router.put('/roles/:id', AdminController.updateRole.bind(AdminController));
router.delete('/roles/:id', AdminController.deleteRole.bind(AdminController));

router.post('/announcements', AdminController.createAnnouncement.bind(AdminController));
router.get('/announcements', AdminController.getAnnouncements.bind(AdminController));
router.delete('/announcements/:id', AdminController.deleteAnnouncement.bind(AdminController));

router.get('/feedback', AdminController.getFeedback.bind(AdminController));
router.patch('/feedback/:id', AdminController.updateFeedback.bind(AdminController));
router.delete('/feedback/:id', AdminController.deleteFeedback.bind(AdminController));

router.get('/messages', AdminController.getContactMessages.bind(AdminController));
router.patch('/messages/:id', AdminController.updateMessageStatus.bind(AdminController));
router.delete('/messages/:id', AdminController.deleteMessage.bind(AdminController));

export default router;