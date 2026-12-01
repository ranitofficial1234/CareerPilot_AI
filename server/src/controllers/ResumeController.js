import Resume from '../models/Resume.js';
import cloudinary from '../config/cloudinary.js';
import { extractTextFromPDF } from '../utils/pdfParser.js';
import { generateStructuredAIContent } from '../config/gemini.js';
import streamifier from 'streamifier';

class ResumeController {
  async uploadResume(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please upload a PDF file' });
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `careerpilot/resumes/${req.user._id}`,
          resource_type: 'raw',
          format: 'pdf'
        },
        async (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            return res.status(500).json({ message: 'File upload failed' });
          }

          try {
            const extractedText = await extractTextFromPDF(result.secure_url);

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
${extractedText}

Provide only the JSON response, no additional text.`;

            const analysis = await generateStructuredAIContent(analysisPrompt);

            const resume = await Resume.create({
              userId: req.user._id,
              fileName: req.file.originalname,
              fileUrl: result.secure_url,
              cloudinaryPublicId: result.public_id,
              extractedText,
              analysis
            });

            res.status(201).json({
              message: 'Resume uploaded and analyzed successfully',
              resume
            });
          } catch (analysisError) {
            console.error('Analysis error:', analysisError);
            const resume = await Resume.create({
              userId: req.user._id,
              fileName: req.file.originalname,
              fileUrl: result.secure_url,
              cloudinaryPublicId: result.public_id
            });
            res.status(201).json({
              message: 'Resume uploaded but analysis failed',
              resume
            });
          }
        }
      );

      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    } catch (error) {
      console.error('Upload resume error:', error);
      res.status(500).json({ message: 'Failed to upload resume', error: error.message });
    }
  }

  async getResume(req, res) {
    try {
      const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      
      if (!resume) {
        return res.status(404).json({ message: 'No resume found' });
      }

      res.json({ resume });
    } catch (error) {
      console.error('Get resume error:', error);
      res.status(500).json({ message: 'Failed to get resume', error: error.message });
    }
  }

  async deleteResume(req, res) {
    try {
      const resume = await Resume.findOne({ userId: req.user._id });
      
      if (!resume) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      await cloudinary.uploader.destroy(resume.cloudinaryPublicId, { resource_type: 'raw' });
      await Resume.deleteOne({ _id: resume._id });

      res.json({ message: 'Resume deleted successfully' });
    } catch (error) {
      console.error('Delete resume error:', error);
      res.status(500).json({ message: 'Failed to delete resume', error: error.message });
    }
  }
}

export default new ResumeController();