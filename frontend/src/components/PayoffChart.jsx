import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  ReferenceArea
} from 'recharts';

const PayoffChart = ({ data, strike, breakEven }) => {
  if (!data || data.length === 0) return null;

  const chartData = data.spot_range.map((spot, i) => ({
    spot: spot.toFixed(2),
    payoff: data.payoffs[i]
  }));

  const maxPayoff = Math.max(...data.payoffs);
  const minPayoff = Math.min(...data.payoffs);

  return (
    <div className="h-[400px] w-full bg-white/5 rounded-2xl p-4 border border-white/10">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <defs>
            <linearGradient id="colorPayoff" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.3}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis 
            dataKey="spot" 
            stroke="#94a3b8" 
            fontSize={12}
            label={{ value: 'Asset Price ($)', position: 'insideBottom', offset: -10, fill: '#94a3b8' }}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12}
            label={{ value: 'Profit / Loss ($)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
            itemStyle={{ color: '#fff' }}
          />
          
          {/* Profit Zone */}
          <ReferenceArea y1={0} y2={maxPayoff + 10} fill="#10b981" fillOpacity={0.05} />
          {/* Loss Zone */}
          <ReferenceArea y1={minPayoff - 10} y2={0} fill="#ef4444" fillOpacity={0.05} />
          
          <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={2} />
          <ReferenceLine x={strike} stroke="#3b82f6" strokeDasharray="5 5" label={{ value: 'Strike', position: 'top', fill: '#3b82f6' }} />
          <ReferenceLine x={breakEven} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Break-even', position: 'top', fill: '#f59e0b' }} />
          
          <Area 
            type="monotone" 
            dataKey="payoff" 
            stroke="#10b981" 
            fillOpacity={1} 
            fill="url(#colorPayoff)" 
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PayoffChart;
