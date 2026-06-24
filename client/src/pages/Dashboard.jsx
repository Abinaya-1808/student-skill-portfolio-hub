import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import {
  FolderCode,
  Award,
  Trophy,
  Cpu,
  Sparkles,
  ArrowRight,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, token, getAuthHeaders } = useAuth();
  
  // Dashboard states
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [skills, setSkills] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  // Fetch all dashboard data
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
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch AI resume suggestions
  const fetchSuggestions = async () => {
    setAiLoading(true);
    try {
      const response = await fetch('/api/ai/resume-suggestions', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setAiSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchSuggestions();
  }, [token]);

  // Calculations for charts
  // 1. Skill Levels Distribution
  const skillLevelsCount = { Beginner: 0, Intermediate: 0, Advanced: 0 };
  skills.forEach(s => {
    if (skillLevelsCount[s.level] !== undefined) {
      skillLevelsCount[s.level]++;
    }
  });

  const skillChartData = {
    labels: ['Beginner', 'Intermediate', 'Advanced'],
    datasets: [{
      label: 'Skills Count',
      data: [skillLevelsCount.Beginner, skillLevelsCount.Intermediate, skillLevelsCount.Advanced],
      backgroundColor: [
        'rgba(244, 63, 94, 0.7)',  // Rose
        'rgba(245, 158, 11, 0.7)', // Amber
        'rgba(16, 185, 129, 0.7)'  // Emerald
      ],
      borderColor: [
        'rgb(244, 63, 94)',
        'rgb(245, 158, 11)',
        'rgb(16, 185, 129)'
      ],
      borderWidth: 1
    }]
  };

  // 2. Certificate Categories Distribution
  const certCategories = { Development: 0, Design: 0, 'Data Science': 0, Business: 0, Other: 0 };
  certificates.forEach(c => {
    if (certCategories[c.category] !== undefined) {
      certCategories[c.category]++;
    }
  });

  const certChartData = {
    labels: Object.keys(certCategories),
    datasets: [{
      label: 'Certificates Count',
      data: Object.values(certCategories),
      backgroundColor: [
        'rgba(59, 130, 246, 0.7)',  // Blue
        'rgba(168, 85, 247, 0.7)', // Purple
        'rgba(236, 72, 153, 0.7)', // Pink
        'rgba(234, 179, 8, 0.7)',  // Yellow
        'rgba(100, 116, 139, 0.7)' // Slate
      ],
      borderColor: [
        'rgb(59, 130, 246)',
        'rgb(168, 85, 247)',
        'rgb(236, 72, 153)',
        'rgb(234, 179, 8)',
        'rgb(100, 116, 139)'
      ],
      borderWidth: 1
    }]
  };

  // 3. Project Technologies Tags frequency (Top 5)
  const techCounts = {};
  projects.forEach(p => {
    (p.tags || []).forEach(t => {
      techCounts[t] = (techCounts[t] || 0) + 1;
    });
  });
  const topTech = Object.entries(techCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const techChartData = {
    labels: topTech.map(t => t[0]),
    datasets: [{
      label: 'Projects Using Tech',
      data: topTech.map(t => t[1]),
      backgroundColor: 'rgba(99, 102, 241, 0.7)', // Indigo
      borderColor: 'rgb(99, 102, 241)',
      borderWidth: 1
    }]
  };

  // 4. Achievements Type counts
  const achTypes = { Internship: 0, Hackathon: 0, 'Coding Competition': 0, Academic: 0, Other: 0 };
  achievements.forEach(a => {
    if (achTypes[a.type] !== undefined) {
      achTypes[a.type]++;
    }
  });

  const achChartData = {
    labels: Object.keys(achTypes),
    datasets: [{
      label: 'Achievements Count',
      data: Object.values(achTypes),
      backgroundColor: 'rgba(20, 184, 166, 0.7)', // Teal
      borderColor: 'rgb(20, 184, 166)',
      borderWidth: 1
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'currentColor',
          boxWidth: 12
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: 'currentColor' }
      },
      y: {
        grid: { color: 'rgba(156, 163, 175, 0.1)' },
        ticks: { color: 'currentColor', stepSize: 1 },
        beginAtZero: true
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'currentColor',
          boxWidth: 12
        }
      }
    }
  };

  // Resume completion ring calculation
  const completionPercentage = user?.resumeCompletionPercentage || 0;
  const strokeDashoffset = 251.2 - (251.2 * completionPercentage) / 100;

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Dashboard" />
        
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex h-[60vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                <p className="text-slate-500 font-medium">Gathering metrics...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
              {/* Profile Completion Header Banner */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 md:p-8 text-white flex flex-col md:flex-row justify-between items-center shadow-xl shadow-blue-500/10">
                  <div className="space-y-3 mb-6 md:mb-0 text-center md:text-left">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                      <TrendingUp size={12} />
                      Academic Portfolio
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                      Ready to shine, {user?.name || user?.username}?
                    </h2>
                    <p className="text-blue-100 text-sm max-w-md">
                      Complete your profile sections to generate a high-scoring ATS resume and share your showcase link with recruiter networks.
                    </p>
                    <div className="pt-2">
                      <Link
                        to="/resume-builder"
                        className="inline-flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-colors"
                      >
                        Launch Resume Builder
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>

                  {/* SVG Completion Ring */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative flex items-center justify-center">
                      <svg className="h-32 w-32 transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="40"
                          stroke="rgba(255, 255, 255, 0.15)"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="40"
                          stroke="white"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray="251.2"
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <span className="absolute text-xl font-extrabold">{completionPercentage}%</span>
                    </div>
                    <span className="text-xs font-semibold text-blue-100">Resume Completion</span>
                  </div>
                </div>

                {/* AI Suggestions Box */}
                <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-blue-500/5 blur-2xl"></div>
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                        <Sparkles size={18} />
                        <h3 className="font-bold text-sm uppercase tracking-wider">AI Portfolio Coach</h3>
                      </div>
                      <button 
                        onClick={fetchSuggestions} 
                        disabled={aiLoading} 
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        title="Refresh recommendations"
                      >
                        <RefreshCw size={14} className={aiLoading ? 'animate-spin' : ''} />
                      </button>
                    </div>

                    {aiLoading ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-2">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                        <span className="text-xs text-slate-400">Analyzing portfolio...</span>
                      </div>
                    ) : (
                      <ul className="space-y-3">
                        {aiSuggestions.map((tip, index) => (
                          <li key={index} className="flex gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 dark:bg-blue-500/20 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                              {index + 1}
                            </span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* Statistics Counters */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  { title: 'Projects', count: projects.length, icon: FolderCode, color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400', border: 'border-indigo-500/20' },
                  { title: 'Certificates', count: certificates.length, icon: Award, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20' },
                  { title: 'Skills', count: skills.length, icon: Cpu, color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', border: 'border-rose-500/20' },
                  { title: 'Achievements', count: achievements.length, icon: Trophy, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', border: 'border-amber-500/20' }
                ].map((stat, i) => (
                  <div key={i} className={`glass-panel border ${stat.border} rounded-2xl p-5 flex items-center justify-between`}>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{stat.title}</span>
                      <h3 className="text-2xl font-extrabold mt-1 text-slate-800 dark:text-white">{stat.count}</h3>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.color}`}>
                      <stat.icon size={20} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Analytics Charts Grid */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Chart 1: Skill Distribution */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col h-80">
                  <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Skill Levels (Proficiency)
                  </h3>
                  <div className="flex-1 relative">
                    {skills.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No skills added yet. Go to Skills page.
                      </div>
                    ) : (
                      <Doughnut data={skillChartData} options={doughnutOptions} />
                    )}
                  </div>
                </div>

                {/* Chart 2: Project Technologies */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col h-80">
                  <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Top Technology Usage
                  </h3>
                  <div className="flex-1 relative">
                    {projects.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No projects created yet.
                      </div>
                    ) : (
                      <Bar data={techChartData} options={chartOptions} />
                    )}
                  </div>
                </div>

                {/* Chart 3: Certificate Categories */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col h-80">
                  <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Certifications Categorization
                  </h3>
                  <div className="flex-1 relative">
                    {certificates.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No certifications added.
                      </div>
                    ) : (
                      <Doughnut data={certChartData} options={doughnutOptions} />
                    )}
                  </div>
                </div>

                {/* Chart 4: Achievements Breakdown */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col h-80">
                  <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Achievements & Activities
                  </h3>
                  <div className="flex-1 relative">
                    {achievements.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No achievements added.
                      </div>
                    ) : (
                      <Bar data={achChartData} options={chartOptions} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
