import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle, Wallet, Send } from 'lucide-react';

const Transfer = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        sourceAccountId: '',
        targetAccountId: '',
        amount: '',
        description: ''
    });
    const [status, setStatus] = useState(null); // 'loading', 'success', 'error'
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const nextStep = () => {
        if (step === 1 && (!formData.sourceAccountId || !formData.targetAccountId)) return;
        if (step === 2 && (!formData.amount || Number(formData.amount) <= 0)) return;
        setStep(step + 1);
    };

    const prevStep = () => setStep(step - 1);

    const handleSubmit = async () => {
        setStatus('loading');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/transfer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setStatus('success');
            } else {
                const text = await response.text();
                setStatus('error');
                setErrorMsg(text || 'Transfer failed');
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
            setErrorMsg('Network error');
        }
    };

    const progressWidth = step === 1 ? '33%' : step === 2 ? '66%' : '100%';

    if (status === 'success') {
        return (
            <div className="center-content">
                <div className="glass-panel fade-in" style={{ padding: '3rem', textAlign: 'center', maxWidth: '400px' }}>
                    <div style={{ color: 'var(--success)', marginBottom: '1rem' }}>
                        <CheckCircle size={64} style={{ margin: '0 auto' }} />
                    </div>
                    <h2>Transfer Complete!</h2>
                    <p>Your funds have been successfully transferred.</p>
                    <button onClick={() => { setStatus(null); setStep(1); setFormData({ ...formData, amount: '', description: '' }); }} style={{ marginTop: '1rem' }}>
                        Make Another Transfer
                    </button>
                    <button className="secondary" onClick={() => navigate('/portfolio')} style={{ marginTop: '1rem', marginLeft: '1rem' }}>
                        Go to Portfolio
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container center-content" style={{ minHeight: '80vh' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '0', overflow: 'hidden' }}>
                {/* Header */}
                <div style={{ padding: '2rem', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
                    <h2 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Send size={24} color="var(--accent-color)" />
                        Send Money
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Secure, instant transfers between accounts.</p>
                </div>

                {/* Progress Bar */}
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', width: '100%' }}>
                    <div style={{ height: '100%', width: progressWidth, background: 'var(--accent-color)', transition: 'width 0.5s ease' }}></div>
                </div>

                {/* Content */}
                <div style={{ padding: '2rem' }}>
                    {status === 'error' && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--error)', color: 'var(--error)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            {errorMsg}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="fade-in">
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Select Accounts</h3>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>From Account (ID)</label>
                            <div style={{ position: 'relative' }}>
                                <Wallet size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: 'var(--text-secondary)' }} />
                                <input
                                    name="sourceAccountId"
                                    placeholder="Source UUID"
                                    value={formData.sourceAccountId}
                                    onChange={handleChange}
                                    style={{ paddingLeft: '2.5rem' }}
                                />
                            </div>

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>To Account (ID)</label>
                            <input
                                name="targetAccountId"
                                placeholder="Target UUID"
                                value={formData.targetAccountId}
                                onChange={handleChange}
                            />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button onClick={nextStep} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Next <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="fade-in">
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Enter Amount</h3>
                            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                                <span style={{ position: 'absolute', top: '10px', left: '12px', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>$</span>
                                <input
                                    name="amount"
                                    type="number"
                                    placeholder="0.00"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    style={{ paddingLeft: '2rem', fontSize: '1.5rem', fontWeight: 'bold' }}
                                    autoFocus
                                />
                            </div>

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Description (Optional)</label>
                            <input name="description" placeholder="e.g. Rent, Dinner" value={formData.description} onChange={handleChange} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                                <button className="secondary" onClick={prevStep} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ArrowLeft size={18} /> Back
                                </button>
                                <button onClick={nextStep} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Review <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="fade-in">
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Confirm Details</h3>

                            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>From</span>
                                    <span style={{ fontFamily: 'monospace' }}>{formData.sourceAccountId}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>To</span>
                                    <span style={{ fontFamily: 'monospace' }}>{formData.targetAccountId}</span>
                                </div>
                                <div style={{ height: '1px', background: 'var(--glass-border)', margin: '1rem 0' }}></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Amount</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>${formData.amount}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <button className="secondary" onClick={prevStep} disabled={status === 'loading'}>
                                    Back
                                </button>
                                <button onClick={handleSubmit} disabled={status === 'loading'} style={{ minWidth: '140px' }}>
                                    {status === 'loading' ? 'Processing...' : 'Confirm Send'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Transfer;
