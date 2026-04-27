import React, { useState, useEffect } from 'react';
import { pricingApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ShieldCheck, Zap, TrendingDown, Globe, Cpu } from 'lucide-react';

const DashboardOverview = ({ prices }) => {
  const [stats, setStats] = useState({
    totalExposure: 25000000,
    activePositions: 12,
    compositeVaR: 1240000,
    marketBeta: 1.05
  });

  const [marketHealth, setMarketHealth] = useState([]);
  const [predictionInput, setPredictionInput] = useState({ spot_price: 100, volatility: 0.2, time_to_maturity: 1.0 });
  const [prediction, setPrediction] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);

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

  const handlePredict = async () => {
    setIsPredicting(true);
    try {
      const response = await pricingApi.predictPrice(predictionInput);
      setPrediction(response.data.predicted_price);
    } catch (err) {
      console.error("Prediction failed:", err);
    } finally {
      setIsPredicting(false);
    }
  };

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
                  cursor={{ fill: 'transparent' }}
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
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-accent" />
            Real-Time Market Data (OptiFeed)
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {['AAPL', 'MSFT', 'GOOGL', 'TSLA'].map((ticker) => (
              <div key={ticker} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                <div>
                  <span className="font-bold text-lg">{ticker}</span>
                  <p className="text-xs text-gray-500">Live Streaming</p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-mono font-bold text-accent">
                    ${prices[ticker] ? prices[ticker].toFixed(2) : '---'}
                  </span>
                  {prices[ticker] && (
                    <p className="text-[10px] text-secondary flex items-center justify-end gap-1">
                      <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-ping"></span>
                      Updated
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              ML Price Predictor
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Spot Price</label>
                  <input
                    type="number"
                    value={predictionInput.spot_price}
                    onChange={(e) => setPredictionInput({ ...predictionInput, spot_price: parseFloat(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm focus:border-primary outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Volatility</label>
                  <input
                    type="number"
                    step="0.01"
                    value={predictionInput.volatility}
                    onChange={(e) => setPredictionInput({ ...predictionInput, volatility: parseFloat(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm focus:border-primary outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">T (Years)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={predictionInput.time_to_maturity}
                    onChange={(e) => setPredictionInput({ ...predictionInput, time_to_maturity: parseFloat(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm focus:border-primary outline-none transition-colors"
                  />
                </div>
              </div>
              <button
                onClick={handlePredict}
                disabled={isPredicting}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                {isPredicting ? 'Calculating...' : 'Run OptiModel (O(1))'}
              </button>
              {prediction !== null && (
                <div className="p-4 bg-accent/10 border border-accent/20 rounded-xl animate-in slide-in-from-top-2 duration-300">
                  <p className="text-xs text-accent font-bold uppercase tracking-wider mb-1">Predicted Future Price</p>
                  <p className="text-3xl font-bold text-white">${prediction.toFixed(4)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
