const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const { calculateCompletion } = require('../utils/profileCompletion');
const { upload, uploadFile } = require('../utils/cloudinary');

// @route   GET /api/projects
// @desc    Get logged-in student's projects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching projects' });
  }
});

// @route   POST /api/projects
// @desc    Add a new project
// @access  Private
router.post('/', protect, upload.single('screenshotFile'), async (req, res) => {
  try {
    const { title, description, githubUrl, liveDemoUrl, tags, aiGenerated } = req.body;

    let screenshotUrl = '';
    if (req.file) {
      screenshotUrl = await uploadFile(req.file);
    }

    // Parse tags (since forms send them as stringified array or comma-separated list)
    let parsedTags = [];
    if (tags) {
      parsedTags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const project = await Project.create({
      userId: req.user.id,
      title,
      description,
      screenshotUrl,
      githubUrl,
      liveDemoUrl,
      tags: parsedTags,
      aiGenerated: aiGenerated === 'true' || aiGenerated === true
    });

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.status(201).json({ success: true, project });
  } catch (error) {
    console.error('Create Project Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error creating project' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update a project
// @access  Private
router.put('/:id', protect, upload.single('screenshotFile'), async (req, res) => {
  try {
    let project = await Project.findById(req.id || req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Ensure user owns project
    if (project.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { title, description, githubUrl, liveDemoUrl, tags, aiGenerated } = req.body;

    let screenshotUrl = project.screenshotUrl;
    if (req.file) {
      screenshotUrl = await uploadFile(req.file);
    }

    let parsedTags = project.tags;
    if (tags) {
      parsedTags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    project.title = title !== undefined ? title : project.title;
    project.description = description !== undefined ? description : project.description;
    project.githubUrl = githubUrl !== undefined ? githubUrl : project.githubUrl;
    project.liveDemoUrl = liveDemoUrl !== undefined ? liveDemoUrl : project.liveDemoUrl;
    project.tags = parsedTags;
    project.screenshotUrl = screenshotUrl;
    project.aiGenerated = aiGenerated !== undefined ? (aiGenerated === 'true' || aiGenerated === true) : project.aiGenerated;

    await project.save();
    res.json({ success: true, project });
  } catch (error) {
    console.error('Update Project Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating project' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete a project
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Ensure user owns project
    if (project.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await project.deleteOne();

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.json({ success: true, message: 'Project removed successfully' });
  } catch (error) {
    console.error('Delete Project Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting project' });
  }
});

module.exports = router;
