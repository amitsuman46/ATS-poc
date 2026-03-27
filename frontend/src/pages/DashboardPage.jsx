import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Briefcase, ArrowRight, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app we'd fetch from env variable, hardcoding port 8000 for local demo
    axios.get(`${API_BASE_URL}/jobs/')
      .then(res => {
        setJobs(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="container animate-fade-in flex items-center justify-center gap-2" style={{ height: '50vh' }}>
      <Activity className="lucide-spin" color="var(--color-brand-500)" />
      <span style={{ color: 'var(--text-secondary)' }}>Loading Jobs...</span>
    </div>
  );

  return (
    <div className="container animate-fade-in">
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Active Roles</h1>
          <p>Manage your open positions and view candidates.</p>
        </div>
        <Link to="/jobs/new" className="btn btn-primary">
          <Briefcase size={18} /> New Job
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-6)' }}>
        {jobs.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '4rem 2rem' }}>
            <Briefcase size={48} color="var(--border-subtle)" style={{ margin: '0 auto 1rem auto' }} />
            <h3>No jobs posted yet</h3>
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>Create your first job posting to start attracting top talent.</p>
            <Link to="/jobs/new" className="btn btn-primary">Create Job</Link>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job.id} className="glass-panel flex-col" style={{ gap: '1rem', height: '100%' }}>
              <div>
                <span className="badge badge-brand">{job.department}</span>
                <h3 style={{ marginTop: '0.75rem', marginBottom: '0.25rem', fontSize: '1.25rem' }}>{job.title}</h3>
                <p style={{ fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: 'var(--text-muted)' }}>
                  {job.description}
                </p>
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                <Link to={`/jobs/${job.id}`} className="btn btn-secondary flex items-center justify-between" style={{ width: '100%' }}>
                  View Candidates <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
