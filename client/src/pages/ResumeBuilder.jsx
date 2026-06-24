import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  Download, 
  Eye, 
  Layout, 
  Info,
  ExternalLink 
} from 'lucide-react';

const ResumeBuilder = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, token, getAuthHeaders } = useAuth();
  
  // Data states
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  // Resume states
  const [selectedTemplate, setSelectedTemplate] = useState('Classic');
  const [downloading, setDownloading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      const [resProj, resCert, resAch, resSkill] = await Promise.all([
        fetch('/api/projects', { headers }),
        fetch('/api/certificates', { headers }),
        fetch('/api/achievements', { headers }),
        fetch('/api/skills', { headers })
      ]);

      const [dataProj, dataCert, dataAch, dataSkill] = await Promise.all([
        resProj.json(),
        resCert.json(),
        resAch.json(),
        resSkill.json()
      ]);

      if (dataProj.success) setProjects(dataProj.projects);
      if (dataCert.success) setCertificates(dataCert.certificates);
      if (dataAch.success) setAchievements(dataAch.achievements);
      if (dataSkill.success) setSkills(dataSkill.skills);
    } catch (err) {
      console.error('Error fetching resume builder data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const response = await fetch('/api/resume/download', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${user.username}_resume.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        alert('Could not download PDF. Verify portfolio data exists.');
      }
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  // Group skills by category for preview
  const categorizedSkills = {};
  skills.forEach(s => {
    const cat = s.category || 'Other';
    if (!categorizedSkills[cat]) categorizedSkills[cat] = [];
    categorizedSkills[cat].push(s);
  });

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Resume Generator" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            
            {/* Header intro */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">ATS-Friendly Resume Builder</h2>
                <p className="text-xs text-slate-400">Generate, style, and download structured resumes ready for corporate HR systems.</p>
              </div>

              <button
                onClick={handleDownloadPdf}
                disabled={downloading || loading}
                className="gradient-btn flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md disabled:opacity-40"
              >
                {downloading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <Download size={18} />
                )}
                Download PDF Resume
              </button>
            </div>

            {/* Split screen: Left options, Right interactive A4 preview */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Left Selector Panel (1/4) */}
              <div className="lg:col-span-1 space-y-4">
                {/* Template picker */}
                <div className="glass-panel rounded-2xl p-5 border border-slate-200/50 dark:border-slate-850">
                  <h3 className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Select Template
                  </h3>

                  <div className="space-y-2.5">
                    {[
                      { id: 'Classic', name: 'Classic Executive', desc: 'Structured black & blue layout favored by corporate ATS scanners.' },
                      { id: 'Modern', name: 'Modern Minimalist', desc: 'A clean, typography-focused layout with a left sidebar.' },
                      { id: 'Creative', name: 'Creative Tech', desc: 'Vibrant highlight elements designed for developers and designers.' }
                    ].map(tpl => (
                      <button
                        key={tpl.id}
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                          selectedTemplate === tpl.id
                            ? 'border-blue-500 bg-blue-500/5 dark:bg-blue-500/10 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-900/40'
                        }`}
                      >
                        <span className="block font-bold text-xs text-slate-800 dark:text-slate-200">{tpl.name}</span>
                        <span className="block text-[10px] text-slate-400 mt-1 leading-normal">{tpl.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instructions */}
                <div className="glass-panel rounded-2xl p-5 border border-blue-900/20 bg-blue-950/5 flex items-start gap-2.5 text-[11px] text-blue-500 leading-normal">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold mb-0.5">Automated Syncing</h4>
                    <span>This resume is dynamically populated from your Projects, Skills, Certificates, and Achievements database tabs. Add or edit records to update layout instantly.</span>
                  </div>
                </div>
              </div>

              {/* Right Resume Preview Pane (3/4) */}
              <div className="lg:col-span-3">
                <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-850 p-1">
                  
                  {/* Top toolbar */}
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100/60 dark:bg-slate-900/40 border-b border-slate-200/50 dark:border-slate-800/40 text-xs text-slate-500 font-semibold">
                    <Eye size={14} />
                    <span>Real-time HTML Preview (A4 layout representation)</span>
                  </div>

                  {/* HTML mock representation of A4 page */}
                  {loading ? (
                    <div className="flex h-[70vh] items-center justify-center bg-white dark:bg-slate-900">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto bg-slate-200/60 dark:bg-slate-900/40 p-6 flex justify-center">
                      
                      <div 
                        className={`w-full max-w-[800px] min-h-[1000px] bg-white text-slate-900 p-8 shadow-xl relative transition-all duration-300 font-serif ${
                          selectedTemplate === 'Classic' ? 'border-t-8 border-blue-900' :
                          selectedTemplate === 'Modern' ? 'border-l-8 border-slate-800' :
                          'border-t-8 border-indigo-600'
                        }`}
                      >
                        
                        {/* Header details */}
                        <div className="text-center space-y-2 border-b border-slate-200 pb-4">
                          <h1 className="text-2xl font-bold font-sans text-slate-800 tracking-tight">
                            {user?.name || user?.username}
                          </h1>
                          
                          {user?.bio && (
                            <p className="text-xs text-slate-500 max-w-xl mx-auto italic font-sans">{user.bio}</p>
                          )}
                          
                          <div className="text-[11px] text-slate-500 font-sans flex flex-wrap justify-center gap-x-4 gap-y-1">
                            {user?.email && <span>{user.email}</span>}
                            {user?.contactNumber && <span>{user.contactNumber}</span>}
                            {user?.githubUrl && <span>GitHub: {user.githubUrl.replace(/^https?:\/\//, '')}</span>}
                            {user?.linkedinUrl && <span>LinkedIn: {user.linkedinUrl.replace(/^https?:\/\//, '')}</span>}
                          </div>
                        </div>

                        {/* Resume Body */}
                        <div className="space-y-6 mt-6 text-left">
                          
                          {/* SKILLS */}
                          {skills.length > 0 && (
                            <div className="space-y-2">
                              <h3 className={`text-xs font-bold font-sans uppercase tracking-wider ${
                                selectedTemplate === 'Classic' ? 'text-blue-900' :
                                selectedTemplate === 'Modern' ? 'text-slate-800' :
                                'text-indigo-600'
                              }`}>
                                Technical Skills
                              </h3>
                              <hr className="border-slate-200" />
                              <div className="grid grid-cols-1 gap-2 text-xs font-sans">
                                {Object.keys(categorizedSkills).map(cat => (
                                  <div key={cat} className="flex gap-2 leading-relaxed">
                                    <span className="font-bold min-w-[100px] text-slate-700">{cat}:</span>
                                    <span className="text-slate-600">
                                      {categorizedSkills[cat].map(s => `${s.name} (${s.level})`).join(', ')}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* PROJECTS */}
                          {projects.length > 0 && (
                            <div className="space-y-3">
                              <h3 className={`text-xs font-bold font-sans uppercase tracking-wider ${
                                selectedTemplate === 'Classic' ? 'text-blue-900' :
                                selectedTemplate === 'Modern' ? 'text-slate-800' :
                                'text-indigo-600'
                              }`}>
                                Key Projects
                              </h3>
                              <hr className="border-slate-200" />
                              
                              <div className="space-y-4">
                                {projects.map(proj => (
                                  <div key={proj._id} className="space-y-1.5">
                                    <div className="flex justify-between items-center">
                                      <h4 className="font-bold text-xs font-sans text-slate-800">{proj.title}</h4>
                                      <div className="text-[10px] text-slate-400 font-sans flex gap-2">
                                        {proj.githubUrl && <span>GitHub</span>}
                                        {proj.liveDemoUrl && <span>Demo</span>}
                                      </div>
                                    </div>
                                    {proj.tags && (
                                      <div className="text-[10px] text-slate-400 italic">
                                        Technologies: {proj.tags.join(', ')}
                                      </div>
                                    )}
                                    <p className="text-xs text-slate-600 leading-normal">{proj.description}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* ACHIEVEMENTS */}
                          {achievements.length > 0 && (
                            <div className="space-y-3">
                              <h3 className={`text-xs font-bold font-sans uppercase tracking-wider ${
                                selectedTemplate === 'Classic' ? 'text-blue-900' :
                                selectedTemplate === 'Modern' ? 'text-slate-800' :
                                'text-indigo-600'
                              }`}>
                                Achievements & Experience
                              </h3>
                              <hr className="border-slate-200" />

                              <div className="space-y-3">
                                {achievements.map(ach => (
                                  <div key={ach._id} className="space-y-1">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <h4 className="font-bold text-xs font-sans text-slate-800">{ach.title}</h4>
                                        <span className="text-[10px] font-sans text-slate-400">{ach.issuer}</span>
                                      </div>
                                      <span className="text-[10px] font-sans text-slate-400 shrink-0">
                                        {new Date(ach.date).toLocaleDateString('en-US', {
                                          month: 'short',
                                          year: 'numeric'
                                        })}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-650 leading-normal">{ach.description}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* CERTIFICATIONS */}
                          {certificates.length > 0 && (
                            <div className="space-y-2">
                              <h3 className={`text-xs font-bold font-sans uppercase tracking-wider ${
                                selectedTemplate === 'Classic' ? 'text-blue-900' :
                                selectedTemplate === 'Modern' ? 'text-slate-800' :
                                'text-indigo-600'
                              }`}>
                                Certifications
                              </h3>
                              <hr className="border-slate-200" />

                              <ul className="list-disc list-inside text-xs space-y-1 font-sans text-slate-600">
                                {certificates.map(cert => (
                                  <li key={cert._id} className="leading-relaxed">
                                    <span className="font-bold text-slate-750">{cert.title}</span> — {cert.issuer} ({
                                      new Date(cert.completionDate).toLocaleDateString('en-US', {
                                        month: 'short',
                                        year: 'numeric'
                                      })
                                    })
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        </div>

                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ResumeBuilder;
