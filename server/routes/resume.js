const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const User = require('../models/User');
const Project = require('../models/Project');
const Certificate = require('../models/Certificate');
const Achievement = require('../models/Achievement');
const Skill = require('../models/Skill');
const { protect } = require('../middleware/auth');

// Function to generate the PDF layout from data
const generatePdf = async (user, res) => {
  const userId = user._id;

  // Fetch all collections
  const projects = await Project.find({ userId }).sort({ createdAt: -1 });
  const certificates = await Certificate.find({ userId }).sort({ completionDate: -1 });
  const achievements = await Achievement.find({ userId }).sort({ date: -1 });
  const skills = await Skill.find({ userId });

  // Initialize PDF document
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 40, bottom: 40, left: 50, right: 50 },
    bufferPages: true
  });

  // Pipe to response
  doc.pipe(res);

  // Define styling constants
  const primaryColor = '#1e3a8a'; // Deep Navy
  const secondaryColor = '#475569'; // Slate Gray
  const darkColor = '#0f172a'; // Near Black
  const lightColor = '#f8fafc'; // Off White
  const dividerColor = '#cbd5e1'; // Light Gray

  // --- HEADER SECTION ---
  doc.fillColor(primaryColor)
     .fontSize(22)
     .font('Helvetica-Bold')
     .text((user.name || user.username).toUpperCase(), { align: 'center' });
  
  doc.moveDown(0.2);

  // Subtitle/Bio summary
  if (user.bio) {
    doc.fillColor(secondaryColor)
       .fontSize(10)
       .font('Helvetica-Oblique')
       .text(user.bio, { align: 'center', width: 495 });
    doc.moveDown(0.3);
  }

  // Contact & Social Details
  const contactParts = [];
  if (user.email) contactParts.push(user.email);
  if (user.contactNumber) contactParts.push(user.contactNumber);
  
  doc.fillColor(darkColor)
     .fontSize(9)
     .font('Helvetica')
     .text(contactParts.join('  |  '), { align: 'center' });

  // Links line
  const links = [];
  if (user.githubUrl) links.push(`GitHub: ${user.githubUrl.replace(/^https?:\/\//, '')}`);
  if (user.linkedinUrl) links.push(`LinkedIn: ${user.linkedinUrl.replace(/^https?:\/\//, '')}`);
  if (user.websiteUrl) links.push(`Portfolio: ${user.websiteUrl.replace(/^https?:\/\//, '')}`);
  
  if (links.length > 0) {
    doc.moveDown(0.2);
    doc.fillColor(primaryColor)
       .fontSize(8.5)
       .text(links.join('   •   '), { align: 'center' });
  }

  doc.moveDown(0.8);

  // Helper function to draw a section header
  const drawSectionHeader = (title) => {
    const y = doc.y;
    doc.strokeColor(dividerColor)
       .lineWidth(1)
       .moveTo(50, y)
       .lineTo(545, y)
       .stroke();
    
    doc.moveDown(0.2);
    doc.fillColor(primaryColor)
       .fontSize(12)
       .font('Helvetica-Bold')
       .text(title.toUpperCase());
    
    doc.moveDown(0.4);
  };

  // --- SKILLS SECTION ---
  if (skills.length > 0) {
    drawSectionHeader('Technical Skills');
    
    // Group skills by category
    const categorizedSkills = {};
    skills.forEach(s => {
      const cat = s.category || 'Other';
      if (!categorizedSkills[cat]) categorizedSkills[cat] = [];
      categorizedSkills[cat].push(`${s.name} (${s.level})`);
    });

    doc.font('Helvetica').fontSize(9.5);
    Object.keys(categorizedSkills).forEach(category => {
      const skillsStr = categorizedSkills[category].join(', ');
      doc.fillColor(darkColor)
         .font('Helvetica-Bold')
         .text(`${category}: `, { livelihood: true, continued: true })
         .font('Helvetica')
         .fillColor(secondaryColor)
         .text(skillsStr);
      doc.moveDown(0.3);
    });
    
    doc.moveDown(0.5);
  }

  // --- PROJECTS SECTION ---
  if (projects.length > 0) {
    drawSectionHeader('Key Projects');

    projects.forEach(project => {
      // Avoid page overflow by checking remaining space
      if (doc.y > 700) doc.addPage();

      // Title & Links
      const titleY = doc.y;
      doc.fillColor(darkColor)
         .fontSize(11)
         .font('Helvetica-Bold')
         .text(project.title);

      // Links on the right side of the same line
      const projectLinks = [];
      if (project.githubUrl) projectLinks.push('GitHub');
      if (project.liveDemoUrl) projectLinks.push('Demo');
      if (projectLinks.length > 0) {
        doc.fillColor(primaryColor)
           .fontSize(8.5)
           .font('Helvetica')
           .text(projectLinks.join(' | '), 350, titleY, { align: 'right', width: 195 });
      }

      // Tech Stack
      doc.x = 50; // Reset X position
      if (project.tags && project.tags.length > 0) {
        doc.moveDown(0.1);
        doc.fillColor(secondaryColor)
           .fontSize(8.5)
           .font('Helvetica-Bold')
           .text(`Technologies: ${project.tags.join(', ')}`);
      }

      // Description
      doc.moveDown(0.25);
      doc.fillColor(darkColor)
         .fontSize(9.5)
         .font('Helvetica')
         .text(project.description, { width: 495, align: 'justify' });
      
      doc.moveDown(0.6);
    });
  }

  // --- ACHIEVEMENTS SECTION ---
  if (achievements.length > 0) {
    if (doc.y > 680) doc.addPage();
    drawSectionHeader('Achievements & Experience');

    achievements.forEach(ach => {
      if (doc.y > 720) doc.addPage();

      const achY = doc.y;
      doc.fillColor(darkColor)
         .fontSize(10.5)
         .font('Helvetica-Bold')
         .text(ach.title);
      
      // Date on the right
      const formattedDate = new Date(ach.date).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
      doc.fillColor(secondaryColor)
         .fontSize(9)
         .font('Helvetica')
         .text(`${ach.type}  |  ${formattedDate}`, 350, achY, { align: 'right', width: 195 });

      doc.x = 50; // Reset X
      doc.moveDown(0.1);

      if (ach.issuer) {
        doc.fillColor(secondaryColor)
           .fontSize(8.5)
           .font('Helvetica-Oblique')
           .text(`Organization: ${ach.issuer}`);
      }

      doc.moveDown(0.2);
      doc.fillColor(darkColor)
         .fontSize(9.5)
         .font('Helvetica')
         .text(ach.description, { width: 495 });

      doc.moveDown(0.5);
    });
  }

  // --- CERTIFICATIONS SECTION ---
  if (certificates.length > 0) {
    if (doc.y > 680) doc.addPage();
    drawSectionHeader('Certifications');

    certificates.forEach(cert => {
      if (doc.y > 740) doc.addPage();

      const certY = doc.y;
      doc.fillColor(darkColor)
         .fontSize(10)
         .font('Helvetica-Bold')
         .text(cert.title);

      const formattedDate = new Date(cert.completionDate).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
      
      doc.fillColor(secondaryColor)
         .fontSize(9)
         .font('Helvetica')
         .text(`${cert.issuer} (${formattedDate})`, 300, certY, { align: 'right', width: 245 });

      doc.x = 50; // Reset X
      doc.moveDown(0.4);
    });
  }

  // Finalize PDF
  doc.end();
};

// @route   GET /api/resume/download
// @desc    Download logged-in user's resume PDF
// @access  Private
router.get('/download', protect, async (req, res) => {
  try {
    const user = req.user;
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${user.username}_resume.pdf`);

    await generatePdf(user, res);
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ success: false, message: 'Could not generate resume PDF' });
  }
});

// @route   GET /api/resume/download/public/:username
// @desc    Download a public user's resume PDF (For recruiters)
// @access  Public
router.get('/download/public/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${user.username}_resume.pdf`);

    await generatePdf(user, res);
  } catch (error) {
    console.error('Error generating public PDF:', error);
    res.status(500).json({ success: false, message: 'Could not generate resume PDF' });
  }
});

module.exports = router;
