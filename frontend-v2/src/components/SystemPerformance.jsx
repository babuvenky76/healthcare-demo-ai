import React from 'react';
import { Gauge, Cpu, MemoryStick, HardDrive, CheckCircle2, AlertCircle, Signal } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SystemPerformance() {
  const metrics = [
    { label: 'Intelligence node Latency', value: '42ms', icon: <Signal size={18} color="var(--primary)" />, health: 'Optimal' },
    { label: 'LLM Reasoning Load', value: '2.4%', icon: <Cpu size={18} color="#3b82f6" />, health: 'Idle' },
    { label: 'Memory Allocation', value: '1.2 GB / 64 GB', icon: <MemoryStick size={18} color="#f59e0b" />, health: 'Stable' },
    { label: 'Secure Storage Health', value: '99.9%', icon: <HardDrive size={18} color="#ef4444" />, health: 'Optimal' },
  ];

  return (
    <div className="p-20 flex-column gap-20" style={{ height: '100%', overflowY: 'auto' }}>
      <header className="flex-row" style={{ alignItems: 'center', gap: '10px' }}>
        <Gauge size={24} color="var(--primary)" />
        <h2 style={{ fontSize: '20px' }}>Application Reliability & Performance</h2>
      </header>

      {/* Real-time Health Monitor */}
      <div className="glass-card p-24 flex-column gap-20" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
         <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="flex-column">
               <span style={{ fontSize: '11px', color: 'var(--text-3)', fontWeight: '700', textTransform: 'uppercase' }}>Active System Node</span>
               <div style={{ fontSize: '28px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 color="var(--primary)" size={32} />
                  Operational: Node-Alpha-1
               </div>
            </div>
            <div className="flex-row gap-5" style={{ alignItems: 'center' }}>
               <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' }}></div>
               <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--primary)' }}>LIVE REASONING</span>
            </div>
         </div>

         <div className="grid-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
            {metrics.map(m => (
               <div key={m.label} className="p-15" style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div style={{ color: 'var(--text-3)', fontSize: '10px', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {m.icon} <span>{m.health}</span>
                  </div>
                  <div style={{ fontWeight: '800', fontSize: '18px' }}>{m.value}</div>
                  <div style={{ color: 'var(--text-2)', fontSize: '10px', marginTop: '4px' }}>{m.label}</div>
               </div>
            ))}
         </div>
      </div>

      <div className="grid-2" style={{ gap: '20px' }}>
        <div className="glass-card p-24 flex-column gap-15">
           <div className="sidebar-label">Reasoning Engine Telemetry (Last 4H)</div>
           <div className="flex-column gap-5" style={{ height: '200px', display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid var(--border)', borderLeft: '1px solid var(--border)', padding: '10px' }}>
              <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px', height: '100%' }}>
                 {[40, 60, 45, 80, 50, 90, 30, 70, 55, 65, 45, 85].map((h, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ height: 0 }} animate={{ height: `${h}%` }} 
                      style={{ flex: 1, background: 'var(--primary)', borderRadius: '2px 2px 0 0', opacity: 0.8 }} 
                    />
                 ))}
              </div>
           </div>
        </div>

        <div className="glass-card p-24 flex-column gap-15">
           <div className="sidebar-label">Node-Alpha Service Uptime</div>
           <div className="flex-column" style={{ height: '200px', gap: '30px', justifyContent: 'center' }}>
               <div className="flex-column gap-10">
                  <div className="flex-row" style={{ justifyContent: 'space-between', fontSize: '12px' }}>
                     <span>Clinical API (hc-api)</span>
                     <span style={{ color: 'var(--primary)' }}>99.98%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                     <div style={{ width: '99.9%', height: '100%', background: 'var(--primary)', borderRadius: '3px' }}></div>
                  </div>
               </div>
               
               <div className="flex-column gap-10">
                  <div className="flex-row" style={{ justifyContent: 'space-between', fontSize: '12px' }}>
                     <span>Reasoning Engine (hc-llm)</span>
                     <span style={{ color: 'var(--primary)' }}>99.12%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                     <div style={{ width: '99.1%', height: '100%', background: 'var(--primary)', borderRadius: '3px' }}></div>
                  </div>
               </div>
           </div>
        </div>
      </div>
    </div>
  );
}
