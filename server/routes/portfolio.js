const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Certificate = require('../models/Certificate');
const Achievement = require('../models/Achievement');
const Skill = require('../models/Skill');

// @route   GET /api/portfolio/:username
// @desc    Get all public profile data for a specific student by username
// @access  Public
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student portfolio not found' });
    }

    const userId = user._id;

    // Fetch related portfolio data
    const projects = await Project.find({ userId }).sort({ createdAt: -1 });
    const certificates = await Certificate.find({ userId }).sort({ completionDate: -1 });
    const achievements = await Achievement.find({ userId }).sort({ date: -1 });
    const skills = await Skill.find({ userId }).sort({ name: 1 });

    res.json({
      success: true,
      data: {
        user,
        projects,
        certificates,
        achievements,
        skills
      }
    });
  } catch (error) {
    console.error('Public Portfolio API Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching portfolio data' });
  }
});

module.exports = router;
