const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const { protect } = require('../middleware/auth');
const { calculateCompletion } = require('../utils/profileCompletion');
const { upload, uploadFile } = require('../utils/cloudinary');

// @route   GET /api/certificates
// @desc    Get logged-in student's certificates
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const certificates = await Certificate.find({ userId: req.user.id }).sort({ completionDate: -1 });
    res.json({ success: true, certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching certificates' });
  }
});

// @route   POST /api/certificates
// @desc    Add a new certificate
// @access  Private
router.post('/', protect, upload.single('certificateFile'), async (req, res) => {
  try {
    const { title, issuer, completionDate, credentialId, credentialUrl, category } = req.body;

    let fileUrl = '';
    if (req.file) {
      fileUrl = await uploadFile(req.file);
    }

    const certificate = await Certificate.create({
      userId: req.user.id,
      title,
      issuer,
      completionDate,
      credentialId,
      credentialUrl,
      category,
      fileUrl
    });

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.status(201).json({ success: true, certificate });
  } catch (error) {
    console.error('Create Certificate Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error creating certificate' });
  }
});

// @route   PUT /api/certificates/:id
// @desc    Update a certificate
// @access  Private
router.put('/:id', protect, upload.single('certificateFile'), async (req, res) => {
  try {
    let certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    // Ensure user owns certificate
    if (certificate.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { title, issuer, completionDate, credentialId, credentialUrl, category } = req.body;

    let fileUrl = certificate.fileUrl;
    if (req.file) {
      fileUrl = await uploadFile(req.file);
    }

    certificate.title = title !== undefined ? title : certificate.title;
    certificate.issuer = issuer !== undefined ? issuer : certificate.issuer;
    certificate.completionDate = completionDate !== undefined ? completionDate : certificate.completionDate;
    certificate.credentialId = credentialId !== undefined ? credentialId : certificate.credentialId;
    certificate.credentialUrl = credentialUrl !== undefined ? credentialUrl : certificate.credentialUrl;
    certificate.category = category !== undefined ? category : certificate.category;
    certificate.fileUrl = fileUrl;

    await certificate.save();
    res.json({ success: true, certificate });
  } catch (error) {
    console.error('Update Certificate Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating certificate' });
  }
});

// @route   DELETE /api/certificates/:id
// @desc    Delete a certificate
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    // Ensure user owns certificate
    if (certificate.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await certificate.deleteOne();

    // Recalculate profile completion
    await calculateCompletion(req.user.id);

    res.json({ success: true, message: 'Certificate removed successfully' });
  } catch (error) {
    console.error('Delete Certificate Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting certificate' });
  }
});

module.exports = router;
