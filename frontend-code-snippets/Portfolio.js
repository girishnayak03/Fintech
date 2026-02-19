import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Portfolio = ({ userId }) => {
    const [portfolio, setPortfolio] = useState([]);

    useEffect(() => {
        const fetchPortfolio = async () => {
            try {
                const response = await axios.get(`/api/portfolio/${userId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setPortfolio(response.data);
            } catch (error) {
                console.error("Error fetching portfolio", error);
            }
        };
        fetchPortfolio();
    }, [userId]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div style={{ padding: '20px' }}>
            <h2>My Portfolio</h2>
            <div style={{ height: '400px', width: '100%' }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={portfolio}
                            dataKey="value"
                            nameKey="symbol"
                            cx="50%"
                            cy="50%"
                            outerRadius={150}
                            fill="#8884d8"
                            label
                        >
                            {portfolio.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => `$${value}`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Symbol</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Value</th>
                    </tr>
                </thead>
                <tbody>
                    {portfolio.map((item) => (
                        <tr key={item.symbol}>
                            <td>{item.symbol}</td>
                            <td>{item.quantity}</td>
                            <td>${item.currentPrice}</td>
                            <td>${item.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Portfolio;
