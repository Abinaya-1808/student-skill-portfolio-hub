const User = require('../models/User');
const Project = require('../models/Project');
const Certificate = require('../models/Certificate');
const Achievement = require('../models/Achievement');
const Skill = require('../models/Skill');

const calculateCompletion = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return 0;

    let score = 0;
    
    // Check user profile details (each counts for 10%, max 60%)
    if (user.name && user.name.trim() !== '') score += 10;
    if (user.bio && user.bio.trim() !== '') score += 10;
    if (user.contactNumber && user.contactNumber.trim() !== '') score += 10;
    if (user.githubUrl && user.githubUrl.trim() !== '') score += 10;
    if (user.linkedinUrl && user.linkedinUrl.trim() !== '') score += 10;
    if (user.avatar && user.avatar.trim() !== '') score += 10;

    // Check collections (each counts for 10% if at least one exists, max 40%)
    const projectCount = await Project.countDocuments({ userId });
    if (projectCount > 0) score += 10;

    const certificateCount = await Certificate.countDocuments({ userId });
    if (certificateCount > 0) score += 10;

    const achievementCount = await Achievement.countDocuments({ userId });
    if (achievementCount > 0) score += 10;

    const skillCount = await Skill.countDocuments({ userId });
    if (skillCount > 0) score += 10;

    // Save score to user document
    user.resumeCompletionPercentage = score;
    await user.save();

    return score;
  } catch (error) {
    console.error('Error calculating resume completion:', error);
    return 0;
  }
};

module.exports = { calculateCompletion };
