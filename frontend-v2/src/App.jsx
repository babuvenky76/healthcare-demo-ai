import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import IntelligenceHub from './components/IntelligenceHub';
import ClinicalSummary from './components/ClinicalSummary';
import RevenueSync from './components/RevenueSync';
import ClinicalAnalytics from './components/ClinicalAnalytics';
import SystemPerformance from './components/SystemPerformance';
import ObservabilityHub from './components/ObservabilityHub';
import InformaticsNode from './components/InformaticsNode';
import { LayoutDashboard, MessageSquare, FileText, TrendingUp, BarChart3, HelpCircle, Gauge, Activity } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('hc_token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('hc_user')));
  const [activeTab, setActiveTab] = useState('chat');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);

  // Sync session on load
  useEffect(() => {
    if (token) {
        fetchStats();
    }
  }, [token]);

  const fetchStats = async () => {
    try {
        const res = await axios.get('/api/stats');
        setStats(res.data);
    } catch (err) {
        console.error('Failed to fetch clinical stats');
    }
  };

  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      if (res.data.access_token) {
        const t = res.data.access_token;
        const payload = JSON.parse(atob(t.split('.')[1]));
        setToken(t);
        setUser(payload);
        localStorage.setItem('hc_token', t);
        localStorage.setItem('hc_user', JSON.stringify(payload));
        if (payload.role !== 'physician') setActiveTab('chat');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('hc_token');
    localStorage.removeItem('hc_user');
    setToken(null);
    setUser(null);
    window.location.reload(); // Hard reset for clinical security and state clearing
  };

  const isPhysician = user?.role === 'physician';

  return (
    <div className="flex-row" style={{ height: '100%', width: '100%' }}>
      <Sidebar 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
        loading={loading} 
      />

      <main className="main-content">
        <header className="tab-bar">
          <Tab 
            id="chat" 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
            icon={<MessageSquare size={18} />}
            label="Intelligence Hub"
          />
          {isPhysician && (
            <>
              <Tab 
                id="summary" 
                active={activeTab === 'summary'} 
                onClick={() => setActiveTab('summary')} 
                icon={<FileText size={18} />}
                label="Clinical Summary"
              />
              <Tab 
                id="revenue" 
                active={activeTab === 'revenue'} 
                onClick={() => setActiveTab('revenue')} 
                icon={<TrendingUp size={18} />}
                label="Revenue Sync"
              />
              <Tab 
                id="metrics" 
                active={activeTab === 'metrics'} 
                onClick={() => setActiveTab('metrics')} 
                icon={<BarChart3 size={18} />}
                label="Clinical Analytics"
              />
              <Tab 
                id="sysperf" 
                active={activeTab === 'sysperf'} 
                onClick={() => setActiveTab('sysperf')} 
                icon={<Gauge size={18} />}
                label="Reliability Node"
              />
              <Tab 
                id="obs" 
                active={activeTab === 'obs'} 
                onClick={() => setActiveTab('obs')} 
                icon={<Activity size={18} />}
                label="Observability Hub"
              />
            </>
          )}
          <Tab 
            id="help" 
            active={activeTab === 'help'} 
            onClick={() => setActiveTab('help')} 
            icon={<HelpCircle size={18} />}
            label="Informatics"
          />
        </header>

        <div style={{ flex: 1, overflow: 'hidden', padding: '0 20px 20px' }}>
          {activeTab === 'chat' && (
            <IntelligenceHub key={user?.sub || 'anon'} user={user} token={token} />
          )}
          
          {activeTab === 'summary' && isPhysician && (
            <ClinicalSummary key={user?.sub || 'summary'} />
          )}

          {activeTab === 'revenue' && isPhysician && (
            <RevenueSync stats={stats} />
          )}

          {activeTab === 'metrics' && isPhysician && (
            <ClinicalAnalytics stats={stats} />
          )}

          {activeTab === 'sysperf' && isPhysician && (
            <SystemPerformance />
          )}

          {activeTab === 'obs' && isPhysician && (
            <ObservabilityHub />
          )}

          {activeTab === 'help' && (
            <InformaticsNode user={user} />
          )}
        </div>
      </main>
    </div>
  );
}

function Tab({ active, onClick, icon, label }) {
  return (
    <div className={`tab ${active ? 'active' : ''}`} onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
         {icon} <span>{label}</span>
    </div>
  );
}
