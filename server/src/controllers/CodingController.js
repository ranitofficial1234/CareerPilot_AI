import CodingQuestion from '../models/CodingQuestion.js';
import CodingSubmission from '../models/CodingSubmission.js';
import { generateStructuredAIContent } from '../config/gemini.js';

class CodingController {
  async getQuestions(req, res) {
    try {
      const { difficulty, category } = req.query;
      const filter = {};
      
      if (difficulty) filter.difficulty = difficulty;
      if (category) filter.category = category;

      const questions = await CodingQuestion.find(filter).select('-createdBy');
      res.json({ questions });
    } catch (error) {
      console.error('Get questions error:', error);
      res.status(500).json({ message: 'Failed to get questions', error: error.message });
    }
  }

  async getQuestionById(req, res) {
    try {
      const { id } = req.params;
      const question = await CodingQuestion.findById(id).select('-createdBy');
      
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }

      res.json({ question });
    } catch (error) {
      console.error('Get question by ID error:', error);
      res.status(500).json({ message: 'Failed to get question', error: error.message });
    }
  }

  async submitCode(req, res) {
    try {
      const { questionId, code, language = 'javascript' } = req.body;

      if (!questionId || !code) {
        return res.status(400).json({ message: 'Question ID and code are required' });
      }

      const question = await CodingQuestion.findById(questionId);
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }

      const evaluationPrompt = `Evaluate this coding solution for the problem "${question.title}" and return JSON with:
- correctness (0-100)
- readability (0-100)
- timeComplexity (Big O notation)
- spaceComplexity (Big O notation)
- overallScore (0-100)
- suggestions (max 3 improvement tips)

Problem: ${question.description}
Language: ${language}
Code:
${code}

Return only JSON.`;

      const evaluation = await generateStructuredAIContent(evaluationPrompt);

      const submission = await CodingSubmission.create({
        userId: req.user._id,
        questionId,
        code,
        language,
        evaluation
      });

      res.json({
        message: 'Code submitted and evaluated',
        evaluation,
        submission
      });
    } catch (error) {
      console.error('Submit code error:', error);
      res.status(500).json({ message: 'Failed to submit code', error: error.message });
    }
  }

  async getSubmissions(req, res) {
    try {
      const submissions = await CodingSubmission.find({ userId: req.user._id })
        .populate('questionId', 'title difficulty category')
        .sort({ createdAt: -1 })
        .limit(50);

      res.json({ submissions });
    } catch (error) {
      console.error('Get submissions error:', error);
      res.status(500).json({ message: 'Failed to get submissions', error: error.message });
    }
  }
}

export default new CodingController();