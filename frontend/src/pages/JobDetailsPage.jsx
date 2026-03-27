import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Users, Upload, ArrowLeft, Bot, Award, AlertTriangle, FileText, Trash2 } from 'lucide-react';

export default function JobDetailsPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, candRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/jobs/${jobId}`),
          axios.get(`${API_BASE_URL}/jobs/${jobId}/candidates`)
        ]);
        setJob(jobRes.data);
        setCandidates(candRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [jobId]);

  const handleDeleteCandidate = async (candidateId) => {
    if (!window.confirm("Are you sure you want to delete this candidate?")) return;
    
    try {
      await axios.delete(`${API_BASE_URL}/candidates/${candidateId}`);
      setCandidates(candidates.filter(c => c.id !== candidateId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete candidate. Make sure the backend is running.");
    }
  };

  if (loading) return <div className="container animate-fade-in" style={{ padding: '4rem', textAlign: 'center' }}>Loading Job Details...</div>;
  if (!job) return <div className="container animate-fade-in">Job not found.</div>;

  const getScoreClass = (score) => {
      if (score >= 80) return 'score-high';
      if (score >= 60) return 'score-med';
      return 'score-low';
  };

  return (
    <div className="container animate-fade-in">
      <Link to="/" className="btn btn-secondary flex items-center gap-2" style={{ display: 'inline-flex', marginBottom: 'var(--space-6)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass-panel" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="flex justify-between items-start">
          <div style={{ flex: 1, paddingRight: '2rem' }}>
            <span className="badge badge-brand" style={{ marginBottom: '0.5rem' }}>{job.department}</span>
            <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>{job.title}</h1>
            <p style={{ maxWidth: '800px', marginBottom: '1rem' }}>{job.description}</p>
            
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Key Requirements:</h3>
              <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{job.requirements}</p>
            </div>
          </div>
          
          <div className="flex-col items-center gap-4" style={{ minWidth: '180px', padding: '1.5rem', background: 'var(--bg-base)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-brand-500)' }}>{candidates.length}</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Applicants</span>
            <Link to={`/jobs/${job.id}/apply`} className="btn btn-primary w-full" style={{ marginTop: '0.5rem' }}>
              <Upload size={16} /> Upload Resume
            </Link>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2" style={{ marginBottom: 'var(--space-6)' }}>
        <Users size={24} color="var(--color-brand-500)" />
        <h2 style={{ fontSize: '1.5rem' }}>Candidate Leaderboard</h2>
      </div>

      <div className="flex-col gap-4">
        {candidates.length === 0 ? (
           <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
             <Users size={48} color="var(--border-subtle)" style={{ margin: '0 auto 1rem auto' }} />
             <h3 style={{ color: 'var(--text-secondary)' }}>No candidates yet</h3>
             <p style={{ marginBottom: '1.5rem' }}>Upload resumes to see AI screening in action.</p>
           </div>
        ) : (
          candidates.map((cand, idx) => (
            <div key={cand.id} className="glass-panel flex gap-6" style={{ alignItems: 'flex-start', position: 'relative', overflow: 'hidden' }}>
              {idx === 0 && cand.match_score >= 80 && (
                 <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--color-brand-600)', color: 'white', padding: '0.2rem 1rem', fontSize: '0.75rem', fontWeight: '600', borderBottomLeftRadius: 'var(--radius-md)' }}>Top Match</div>
              )}
              
              <div className={`score-ring ${getScoreClass(cand.match_score)}`}>
                {Math.round(cand.match_score || 0)}
              </div>
              
              <div style={{ flex: 1 }}>
                <div className="flex justify-between items-start" style={{ marginBottom: '0.25rem' }}>
                   <div>
                     <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{cand.name}</h3>
                     <div className="flex gap-2" style={{ fontSize: '0.85rem' }}>
                        <span className="badge" style={{ background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>{cand.email}</span>
                        {cand.phone && cand.phone !== "Not provided" && (
                           <span className="badge" style={{ background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>{cand.phone}</span>
                        )}
                     </div>
                   </div>
                   <button 
                     onClick={() => handleDeleteCandidate(cand.id)} 
                     className="btn" 
                     style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.4rem 0.8rem', display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.85rem' }}
                     title="Delete Candidate"
                   >
                     <Trash2 size={14} /> Delete
                   </button>
                </div>
                
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: 'var(--radius-md)', marginTop: '1rem', border: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center gap-2" style={{ marginBottom: '0.5rem', color: 'var(--color-brand-500)', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <Bot size={16} /> AI Screening Summary
                  </div>
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{cand.screening_summary}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
