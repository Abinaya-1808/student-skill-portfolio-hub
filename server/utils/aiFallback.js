const { GoogleGenerativeAI } = require('@google/generative-ai');

// Check if Gemini is configured
const isGeminiConfigured = !!process.env.GEMINI_API_KEY;
let genAI = null;
if (isGeminiConfigured) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log('Google Gemini AI initialized.');
} else {
  console.log('Google Gemini API key missing in .env. Falling back to simulated AI engines.');
}

// 1. Generate Project Description
const generateProjectDesc = async (title, tags) => {
  const prompt = `Write a professional, impact-driven description for a software project titled "${title}" using technologies: ${tags.join(', ')}. Keep it to a single paragraph (3-4 sentences), highlighting problem solved, architecture, and value. Do not use markdown styling.`;

  if (isGeminiConfigured && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      console.error('Gemini Project Description generation failed:', err);
      // Fallback to local generator on error
    }
  }

  // Simulated AI Generator
  const sentences = [
    `Developed ${title}, a production-ready application leveraging ${tags.slice(0, 3).join(', ')} to deliver a high-performance user experience.`,
    `Integrated core features using ${tags.includes('React') ? 'component-driven frontend models' : 'structured modern engineering standards'} and optimized performance for concurrent users.`,
    `Solved common student/developer bottlenecks by implementing seamless database connectivity, responsive interfaces, and secure user states.`,
    `Utilized ${tags.slice(-2).join(' and ') || 'modern libraries'} to build standard modular structures, resulting in clean, deployment-ready code.`
  ];
  return sentences.join(' ');
};

// 2. Generate Resume Suggestions
const generateResumeSuggestions = async (profileData) => {
  const { user, projectsCount, certificatesCount, skillsCount, achievementsCount, resumeCompletion } = profileData;

  const prompt = `Review this student portfolio dashboard data and give 3 short, actionable, bulleted tips to improve their resume/portfolio:
  - Student Bio: "${user.bio || 'Not provided'}"
  - Total Projects: ${projectsCount}
  - Total Certificates: ${certificatesCount}
  - Total Skills: ${skillsCount}
  - Total Achievements: ${achievementsCount}
  - Profile Completion: ${resumeCompletion}%
  Keep suggestions professional, brief, and constructive. Format as a clean text array, e.g. ["Tip 1", "Tip 2", "Tip 3"].`;

  if (isGeminiConfigured && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Try to parse tips from JSON array or split by lines
      const parsedTips = text
        .split('\n')
        .map(t => t.replace(/^[-*•\d\.\s\["']+|["'\]]+$/g, '').trim())
        .filter(t => t.length > 5)
        .slice(0, 3);
      if (parsedTips.length > 0) return parsedTips;
    } catch (err) {
      console.error('Gemini Resume Suggestions failed:', err);
    }
  }

  // Simulated Resume Reviewer
  const tips = [];
  if (resumeCompletion < 50) {
    tips.push("Complete your profile by adding your contact details, bio, and setting up social/GitHub links to make it professional.");
  }
  if (projectsCount < 2) {
    tips.push("Add at least 2-3 detailed projects to your portfolio, highlighting different frontend and backend technologies.");
  } else {
    tips.push("Enhance project items by adding active Live Demo links and structured GitHub repositories to prove deployment readiness.");
  }
  if (skillsCount < 5) {
    tips.push("Expand your tech stack by adding core skills (e.g. Database Management, Testing, CSS frameworks) with correct level badges.");
  } else {
    tips.push("Highlight advanced-level skills prominently at the top of your resume template to pass ATS matching filters.");
  }
  if (certificatesCount === 0) {
    tips.push("Acquire and add technical certifications (e.g., AWS, freeCodeCamp, Coursera) to demonstrate continuous self-learning.");
  }
  if (achievementsCount === 0) {
    tips.push("Add competitive programming achievements, hackathon participation, or academic milestones to stand out to recruiters.");
  }

  // Ensure we return exactly 3 tips
  while (tips.length < 3) {
    tips.push("Format your resume using the ATS-friendly Classic template for optimal scanning by corporate HR parsers.");
  }
  return tips.slice(0, 3);
};

// 3. Skill Gap Analysis
const generateSkillGapAnalysis = async (skills, targetRole) => {
  const skillNames = skills.map(s => s.name.toLowerCase());
  const role = targetRole || 'Full Stack Developer';

  const prompt = `Analyze this list of current skills for a student aiming to be a "${role}":
  Current skills: ${skills.map(s => `${s.name} (${s.level})`).join(', ')}.
  Provide a JSON object containing:
  1. "missingSkills": Array of 3-4 highly demanded skills for this role they do not have.
  2. "recommendations": Array of 3 concrete learning actions or certifications.
  Ensure the response is ONLY valid JSON.`;

  if (isGeminiConfigured && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Parse JSON from output
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonStr = text.substring(jsonStart, jsonEnd + 1);
        return JSON.parse(jsonStr);
      }
    } catch (err) {
      console.error('Gemini Skill Gap Analysis failed:', err);
    }
  }

  // Simulated Skill Gap Analyzer
  const roleRequirements = {
    'Frontend Developer': {
      req: ['react', 'tailwind css', 'typescript', 'next.js', 'sass', 'redux', 'jest', 'git'],
      missingDefault: ['TypeScript', 'Next.js Framework', 'State Management (Redux/Zustand)', 'Frontend Testing (Jest/Cypress)']
    },
    'Backend Developer': {
      req: ['node.js', 'express.js', 'mongodb', 'postgresql', 'docker', 'redis', 'graphql', 'aws', 'rest apis'],
      missingDefault: ['Docker Containerization', 'PostgreSQL / SQL Databases', 'RESTful API Security (OAuth/JWT)', 'Redis Caching']
    },
    'Full Stack Developer': {
      req: ['react', 'node.js', 'express.js', 'mongodb', 'tailwind css', 'typescript', 'docker', 'next.js', 'git'],
      missingDefault: ['TypeScript', 'Docker Containers', 'Next.js SSR', 'Database Optimization & Indexing']
    },
    'Data Scientist': {
      req: ['python', 'pandas', 'numpy', 'scikit-learn', 'sql', 'tableau', 'machine learning', 'tensorFlow'],
      missingDefault: ['Machine Learning (Scikit-Learn)', 'SQL Queries & Relational Databases', 'Deep Learning (TensorFlow/PyTorch)', 'Data Visualization (Tableau/PowerBI)']
    }
  };

  const selectedRole = roleRequirements[role] || roleRequirements['Full Stack Developer'];
  const missing = [];

  // Find missing requirements
  selectedRole.req.forEach((r, idx) => {
    if (!skillNames.includes(r)) {
      // Find the corresponding user-friendly name
      const friendlyName = selectedRole.missingDefault[idx] || r.toUpperCase();
      if (!missing.includes(friendlyName)) {
        missing.push(friendlyName);
      }
    }
  });

  // Fallback missing if array is empty
  if (missing.length === 0) {
    missing.push(...selectedRole.missingDefault);
  }

  const recommendations = [
    `Enroll in a structured bootcamp or online specialization for ${missing[0] || 'System Architecture'}.`,
    `Build a personal hands-on application highlighting ${missing[1] || 'advanced data pipelines'} and publish it on GitHub.`,
    `Earn a verified cloud or developer certification (e.g. AWS Certified Cloud Practitioner, Mongo University).`
  ];

  return {
    missingSkills: missing.slice(0, 4),
    recommendations: recommendations
  };
};

module.exports = {
  generateProjectDesc,
  generateResumeSuggestions,
  generateSkillGapAnalysis
};
