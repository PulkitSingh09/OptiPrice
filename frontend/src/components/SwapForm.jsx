import React, { useState } from 'react';
import { pricingApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Layers, DollarSign } from 'lucide-react';

const SwapForm = () => {
  const [formData, setFormData] = useState({
    notional: 1000000,
    fixed_rate: 0.04,
    floating_rate_curve: [0.035, 0.038, 0.042, 0.045],
    periods: 4,
    frequency: 'semi-annual'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const res = await pricingApi.calculateSwap(formData);
      setResult(res.data);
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
          <h2 className="text-2xl font-bold">Interest Rate Swaps</h2>
          <p className="text-gray-400">Fixed-to-Floating swap cash flow engine and NPV calculator.</p>
        </div>
        <button 
          onClick={handleCalculate}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? 'Analyzing...' : <><Layers className="w-4 h-4" /> Analyze Swap</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-semibold text-lg border-b border-white/10 pb-2 mb-4">Swap Terms</h3>
          
          <div>
            <label className="label-text">Notional Amount ($)</label>
            <input 
              type="number" 
              className="input-field" 
              value={formData.notional}
              onChange={(e) => setFormData({...formData, notional: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Fixed Rate (Decimal)</label>
            <input 
              type="number" 
              step="0.001"
              className="input-field" 
              value={formData.fixed_rate}
              onChange={(e) => setFormData({...formData, fixed_rate: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Number of Periods</label>
            <input 
              type="number" 
              className="input-field" 
              value={formData.periods}
              onChange={(e) => {
                const p = parseInt(e.target.value);
                setFormData({
                    ...formData, 
                    periods: p, 
                    floating_rate_curve: Array(p).fill(0.04) 
                });
              }}
            />
          </div>

          <div>
            <label className="label-text">Expected Floating Rates (per period)</label>
            <div className="grid grid-cols-2 gap-2">
                {formData.floating_rate_curve.map((rate, i) => (
                    <input 
                        key={i}
                        type="number"
                        step="0.001"
                        className="input-field py-1 text-sm text-center"
                        value={rate}
                        onChange={(e) => {
                            const newCurve = [...formData.floating_rate_curve];
                            newCurve[i] = parseFloat(e.target.value);
                            setFormData({...formData, floating_rate_curve: newCurve});
                        }}
                    />
                ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {result && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="p-2 bg-primary/20 rounded-lg"><DollarSign className="w-5 h-5 text-primary" /></div>
                    <div>
                        <p className="text-xs text-gray-400">Total Swap NPV</p>
                        <p className={`text-xl font-bold ${result.npv >= 0 ? 'text-secondary' : 'text-danger'}`}>
                            ${result.npv.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </p>
                    </div>
                </div>
            </div>
          )}

          <div className="glass-card p-6 h-[400px]">
            <h3 className="font-semibold mb-4">Net Cash Flow per Period</h3>
            {result ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.cash_flows}>
                  <XAxis dataKey="period" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                  <Bar dataKey="net_cash_flow">
                    {result.cash_flows.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.net_cash_flow >= 0 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-500 italic text-center">
                    Analyze the swap to visualize<br/>multi-leg payments
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwapForm;
