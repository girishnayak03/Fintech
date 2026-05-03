import React, { useState, useEffect, useRef } from 'react';
import { Bot, User, Send } from 'lucide-react';

const Advisory = () => {
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, sender: 'bot', text: 'Hello! I am your AI Financial Advisor. How can I help you today? You can ask me about budgeting, saving, or investing.' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/advisory/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ message: userMsg.text })
            });

            if (!response.ok) throw new Error('Failed to get response');
            
            const data = await response.json();
            const botMsg = { id: Date.now(), sender: 'bot', text: data.reply };
            setMessages(prev => [...prev, botMsg]);
        } catch (err) {
            console.error(err);
            const errorMsg = { id: Date.now(), sender: 'bot', text: 'Sorry, I am having trouble connecting to my brain right now. Please try again later.' };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
                    <Bot size={28} color="var(--accent-color)" />
                    AI Advisory Chat
                </h2>
            </div>

            <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
                {/* Chat Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {messages.map(msg => (
                        <div key={msg.id} style={{
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'flex-start',
                            flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
                        }}>
                            <div style={{
                                width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                background: msg.sender === 'user' ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)'
                            }}>
                                {msg.sender === 'user' ? <User size={20} /> : <Bot size={20} color="var(--accent-color)" />}
                            </div>
                            <div style={{
                                background: msg.sender === 'user' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
                                color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                                padding: '1rem',
                                borderRadius: '12px',
                                borderTopRightRadius: msg.sender === 'user' ? 0 : '12px',
                                borderTopLeftRadius: msg.sender === 'bot' ? 0 : '12px',
                                maxWidth: '75%',
                                lineHeight: '1.5'
                            }}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Bot size={20} color="var(--accent-color)" />
                            </div>
                            <div className="fade-in" style={{ color: 'var(--text-secondary)' }}>Typing...</div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
                    <form onSubmit={sendMessage} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Ask me anything..."
                            style={{ flex: 1, marginBottom: 0, borderRadius: '24px', padding: '0.75rem 1.5rem' }}
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading || !input.trim()} style={{ borderRadius: '24px', width: 'auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Send size={18} /> Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Advisory;
