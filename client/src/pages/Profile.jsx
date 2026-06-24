import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Upload, 
  CheckCircle2, 
  Sparkles,
  LayoutTemplate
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

const Profile = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, updateProfile } = useAuth();

  // Form states initialized from logged in user
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [contactNumber, setContactNumber] = useState(user?.contactNumber || '');
  const [githubUrl, setGithubUrl] = useState(user?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedinUrl || '');
  const [websiteUrl, setWebsiteUrl] = useState(user?.websiteUrl || '');
  const [templatePreference, setTemplatePreference] = useState(user?.templatePreference || 'Classic');
  
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');

    // Prepare multipart form data
    const formData = new FormData();
    formData.append('name', name);
    formData.append('bio', bio);
    formData.append('contactNumber', contactNumber);
    formData.append('githubUrl', githubUrl);
    formData.append('linkedinUrl', linkedinUrl);
    formData.append('websiteUrl', websiteUrl);
    formData.append('templatePreference', templatePreference);
    
    if (avatarFile) {
      formData.append('avatarFile', avatarFile);
    }

    const res = await updateProfile(formData);
    if (res.success) {
      setIsSuccess(true);
      setStatusMessage('Profile information saved and synced successfully!');
    } else {
      setIsSuccess(false);
      setStatusMessage(res.message || 'Error updating profile');
    }
    setSaving(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Student Profile" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Profile Settings</h2>
              <p className="text-xs text-slate-400">Configure personal contact data, biography details, and select resume layouts.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left card: Avatar & Completeness summary */}
              <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-between border border-slate-200/50 dark:border-slate-850 h-fit">
                <div className="flex flex-col items-center space-y-4 w-full">
                  <div className="relative h-28 w-28 rounded-full border-4 border-blue-500/20 dark:border-blue-500/10 flex items-center justify-center font-bold text-3xl text-blue-500 bg-blue-500/5 overflow-hidden">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      (name || user?.username || 'S')[0].toUpperCase()
                    )}
                    
                    {/* Hover Upload overlay */}
                    <label className="absolute inset-0 flex items-center justify-center bg-slate-900/60 opacity-0 hover:opacity-100 cursor-pointer transition-opacity text-white text-xs gap-1 font-semibold">
                      <Upload size={14} />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="text-center">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                      {name || user?.username}
                    </h3>
                    <span className="text-xs text-slate-400">@{user?.username}</span>
                  </div>

                  {/* Completeness stat */}
                  <div className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200/20 dark:border-slate-800/40 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>COMPLETENESS</span>
                      <span className="text-blue-500">{user?.resumeCompletionPercentage || 0}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500" 
                        style={{ width: `${user?.resumeCompletionPercentage || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-[11px] text-blue-500 dark:text-blue-400 bg-blue-500/5 px-3 py-1.5 rounded-lg border border-blue-500/10 w-full justify-center">
                  <Sparkles size={13} />
                  <span>Saves automatically sync portfolio</span>
                </div>
              </div>

              {/* Right column (2/3): Inputs */}
              <div className="md:col-span-2">
                <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 border border-slate-200/50 dark:border-slate-850 space-y-4">
                  {statusMessage && (
                    <div className={`p-3.5 rounded-xl text-center text-xs font-bold border ${
                      isSuccess 
                        ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-400' 
                        : 'bg-rose-950/20 border-rose-800/40 text-rose-400'
                    }`}>
                      {statusMessage}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <User size={16} />
                        </div>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Contact Number
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <Phone size={16} />
                        </div>
                        <input
                          type="tel"
                          value={contactNumber}
                          onChange={(e) => setContactNumber(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="+1 (555) 019-2834"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Professional Bio (Brief summary)
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      placeholder="Computer Science senior specializing in web architectures and developer operations..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        GitHub Profile
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <Github size={16} />
                        </div>
                        <input
                          type="url"
                          value={githubUrl}
                          onChange={(e) => setGithubUrl(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="https://github.com/username"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        LinkedIn Profile
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <Linkedin size={16} />
                        </div>
                        <input
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => setlinkedinUrl(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="https://linkedin.com/in/username"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Personal Website / Portfolio
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <Globe size={16} />
                        </div>
                        <input
                          type="url"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="https://john-doe.me"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Resume Theme preference
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                          <LayoutTemplate size={16} />
                        </div>
                        <select
                          value={templatePreference}
                          onChange={(e) => setTemplatePreference(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="Classic">Classic Executive</option>
                          <option value="Modern">Modern Minimalist</option>
                          <option value="Creative">Creative Tech</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="gradient-btn px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                    >
                      {saving && <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent"></div>}
                      <CheckCircle2 size={14} />
                      Save Settings
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
