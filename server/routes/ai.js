const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Project = require('../models/Project');
const Certificate = require('../models/Certificate');
const Achievement = require('../models/Achievement');
const Skill = require('../models/Skill');
const {
  generateProjectDesc,
  generateResumeSuggestions,
  generateSkillGapAnalysis
} = require('../utils/aiFallback');

// @route   POST /api/ai/generate-project-desc
// @desc    Generate an AI project description based on title and technologies
// @access  Private
router.post('/generate-project-desc', protect, async (req, res) => {
  const { title, tags } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Please provide a project title' });
  }

  const parsedTags = Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []);

  try {
    const description = await generateProjectDesc(title, parsedTags);
    res.json({ success: true, description });
  } catch (error) {
    console.error('AI Project Description Route Error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate project description' });
  }
});

// @route   GET /api/ai/resume-suggestions
// @desc    Analyze student's profile statistics and get AI-assisted resume suggestions
// @access  Private
router.get('/resume-suggestions', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch counts
    const projectsCount = await Project.countDocuments({ userId });
    const certificatesCount = await Certificate.countDocuments({ userId });
    const achievementsCount = await Achievement.countDocuments({ userId });
    const skillsCount = await Skill.countDocuments({ userId });

    const profileData = {
      user: req.user,
      projectsCount,
      certificatesCount,
      achievementsCount,
      skillsCount,
      resumeCompletion: req.user.resumeCompletionPercentage
    };

    const suggestions = await generateResumeSuggestions(profileData);
    res.json({ success: true, suggestions });
  } catch (error) {
    console.error('AI Resume Suggestions Route Error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate resume suggestions' });
  }
});

// @route   POST /api/ai/skill-gap-analysis
// @desc    Perform skill gap analysis based on student's current skills and target career role
// @access  Private
router.post('/skill-gap-analysis', protect, async (req, res) => {
  const { targetRole } = req.body;

  try {
    // Fetch all current skills
    const skills = await Skill.find({ userId: req.user.id });
    
    const analysis = await generateSkillGapAnalysis(skills, targetRole);
    res.json({
      success: true,
      targetRole: targetRole || 'Full Stack Developer',
      analysis
    });
  } catch (error) {
    console.error('AI Skill Gap Route Error:', error);
    res.status(500).json({ success: false, message: 'Failed to run skill gap analysis' });
  }
});

module.exports = router;
