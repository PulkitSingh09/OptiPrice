import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Activity, 
  ShieldAlert, 
  Layers, 
  Settings,
  Menu,
  X,
  MessageSquare,
  LayoutDashboard,
  Zap
} from 'lucide-react';
import FuturesForm from './components/FuturesForm';
import SwapForm from './components/SwapForm';
import CDSForm from './components/CDSForm';
import DashboardOverview from './components/DashboardOverview';
import MarketHub from './components/MarketHub';
import ChatInterface from './components/ChatInterface';
import Login from './components/Login';
import { LogOut } from 'lucide-react';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [prices, setPrices] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      connectWebSocket();
    }
    return () => {
      if (ws.current) ws.current.close();
    };
  }, [isAuthenticated]);

  const connectWebSocket = () => {
    ws.current = new WebSocket('ws://localhost:8000/ws/prices');

    ws.current.onopen = () => {
      console.log('Connected to WebSocket');
      setIsConnected(true);
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setPrices(data);
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected. Reconnecting...');
      setIsConnected(false);
      setTimeout(connectWebSocket, 3000); // Reconnect after 3 seconds
    };

    ws.current.onerror = (err) => {
      console.error('WebSocket error:', err);
      ws.current.close();
    };
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const tabs = [
    { id: 'overview', label: 'Market Pulse', icon: LayoutDashboard },
    { id: 'hub', label: 'Market Hub', icon: Zap },
    { id: 'chat', label: 'OptiChat AI', icon: MessageSquare },
    { id: 'futures', label: 'Futures Pricing', icon: TrendingUp },
    { id: 'swaps', label: 'Interest Rate Swaps', icon: Layers },
    { id: 'cds', label: 'Credit Default Swaps', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen bg-background text-white flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-white/10 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-2 bg-accent rounded-lg shadow-lg shadow-accent/20">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">OptiPrice</h1>
          </div>

          <nav className="flex-1 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === tab.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-danger hover:bg-danger/10 transition-colors mt-auto rounded-xl"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-40">
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium">Market Status</span>
              <span className={`text-xs flex items-center gap-1 ${isConnected ? 'text-secondary' : 'text-danger'}`}>
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-secondary animate-pulse' : 'bg-danger'}`}></span>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </header>

        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-8 max-w-7xl mx-auto"
        >
          {activeTab === 'overview' && <DashboardOverview prices={prices} />}
          {activeTab === 'hub' && <MarketHub prices={prices} />}
          {activeTab === 'chat' && <ChatInterface />}
          {activeTab === 'futures' && <FuturesForm />}
          {activeTab === 'swaps' && <SwapForm />}
          {activeTab === 'cds' && <CDSForm />}
        </motion.div>
      </main>
    </div>
  );
};

export default App;
