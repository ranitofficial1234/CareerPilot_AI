import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  cloudinaryPublicId: {
    type: String,
    required: true
  },
  extractedText: {
    type: String
  },
  analysis: {
    resumeScore: Number,
    atsScore: Number,
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    skills: [String],
    experience: String,
    education: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

resumeSchema.index({ userId: 1 });

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;