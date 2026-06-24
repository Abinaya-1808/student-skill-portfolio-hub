const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Skill name is required'],
    trim: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  category: {
    type: String,
    enum: ['Frontend', 'Backend', 'Mobile', 'DevOps', 'Data Science', 'Other'],
    default: 'Other'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Avoid duplicate skill per user
SkillSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Skill', SkillSchema);
