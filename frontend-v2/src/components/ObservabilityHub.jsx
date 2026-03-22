import React, { useState } from 'react';
import { Activity, Shield, Layout, ExternalLink, RefreshCw, Gauge, Cpu, BarChart3, Database } from 'lucide-react';

export default function ObservabilityHub() {
  const [activeDb, setActiveDb] = useState('Executive Overview');
  
  const fullGrafana = `http://${window.location.hostname}:3303`;
  
  // Library of Clinical Dashboards Mapping to the Provisioned healthcare_main UI
  const libraries = [
    { name: 'Executive Overview', id: 'healthcare_main', icon: <Layout size={16} /> },
    { name: 'Revenue Monitoring', id: 'healthcare_main', panelId: 2, icon: <BarChart3 size={16} /> },
    { name: 'Clinical Efficiency', id: 'healthcare_main', panelId: 3, icon: <Activity size={16} /> },
    { name: 'Node Throughput', id: 'healthcare_main', panelId: 5, icon: <Cpu size={16} /> },
    { name: 'API Latency (p95)', id: 'healthcare_main', panelId: 6, icon: <Gauge size={16} /> },
  ];

  const currentDb = libraries.find(l => l.name === activeDb);
  
  // Construction of the Embed URL
  // If it's the full dashboard, we use /d/UID
  // If it's a specific panel, we use /d-solo/UID with panelId
  const isSolo = !!currentDb.panelId;
  const baseUrl = isSolo ? `${fullGrafana}/d-solo` : `${fullGrafana}/d`;
  const embedUrl = `${baseUrl}/${currentDb.id}?orgId=1&kiosk=tv&theme=dark${isSolo ? `&panelId=${currentDb.panelId}` : ''}`;

  return (
    <div className="p-20 flex-column gap-20" style={{ height: '100%', overflow: 'hidden' }}>
      <header className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <Shield size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: '800' }}>Clinical Observability Hub (Node Alpha-7)</h2>
        </div>
        <div className="flex-row gap-15">
           <div style={{ fontSize: '11px', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' }}></div>
              Prometheus Sync: ONLINE
           </div>
           <a href={fullGrafana} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-row gap-10" style={{ textDecoration: 'none', padding: '8px 15px' }}>
              <ExternalLink size={14} />
              <span style={{ fontSize: '12px' }}>Browse Full Metrics Hub</span>
           </a>
        </div>
      </header>

      <div className="grid-2" style={{ flex: 1, overflow: 'hidden', gap: '20px' }}>
        {/* Sidebar: Dashboard Library */}
        <div className="flex-column gap-15" style={{ width: '240px' }}>
           <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '1px' }}>Clinical Telemetry</div>
           <div className="flex-column gap-10">
              {libraries.map(lib => (
                <div 
                  key={lib.name} 
                  className={`glass-card p-15 flex-row gap-10 transition-all ${activeDb === lib.name ? 'active-node' : ''}`} 
                  style={{ 
                    cursor: 'pointer', 
                    border: activeDb === lib.name ? '1px solid var(--primary)' : '1px solid transparent',
                    background: activeDb === lib.name ? 'rgba(0, 255, 170, 0.05)' : ''
                  }}
                  onClick={() => setActiveDb(lib.name)}
                >
                   {React.cloneElement(lib.icon, { color: activeDb === lib.name ? 'var(--primary)' : 'var(--text-3)' })}
                   <span style={{ fontSize: '12px', fontWeight: activeDb === lib.name ? '700' : '400' }}>{lib.name}</span>
                </div>
              ))}
           </div>
           
           <div className="p-20 glass-card" style={{ marginTop: 'auto', background: 'rgba(0,0,0,0.2)', border: '1px dashed var(--border)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '8px' }}>Active Node: {activeDb}</div>
              <div className="flex-row gap-8" style={{ alignItems: 'center' }}>
                 <RefreshCw size={12} className="spin" color="var(--primary)" />
                 <span style={{ fontSize: '10px' }}>Reasoning Hub Synced</span>
              </div>
           </div>
        </div>

        {/* Main: Embedded Dashboard Output Area */}
        <div className="glass-card" style={{ flex: 1, overflow: 'hidden', padding: 0, position: 'relative', border: '1px solid var(--border)' }}>
           <iframe 
            key={embedUrl} // Force iframe reload on selection change
            src={embedUrl} 
            width="100%" 
            height="100%" 
            frameBorder="0"
            style={{ borderRadius: '12px', filter: 'contrast(1.05)' }}
            title={`Grafana - ${activeDb}`}
           />
           
           {/* Fallback & Loading Overlay */}
           <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#0b0c10', zIndex: -1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="flex-column gap-15" style={{ alignItems: 'center', color: 'var(--text-3)' }}>
                 <Gauge size={40} className="spin-slow" />
                 <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: '700', color: 'var(--text-1)' }}>Establishing Secure Clinical Connection...</div>
                    <div style={{ fontSize: '11px' }}>Synchronizing with Prometheus Node: <code>healthcare_main</code></div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
