import React, { useState } from 'react';
import { Target, Plus, Trash2, Star } from 'lucide-react';

const DUMMY_GOALS = [
    { id: 'g1', name: 'Emergency Fund', targetAmount: 10000.00, currentAmount: 6500.00, remainingAmount: 3500.00, percentComplete: 65.0, targetDate: '2026-12-31', achieved: false },
    { id: 'g2', name: 'Vacation to Japan', targetAmount: 3500.00, currentAmount: 1750.00, remainingAmount: 1750.00, percentComplete: 50.0, targetDate: '2026-08-01', achieved: false },
    { id: 'g3', name: 'New Laptop', targetAmount: 1500.00, currentAmount: 1500.00, remainingAmount: 0.00, percentComplete: 100.0, targetDate: '2026-03-01', achieved: true },
    { id: 'g4', name: 'Home Down Payment', targetAmount: 50000.00, currentAmount: 12000.00, remainingAmount: 38000.00, percentComplete: 24.0, targetDate: '2028-06-01', achieved: false },
];

const SavingsGoals = () => {
    const [goals, setGoals] = useState(DUMMY_GOALS);
    const [showForm, setShowForm] = useState(false);
    const [contributeGoalId, setContributeGoalId] = useState(null);
    const [contributeAmount, setContributeAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userId, setUserId] = useState('');
    const [form, setForm] = useState({ name: '', targetAmount: '', targetDate: '' });

    const token = localStorage.getItem('token');

    const fetchGoals = async (uid) => {
        if (!uid) return;
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/goals/user/${uid}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to fetch goals');
            setGoals(await res.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    userId,
                    name: form.name,
                    targetAmount: parseFloat(form.targetAmount),
                    targetDate: form.targetDate || null
                })
            });
            if (!res.ok) throw new Error(await res.text());
            const newGoal = await res.json();
            setGoals(prev => [newGoal, ...prev]);
            setShowForm(false);
            setForm({ name: '', targetAmount: '', targetDate: '' });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleContribute = async (goalId) => {
        if (!contributeAmount || parseFloat(contributeAmount) <= 0) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/goals/${goalId}/contribute`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ amount: parseFloat(contributeAmount) })
            });
            if (!res.ok) throw new Error(await res.text());
            const updated = await res.json();
            setGoals(prev => prev.map(g => g.id === goalId ? updated : g));
            setContributeGoalId(null);
            setContributeAmount('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await fetch(`/api/goals/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            setGoals(prev => prev.filter(g => g.id !== id));
        } catch (err) {
            console.error(err);
            setError('Failed to delete goal');
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
                    <Target size={24} color="var(--accent-color)" />
                    Savings Goals
                </h2>
                <button onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={18} /> New Goal
                </button>
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--error)', color: 'var(--error)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            {/* Load by User ID */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>User ID</label>
                    <input placeholder="Enter User UUID to load goals" value={userId}
                        onChange={e => setUserId(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && fetchGoals(userId)}
                        style={{ marginBottom: 0 }} />
                </div>
                <button onClick={() => fetchGoals(userId)} disabled={loading}>
                    {loading ? 'Loading...' : 'Load Goals'}
                </button>
            </div>

            {showForm && (
                <div className="glass-panel fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>New Savings Goal</h3>
                    <form onSubmit={handleCreate}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Goal Name</label>
                                <input required placeholder="e.g. Emergency Fund" value={form.name}
                                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Target Amount ($)</label>
                                <input required type="number" min="1" step="0.01" placeholder="0.00" value={form.targetAmount}
                                    onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Target Date (optional)</label>
                                <input type="date" value={form.targetDate}
                                    onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Goal'}</button>
                            <button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {goals.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <Target size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
                    <p>No savings goals found. Create one to start saving!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                    {goals.map(g => (
                        <div key={g.id} className="glass-panel" style={{ padding: '1.5rem', position: 'relative' }}>
                            {g.achieved && (
                                <div style={{
                                    position: 'absolute', top: '1rem', right: '3rem',
                                    background: 'rgba(16,185,129,0.2)', borderRadius: '20px',
                                    padding: '0.2rem 0.75rem', fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600
                                }}>
                                    Achieved!
                                </div>
                            )}
                            <button onClick={() => handleDelete(g.id)}
                                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', padding: '0.25rem', boxShadow: 'none', color: 'var(--text-secondary)' }}>
                                <Trash2 size={16} />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Star size={20} color="var(--accent-color)" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{g.name}</div>
                                    {g.targetDate && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>By {g.targetDate}</div>}
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '0.75rem', overflow: 'hidden' }}>
                                <div style={{
                                    height: '100%', width: `${g.percentComplete}%`,
                                    background: g.achieved ? 'var(--success)' : 'var(--accent-color)',
                                    borderRadius: '4px', transition: 'width 0.5s ease'
                                }} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>
                                    Saved: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>${parseFloat(g.currentAmount).toFixed(2)}</span>
                                </span>
                                <span style={{ color: 'var(--text-secondary)' }}>
                                    Target: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>${parseFloat(g.targetAmount).toFixed(2)}</span>
                                </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                {g.percentComplete.toFixed(1)}% complete &bull; ${parseFloat(g.remainingAmount).toFixed(2)} to go
                            </div>

                            {/* Contribute */}
                            {contributeGoalId === g.id ? (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input type="number" min="0.01" step="0.01" placeholder="Amount" value={contributeAmount}
                                        onChange={e => setContributeAmount(e.target.value)}
                                        style={{ marginBottom: 0, flex: 1 }} />
                                    <button onClick={() => handleContribute(g.id)} disabled={loading} style={{ padding: '0.5rem 1rem' }}>Add</button>
                                    <button className="secondary" onClick={() => setContributeGoalId(null)} style={{ padding: '0.5rem' }}>✕</button>
                                </div>
                            ) : (
                                !g.achieved && (
                                    <button className="secondary" onClick={() => setContributeGoalId(g.id)}
                                        style={{ width: '100%' }}>
                                        + Add Funds
                                    </button>
                                )
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SavingsGoals;
