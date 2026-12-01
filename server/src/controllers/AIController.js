import { generateAIContent, generateStructuredAIContent } from '../config/gemini.js';
import Resume from '../models/Resume.js';
import ChatHistory from '../models/ChatHistory.js';

class AIController {
  async analyzeResume(req, res) {
    try {
      const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      
      if (!resume || !resume.extractedText) {
        return res.status(404).json({ message: 'No resume found or text not extracted' });
      }

      const analysisPrompt = `Analyze the following resume and provide a structured JSON response with the following fields:
- resumeScore (0-100)
- atsScore (0-100)
- strengths (array of strings, max 5 points)
- weaknesses (array of strings, max 5 points)
- suggestions (array of strings, max 5 improvement suggestions)
- skills (array of identified skills)
- experience (brief summary)
- education (brief summary)

Resume text:
${resume.extractedText}

Provide only the JSON response, no additional text.`;

      const analysis = await generateStructuredAIContent(analysisPrompt);

      resume.analysis = analysis;
      await resume.save();

      res.json({ analysis });
    } catch (error) {
      console.error('Analyze resume error:', error);
      res.status(500).json({ message: 'Failed to analyze resume', error: error.message });
    }
  }

  async generateRoadmap(req, res) {
    try {
      const { careerGoal } = req.body;

      if (!careerGoal) {
        return res.status(400).json({ message: 'Career goal is required' });
      }

      const roadmapPrompt = `Generate a comprehensive learning roadmap for someone who wants to become a ${careerGoal}. Provide a structured JSON response with:
- skills: array of {name, level (beginner/intermediate/advanced), priority (high/medium/low)}
- timeline: overall timeline estimate
- phases: array of {phase, duration, topics (array of strings)}
- resources: array of {title, url (use placeholder URLs), type (course/book/tutorial)}

Provide only the JSON response, no additional text.`;

      const roadmap = await generateStructuredAIContent(roadmapPrompt);

      res.json({ roadmap });
    } catch (error) {
      console.error('Generate roadmap error:', error);
      res.status(500).json({ message: 'Failed to generate roadmap', error: error.message });
    }
  }

  async generateInterviewQuestions(req, res) {
    try {
      const { careerGoal, experienceLevel = 'intermediate' } = req.body;

      if (!careerGoal) {
        return res.status(400).json({ message: 'Career goal is required' });
      }

      const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      const resumeContext = resume?.analysis ? `Based on candidate's skills: ${resume.analysis.skills?.join(', ')}` : '';

      const questionsPrompt = `Generate 10 interview questions for a ${careerGoal} position at ${experienceLevel} level. ${resumeContext}

Provide a structured JSON array of questions, each with:
- question: the interview question
- category: technical/behavioral/situational
- difficulty: easy/medium/hard

Provide only the JSON array, no additional text.`;

      const questions = await generateStructuredAIContent(questionsPrompt);

      res.json({ questions });
    } catch (error) {
      console.error('Generate interview questions error:', error);
      res.status(500).json({ message: 'Failed to generate questions', error: error.message });
    }
  }

  async evaluateAnswer(req, res) {
    try {
      const { question, answer } = req.body;

      if (!question || !answer) {
        return res.status(400).json({ message: 'Question and answer are required' });
      }

      const evaluationPrompt = `Evaluate the following interview answer and provide a structured JSON response with:
- communicationScore (0-100)
- technicalScore (0-100)
- confidence (0-100)
- grammar (0-100)
- overallScore (0-100, average of above)
- suggestions (array of max 3 improvement suggestions)

Question: ${question}
Answer: ${answer}

Provide only the JSON response, no additional text.`;

      const evaluation = await generateStructuredAIContent(evaluationPrompt);

      res.json({ evaluation });
    } catch (error) {
      console.error('Evaluate answer error:', error);
      res.status(500).json({ message: 'Failed to evaluate answer', error: error.message });
    }
  }

  async evaluateCode(req, res) {
    try {
      const { question, code, language = 'javascript' } = req.body;

      if (!question || !code) {
        return res.status(400).json({ message: 'Question and code are required' });
      }

      const evaluationPrompt = `Evaluate the following coding solution and provide a structured JSON response with:
- correctness (0-100)
- readability (0-100)
- timeComplexity (Big O notation)
- spaceComplexity (Big O notation)
- overallScore (0-100)
- suggestions (array of max 3 improvement suggestions)

Question: ${question}
Language: ${language}
Code:
${code}

Provide only the JSON response, no additional text.`;

      const evaluation = await generateStructuredAIContent(evaluationPrompt);

      res.json({ evaluation });
    } catch (error) {
      console.error('Evaluate code error:', error);
      res.status(500).json({ message: 'Failed to evaluate code', error: error.message });
    }
  }

  async chat(req, res) {
    try {
      const { message } = req.body;

      if (!message) {
        return res.status(400).json({ message: 'Message is required' });
      }

      let chatHistory = await ChatHistory.findOne({ userId: req.user._id });
      
      if (!chatHistory) {
        chatHistory = await ChatHistory.create({
          userId: req.user._id,
          messages: []
        });
      }

      const recentMessages = chatHistory.messages.slice(-10);
      const context = recentMessages.map(m => `${m.role}: ${m.content}`).join('\n');

      const chatPrompt = `You are a career assistant helping with interview preparation and career guidance. 

Conversation history:
${context}

User: ${message}

Provide a helpful, concise response.`;

      const response = await generateAIContent(chatPrompt);

      chatHistory.messages.push(
        { role: 'user', content: message, timestamp: new Date() },
        { role: 'assistant', content: response, timestamp: new Date() }
      );

      if (chatHistory.messages.length > 50) {
        chatHistory.messages = chatHistory.messages.slice(-50);
      }

      await chatHistory.save();

      res.json({ response, chatHistory: chatHistory.messages });
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ message: 'Failed to process chat', error: error.message });
    }
  }

  async getChatHistory(req, res) {
    try {
      const chatHistory = await ChatHistory.findOne({ userId: req.user._id });
      
      res.json({ messages: chatHistory?.messages || [] });
    } catch (error) {
      console.error('Get chat history error:', error);
      res.status(500).json({ message: 'Failed to get chat history', error: error.message });
    }
  }
}

export default new AIController();