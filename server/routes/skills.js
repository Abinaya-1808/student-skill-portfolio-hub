const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');
const { protect } = require('../middleware/auth');
const { calculateCompletion } = require('../utils/profileCompletion');

// @route   GET /api/skills
// @desc    Get logged-in student's skills
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user.id }).sort({ level: -1 });
    res.json({ success: true, skills });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching skills' });
  }
});

// @route   POST /api/skills
// @desc    Add a new skill
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, level, category } = req.body;

    // Check if skill already exists for this user
    const skillExists = await Skill.findOne({ userId: req.user.id, name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (skillExists) {
      return res.status(400).json({ success: false, message: 'You have already added this skill' });
    }

    const skill = await Skill.create({
      userId: req.user.id,
      name,
      level,
      category
    });

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.status(201).json({ success: true, skill });
  } catch (error) {
    console.error('Create Skill Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error creating skill' });
  }
});

// @route   DELETE /api/skills/:id
// @desc    Delete a skill
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    // Ensure user owns skill
    if (skill.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await skill.deleteOne();

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.json({ success: true, message: 'Skill removed successfully' });
  } catch (error) {
    console.error('Delete Skill Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting skill' });
  }
});

module.exports = router;
