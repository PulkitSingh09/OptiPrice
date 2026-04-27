import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, Zap } from 'lucide-react';
import PayoffChart from './PayoffChart';
import { pricingApi } from '../services/api';

const MarketHub = ({ prices }) => {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [strike, setStrike] = useState(175);
  const [premium, setPremium] = useState(5);
  const [optionType, setOptionType] = useState('call');
  const [payoffData, setPayoffData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const tickers = ["AAPL", "MSFT", "GOOGL", "TSLA"];

  const calculatePayoff = async () => {
    setIsLoading(true);
    try {
      const response = await pricingApi.getPayoff(strike, premium, optionType);
      setPayoffData(response.data);
    } catch (err) {
      console.error("Failed to calculate payoff:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Ticker Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {tickers.map((ticker) => {
          const data = prices[ticker] || { price: 0, recommendation: 'LOADING', change: 0 };
          const isSelected = selectedTicker === ticker;
          
          return (
            <div 
              key={ticker}
              onClick={() => {
                setSelectedTicker(ticker);
                setStrike(Math.round(data.price));
              }}
              className={`glass-card p-6 cursor-pointer transition-all duration-300 border ${
                isSelected ? 'border-primary shadow-lg shadow-primary/10' : 'border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-xl font-bold">{ticker}</h4>
                <div className={`p-1 rounded ${data.change >= 0 ? 'bg-secondary/10' : 'bg-danger/10'}`}>
                  {data.change >= 0 ? <TrendingUp className="w-4 h-4 text-secondary" /> : <TrendingDown className="w-4 h-4 text-danger" />}
                </div>
              </div>
              
              <p className="text-3xl font-mono font-bold mb-2">
                ${data.price ? data.price.toFixed(2) : '---'}
              </p>
              
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                  data.recommendation === 'BUY' ? 'bg-secondary/20 text-secondary' : 
                  data.recommendation === 'SELL' ? 'bg-danger/20 text-danger' : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {data.recommendation}
                </span>
                <span className={`text-xs ${data.change >= 0 ? 'text-secondary' : 'text-danger'}`}>
                  {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 glass-card p-8 space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-accent" />
            <h3 className="text-xl font-bold">Strategy Builder: {selectedTicker}</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Strike Price ($)</label>
              <input 
                type="range" 
                min={prices[selectedTicker]?.price * 0.5 || 0} 
                max={prices[selectedTicker]?.price * 1.5 || 500} 
                value={strike}
                onChange={(e) => setStrike(parseFloat(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs font-mono text-gray-500 mt-1">
                <span>Current: ${prices[selectedTicker]?.price?.toFixed(2)}</span>
                <span className="text-primary font-bold">Set: ${strike}</span>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Premium Paid ($)</label>
              <input 
                type="number" 
                value={premium}
                onChange={(e) => setPremium(parseFloat(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Option Type</label>
              <div className="flex gap-2">
                {['call', 'put'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setOptionType(type)}
                    className={`flex-1 py-2 rounded-xl border transition-all font-bold uppercase text-xs ${
                      optionType === type 
                        ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                        : 'border-white/10 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={calculatePayoff}
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-accent/20 flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? 'Simulating...' : 'Analyze Payoff'}
            </button>
          </div>

          <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/5 flex gap-4">
            <Info className="w-5 h-5 text-primary flex-shrink-0" />
            <p className="text-xs text-gray-400 leading-relaxed">
              Adjust strike and premium to see real-time profit/loss zones. 
              The break-even point for this {optionType} is <span className="text-white font-bold">${optionType === 'call' ? (strike + premium).toFixed(2) : (strike - premium).toFixed(2)}</span>.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            Interactive Payoff Visualizer
            <span className="text-xs font-normal text-gray-500">(Dynamic P/L Mapping)</span>
          </h3>
          {payoffData ? (
            <PayoffChart 
              data={payoffData} 
              strike={strike} 
              breakEven={payoffData.break_even} 
            />
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl bg-white/5 group">
              <TrendingUp className="w-12 h-12 text-gray-600 mb-4 group-hover:text-primary transition-colors" />
              <p className="text-gray-500 font-medium">Select parameters and click "Analyze Payoff"</p>
              <p className="text-xs text-gray-600 mt-2">Visualize your strategy's risk profile instantly</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarketHub;
