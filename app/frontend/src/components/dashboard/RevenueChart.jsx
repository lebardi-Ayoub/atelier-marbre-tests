import React from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{ background: '#fff', padding: '10px 15px', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#1e293b' }}>{label}</p>
                <p style={{ margin: '5px 0 0 0', color: '#2563eb', fontWeight: '900', fontSize: '16px' }}>
                    {Number(payload[0].value).toFixed(2)} DT
                </p>
            </div>
        );
    }
    return null;
};

export default function RevenueChart({ data = [] }) {
    // Ken el data mazel ma jètch, n7ottou fallback
    const displayData = data.length > 0 ? data : [{ name: 'Aucun', revenus: 0 }];

    return (
        <ResponsiveContainer width="100%" height={320}>
            <BarChart data={displayData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorRevenus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 13 }} 
                    dy={10}
                />
                <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `${value} DT`} 
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="revenus" fill="url(#colorRevenus)" radius={[6, 6, 0, 0]} barSize={45}>
                    {displayData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.revenus > 0 ? "url(#colorRevenus)" : "#cbd5e1"} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}