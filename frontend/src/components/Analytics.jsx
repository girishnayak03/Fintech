import React, { useState } from 'react';
import { BarChart2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, LineChart, Line
} from 'recharts';

const DUMMY_MONTHLY = [
    { year: 2025, month: 10, monthLabel: 'Oct 2025', amount: 1820.50 },
    { year: 2025, month: 11, monthLabel: 'Nov 2025', amount: 2340.75 },
    { year: 2025, month: 12, monthLabel: 'Dec 2025', amount: 3150.20 },
    { year: 2026, month: 1,  monthLabel: 'Jan 2026', amount: 1980.00 },
    { year: 2026, month: 2,  monthLabel: 'Feb 2026', amount: 2210.45 },
    { year: 2026, month: 3,  monthLabel: 'Mar 2026', amount: 2147.63 },
];

const DUMMY_SUMMARY = { totalIn: 24850.00, totalOut: 13648.53, balance: 11201.47 };

const Analytics = () => {
    const [accountId, setAccountId] = useState('');
    const [monthlyData, setMonthlyData] = useState(DUMMY_MONTHLY);
    const [summary, setSummary] = useState(DUMMY_SUMMARY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [chartType, setChartType] = useState('bar');

    const token = localStorage.getItem('token');

    const fetchAnalytics = async () => {
        if (!accountId) return;
        setLoading(true);
        setError('');
        try {
            const [monthlyRes, summaryRes] = await Promise.all([
                fetch(`/api/analytics/${accountId}/monthly`, { headers: { Authorization: `Bearer ${token}` } }),
                fetch(`/api/analytics/${accountId}/summary`, { headers: { Authorization: `Bearer ${token}` } })
            ]);
            if (!monthlyRes.ok || !summaryRes.ok) throw new Error('Failed to fetch analytics');
            const monthly = await monthlyRes.json();
            const sum = await summaryRes.json();
            setMonthlyData(monthly.length > 0 ? [...monthly].reverse() : DUMMY_MONTHLY);
            setSummary(sum);
        } catch (err) {
            setError(err.message);
            setMonthlyData(DUMMY_MONTHLY);
            setSummary(DUMMY_SUMMARY);
        } finally {
            setLoading(false);
        }
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>{label}</p>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--error)' }}>Spent: ${parseFloat(payload[0].value).toFixed(2)}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="container">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <BarChart2 size={24} color="var(--accent-color)" />
                Expense Analytics
            </h2>

            {/* Search bar */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Account ID</label>
                    <input placeholder="Enter account UUID" value={accountId}
                        onChange={e => setAccountId(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && fetchAnalytics()}
                        style={{ marginBottom: 0 }} />
                </div>
                <button onClick={fetchAnalytics} disabled={loading}>
                    {loading ? 'Loading...' : 'Analyze'}
                </button>
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--error)', color: 'var(--error)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            {summary && (
                <>
                    {/* Summary Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                                <TrendingDown size={28} color="var(--success)" />
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Total Money In</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                                ${parseFloat(summary.totalIn).toFixed(2)}
                            </div>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                                <TrendingUp size={28} color="var(--error)" />
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Total Money Out</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--error)' }}>
                                ${parseFloat(summary.totalOut).toFixed(2)}
                            </div>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                                <DollarSign size={28} color="var(--accent-color)" />
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Current Balance</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-color)' }}>
                                ${parseFloat(summary.balance).toFixed(2)}
                            </div>
                        </div>
                    </div>

                    {/* Monthly Spending Chart */}
                    {monthlyData.length > 0 && (
                        <div className="glass-panel" style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ marginBottom: 0 }}>Monthly Spending (Outflows)</h3>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        className={chartType === 'bar' ? '' : 'secondary'}
                                        onClick={() => setChartType('bar')}
                                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
                                        Bar
                                    </button>
                                    <button
                                        className={chartType === 'line' ? '' : 'secondary'}
                                        onClick={() => setChartType('line')}
                                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
                                        Line
                                    </button>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={300}>
                                {chartType === 'bar' ? (
                                    <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                                        <XAxis dataKey="monthLabel" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={v => `$${v}`} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                ) : (
                                    <LineChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                                        <XAxis dataKey="monthLabel" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={v => `$${v}`} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                                    </LineChart>
                                )}
                            </ResponsiveContainer>

                            {/* Monthly breakdown table */}
                            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                                <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>Monthly Breakdown</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {[...monthlyData].reverse().map((item, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', borderRadius: '6px', background: 'rgba(255,255,255,0.03)' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.monthLabel}</span>
                                            <span style={{ fontWeight: 600, color: 'var(--error)' }}>${parseFloat(item.amount).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {monthlyData.length === 0 && (
                        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                            <p>No spending data available for this account.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Analytics;
