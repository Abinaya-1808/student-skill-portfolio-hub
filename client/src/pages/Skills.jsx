import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Cpu, 
  ChevronRight, 
  HelpCircle, 
  Lightbulb 
} from 'lucide-react';

const Skills = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, getAuthHeaders } = useAuth();
  
  // Skills states
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Add Skill Form States
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newSkillCategory, setNewSkillCategory] = useState('Frontend');
  const [errorMessage, setErrorMessage] = useState('');
  const [adding, setAdding] = useState(false);

  // Skill Gap Analysis States
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/skills', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setSkills(data.skills);
      }
    } catch (err) {
      console.error('Error fetching skills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, [token]);

  // Run initial default analysis when skills list is fetched
  useEffect(() => {
    if (skills.length > 0 && !analysisResult) {
      triggerSkillGapAnalysis();
    }
  }, [skills]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!newSkillName.trim()) {
      setErrorMessage('Skill name is required');
      return;
    }

    setAdding(true);
    try {
      const response = await fetch('/api/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          name: newSkillName.trim(),
          level: newSkillLevel,
          category: newSkillCategory
        })
      });

      const data = await response.json();
      if (data.success) {
        setNewSkillName('');
        fetchSkills();
        // Clear old analysis so it prompts re-run
        setAnalysisResult(null);
      } else {
        setErrorMessage(data.message || 'Failed to add skill');
      }
    } catch (err) {
      setErrorMessage('Could not add skill.');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      const response = await fetch(`/api/skills/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        fetchSkills();
        setAnalysisResult(null);
      }
    } catch (err) {
      console.error('Delete skill failed:', err);
    }
  };

  const triggerSkillGapAnalysis = async () => {
    setAnalyzing(true);
    try {
      const response = await fetch('/api/ai/skill-gap-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ targetRole })
      });
      const data = await response.json();
      if (data.success) {
        setAnalysisResult(data.analysis);
      }
    } catch (err) {
      console.error('Error running skill gap analysis:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Helper level coloring
  const getLevelBadgeStyle = (level) => {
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

  // Group skills by category
  const skillsByCategory = {};
  skills.forEach(skill => {
    const cat = skill.category || 'Other';
    if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
    skillsByCategory[cat].push(skill);
  });

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Skills Profile" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {/* Top info */}
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Technical Skills Hub</h2>
              <p className="text-xs text-slate-400 font-medium">Add programming languages, frameworks, or databases, and track gaps against target roles.</p>
            </div>

            {/* Split page: Left Form/List, Right AI Gap Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column (2/3): Skill Addition and Listing */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Add Skill Panel */}
                <div className="glass-panel rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/40">
                  <h3 className="font-extrabold text-sm text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Add Technical Skill
                  </h3>
                  
                  <form onSubmit={handleAddSkill} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Skill Name
                      </label>
                      <input
                        type="text"
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="React, Docker, Python..."
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Level
                      </label>
                      <select
                        value={newSkillLevel}
                        onChange={(e) => setNewSkillLevel(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {['Beginner', 'Intermediate', 'Advanced'].map(l => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Category
                      </label>
                      <select
                        value={newSkillCategory}
                        onChange={(e) => setNewSkillCategory(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {['Frontend', 'Backend', 'Mobile', 'DevOps', 'Data Science', 'Other'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4 flex items-center justify-between mt-2">
                      <span className="text-xs text-rose-500 font-semibold">{errorMessage}</span>
                      <button
                        type="submit"
                        disabled={adding}
                        className="gradient-btn px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ml-auto"
                      >
                        {adding && <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent"></div>}
                        <Plus size={14} />
                        Add Skill
                      </button>
                    </div>
                  </form>
                </div>

                {/* Categorized Skills Grid */}
                {loading ? (
                  <div className="flex h-40 items-center justify-center">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                  </div>
                ) : skills.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-2.5 border border-dashed border-slate-200 dark:border-slate-850">
                    <Cpu className="text-slate-400" size={32} />
                    <h3 className="font-bold text-sm text-slate-700 dark:text-slate-250">No Skills Logged</h3>
                    <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                      Add languages and development tools to build your database and trigger the skill gap analysis algorithms.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.keys(skillsByCategory).map((category) => (
                      <div key={category} className="glass-panel rounded-2xl p-5">
                        <h4 className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                          {category}
                        </h4>
                        
                        <div className="flex flex-wrap gap-2.5">
                          {skillsByCategory[category].map((skill) => (
                            <div 
                              key={skill._id} 
                              className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 pl-3.5 pr-2 py-1.5 rounded-xl text-xs"
                            >
                              <span className="font-bold text-slate-700 dark:text-slate-200">{skill.name}</span>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold ${getLevelBadgeStyle(skill.level)}`}>
                                {skill.level}
                              </span>
                              <button
                                onClick={() => handleDeleteSkill(skill._id)}
                                className="text-slate-400 hover:text-rose-500 rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ml-1"
                                title={`Delete ${skill.name}`}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column (1/3): AI Skill Gap Analysis */}
              <div className="space-y-6">
                <div className="glass-panel rounded-2xl p-5 border border-blue-500/10 relative overflow-hidden flex flex-col justify-between h-full">
                  <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-blue-500/5 blur-3xl"></div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <Sparkles size={18} />
                      <h3 className="font-bold text-sm uppercase tracking-wider">AI Skill Gap Analyzer</h3>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Select your target professional career role and let the AI analyzer parse your logged skills to identify key tools you are missing.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Target Career Path
                        </label>
                        <select
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2 px-3 text-xs text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none"
                        >
                          {['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist'].map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={triggerSkillGapAnalysis}
                        disabled={analyzing || skills.length === 0}
                        className="gradient-btn w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        {analyzing ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        ) : (
                          <>
                            <Sparkles size={14} />
                            Run Gap Analysis
                          </>
                        )}
                      </button>
                    </div>

                    {/* Renders analysis results */}
                    {analyzing ? (
                      <div className="flex flex-col items-center justify-center py-12 gap-2">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                        <span className="text-xs text-slate-400">Comparing skill matrices...</span>
                      </div>
                    ) : analysisResult ? (
                      <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {/* Missing skills tags */}
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <ChevronRight size={12} className="text-rose-500" />
                            Missing High-Demand Skills
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.missingSkills.map((ms, idx) => (
                              <span 
                                key={idx} 
                                className="px-2 py-1 rounded bg-rose-500/10 text-rose-500 dark:bg-rose-500/20 text-[10px] font-bold"
                              >
                                {ms}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Suggestions list */}
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <Lightbulb size={12} className="text-amber-500" />
                            Actionable Recommendations
                          </h4>
                          <ul className="space-y-2">
                            {analysisResult.recommendations.map((rec, idx) => (
                              <li key={idx} className="flex gap-2 text-[11px] text-slate-600 dark:text-slate-300 leading-normal">
                                <span className="text-amber-500 font-bold shrink-0">•</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center text-xs text-slate-400 gap-1 border-t border-slate-100 dark:border-slate-850">
                        <HelpCircle size={18} />
                        <span>No analysis run yet. Log skills and click the run button above.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Skills;
