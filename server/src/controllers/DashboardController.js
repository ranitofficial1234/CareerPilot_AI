import User from '../models/User.js';
import Resume from '../models/Resume.js';
import InterviewSession from '../models/InterviewSession.js';
import CodingSubmission from '../models/CodingSubmission.js';
import CareerRoadmap from '../models/CareerRoadmap.js';
import Announcement from '../models/Announcement.js';

class DashboardController {
  async getDashboard(req, res) {
    try {
      const userId = req.user._id;

      const resume = await Resume.findOne({ userId }).sort({ createdAt: -1 });
      
      const interviewCount = await InterviewSession.countDocuments({ userId });
      const completedInterviews = await InterviewSession.countDocuments({ 
        userId, 
        status: 'completed' 
      });
      
      const recentInterviews = await InterviewSession.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5);

      const avgInterviewScore = await InterviewSession.aggregate([
        { $match: { userId, status: 'completed', overallScore: { $gt: 0 } } },
        { $group: { _id: null, avgScore: { $avg: '$overallScore' } } }
      ]);

      const codingSubmissionsCount = await CodingSubmission.countDocuments({ userId });
      
      const avgCodingScore = await CodingSubmission.aggregate([
        { $match: { userId, 'evaluation.overallScore': { $gt: 0 } } },
        { $group: { _id: null, avgScore: { $avg: '$evaluation.overallScore' } } }
      ]);

      const roadmap = await CareerRoadmap.findOne({ userId });

      const announcements = await Announcement.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(3)
        .select('-createdBy');

      res.json({
        resume: resume ? {
          fileName: resume.fileName,
          uploadedAt: resume.createdAt,
          analysis: resume.analysis
        } : null,
        stats: {
          totalInterviews: interviewCount,
          completedInterviews,
          averageInterviewScore: avgInterviewScore[0]?.avgScore || 0,
          codingSubmissions: codingSubmissionsCount,
          averageCodingScore: avgCodingScore[0]?.avgScore || 0,
          careerProgress: roadmap?.progress || 0
        },
        recentInterviews,
        careerGoal: roadmap?.careerGoal || null,
        announcements
      });
    } catch (error) {
      console.error('Get dashboard error:', error);
      res.status(500).json({ message: 'Failed to get dashboard', error: error.message });
    }
  }

  async getProgress(req, res) {
    try {
      const userId = req.user._id;

      const interviewSessions = await InterviewSession.find({ 
        userId, 
        status: 'completed' 
      }).sort({ createdAt: 1 });

      const codingSubmissions = await CodingSubmission.find({ userId })
        .sort({ createdAt: 1 })
        .select('evaluation.overallScore createdAt');

      const roadmap = await CareerRoadmap.findOne({ userId });

      res.json({
        interviewProgress: interviewSessions.map(s => ({
          date: s.createdAt,
          score: s.overallScore
        })),
        codingProgress: codingSubmissions.map(s => ({
          date: s.createdAt,
          score: s.evaluation?.overallScore || 0
        })),
        careerProgress: roadmap?.progress || 0
      });
    } catch (error) {
      console.error('Get progress error:', error);
      res.status(500).json({ message: 'Failed to get progress', error: error.message });
    }
  }
}

export default new DashboardController();