import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Briefcase, LayoutDashboard, BrainCircuit, LogOut } from 'lucide-react';
import DashboardPage from './pages/DashboardPage';
import CreateJobPage from './pages/CreateJobPage';
import JobDetailsPage from './pages/JobDetailsPage';
import UploadCandidatePage from './pages/UploadCandidatePage';
import LoginPage from './pages/LoginPage';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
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
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });
    return unsubscribe;
  }, []);

  if (loadingAuth) {
    return <div className="flex items-center justify-center" style={{ minHeight: '100vh', width: '100vw', background: 'var(--bg-base)', color: 'var(--color-brand-500)' }}>Initializing Auth...</div>;
  }

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex">
        {/* Sidebar */}
        <aside style={{ width: '260px', borderRight: '1px solid var(--border-subtle)', minHeight: '100vh', padding: 'var(--space-6)', background: 'var(--bg-surface)', display: 'flex', flexDirection: 'column' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: 'var(--space-8)' }}>
            <BrainCircuit size={32} color="var(--color-brand-500)" />
            <h2>NexGen<span style={{ color: 'var(--color-brand-500)' }}>ATS</span></h2>
          </div>
          
          <nav className="flex-col gap-2" style={{ flex: 1 }}>
            <NavLink to="/" icon={LayoutDashboard}>Dashboard</NavLink>
            <NavLink to="/jobs/new" icon={Briefcase}>Post a Job</NavLink>
          </nav>
          
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', marginTop: '1rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
            <button onClick={() => signOut(auth)} className="btn btn-secondary w-full flex items-center justify-center gap-2" style={{ border: 'none', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
               <LogOut size={16} /> Sign Out
            </button>
          </div>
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
