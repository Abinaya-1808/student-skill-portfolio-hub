import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Sparkles, 
  X, 
  Upload, 
  FolderGit 
} from 'lucide-react';

const Github = (props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className={props.className} style={{ display: 'inline-block', verticalAlign: 'middle', ...props.style }}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const Projects = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, getAuthHeaders } = useAuth();
  
  // Projects states
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [tags, setTags] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  
  const [aiGenerating, setAiGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/projects', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [token]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setGithubUrl('');
    setLiveDemoUrl('');
    setTags('');
    setScreenshotFile(null);
    setScreenshotPreview('');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (project) => {
    setEditingId(project._id);
    setTitle(project.title);
    setDescription(project.description);
    setGithubUrl(project.githubUrl || '');
    setLiveDemoUrl(project.liveDemoUrl || '');
    setTags(project.tags ? project.tags.join(', ') : '');
    setScreenshotFile(null);
    setScreenshotPreview(project.screenshotUrl || '');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshotFile(file);
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  // AI Description Generator trigger
  const handleGenerateAiDescription = async () => {
    if (!title) {
      setErrorMessage('Please enter a project title first so the AI knows what to write about!');
      return;
    }
    setAiGenerating(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/ai/generate-project-desc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          title,
          tags: tags.split(',').map(t => t.trim()).filter(Boolean)
        })
      });
      const data = await response.json();
      if (data.success) {
        setDescription(data.description);
      } else {
        setErrorMessage(data.message || 'AI description generation failed');
      }
    } catch (err) {
      setErrorMessage('Could not connect to AI services.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!title || !description) {
      setErrorMessage('Title and description are required');
      return;
    }

    setSubmitting(true);
    
    // Prepare form data (handling files)
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('githubUrl', githubUrl);
    formData.append('liveDemoUrl', liveDemoUrl);
    formData.append('tags', tags);
    if (screenshotFile) {
      formData.append('screenshotFile', screenshotFile);
    }
    if (editingId) {
      formData.append('aiGenerated', editingId ? 'false' : 'true'); // mark as AI description if generated
    }

    try {
      const url = editingId ? `/api/projects/${editingId}` : '/api/projects';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
          // Omit Content-Type for FormData
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchProjects();
      } else {
        setErrorMessage(data.message || 'Failed to save project');
      }
    } catch (err) {
      setErrorMessage('Server connection error. Failed to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        fetchProjects();
      }
    } catch (err) {
      console.error('Delete project failed:', err);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Projects Portfolio" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {/* Header section with add button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Manage Projects</h2>
                <p className="text-xs text-slate-400">Showcase your software applications, hackathons works, or research coding projects.</p>
              </div>
              
              <button
                onClick={handleOpenAddModal}
                className="gradient-btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md"
              >
                <Plus size={18} />
                Add Project
              </button>
            </div>

            {/* Grid list of projects */}
            {loading ? (
              <div className="flex h-[50vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-4 max-w-xl mx-auto border border-dashed border-slate-200 dark:border-slate-850">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400">
                  <FolderGit size={36} />
                </div>
                <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200">No Projects Added Yet</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Start displaying your tech applications. You can even generate professional summaries instantly using our built-in AI prompt generator!
                </p>
                <button
                  onClick={handleOpenAddModal}
                  className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Create Your First Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <div key={project._id} className="glass-panel rounded-2xl overflow-hidden flex flex-col h-full hover:shadow-xl hover:scale-[1.01] transition-all duration-300">
                    {/* Project Screenshot / Thumbnail Banner */}
                    <div className="h-44 bg-slate-100 dark:bg-slate-900 relative overflow-hidden flex items-center justify-center border-b border-slate-100 dark:border-slate-800">
                      {project.screenshotUrl ? (
                        <img 
                          src={project.screenshotUrl} 
                          alt={project.title} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-500">
                          <FolderGit size={32} />
                          <span className="text-[10px] uppercase font-bold tracking-wider">No Screenshot Uploaded</span>
                        </div>
                      )}

                      {/* Actions Overlays */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(project)}
                          className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-blue-500 hover:bg-white border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-md shadow-sm transition-all"
                          title="Edit project"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(project._id)}
                          className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-rose-400 hover:text-rose-600 hover:bg-white border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-md shadow-sm transition-all"
                          title="Delete project"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-base text-slate-800 dark:text-white truncate" title={project.title}>
                            {project.title}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {project.description}
                        </p>
                      </div>

                      {/* Tags and Links */}
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 space-y-3">
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags && project.tags.map((tag, idx) => (
                            <span 
                              key={idx} 
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {/* Links */}
                        <div className="flex items-center gap-4">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400"
                            >
                              <Github size={13} />
                              Repository
                            </a>
                          )}
                          {project.liveDemoUrl && (
                            <a
                              href={project.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400"
                            >
                              <ExternalLink size={13} />
                              Live Demo
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Project Edit/Add Modal */}
            {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
                <div className="glass-panel w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-fade-in shadow-2xl my-8">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
                      {editingId ? 'Edit Project Details' : 'Add New Project'}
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: Fields */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Project Title *
                          </label>
                          <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="E-commerce API or Portfolio Web"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Technologies (Comma-separated)
                          </label>
                          <input
                            type="text"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="React, Node.js, Tailwind, MongoDB"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            GitHub Code URL
                          </label>
                          <input
                            type="url"
                            value={githubUrl}
                            onChange={(e) => setGithubUrl(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="https://github.com/username/project"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Live Demo URL
                          </label>
                          <input
                            type="url"
                            value={liveDemoUrl}
                            onChange={(e) => setLiveDemoUrl(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="https://project.demo.com"
                          />
                        </div>
                      </div>

                      {/* Right: Media & Description */}
                      <div className="space-y-4 flex flex-col">
                        <div className="flex-1 flex flex-col">
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                              Description *
                            </label>
                            <button
                              type="button"
                              onClick={handleGenerateAiDescription}
                              disabled={aiGenerating}
                              className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 disabled:opacity-40"
                            >
                              <Sparkles size={11} className={aiGenerating ? 'animate-spin' : ''} />
                              AI Draft Description
                            </button>
                          </div>
                          <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={5}
                            className="block w-full flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none min-h-[120px]"
                            placeholder="Write a clear summary of your project..."
                          />
                        </div>

                        {/* File Upload zone */}
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Upload Screenshot
                          </label>
                          <div className="relative border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-100/30 dark:bg-slate-900/20 text-center hover:bg-slate-100/50 dark:hover:bg-slate-900/40 transition-colors">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            {screenshotPreview ? (
                              <div className="flex items-center gap-3">
                                <img src={screenshotPreview} alt="Preview" className="h-12 w-20 object-cover rounded" />
                                <span className="text-xs text-slate-500 truncate max-w-[200px]">{screenshotFile ? screenshotFile.name : 'Screenshot Uploaded'}</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2 text-xs text-slate-400 py-1.5">
                                <Upload size={14} />
                                <span>Choose Screenshot File</span>
                              </div>
                            )}
                          </div>
                        </div>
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
                        Save Project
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

export default Projects;
