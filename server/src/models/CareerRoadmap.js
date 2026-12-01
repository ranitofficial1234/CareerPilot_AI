import mongoose from 'mongoose';

const careerRoadmapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  careerGoal: {
    type: String,
    required: true
  },
  roadmap: {
    skills: [{
      name: String,
      level: String,
      priority: String
    }],
    timeline: String,
    phases: [{
      phase: String,
      duration: String,
      topics: [String]
    }],
    resources: [{
      title: String,
      url: String,
      type: String
    }]
  },
  progress: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

careerRoadmapSchema.index({ userId: 1 });

const CareerRoadmap = mongoose.model('CareerRoadmap', careerRoadmapSchema);

export default CareerRoadmap;