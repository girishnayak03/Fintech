import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Transfer from './components/Transfer';
import Portfolio from './components/Portfolio';
import { Home, PieChart, Send, LogOut } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  // Don't show navbar on login
  if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register') return null;

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="glass-panel" style={{ margin: '1rem 2rem', borderRadius: '16px' }}>
      <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--accent-color)', borderRadius: '8px' }}></div>
        FinLedger
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Link to="/portfolio" className={isActive('/portfolio')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieChart size={18} /> Portfolio
        </Link>
        <Link to="/transfer" className={isActive('/transfer')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Send size={18} /> Transfer
        </Link>
        <button
          onClick={() => { localStorage.removeItem('token'); window.location.href = '/login'; }}
          style={{ background: 'transparent', padding: '0.5rem', marginLeft: '1rem', color: 'var(--text-secondary)', boxShadow: 'none' }}
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/transfer" element={<Transfer />} />
        <Route path="/portfolio" element={<Portfolio />} />
      </Routes>
    </Router>
  );
}

export default App;
