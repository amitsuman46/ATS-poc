import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Save, AlertCircle } from 'lucide-react';

export default function CreateJobPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    description: '',
    requirements: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`${API_BASE_URL}/jobs/`, formData);
      navigate('/');
    } catch (err) {
      setError('Failed to create job. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: '2rem' }}>Post a New Job</h1>
        <p>Define the role and requirements to get AI-powered candidate screening.</p>
      </div>

      <div className="glass-panel">
        {error && (
          <div className="flex items-center gap-2" style={{ padding: '1rem', background: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-6)' }}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-col">
          <div className="form-group">
            <label className="form-label">Job Title</label>
            <input required type="text" name="title" className="form-input" value={formData.title} onChange={handleChange} placeholder="e.g. Senior Frontend Engineer" />
          </div>
          
          <div className="form-group">
            <label className="form-label">Department</label>
            <input required type="text" name="department" className="form-input" value={formData.department} onChange={handleChange} placeholder="e.g. Engineering" />
          </div>
          
          <div className="form-group">
            <label className="form-label">Job Description</label>
            <textarea required name="description" className="form-textarea" value={formData.description} onChange={handleChange} placeholder="Describe the day-to-day responsibilities and overall role..." />
          </div>
          
          <div className="form-group" style={{ marginBottom: 'var(--space-8)' }}>
            <label className="form-label">Requirements (Be specific for better AI screening)</label>
            <textarea required name="requirements" className="form-textarea" value={formData.requirements} onChange={handleChange} placeholder="List required skills, years of experience, and qualifications..." />
          </div>
          
          <div className="flex justify-between items-center" style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Saving...' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
