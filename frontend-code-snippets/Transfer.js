import React, { useState } from 'react';
import axios from 'axios';

const Transfer = () => {
    const [step, setStep] = useState(1);
    const [data, setData] = useState({
        sourceAccountId: '',
        targetAccountId: '',
        amount: '',
        description: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setData({ ...data, [e.target.name]: e.target.value });
    };

    const nextStep = () => {
        if (step === 1 && (!data.sourceAccountId || !data.targetAccountId)) return;
        if (step === 2 && (!data.amount || isNaN(data.amount) || Number(data.amount) <= 0)) return;
        setStep(step + 1);
    };

    const prevStep = () => setStep(step - 1);

    const handleSubmit = async () => {
        try {
            await axios.post('/api/transfer', data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setMessage('Transfer Successful!');
            setStep(4);
        } catch (error) {
            setMessage('Transfer Failed: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '500px', margin: 'auto' }}>
            <h2>Send Money Wizard</h2>
            {step === 1 && (
                <div>
                    <h3>Step 1: Accounts</h3>
                    <input name="sourceAccountId" placeholder="From Account ID" value={data.sourceAccountId} onChange={handleChange} style={{ display: 'block', margin: '10px 0' }} />
                    <input name="targetAccountId" placeholder="To Account ID" value={data.targetAccountId} onChange={handleChange} style={{ display: 'block', margin: '10px 0' }} />
                    <button onClick={nextStep}>Next</button>
                </div>
            )}
            {step === 2 && (
                <div>
                    <h3>Step 2: Amount</h3>
                    <input name="amount" type="number" placeholder="Amount" value={data.amount} onChange={handleChange} style={{ display: 'block', margin: '10px 0' }} />
                    <button onClick={prevStep}>Back</button>
                    <button onClick={nextStep}>Next</button>
                </div>
            )}
            {step === 3 && (
                <div>
                    <h3>Step 3: Confirm</h3>
                    <p>From: {data.sourceAccountId}</p>
                    <p>To: {data.targetAccountId}</p>
                    <p>Amount: {data.amount}</p>
                    <input name="description" placeholder="Description" value={data.description} onChange={handleChange} style={{ display: 'block', margin: '10px 0' }} />
                    <button onClick={prevStep}>Back</button>
                    <button onClick={handleSubmit}>Confirm Transfer</button>
                </div>
            )}
            {step === 4 && (
                <div>
                    <h3>{message}</h3>
                    <button onClick={() => { setStep(1); setData({ ...data, amount: '', description: '' }); }}>New Transfer</button>
                </div>
            )}
        </div>
    );
};

export default Transfer;
