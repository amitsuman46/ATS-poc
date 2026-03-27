import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Upload, FileText, Bot, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function UploadCandidatePage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/jobs/${jobId}`)
      .then(res => setJob(res.data))
      .catch(err => console.error(err));
  }, [jobId]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        setFile(null);
      } else {
        setFile(selected);
        setError('');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      await axios.post(`${API_BASE_URL}/jobs/${jobId}/apply`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccess(true);
      setTimeout(() => {
        navigate(`/jobs/${jobId}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload resume and process screening. Verify backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!job) return <div className="container animate-fade-in" style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '700px' }}>
      <Link to={`/jobs/${jobId}`} className="btn btn-secondary flex items-center gap-2" style={{ display: 'inline-flex', marginBottom: 'var(--space-6)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Back to Job Details
      </Link>

      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: '2rem' }}>Upload Resume</h1>
        <p>Upload a candidate's resume for <strong style={{ color: 'var(--text-primary)' }}>{job.title}</strong> to be automatically processed and scored by the AI.</p>
      </div>

      <div className="glass-panel flex-col items-center justify-center" style={{ padding: '4rem 2rem', borderStyle: file ? 'solid' : 'dashed', borderWidth: '2px', borderColor: file ? 'var(--color-brand-500)' : 'var(--border-subtle)' }}>
        
        {success ? (
          <div className="flex-col items-center animate-fade-in" style={{ gap: '1rem', textAlign: 'center' }}>
            <CheckCircle2 size={64} color="var(--color-success)" />
            <h2>Analysis Complete!</h2>
            <p style={{ color: 'var(--color-success)' }}>Resume parsed and scored successfully. Redirecting...</p>
          </div>
        ) : loading ? (
          <div className="flex-col items-center animate-fade-in" style={{ gap: '1.5rem', textAlign: 'center' }}>
            <div className="flex items-center justify-center" style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', position: 'relative' }}>
               <Bot size={40} color="var(--color-brand-500)" className="lucide-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <h3>AI is analyzing the resume...</h3>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>Extracting text, comparing skills to job requirements, and generating a match score.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-col items-center w-full" style={{ gap: '1.5rem' }}>
            
            <div className="flex-col items-center justify-center cursor-pointer" style={{ gap: '1rem', width: '100%', position: 'relative' }}>
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '50%', border: '1px solid var(--border-subtle)' }}>
                <FileText size={32} color="var(--text-secondary)" />
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ marginBottom: '0.5rem' }}>{file ? file.name : 'Select a PDF Resume'}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Click to browse. PDF files only. Max 5MB.'}</p>
              </div>
              
              <input 
                type="file" 
                id="resume-upload" 
                accept=".pdf" 
                onChange={handleFileChange} 
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} 
              />
            </div>

            {error && <div style={{ color: 'var(--color-danger)', fontSize: '0.9rem', textAlign: 'center', marginTop: '1rem' }}>{error}</div>}

            {file && (
              <button type="submit" className="btn btn-primary w-full flex justify-center items-center gap-2" style={{ marginTop: '2rem', padding: '1rem', fontSize: '1.1rem' }}>
                <Bot size={20} /> Analyze Match Score
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
