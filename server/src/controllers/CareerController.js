import CareerRoadmap from '../models/CareerRoadmap.js';
import CareerRole from '../models/CareerRole.js';
import { generateStructuredAIContent } from '../config/gemini.js';

class CareerController {
  async selectRole(req, res) {
    try {
      const { careerGoal } = req.body;

      if (!careerGoal) {
        return res.status(400).json({ message: 'Career goal is required' });
      }

      const roadmapPrompt = `Generate a comprehensive learning roadmap for becoming a ${careerGoal}. Return JSON with:
- skills: array of {name, level (beginner/intermediate/advanced), priority (high/medium/low)}
- timeline: overall time estimate
- phases: array of {phase, duration, topics (array of strings)}
- resources: array of {title, url (use realistic URLs), type (course/book/tutorial)}

Return only JSON.`;

      const roadmapData = await generateStructuredAIContent(roadmapPrompt);

      let roadmap = await CareerRoadmap.findOne({ userId: req.user._id });
      
      if (roadmap) {
        roadmap.careerGoal = careerGoal;
        roadmap.roadmap = roadmapData;
        roadmap.progress = 0;
        await roadmap.save();
      } else {
        roadmap = await CareerRoadmap.create({
          userId: req.user._id,
          careerGoal,
          roadmap: roadmapData,
          progress: 0
        });
      }

      res.json({
        message: 'Career goal set and roadmap generated',
        roadmap
      });
    } catch (error) {
      console.error('Select role error:', error);
      res.status(500).json({ message: 'Failed to select role', error: error.message });
    }
  }

  async getRoadmap(req, res) {
    try {
      const roadmap = await CareerRoadmap.findOne({ userId: req.user._id });
      
      if (!roadmap) {
        return res.status(404).json({ message: 'No roadmap found. Please select a career goal first.' });
      }

      res.json({ roadmap });
    } catch (error) {
      console.error('Get roadmap error:', error);
      res.status(500).json({ message: 'Failed to get roadmap', error: error.message });
    }
  }

  async updateProgress(req, res) {
    try {
      const { progress } = req.body;

      if (progress === undefined || progress < 0 || progress > 100) {
        return res.status(400).json({ message: 'Valid progress value (0-100) is required' });
      }

      const roadmap = await CareerRoadmap.findOne({ userId: req.user._id });
      
      if (!roadmap) {
        return res.status(404).json({ message: 'No roadmap found' });
      }

      roadmap.progress = progress;
      await roadmap.save();

      res.json({
        message: 'Progress updated',
        roadmap
      });
    } catch (error) {
      console.error('Update progress error:', error);
      res.status(500).json({ message: 'Failed to update progress', error: error.message });
    }
  }

  async getAvailableRoles(req, res) {
    try {
      const roles = await CareerRole.find({ isActive: true }).select('-createdBy');
      res.json({ roles });
    } catch (error) {
      console.error('Get available roles error:', error);
      res.status(500).json({ message: 'Failed to get roles', error: error.message });
    }
  }
}

export default new CareerController();