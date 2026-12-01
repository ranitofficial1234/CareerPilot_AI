import mongoose from 'mongoose';

const interviewAnswerSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  evaluation: {
    communicationScore: Number,
    technicalScore: Number,
    confidence: Number,
    grammar: Number,
    overallScore: Number,
    suggestions: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

interviewAnswerSchema.index({ sessionId: 1, userId: 1 });

const InterviewAnswer = mongoose.model('InterviewAnswer', interviewAnswerSchema);

export default InterviewAnswer;