import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Trophy, 
  ExternalLink, 
  X, 
  Briefcase, 
  Code, 
  Award, 
  Calendar 
} from 'lucide-react';

const Achievements = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, getAuthHeaders } = useAuth();
  
  // Achievements states
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Internship');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [issuer, setIssuer] = useState('');
  const [link, setLink] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/achievements', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setAchievements(data.achievements);
      }
    } catch (err) {
      console.error('Error fetching achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, [token]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setTitle('');
    setType('Internship');
    setDescription('');
    setDate('');
    setIssuer('');
    setLink('');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ach) => {
    setEditingId(ach._id);
    setTitle(ach.title);
    setType(ach.type);
    setDescription(ach.description);
    const formattedDate = ach.date ? new Date(ach.date).toISOString().split('T')[0] : '';
    setDate(formattedDate);
    setIssuer(ach.issuer || '');
    setLink(ach.link || '');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!title || !type || !description || !date) {
      setErrorMessage('Title, Type, Description and Date are required');
      return;
    }

    setSubmitting(true);
    
    const payload = {
      title,
      type,
      description,
      date,
      issuer,
      link
    };

    try {
      const url = editingId ? `/api/achievements/${editingId}` : '/api/achievements';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchAchievements();
      } else {
        setErrorMessage(data.message || 'Failed to save achievement');
      }
    } catch (err) {
      setErrorMessage('Server connection error. Failed to save achievement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this achievement record?')) return;

    try {
      const response = await fetch(`/api/achievements/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        fetchAchievements();
      }
    } catch (err) {
      console.error('Delete achievement failed:', err);
    }
  };

  // Helper to resolve icon by achievement type
  const getTypeIcon = (type) => {
    switch (type) {
      case 'Internship':
        return <Briefcase size={16} />;
      case 'Hackathon':
        return <Code size={16} />;
      case 'Coding Competition':
        return <Trophy size={16} />;
      default:
        return <Award size={16} />;
    }
  };

  // Helper to resolve badge styles by achievement type
  const getTypeBadgeStyle = (type) => {
    switch (type) {
      case 'Internship':
        return 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400';
      case 'Hackathon':
        return 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400';
      case 'Coding Competition':
        return 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400';
      case 'Academic':
        return 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400';
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Achievements Tracker" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {/* Header section with add button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Achievements & Accomplishments</h2>
                <p className="text-xs text-slate-400">Add internships, hackathon milestones, coding competitions, or academic honors.</p>
              </div>
              
              <button
                onClick={handleOpenAddModal}
                className="gradient-btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md"
              >
                <Plus size={18} />
                Add Achievement
              </button>
            </div>

            {/* List of achievements */}
            {loading ? (
              <div className="flex h-[50vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : achievements.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-4 max-w-xl mx-auto border border-dashed border-slate-200 dark:border-slate-850">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400">
                  <Trophy size={36} />
                </div>
                <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200">No Achievements Logged</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Log external recognitions or student activities. Show employers that you participate in competitive coding, internships, and build projects in teams!
                </p>
                <button
                  onClick={handleOpenAddModal}
                  className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Log Your First Milestone
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {achievements.map((ach) => (
                  <div key={ach._id} className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:shadow-lg transition-all duration-300">
                    <div className="flex items-start gap-4">
                      {/* Round Type Icon */}
                      <div className={`p-3 rounded-xl shrink-0 ${getTypeBadgeStyle(ach.type)}`}>
                        {getTypeIcon(ach.type)}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-slate-800 dark:text-white">{ach.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getTypeBadgeStyle(ach.type)}`}>
                            {ach.type}
                          </span>
                        </div>
                        
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {ach.issuer ? `${ach.issuer}` : ''}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed pt-1">
                          {ach.description}
                        </p>
                      </div>
                    </div>

                    {/* Right stats / Actions */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 border-slate-100 dark:border-slate-850 pt-3 md:pt-0 gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                        <Calendar size={13} />
                        <span>
                          {new Date(ach.date).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {ach.link && (
                          <a
                            href={ach.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Certificate Link
                            <ExternalLink size={10} />
                          </a>
                        )}

                        <div className="flex items-center gap-1.5 border-l border-slate-100 dark:border-slate-800 pl-3">
                          <button
                            onClick={() => handleOpenEditModal(ach)}
                            className="p-1 rounded text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(ach._id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Achievement Modal */}
            {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
                <div className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-fade-in shadow-2xl">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
                      {editingId ? 'Edit Achievement Record' : 'Log New Achievement'}
                    </h3>
                    <button 
                      onClick={() => setIsModalOpen(false)} 
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Form */}
                  <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {errorMessage && (
                      <div className="bg-rose-950/30 border border-rose-800/40 text-rose-400 text-xs font-semibold p-3 rounded-lg text-center">
                        {errorMessage}
                      </div>
                    )}

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Achievement / Internship Title *
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="SWE Intern at Google or 1st Place in HackMIT"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Type *
                          </label>
                          <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            {['Internship', 'Hackathon', 'Coding Competition', 'Academic', 'Other'].map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Date of Achievement *
                          </label>
                          <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Organizer / Company
                          </label>
                          <input
                            type="text"
                            value={issuer}
                            onChange={(e) => setIssuer(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Major League Hacking / Microsoft"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Certificate / Verification URL
                          </label>
                          <input
                            type="url"
                            value={link}
                            onChange={(e) => setLink(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="https://verify.hackathon.com/win"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Description *
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={4}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                          placeholder="Describe your role, what you built, what algorithms were solved, or what impact you made..."
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="gradient-btn px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                      >
                        {submitting && <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent"></div>}
                        Save Milestone
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Achievements;
