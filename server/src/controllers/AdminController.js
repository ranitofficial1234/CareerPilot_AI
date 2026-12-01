import User from '../models/User.js';
import Resume from '../models/Resume.js';
import InterviewSession from '../models/InterviewSession.js';
import InterviewAnswer from '../models/InterviewAnswer.js';
import CodingQuestion from '../models/CodingQuestion.js';
import CodingSubmission from '../models/CodingSubmission.js';
import CareerRole from '../models/CareerRole.js';
import Announcement from '../models/Announcement.js';
import Feedback from '../models/Feedback.js';
import ContactMessage from '../models/ContactMessage.js';
import cloudinary from '../config/cloudinary.js';

class AdminController {
  async getDashboard(req, res) {
    try {
      const totalUsers = await User.countDocuments();
      const verifiedUsers = await User.countDocuments({ isVerified: true });
      const totalResumes = await Resume.countDocuments();
      const totalInterviews = await InterviewSession.countDocuments();
      const totalCodingSubmissions = await CodingSubmission.countDocuments();
      const totalFeedback = await Feedback.countDocuments({ status: 'pending' });
      const unreadMessages = await ContactMessage.countDocuments({ status: 'unread' });

      const recentUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-password_hash');

      const topCareerGoals = await InterviewSession.aggregate([
        { $group: { _id: '$careerGoal', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]);

      res.json({
        stats: {
          totalUsers,
          verifiedUsers,
          totalResumes,
          totalInterviews,
          totalCodingSubmissions,
          pendingFeedback: totalFeedback,
          unreadMessages
        },
        recentUsers,
        topCareerGoals
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ message: 'Failed to get admin dashboard', error: error.message });
    }
  }

  async getUsers(req, res) {
    try {
      const { page = 1, limit = 20, search = '' } = req.query;
      const query = search ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      } : {};

      const users = await User.find(query)
        .select('-password_hash')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const count = await User.countDocuments(query);

      res.json({
        users,
        totalPages: Math.ceil(count / limit),
        currentPage: page
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ message: 'Failed to get users', error: error.message });
    }
  }

  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id).select('-password_hash');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const resume = await Resume.findOne({ userId: id });
      const interviewCount = await InterviewSession.countDocuments({ userId: id });
      const codingCount = await CodingSubmission.countDocuments({ userId: id });

      res.json({
        user,
        resume,
        stats: {
          interviews: interviewCount,
          codingSubmissions: codingCount
        }
      });
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({ message: 'Failed to get user', error: error.message });
    }
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await Resume.deleteMany({ userId: id });
      await InterviewSession.deleteMany({ userId: id });
      await InterviewAnswer.deleteMany({ userId: id });
      await CodingSubmission.deleteMany({ userId: id });
      await User.findByIdAndDelete(id);

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ message: 'Failed to delete user', error: error.message });
    }
  }

  async getResumes(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const resumes = await Resume.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const count = await Resume.countDocuments();

      res.json({
        resumes,
        totalPages: Math.ceil(count / limit),
        currentPage: page
      });
    } catch (error) {
      console.error('Get resumes error:', error);
      res.status(500).json({ message: 'Failed to get resumes', error: error.message });
    }
  }

  async deleteResume(req, res) {
    try {
      const { id } = req.params;
      const resume = await Resume.findById(id);
      
      if (!resume) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      await cloudinary.uploader.destroy(resume.cloudinaryPublicId, { resource_type: 'raw' });
      await Resume.findByIdAndDelete(id);

      res.json({ message: 'Resume deleted successfully' });
    } catch (error) {
      console.error('Delete resume error:', error);
      res.status(500).json({ message: 'Failed to delete resume', error: error.message });
    }
  }

  async getInterviews(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const interviews = await InterviewSession.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const count = await InterviewSession.countDocuments();

      res.json({
        interviews,
        totalPages: Math.ceil(count / limit),
        currentPage: page
      });
    } catch (error) {
      console.error('Get interviews error:', error);
      res.status(500).json({ message: 'Failed to get interviews', error: error.message });
    }
  }

  async deleteInterview(req, res) {
    try {
      const { id } = req.params;
      await InterviewAnswer.deleteMany({ sessionId: id });
      await InterviewSession.findByIdAndDelete(id);

      res.json({ message: 'Interview session deleted successfully' });
    } catch (error) {
      console.error('Delete interview error:', error);
      res.status(500).json({ message: 'Failed to delete interview', error: error.message });
    }
  }

  async createQuestion(req, res) {
    try {
      const { title, description, difficulty, category, testCases } = req.body;

      if (!title || !description || !difficulty || !category) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      const question = await CodingQuestion.create({
        title,
        description,
        difficulty,
        category,
        testCases: testCases || [],
        createdBy: req.user._id
      });

      res.status(201).json({
        message: 'Question created successfully',
        question
      });
    } catch (error) {
      console.error('Create question error:', error);
      res.status(500).json({ message: 'Failed to create question', error: error.message });
    }
  }

  async updateQuestion(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const question = await CodingQuestion.findByIdAndUpdate(id, updates, { new: true });
      
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }

      res.json({
        message: 'Question updated successfully',
        question
      });
    } catch (error) {
      console.error('Update question error:', error);
      res.status(500).json({ message: 'Failed to update question', error: error.message });
    }
  }

  async deleteQuestion(req, res) {
    try {
      const { id } = req.params;
      await CodingQuestion.findByIdAndDelete(id);
      res.json({ message: 'Question deleted successfully' });
    } catch (error) {
      console.error('Delete question error:', error);
      res.status(500).json({ message: 'Failed to delete question', error: error.message });
    }
  }

  async createRole(req, res) {
    try {
      const { title, description, requiredSkills, averageSalary } = req.body;

      if (!title || !description) {
        return res.status(400).json({ message: 'Title and description are required' });
      }

      const role = await CareerRole.create({
        title,
        description,
        requiredSkills: requiredSkills || [],
        averageSalary,
        createdBy: req.user._id
      });

      res.status(201).json({
        message: 'Role created successfully',
        role
      });
    } catch (error) {
      console.error('Create role error:', error);
      res.status(500).json({ message: 'Failed to create role', error: error.message });
    }
  }

  async getRoles(req, res) {
    try {
      const roles = await CareerRole.find().sort({ createdAt: -1 });
      res.json({ roles });
    } catch (error) {
      console.error('Get roles error:', error);
      res.status(500).json({ message: 'Failed to get roles', error: error.message });
    }
  }

  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const role = await CareerRole.findByIdAndUpdate(id, updates, { new: true });
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }

      res.json({
        message: 'Role updated successfully',
        role
      });
    } catch (error) {
      console.error('Update role error:', error);
      res.status(500).json({ message: 'Failed to update role', error: error.message });
    }
  }

  async deleteRole(req, res) {
    try {
      const { id } = req.params;
      await CareerRole.findByIdAndDelete(id);
      res.json({ message: 'Role deleted successfully' });
    } catch (error) {
      console.error('Delete role error:', error);
      res.status(500).json({ message: 'Failed to delete role', error: error.message });
    }
  }

  async createAnnouncement(req, res) {
    try {
      const { title, message, type } = req.body;

      if (!title || !message) {
        return res.status(400).json({ message: 'Title and message are required' });
      }

      const announcement = await Announcement.create({
        title,
        message,
        type: type || 'info',
        createdBy: req.user._id
      });

      res.status(201).json({
        message: 'Announcement created successfully',
        announcement
      });
    } catch (error) {
      console.error('Create announcement error:', error);
      res.status(500).json({ message: 'Failed to create announcement', error: error.message });
    }
  }

  async getAnnouncements(req, res) {
    try {
      const announcements = await Announcement.find().sort({ createdAt: -1 });
      res.json({ announcements });
    } catch (error) {
      console.error('Get announcements error:', error);
      res.status(500).json({ message: 'Failed to get announcements', error: error.message });
    }
  }

  async deleteAnnouncement(req, res) {
    try {
      const { id } = req.params;
      await Announcement.findByIdAndDelete(id);
      res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
      console.error('Delete announcement error:', error);
      res.status(500).json({ message: 'Failed to delete announcement', error: error.message });
    }
  }

  async getFeedback(req, res) {
    try {
      const feedback = await Feedback.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
      res.json({ feedback });
    } catch (error) {
      console.error('Get feedback error:', error);
      res.status(500).json({ message: 'Failed to get feedback', error: error.message });
    }
  }

  async updateFeedback(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const feedback = await Feedback.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
      
      if (!feedback) {
        return res.status(404).json({ message: 'Feedback not found' });
      }

      res.json({
        message: 'Feedback updated successfully',
        feedback
      });
    } catch (error) {
      console.error('Update feedback error:', error);
      res.status(500).json({ message: 'Failed to update feedback', error: error.message });
    }
  }

  async deleteFeedback(req, res) {
    try {
      const { id } = req.params;
      await Feedback.findByIdAndDelete(id);
      res.json({ message: 'Feedback deleted successfully' });
    } catch (error) {
      console.error('Delete feedback error:', error);
      res.status(500).json({ message: 'Failed to delete feedback', error: error.message });
    }
  }

  async getContactMessages(req, res) {
    try {
      const messages = await ContactMessage.find().sort({ createdAt: -1 });
      res.json({ messages });
    } catch (error) {
      console.error('Get contact messages error:', error);
      res.status(500).json({ message: 'Failed to get messages', error: error.message });
    }
  }

  async updateMessageStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const message = await ContactMessage.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
      
      if (!message) {
        return res.status(404).json({ message: 'Message not found' });
      }

      res.json({
        message: 'Message updated successfully',
        contactMessage: message
      });
    } catch (error) {
      console.error('Update message status error:', error);
      res.status(500).json({ message: 'Failed to update message', error: error.message });
    }
  }

  async deleteMessage(req, res) {
    try {
      const { id } = req.params;
      await ContactMessage.findByIdAndDelete(id);
      res.json({ message: 'Message deleted successfully' });
    } catch (error) {
      console.error('Delete message error:', error);
      res.status(500).json({ message: 'Failed to delete message', error: error.message });
    }
  }
}

export default new AdminController();