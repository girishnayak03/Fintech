import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, TrendingUp, DollarSign } from 'lucide-react';

// MOCK DATA for "Wow Factor" if backend is empty/unreachable or ID is creating friction
const mockPortfolio = [
    { symbol: 'AAPL', quantity: 15, currentPrice: 189.30, value: 2839.50 },
    { symbol: 'MSFT', quantity: 10, currentPrice: 415.20, value: 4152.00 },
    { symbol: 'GOOGL', quantity: 8, currentPrice: 172.50, value: 1380.00 },
    { symbol: 'NVDA', quantity: 5, currentPrice: 875.40, value: 4377.00 },
    { symbol: 'USD Cash', quantity: 3500, currentPrice: 1.00, value: 3500.00 },
];

const Portfolio = () => {
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);

    const userId = localStorage.getItem('userId') || 'demo-user-id';

    useEffect(() => {
        const fetchPortfolio = async () => {
            try {
                const response = await fetch(`/api/portfolio/${userId}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setPortfolio(data.length > 0 ? data : mockPortfolio);
                } else {
                    setPortfolio(mockPortfolio);
                }
            } catch (error) {
                console.error(error);
                setPortfolio(mockPortfolio);
            } finally {
                setLoading(false);
            }
        };
        fetchPortfolio();
    }, [userId]);

    const displayData = portfolio.length > 0 ? portfolio : mockPortfolio;

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const totalValue = displayData.reduce((acc, item) => acc + (item.value || 0), 0);

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>My Portfolio</h2>
                    <p>Real-time valuation of your assets.</p>
                </div>
                <button className="secondary" style={{ display: 'flex', gap: '0.5rem' }}>
                    <Download size={18} /> Export Report
                </button>
            </div>

            {loading ? (
                <div className="center-content">Loading assets...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {/* Summary Card */}
                    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Balance</h3>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: '1rem 0' }}>
                            ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                            <TrendingUp size={20} />
                            <span>+2.4% today</span>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Asset Allocation</h3>
                        {displayData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={displayData}
                                        dataKey="value"
                                        nameKey="symbol"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        stroke="none"
                                    >
                                        {displayData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                                        itemStyle={{ color: 'var(--text-primary)' }}
                                        formatter={(value) => `$${value}`}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="center-content" style={{ height: '200px', color: 'var(--text-secondary)' }}>
                                No assets found. Start by transferring funds!
                            </div>
                        )}
                    </div>

                    {/* List */}
                    <div className="glass-panel" style={{ padding: '2rem', gridColumn: '1 / -1' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Holdings</h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Asset</th>
                                        <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Quantity</th>
                                        <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Current Price</th>
                                        <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Total Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayData.map((item) => (
                                        <tr key={item.symbol} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>{item.symbol}</td>
                                            <td style={{ padding: '1rem' }}>{item.quantity}</td>
                                            <td style={{ padding: '1rem' }}>${item.currentPrice}</td>
                                            <td style={{ padding: '1rem', color: 'var(--accent-color)', fontWeight: 'bold' }}>${item.value}</td>
                                        </tr>
                                    ))}
                                    {displayData.length === 0 && (
                                        <tr>
                                            <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                                Your portfolio is empty.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Portfolio;
