import React, { useState } from 'react';
import { History, ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';

const DUMMY_TRANSACTIONS = [
    { ledgerEntryId: '1', transactionId: 'a1', referenceId: 'REF-001-ABCD', description: 'Salary Deposit', amount: 5000.00, type: 'DEBIT', status: 'COMPLETED', timestamp: '2026-03-15T09:00:00' },
    { ledgerEntryId: '2', transactionId: 'a2', referenceId: 'REF-002-EFGH', description: 'Rent Payment', amount: 1200.00, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-14T10:30:00' },
    { ledgerEntryId: '3', transactionId: 'a3', referenceId: 'REF-003-IJKL', description: 'Grocery Shopping', amount: 145.75, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-13T15:22:00' },
    { ledgerEntryId: '4', transactionId: 'a4', referenceId: 'REF-004-MNOP', description: 'Freelance Payment', amount: 850.00, type: 'DEBIT', status: 'COMPLETED', timestamp: '2026-03-12T11:45:00' },
    { ledgerEntryId: '5', transactionId: 'a5', referenceId: 'REF-005-QRST', description: 'Netflix Subscription', amount: 15.99, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-11T08:00:00' },
    { ledgerEntryId: '6', transactionId: 'a6', referenceId: 'REF-006-UVWX', description: 'Transfer to Savings', amount: 500.00, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-10T14:00:00' },
    { ledgerEntryId: '7', transactionId: 'a7', referenceId: 'REF-007-YZAB', description: 'Electricity Bill', amount: 89.50, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-09T09:15:00' },
    { ledgerEntryId: '8', transactionId: 'a8', referenceId: 'REF-008-CDEF', description: 'Stock Dividend', amount: 220.00, type: 'DEBIT', status: 'COMPLETED', timestamp: '2026-03-08T16:30:00' },
    { ledgerEntryId: '9', transactionId: 'a9', referenceId: 'REF-009-GHIJ', description: 'Restaurant Dinner', amount: 67.40, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-07T20:00:00' },
    { ledgerEntryId: '10', transactionId: 'a10', referenceId: 'REF-010-KLMN', description: 'Internet Bill', amount: 49.99, type: 'CREDIT', status: 'COMPLETED', timestamp: '2026-03-06T10:00:00' },
];

const TransactionHistory = () => {
    const [accountId, setAccountId] = useState('');
    const [transactions, setTransactions] = useState(DUMMY_TRANSACTIONS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const PAGE_SIZE = 20;

    const fetchHistory = async (accountIdVal, pageNum) => {
        if (!accountIdVal) return;
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(
                `/api/accounts/${accountIdVal}/transactions?page=${pageNum}&size=${PAGE_SIZE}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (!res.ok) throw new Error('Failed to fetch transactions');
            const data = await res.json();
            if (pageNum === 0) {
                setTransactions(data);
            } else {
                setTransactions(prev => [...prev, ...data]);
            }
            setHasMore(data.length === PAGE_SIZE);
        } catch (err) {
            setError(err.message);
            if (pageNum === 0) setTransactions(DUMMY_TRANSACTIONS);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        setPage(0);
        fetchHistory(accountId, 0);
    };

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchHistory(accountId, nextPage);
    };

    const formatDate = (ts) => new Date(ts).toLocaleString();

    const formatAmount = (amount, type) => {
        const sign = type === 'DEBIT' ? '+' : '-';
        return `${sign}$${parseFloat(amount).toFixed(2)}`;
    };

    return (
        <div className="container">
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <History size={24} color="var(--accent-color)" />
                    Transaction History
                </h2>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Account ID
                        </label>
                        <input
                            placeholder="Enter account UUID"
                            value={accountId}
                            onChange={e => setAccountId(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSearch()}
                            style={{ marginBottom: 0 }}
                        />
                    </div>
                    <button onClick={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}>
                        <Search size={18} /> Search
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--error)', color: 'var(--error)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            {transactions.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <p style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>{transactions.length} transaction(s) shown</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {transactions.map(tx => (
                            <div key={tx.ledgerEntryId} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', borderRadius: '10px',
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid var(--glass-border)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        background: tx.type === 'DEBIT' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'
                                    }}>
                                        {tx.type === 'DEBIT'
                                            ? <ArrowDownLeft size={20} color="var(--success)" />
                                            : <ArrowUpRight size={20} color="var(--error)" />}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{tx.description || 'No description'}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            {formatDate(tx.timestamp)} &bull; Ref: {tx.referenceId?.slice(0, 8)}...
                                        </div>
                                    </div>
                                </div>
                                <div style={{
                                    fontWeight: 700, fontSize: '1.1rem',
                                    color: tx.type === 'DEBIT' ? 'var(--success)' : 'var(--error)'
                                }}>
                                    {formatAmount(tx.amount, tx.type)}
                                </div>
                            </div>
                        ))}
                    </div>

                    {hasMore && (
                        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                            <button className="secondary" onClick={loadMore} disabled={loading}>
                                {loading ? 'Loading...' : 'Load More'}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {!loading && transactions.length === 0 && accountId && (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <p>No transactions found for this account.</p>
                </div>
            )}
        </div>
    );
};

export default TransactionHistory;
