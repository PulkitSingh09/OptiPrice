import React, { useState } from 'react';
import { pricingApi } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

const CDSForm = () => {
  const [formData, setFormData] = useState({
    notional: 10000000,
    spread: 0.015,
    hazard_rate: 0.03,
    recovery_rate: 0.4,
    maturity: 5
  });
  const [result, setResult] = useState(null);
  const [probData, setProbData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const res = await pricingApi.calculateCDSRisk(formData);
      setResult(res.data);
      
      // Generate default probability curve
      const curve = [];
      for (let t = 0; t <= formData.maturity; t += 0.5) {
        const pd = 1 - Math.exp(-formData.hazard_rate * t);
        curve.push({ time: `Yr ${t}`, pd: pd * 100 });
      }
      setProbData(curve);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-danger">Credit Default Swaps</h2>
          <p className="text-gray-400">Survival probability and counterparty risk analytics.</p>
        </div>
        <button 
          onClick={handleCalculate}
          disabled={loading}
          className="bg-danger hover:bg-red-600 px-4 py-2 transition-colors rounded-lg font-semibold flex items-center gap-2 text-white"
        >
          {loading ? 'Evaluating...' : <><ShieldAlert className="w-4 h-4" /> Evaluate Risk</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-semibold text-lg border-b border-white/10 pb-2 mb-4">Risk Parameters</h3>
          
          <div>
            <label className="label-text">Protection Notional ($)</label>
            <input 
              type="number" 
              className="input-field" 
              value={formData.notional}
              onChange={(e) => setFormData({...formData, notional: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">CDS Spread (Decimal)</label>
            <input 
              type="number" 
              step="0.001"
              className="input-field" 
              value={formData.spread}
              onChange={(e) => setFormData({...formData, spread: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Hazard Rate (λ)</label>
            <input 
              type="number" 
              step="0.001"
              className="input-field" 
              value={formData.hazard_rate}
              onChange={(e) => setFormData({...formData, hazard_rate: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Recovery Rate (RR)</label>
            <input 
              type="number" 
              step="0.01"
              className="input-field" 
              value={formData.recovery_rate}
              onChange={(e) => setFormData({...formData, recovery_rate: parseFloat(e.target.value)})}
            />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {result && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-4 bg-red-500/5">
                    <p className="text-xs text-gray-400">Expected Loss</p>
                    <p className="text-xl font-bold text-danger">${result.expected_loss.toLocaleString()}</p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-gray-400">Protection Leg PV</p>
                    <p className="text-xl font-bold text-white">${result.protection_leg_pv.toLocaleString()}</p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-gray-400">Premium Leg PV</p>
                    <p className="text-xl font-bold text-white">${result.premium_leg_pv.toLocaleString()}</p>
                </div>
            </div>
          )}

          <div className="glass-card p-6 h-[400px]">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-danger" /> Cumulative Default Probability Curve
            </h3>
            {probData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={probData}>
                  <defs>
                    <linearGradient id="colorPd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                  <Area type="monotone" dataKey="pd" stroke="#ef4444" fillOpacity={1} fill="url(#colorPd)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-500 italic">
                    Calculate CDS risk to see the probability curve
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CDSForm;
