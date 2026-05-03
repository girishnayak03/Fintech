import React, { useState } from 'react';
import { Wallet, Plus, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const DUMMY_BUDGETS = [
    { id: 'b1', accountId: 'acc-1', accountName: 'Main Checking', label: 'Monthly Expenses', month: 3, year: 2026, limitAmount: 3000.00, spentAmount: 2147.63, remainingAmount: 852.37, percentUsed: 71.6 },
    { id: 'b2', accountId: 'acc-1', accountName: 'Main Checking', label: 'Dining & Entertainment', month: 3, year: 2026, limitAmount: 400.00, spentAmount: 367.40, remainingAmount: 32.60, percentUsed: 91.9 },
    { id: 'b3', accountId: 'acc-2', accountName: 'Savings Account', label: 'Utilities Budget', month: 3, year: 2026, limitAmount: 200.00, spentAmount: 139.49, remainingAmount: 60.51, percentUsed: 69.7 },
    { id: 'b4', accountId: 'acc-1', accountName: 'Main Checking', label: 'Subscriptions', month: 3, year: 2026, limitAmount: 100.00, spentAmount: 115.97, remainingAmount: -15.97, percentUsed: 115.97 },
];

const Budget = () => {
    const [budgets, setBudgets] = useState(DUMMY_BUDGETS);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        userId: '',
        accountId: '',
        label: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        limitAmount: ''
    });

    const token = localStorage.getItem('token');

    const fetchBudgets = async (userId) => {
        if (!userId) return;
        try {
            const res = await fetch(`/api/budgets/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to fetch budgets');
            setBudgets(await res.json());
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, limitAmount: parseFloat(form.limitAmount) })
            });
            if (!res.ok) throw new Error(await res.text());
            const newBudget = await res.json();
            setBudgets(prev => [newBudget, ...prev]);
            setShowForm(false);
            setForm(f => ({ ...f, label: '', limitAmount: '' }));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await fetch(`/api/budgets/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            setBudgets(prev => prev.filter(b => b.id !== id));
        } catch (err) {
            console.error(err);
            setError('Failed to delete budget');
        }
    };

    const getStatusColor = (percent) => {
        if (percent >= 100) return 'var(--error)';
        if (percent >= 80) return 'var(--warning)';
        return 'var(--success)';
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
                    <Wallet size={24} color="var(--accent-color)" />
                    Budget Manager
                </h2>
                <button onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={18} /> New Budget
                </button>
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--error)', color: 'var(--error)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            {showForm && (
                <div className="glass-panel fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Create Budget</h3>
                    <form onSubmit={handleCreate}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>User ID</label>
                                <input required placeholder="User UUID" value={form.userId}
                                    onChange={e => { setForm(f => ({ ...f, userId: e.target.value })); fetchBudgets(e.target.value); }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Account ID</label>
                                <input required placeholder="Account UUID" value={form.accountId}
                                    onChange={e => setForm(f => ({ ...f, accountId: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Label</label>
                                <input required placeholder="e.g. Monthly Limit" value={form.label}
                                    onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Budget Amount ($)</label>
                                <input required type="number" min="0.01" step="0.01" placeholder="0.00" value={form.limitAmount}
                                    onChange={e => setForm(f => ({ ...f, limitAmount: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Month</label>
                                <select value={form.month} onChange={e => setForm(f => ({ ...f, month: parseInt(e.target.value) }))}>
                                    {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Year</label>
                                <input type="number" value={form.year}
                                    onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))} />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Budget'}</button>
                            <button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {budgets.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <p>No budgets yet. Create one to start tracking spending.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                    {budgets.map(b => {
                        const pct = Math.min(b.percentUsed, 100);
                        const color = getStatusColor(b.percentUsed);
                        return (
                            <div key={b.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '1rem' }}>{b.label}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            {MONTHS[b.month - 1]} {b.year} &bull; {b.accountName}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        {b.percentUsed >= 100
                                            ? <AlertTriangle size={18} color="var(--error)" />
                                            : <CheckCircle size={18} color="var(--success)" />}
                                        <button onClick={() => handleDelete(b.id)}
                                            style={{ background: 'transparent', padding: '0.25rem', boxShadow: 'none', color: 'var(--text-secondary)' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '0.75rem', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '4px', transition: 'width 0.5s ease' }} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Spent: <span style={{ color, fontWeight: 600 }}>${parseFloat(b.spentAmount).toFixed(2)}</span></span>
                                    <span style={{ color: 'var(--text-secondary)' }}>Limit: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>${parseFloat(b.limitAmount).toFixed(2)}</span></span>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                    {b.percentUsed >= 100
                                        ? <span style={{ color: 'var(--error)', fontWeight: 600 }}>Over budget by ${Math.abs(parseFloat(b.remainingAmount)).toFixed(2)}</span>
                                        : <span>${parseFloat(b.remainingAmount).toFixed(2)} remaining ({b.percentUsed.toFixed(1)}% used)</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Budget;
