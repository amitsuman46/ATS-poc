import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Briefcase, LayoutDashboard, BrainCircuit } from 'lucide-react';
import DashboardPage from './pages/DashboardPage';
import CreateJobPage from './pages/CreateJobPage';
import JobDetailsPage from './pages/JobDetailsPage';
import UploadCandidatePage from './pages/UploadCandidatePage';
import './index.css';

function NavLink({ to, icon: Icon, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={`btn btn-secondary flex items-center gap-4 ${isActive ? 'active-nav' : ''}`} 
      style={{ 
        justifyContent: 'flex-start', 
        border: 'none', 
        background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
        color: isActive ? 'var(--color-brand-500)' : 'var(--text-secondary)',
        fontWeight: isActive ? '600' : '500'
      }}
    >
      <Icon size={20} />
      {children}
    </Link>
  );
}

function App() {
  return (
    <Router>
      <div className="flex">
        {/* Sidebar */}
        <aside style={{ width: '260px', borderRight: '1px solid var(--border-subtle)', minHeight: '100vh', padding: 'var(--space-6)', background: 'var(--bg-surface)' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: 'var(--space-8)' }}>
            <BrainCircuit size={32} color="var(--color-brand-500)" />
            <h2>NexGen<span style={{ color: 'var(--color-brand-500)' }}>ATS</span></h2>
          </div>
          
          <nav className="flex-col gap-2">
            <NavLink to="/" icon={LayoutDashboard}>Dashboard</NavLink>
            <NavLink to="/jobs/new" icon={Briefcase}>Post a Job</NavLink>
          </nav>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, padding: 'var(--space-8)', maxHeight: '100vh', overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/jobs/new" element={<CreateJobPage />} />
            <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
            <Route path="/jobs/:jobId/apply" element={<UploadCandidatePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
