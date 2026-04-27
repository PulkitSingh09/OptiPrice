import React, { useState, useEffect } from 'react';
import { pricingApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ShieldCheck, Zap, TrendingDown, Globe } from 'lucide-react';

const DashboardOverview = () => {
  const [stats, setStats] = useState({
    totalExposure: 25000000,
    activePositions: 12,
    compositeVaR: 1240000,
    marketBeta: 1.05
  });

  const [marketHealth, setMarketHealth] = useState([]);

  useEffect(() => {
    // Simulated market data for the overview
    const data = [
        { name: 'Equity', risk: 65 },
        { name: 'Rates', risk: 45 },
        { name: 'Credit', risk: 80 },
        { name: 'FX', risk: 30 },
    ];
    setMarketHealth(data);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
            { label: 'Total Exposure', value: `$${(stats.totalExposure / 1e6).toFixed(1)}M`, icon: Globe, color: 'text-primary' },
            { label: 'Active Positions', value: stats.activePositions, icon: Zap, color: 'text-accent' },
            { label: '95% Daily VaR', value: `$${(stats.compositeVaR / 1e3).toFixed(0)}k`, icon: TrendingDown, color: 'text-danger' },
            { label: 'Market Integrity', value: 'Stable', icon: ShieldCheck, color: 'text-secondary' },
        ].map((item, i) => (
            <div key={i} className="glass-card p-6 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-400 font-medium mb-1">{item.label}</p>
                    <p className="text-2xl font-bold">{item.value}</p>
                </div>
                <item.icon className={`w-8 h-8 ${item.color} opacity-80`} />
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6">Asset Class Risk Concentration</h3>
            <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={marketHealth}>
                        <XAxis dataKey="name" stroke="#6b7280" />
                        <YAxis hide />
                        <Tooltip 
                            cursor={{fill: 'transparent'}}
                            contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)' }}
                        />
                        <Bar dataKey="risk" radius={[4, 4, 0, 0]}>
                            {marketHealth.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.risk > 70 ? '#ef4444' : '#3b82f6'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="glass-card p-8 space-y-6">
            <h3 className="text-xl font-bold">System Status</h3>
            <div className="space-y-4">
                {[
                    { label: 'Backend Engine', status: 'Optimal', load: '12%' },
                    { label: 'Simulation Workers', status: 'Running', load: '45%' },
                    { label: 'Data Stream (USD/SOFR)', status: 'Active', load: 'Live' },
                    { label: 'Persistence Layer', status: 'Idle', load: '0%' },
                ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <span className="font-medium text-gray-300">{s.label}</span>
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-mono text-gray-500">{s.load}</span>
                            <span className="text-xs font-bold py-1 px-2 rounded bg-secondary/10 text-secondary border border-secondary/20">
                                {s.status}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
