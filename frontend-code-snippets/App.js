import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import Login from './Login';
import Transfer from './Transfer';
import Portfolio from './Portfolio';

function App() {
    const userId = "example-user-id"; // In real app, get from JWT/Context

    return (
        <Router>
            <div className="App">
                <nav style={{ padding: '10px', background: '#eee' }}>
                    <Link to="/login" style={{ margin: '10px' }}>Login</Link>
                    <Link to="/transfer" style={{ margin: '10px' }}>Transfer</Link>
                    <Link to={`/portfolio/${userId}`} style={{ margin: '10px' }}>Portfolio</Link>
                </nav>

                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/transfer" element={<Transfer />} />
                    <Route path="/portfolio/:userId" element={<Portfolio userId={userId} />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
