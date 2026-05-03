import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Transfer from './components/Transfer';
import Portfolio from './components/Portfolio';
import TransactionHistory from './components/TransactionHistory';
import Budget from './components/Budget';
import SavingsGoals from './components/SavingsGoals';
import Analytics from './components/Analytics';
import Advisory from './components/Advisory';
import { PieChart, Send, History, Wallet, Target, BarChart2, LogOut, Bot } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register') return null;

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="glass-panel" style={{ margin: '1rem 2rem', borderRadius: '16px' }}>
      <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--accent-color)', borderRadius: '8px' }}></div>
        FinLedger
      </div>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.25rem' }}>
        <Link to="/portfolio" className={isActive('/portfolio')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <PieChart size={16} /> Portfolio
        </Link>
        <Link to="/transfer" className={isActive('/transfer')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Send size={16} /> Transfer
        </Link>
        <Link to="/history" className={isActive('/history')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <History size={16} /> History
        </Link>
        <Link to="/budget" className={isActive('/budget')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Wallet size={16} /> Budget
        </Link>
        <Link to="/goals" className={isActive('/goals')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Target size={16} /> Goals
        </Link>
        <Link to="/analytics" className={isActive('/analytics')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <BarChart2 size={16} /> Analytics
        </Link>
        <Link to="/advisory" className={isActive('/advisory')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Bot size={16} /> AI Advisory
        </Link>
        <button
          onClick={() => { localStorage.removeItem('token'); window.location.href = '/login'; }}
          style={{ background: 'transparent', padding: '0.5rem', marginLeft: '0.5rem', color: 'var(--text-secondary)', boxShadow: 'none' }}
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
        <Route path="/history" element={<TransactionHistory />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/goals" element={<SavingsGoals />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/advisory" element={<Advisory />} />
      </Routes>
    </Router>
  );
}

export default App;
