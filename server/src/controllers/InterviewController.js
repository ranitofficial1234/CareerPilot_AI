import InterviewSession from '../models/InterviewSession.js';
import InterviewAnswer from '../models/InterviewAnswer.js';
import { generateStructuredAIContent } from '../config/gemini.js';
import Resume from '../models/Resume.js';

class InterviewController {
  async startInterview(req, res) {
    try {
      const { careerGoal, experienceLevel = 'intermediate' } = req.body;

      if (!careerGoal) {
        return res.status(400).json({ message: 'Career goal is required' });
      }

      const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      const resumeContext = resume?.analysis ? `Candidate skills: ${resume.analysis.skills?.join(', ')}` : '';

      const questionsPrompt = `Generate 8 interview questions for a ${careerGoal} position at ${experienceLevel} level. ${resumeContext}

Provide a JSON array with each question having:
- question: the interview question
- category: technical/behavioral/situational
- difficulty: easy/medium/hard

Provide only the JSON array.`;

      const questions = await generateStructuredAIContent(questionsPrompt);

      const session = await InterviewSession.create({
        userId: req.user._id,
        careerGoal,
        questions
      });

      res.status(201).json({
        message: 'Interview session started',
        session
      });
    } catch (error) {
      console.error('Start interview error:', error);
      res.status(500).json({ message: 'Failed to start interview', error: error.message });
    }
  }

  async submitAnswer(req, res) {
    try {
      const { sessionId, question, answer } = req.body;

      if (!sessionId || !question || !answer) {
        return res.status(400).json({ message: 'Session ID, question, and answer are required' });
      }

      const session = await InterviewSession.findById(sessionId);
      if (!session) {
        return res.status(404).json({ message: 'Interview session not found' });
      }

      if (session.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized' });
      }

      const evaluationPrompt = `Evaluate this interview answer and return JSON with:
- communicationScore (0-100)
- technicalScore (0-100)
- confidence (0-100)
- grammar (0-100)
- overallScore (average of above)
- suggestions (max 3 improvement tips)

Question: ${question}
Answer: ${answer}

Return only JSON.`;

      const evaluation = await generateStructuredAIContent(evaluationPrompt);

      const interviewAnswer = await InterviewAnswer.create({
        sessionId,
        userId: req.user._id,
        question,
        answer,
        evaluation
      });

      const answers = await InterviewAnswer.find({ sessionId });
      const avgScore = answers.reduce((sum, a) => sum + (a.evaluation?.overallScore || 0), 0) / answers.length;
      
      session.overallScore = Math.round(avgScore);
      await session.save();

      res.json({
        message: 'Answer submitted and evaluated',
        evaluation,
        interviewAnswer
      });
    } catch (error) {
      console.error('Submit answer error:', error);
      res.status(500).json({ message: 'Failed to submit answer', error: error.message });
    }
  }

  async completeInterview(req, res) {
    try {
      const { sessionId } = req.params;

      const session = await InterviewSession.findById(sessionId);
      if (!session) {
        return res.status(404).json({ message: 'Interview session not found' });
      }

      if (session.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized' });
      }

      session.status = 'completed';
      await session.save();

      res.json({
        message: 'Interview completed',
        session
      });
    } catch (error) {
      console.error('Complete interview error:', error);
      res.status(500).json({ message: 'Failed to complete interview', error: error.message });
    }
  }

  async getInterviewHistory(req, res) {
    try {
      const sessions = await InterviewSession.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(20);

      res.json({ sessions });
    } catch (error) {
      console.error('Get interview history error:', error);
      res.status(500).json({ message: 'Failed to get interview history', error: error.message });
    }
  }

  async getInterviewById(req, res) {
    try {
      const { id } = req.params;

      const session = await InterviewSession.findById(id);
      if (!session) {
        return res.status(404).json({ message: 'Interview session not found' });
      }

      if (session.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized' });
      }

      const answers = await InterviewAnswer.find({ sessionId: id });

      res.json({ session, answers });
    } catch (error) {
      console.error('Get interview by ID error:', error);
      res.status(500).json({ message: 'Failed to get interview', error: error.message });
    }
  }
}

export default new InterviewController();