import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Globe, 
  Mail, 
  Phone, 
  Download, 
  Award, 
  Trophy, 
  Briefcase, 
  ExternalLink,
  Code,
  FolderGit,
  Moon,
  Sun,
  GraduationCap
} from 'lucide-react';

const Github = (props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className={props.className} style={{ display: 'inline-block', verticalAlign: 'middle', ...props.style }}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const Linkedin = (props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className={props.className} style={{ display: 'inline-block', verticalAlign: 'middle', ...props.style }}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

const PublicPortfolio = () => {
  const { username } = useParams();
  
  // States
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(true);

  // Load theme preference locally
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const fetchPublicData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/portfolio/${username}`);
        const result = await response.json();
        if (result.success) {
          setData(result.data);
        } else {
          setError(result.message || 'Portfolio not found');
        }
      } catch (err) {
        setError('Could not connect to database services.');
      } finally {
        setLoading(false);
      }
    };
    fetchPublicData();
  }, [username]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Loading Student Portfolio...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-950 text-white px-4 text-center space-y-4">
        <div className="h-16 w-16 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full flex items-center justify-center text-2xl font-bold">!</div>
        <h2 className="text-xl font-extrabold tracking-tight">404 - Portfolio Not Found</h2>
        <p className="text-slate-400 max-w-md text-sm leading-relaxed">
          The requested student portfolio username <strong className="text-white">@{username}</strong> is not registered, or has not completed their public setup yet.
        </p>
      </div>
    );
  }

  const { user, projects, certificates, achievements, skills } = data;

  // Group skills by category
  const skillsByCategory = {};
  skills.forEach(s => {
    const cat = s.category || 'Other';
    if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
    skillsByCategory[cat].push(s);
  });

  const getLevelColor = (level) => {
    switch (level) {
      case 'Beginner':
        return 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400';
      case 'Intermediate':
        return 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400';
      case 'Advanced':
        return 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400';
      default:
        return 'bg-slate-500/10 text-slate-600';
    }
  };

  const handleDownloadPublicResume = () => {
    window.open(`/api/resume/download/public/${username}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-blue-500 selection:text-white pb-16">
      
      {/* Mini Nav Bar */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/55 dark:border-slate-900/60 transition-colors">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center font-bold text-xs text-white">S</div>
            <span className="font-bold text-sm tracking-wide">SkillHub</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              onClick={handleDownloadPublicResume}
              className="gradient-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
            >
              <Download size={13} />
              PDF Resume
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden py-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200/50 dark:border-slate-900 transition-colors">
        <div className="absolute top-[-30%] left-[-10%] h-[400px] w-[400px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-[100px]"></div>
        
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10 animate-fade-in">
          {/* Avatar frame */}
          <div className="h-28 w-28 md:h-32 md:w-32 rounded-full border-4 border-blue-500/15 flex items-center justify-center font-bold text-4xl text-blue-500 bg-blue-500/5 overflow-hidden shadow-xl shadow-slate-100 dark:shadow-none shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              (user.name || user.username)[0].toUpperCase()
            )}
          </div>

          {/* Details */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
                {user.name || user.username}
              </h1>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-500/20 px-2.5 py-1 rounded-md">
                @{user.username}
              </span>
            </div>

            {user.bio && (
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-sans max-w-xl">
                {user.bio}
              </p>
            )}

            {/* Social / Contact Links */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              {user.email && (
                <a href={`mailto:${user.email}`} className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-500 transition-colors">
                  <Mail size={14} />
                  <span>Email</span>
                </a>
              )}
              {user.contactNumber && (
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Phone size={14} />
                  <span>{user.contactNumber}</span>
                </div>
              )}
              {user.githubUrl && (
                <a href={user.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-500 transition-colors">
                  <Github size={14} />
                  <span>GitHub</span>
                </a>
              )}
              {user.linkedinUrl && (
                <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-500 transition-colors">
                  <Linkedin size={14} />
                  <span>LinkedIn</span>
                </a>
              )}
              {user.websiteUrl && (
                <a href={user.websiteUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-500 transition-colors">
                  <Globe size={14} />
                  <span>Website</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main content sections layout */}
      <main className="max-w-4xl mx-auto px-6 py-12 space-y-12">
        
        {/* SKILLS */}
        {skills.length > 0 && (
          <section className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 border-b border-slate-200/60 dark:border-slate-900 pb-2">
              <Code size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Technical Expertise</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(skillsByCategory).map((category) => (
                <div key={category} className="glass-panel p-5 rounded-2xl">
                  <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {skillsByCategory[category].map((skill) => (
                      <div key={skill._id} className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/35 dark:border-slate-800/40 px-3 py-1.5 rounded-xl text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{skill.name}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${getLevelColor(skill.level)}`}>
                          {skill.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PROJECTS */}
        {projects.length > 0 && (
          <section className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 border-b border-slate-200/60 dark:border-slate-900 pb-2">
              <FolderGit size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Key Projects</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {projects.map((project) => (
                <div key={project._id} className="glass-panel rounded-2xl overflow-hidden flex flex-col h-full hover:shadow-lg transition-all duration-300">
                  {/* Image */}
                  <div className="h-40 bg-slate-100 dark:bg-slate-900 flex items-center justify-center border-b border-slate-200/20 dark:border-slate-800/20">
                    {project.screenshotUrl ? (
                      <img src={project.screenshotUrl} alt={project.title} className="w-full h-full object-cover" />
                    ) : (
                      <FolderGit size={24} className="text-slate-400" />
                    )}
                  </div>
                  
                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-bold text-sm text-slate-800 dark:text-white line-clamp-1">{project.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">{project.description}</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-900">
                      <div className="flex flex-wrap gap-1">
                        {project.tags && project.tags.map((tag, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-450">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                            <Github size={13} />
                            Code
                          </a>
                        )}
                        {project.liveDemoUrl && (
                          <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                            <ExternalLink size={13} />
                            Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ACHIEVEMENTS */}
        {achievements.length > 0 && (
          <section className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 border-b border-slate-200/60 dark:border-slate-900 pb-2">
              <Trophy size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Achievements & Experience</h2>
            </div>

            <div className="space-y-4">
              {achievements.map((ach) => (
                <div key={ach._id} className="glass-panel p-5 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                    {ach.type === 'Internship' ? <Briefcase size={16} /> : <Trophy size={16} />}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white">{ach.title}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                          {ach.type}
                        </span>
                      </div>
                      
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {new Date(ach.date).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400">{ach.issuer}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed pt-1">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATES */}
        {certificates.length > 0 && (
          <section className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 border-b border-slate-200/60 dark:border-slate-900 pb-2">
              <Award size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Verified Certifications</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <div key={cert._id} className="glass-panel p-4 rounded-xl flex items-center justify-between border-l-2 border-emerald-500">
                  <div className="space-y-1 pr-4">
                    <h3 className="font-bold text-xs text-slate-800 dark:text-white line-clamp-1">{cert.title}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold">{cert.issuer} ({
                      new Date(cert.completionDate).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric'
                      })
                    })</p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    {cert.fileUrl && (
                      <a href={cert.fileUrl} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-blue-500 hover:underline">
                        File
                      </a>
                    )}
                    {cert.credentialUrl && (
                      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-blue-500 hover:underline">
                        Verify
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      {/* Recruiter Footnote banner */}
      <footer className="max-w-4xl mx-auto px-6 text-center text-[10px] text-slate-500 dark:text-slate-650 border-t border-slate-250/20 pt-6 mt-12">
        <span>Verified Portfolio by SkillHub System. Registered student id: {user._id}. Data compiled dynamically.</span>
      </footer>

    </div>
  );
};

export default PublicPortfolio;
