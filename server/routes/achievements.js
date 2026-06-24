const express = require('express');
const router = express.Router();
const Achievement = require('../models/Achievement');
const { protect } = require('../middleware/auth');
const { calculateCompletion } = require('../utils/profileCompletion');

// @route   GET /api/achievements
// @desc    Get logged-in student's achievements
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const achievements = await Achievement.find({ userId: req.user.id }).sort({ date: -1 });
    res.json({ success: true, achievements });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching achievements' });
  }
});

// @route   POST /api/achievements
// @desc    Add a new achievement
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, type, description, date, issuer, link } = req.body;

    const achievement = await Achievement.create({
      userId: req.user.id,
      title,
      type,
      description,
      date,
      issuer,
      link
    });

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.status(201).json({ success: true, achievement });
  } catch (error) {
    console.error('Create Achievement Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error creating achievement' });
  }
});

// @route   PUT /api/achievements/:id
// @desc    Update an achievement
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let achievement = await Achievement.findById(req.params.id);
    if (!achievement) {
      return res.status(404).json({ success: false, message: 'Achievement not found' });
    }

    // Ensure user owns achievement
    if (achievement.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { title, type, description, date, issuer, link } = req.body;

    achievement.title = title !== undefined ? title : achievement.title;
    achievement.type = type !== undefined ? type : achievement.type;
    achievement.description = description !== undefined ? description : achievement.description;
    achievement.date = date !== undefined ? date : achievement.date;
    achievement.issuer = issuer !== undefined ? issuer : achievement.issuer;
    achievement.link = link !== undefined ? link : achievement.link;

    await achievement.save();
    res.json({ success: true, achievement });
  } catch (error) {
    console.error('Update Achievement Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating achievement' });
  }
});

// @route   DELETE /api/achievements/:id
// @desc    Delete an achievement
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id);
    if (!achievement) {
      return res.status(404).json({ success: false, message: 'Achievement not found' });
    }

    // Ensure user owns achievement
    if (achievement.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await achievement.deleteOne();

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.json({ success: true, message: 'Achievement removed successfully' });
  } catch (error) {
    console.error('Delete Achievement Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting achievement' });
  }
});

module.exports = router;
