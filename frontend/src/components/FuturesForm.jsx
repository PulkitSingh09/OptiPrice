import React, { useState } from 'react';
import { pricingApi } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calculator, TrendingUp, Activity } from 'lucide-react';

const FuturesForm = () => {
  const [formData, setFormData] = useState({
    spot_price: 100,
    risk_free_rate: 0.05,
    time_to_maturity: 1,
    dividend_yield: 0.02
  });
  const [result, setResult] = useState(null);
  const [simData, setSimData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handlePrice = async () => {
    setLoading(true);
    try {
      const res = await pricingApi.priceFutures(formData);
      setResult(res.data.futures_price);
      
      const simRes = await pricingApi.runSimulation({
        s0: formData.spot_price,
        mu: formData.risk_free_rate,
        sigma: 0.2, // Default volatility for demo
        t: formData.time_to_maturity,
        steps: 50,
        simulations: 50,
        type: 'gbm'
      });
      
      // Transform paths for Recharts
      const paths = simRes.data.sample_paths;
      const chartData = paths[0].map((_, stepIdx) => {
        const stepData = { name: `T-${stepIdx}` };
        paths.forEach((path, pathIdx) => {
          stepData[`path${pathIdx}`] = path[stepIdx];
        });
        return stepData;
      });
      setSimData(chartData);
      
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
          <h2 className="text-2xl font-bold">Futures Pricing</h2>
          <p className="text-gray-400">Calculate theoretical futures price using Cost-of-Carry model.</p>
        </div>
        <button 
          onClick={handlePrice}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? 'Calculating...' : <><Calculator className="w-4 h-4" /> Calculate Price</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="glass-card p-6 space-y-4 h-fit">
          <h3 className="font-semibold text-lg border-b border-white/10 pb-2 mb-4">Parameters</h3>
          
          <div>
            <label className="label-text">Spot Price ($)</label>
            <input 
              type="number" 
              className="input-field" 
              value={formData.spot_price}
              onChange={(e) => setFormData({...formData, spot_price: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Risk-Free Rate (Decimal)</label>
            <input 
              type="number" 
              step="0.01"
              className="input-field" 
              value={formData.risk_free_rate}
              onChange={(e) => setFormData({...formData, risk_free_rate: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Time to Maturity (Years)</label>
            <input 
              type="number" 
              step="0.1"
              className="input-field" 
              value={formData.time_to_maturity}
              onChange={(e) => setFormData({...formData, time_to_maturity: parseFloat(e.target.value)})}
            />
          </div>

          <div>
            <label className="label-text">Dividend Yield (Decimal)</label>
            <input 
              type="number" 
              step="0.01"
              className="input-field" 
              value={formData.dividend_yield}
              onChange={(e) => setFormData({...formData, dividend_yield: parseFloat(e.target.value)})}
            />
          </div>
        </div>

        {/* Results & Chart */}
        <div className="lg:col-span-2 space-y-6">
          {result && (
            <div className="glass-card p-6 border-l-4 border-primary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 font-medium">Theoretical Futures Price</p>
                  <p className="text-3xl font-bold text-white">${result.toFixed(4)}</p>
                </div>
                <div className="p-3 bg-primary/10 rounded-full">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
              </div>
            </div>
          )}

          <div className="glass-card p-6 h-[400px]">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent" /> Price Path Simulation (GBM)
            </h3>
            {simData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simData}>
                  <XAxis dataKey="name" hide />
                  <YAxis domain={['auto', 'auto']} stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  {[...Array(10)].map((_, i) => (
                    <Line 
                      key={i}
                      type="monotone" 
                      dataKey={`path${i}`} 
                      stroke={i === 0 ? "#3b82f6" : "#3b82f633"} 
                      dot={false}
                      strokeWidth={i === 0 ? 2 : 1}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 italic">
                Run calculation to see simulations
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuturesForm;
