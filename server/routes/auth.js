const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { calculateCompletion } = require('../utils/profileCompletion');
const { upload, uploadFile } = require('../utils/cloudinary');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretportfoliohubkey12345', {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new student
// @access  Public
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Username or email already exists' });
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        success: true,
        token: generateToken(user._id),
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          resumeCompletionPercentage: user.resumeCompletionPercentage
        }
      });
    }
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during registration' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate student & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check for user email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        bio: user.bio,
        resumeCompletionPercentage: user.resumeCompletionPercentage
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user details
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching user details' });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update student profile details (includes avatar upload)
// @access  Private
router.put('/profile', protect, upload.single('avatarFile'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, bio, contactNumber, githubUrl, linkedinUrl, websiteUrl, templatePreference } = req.body;

    // Handle avatar upload if file is sent
    let avatarUrl = user.avatar;
    if (req.file) {
      avatarUrl = await uploadFile(req.file);
    }

    // Update fields
    user.name = name !== undefined ? name : user.name;
    user.bio = bio !== undefined ? bio : user.bio;
    user.contactNumber = contactNumber !== undefined ? contactNumber : user.contactNumber;
    user.githubUrl = githubUrl !== undefined ? githubUrl : user.githubUrl;
    user.linkedinUrl = linkedinUrl !== undefined ? linkedinUrl : user.linkedinUrl;
    user.websiteUrl = websiteUrl !== undefined ? websiteUrl : user.websiteUrl;
    user.templatePreference = templatePreference !== undefined ? templatePreference : user.templatePreference;
    user.avatar = avatarUrl;

    await user.save();

    // Recalculate portfolio completion percentage
    const newCompletion = await calculateCompletion(user._id);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        bio: user.bio,
        contactNumber: user.contactNumber,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        websiteUrl: user.websiteUrl,
        templatePreference: user.templatePreference,
        resumeCompletionPercentage: newCompletion
      }
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating profile' });
  }
});

module.exports = router;
