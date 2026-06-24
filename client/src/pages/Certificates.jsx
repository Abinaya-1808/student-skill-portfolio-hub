import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Award, 
  ExternalLink, 
  X, 
  Upload, 
  Calendar 
} from 'lucide-react';

const Certificates = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, getAuthHeaders } = useAuth();
  
  // Certificates states
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [category, setCategory] = useState('Development');
  const [certificateFile, setCertificateFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/certificates', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setCertificates(data.certificates);
      }
    } catch (err) {
      console.error('Error fetching certificates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, [token]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setCompletionDate('');
    setCredentialId('');
    setCredentialUrl('');
    setCategory('Development');
    setCertificateFile(null);
    setFilePreview('');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cert) => {
    setEditingId(cert._id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    // Format date string to YYYY-MM-DD for date input
    const formattedDate = cert.completionDate ? new Date(cert.completionDate).toISOString().split('T')[0] : '';
    setCompletionDate(formattedDate);
    setCredentialId(cert.credentialId || '');
    setCredentialUrl(cert.credentialUrl || '');
    setCategory(cert.category || 'Development');
    setCertificateFile(null);
    setFilePreview(cert.fileUrl || '');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCertificateFile(file);
      // For images, set a preview, for PDFs just label it
      if (file.type.match('image.*')) {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview('pdf-file');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!title || !issuer || !completionDate) {
      setErrorMessage('Title, Issuer and Completion Date are required');
      return;
    }

    setSubmitting(true);
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('issuer', issuer);
    formData.append('completionDate', completionDate);
    formData.append('credentialId', credentialId);
    formData.append('credentialUrl', credentialUrl);
    formData.append('category', category);
    if (certificateFile) {
      formData.append('certificateFile', certificateFile);
    }

    try {
      const url = editingId ? `/api/certificates/${editingId}` : '/api/certificates';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchCertificates();
      } else {
        setErrorMessage(data.message || 'Failed to save certificate');
      }
    } catch (err) {
      setErrorMessage('Server connection error. Failed to save certificate.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this certificate?')) return;

    try {
      const response = await fetch(`/api/certificates/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        fetchCertificates();
      }
    } catch (err) {
      console.error('Delete certificate failed:', err);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} title="Certificates Management" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {/* Header section with add button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Professional Certifications</h2>
                <p className="text-xs text-slate-400">Log credentials and verified courses (AWS, Udemy, Coursera, freeCodeCamp).</p>
              </div>
              
              <button
                onClick={handleOpenAddModal}
                className="gradient-btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md"
              >
                <Plus size={18} />
                Add Certificate
              </button>
            </div>

            {/* List of certificates */}
            {loading ? (
              <div className="flex h-[50vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : certificates.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-4 max-w-xl mx-auto border border-dashed border-slate-200 dark:border-slate-850">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400">
                  <Award size={36} />
                </div>
                <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200">No Certificates Added</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Log your qualifications and achievements. Added certificates will automatically show up under correct categories on your recruiter portfolio page!
                </p>
                <button
                  onClick={handleOpenAddModal}
                  className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Add Your First Certificate
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <div key={cert._id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg hover:scale-[1.01] transition-all duration-300 relative border-l-4 border-emerald-500">
                    <div className="space-y-3">
                      {/* Top line with Category badge */}
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {cert.category}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(cert)}
                            className="p-1 rounded text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(cert._id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Info */}
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white line-clamp-1" title={cert.title}>
                          {cert.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{cert.issuer}</p>
                      </div>

                      {/* Completion Date */}
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar size={12} />
                        <span>
                          Completed: {new Date(cert.completionDate).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                        {cert.credentialId ? `ID: ${cert.credentialId}` : ''}
                      </span>
                      
                      <div className="flex items-center gap-3">
                        {cert.fileUrl && (
                          <a
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            View File
                            <ExternalLink size={10} />
                          </a>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Verify Link
                            <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Certificate Add/Edit Modal */}
            {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
                <div className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-fade-in shadow-2xl">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
                      {editingId ? 'Edit Certification' : 'Add New Certificate'}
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
                          Certificate Title *
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="AWS Cloud Practitioner or Full-Stack Web Development"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Issuer *
                          </label>
                          <input
                            type="text"
                            value={issuer}
                            onChange={(e) => setIssuer(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Udemy / Amazon / Google"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Completion Date *
                          </label>
                          <input
                            type="date"
                            value={completionDate}
                            onChange={(e) => setCompletionDate(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Category *
                          </label>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            {['Development', 'Design', 'Data Science', 'Business', 'Other'].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Credential ID
                          </label>
                          <input
                            type="text"
                            value={credentialId}
                            onChange={(e) => setCredentialId(e.target.value)}
                            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="AWS-12345ABCD"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Credential Verification URL
                        </label>
                        <input
                          type="url"
                          value={credentialUrl}
                          onChange={(e) => setCredentialUrl(e.target.value)}
                          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="https://verify.cert.com/id"
                        />
                      </div>

                      {/* File upload field */}
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Upload Certificate (PDF / Image)
                        </label>
                        <div className="relative border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-100/30 dark:bg-slate-900/20 text-center hover:bg-slate-100/50 dark:hover:bg-slate-900/40 transition-colors">
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          {filePreview ? (
                            <div className="flex items-center justify-center gap-3">
                              {filePreview === 'pdf-file' ? (
                                <span className="text-xs font-bold text-rose-500">PDF File Selected</span>
                              ) : (
                                <img src={filePreview} alt="Preview" className="h-10 w-16 object-cover rounded" />
                              )}
                              <span className="text-xs text-slate-500 truncate max-w-[200px]">
                                {certificateFile ? certificateFile.name : 'Certificate Loaded'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 py-1">
                              <Upload size={14} />
                              <span>Select Certificate Document</span>
                            </div>
                          )}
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
                        Save Certificate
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

export default Certificates;
