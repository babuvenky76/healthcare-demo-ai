import React from 'react';
import { BarChart3, Activity, Users, Heart, AlertCircle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ClinicalAnalytics({ stats }) {
  const clinicianStats = [
    { label: 'Clinic Health Score', value: '98.2%', icon: <Heart size={18} color="#ef4444" />, trend: '+0.4%' },
    { label: 'Active Diagnostic Sessions', value: stats?.total_records || '14', icon: <Activity size={18} color="var(--primary)" />, trend: '+2' },
    { label: 'Patient Retention Rate', value: '94.5%', icon: <Users size={18} color="#3b82f6" />, trend: '+1.1%' },
    { label: 'Clinical Response Accuracy', value: '99.1%', icon: <AlertCircle size={18} color="#f59e0b" />, trend: '+0.05%' },
  ];

  return (
    <div className="p-20 flex-column gap-20" style={{ height: '100%', overflowY: 'auto' }}>
      <header className="flex-row" style={{ alignItems: 'center', gap: '10px' }}>
        <BarChart3 size={24} color="var(--primary)" />
        <h2 style={{ fontSize: '20px' }}>Clinical Health & Patient Analytics</h2>
      </header>

      {/* Stats Grid */}
      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        {clinicianStats.map((stat, i) => (
          <div key={stat.label} className="glass-card p-20 flex-column gap-10">
             <div className="flex-row" style={{ justifyContent: 'space-between', opacity: 0.6 }}>
                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>{stat.label}</span>
                {stat.icon}
             </div>
             <div className="flex-row" style={{ alignItems: 'flex-end', gap: '10px' }}>
                <span style={{ fontSize: '28px', fontWeight: '800' }}>{stat.value}</span>
                <span style={{ fontSize: '12px', color: 'var(--primary)', marginBottom: '5px' }}>{stat.trend}</span>
             </div>
          </div>
        ))}
      </div>

      {/* Patient Demographic Extraction */}
      <div className="grid-2">
        <div className="glass-card p-24 flex-column gap-15">
           <div className="sidebar-label">Patient Demographics (Live)</div>
           <div style={{ height: '240px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', overflow: 'hidden', padding: '10px' }}>
              {/* Fake visual bar chart - simulating analytics */}
              {[
                { l: 'Pediatric (0-12)', v: 34 },
                { l: 'Adult (13-59)', v: 48 },
                { l: 'Geriatric (60+)', v: 18 }
              ].map(group => (
                <div key={group.l} className="flex-column gap-5" style={{ marginBottom: '15px' }}>
                   <div style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{group.l}</span>
                      <span>{group.v}%</span>
                   </div>
                   <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <motion.div 
                        initial={{ width: 0 }} animate={{ width: `${group.v}%` }} 
                        transition={{ duration: 1, delay: 0.2 }}
                        style={{ height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px rgba(0, 255, 170, 0.5)' }} 
                      />
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="glass-card p-24 flex-column gap-15">
           <div className="sidebar-label">Clinical Trend (Diagnostic Efficacy)</div>
           <div style={{ height: '240px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', position: 'relative', overflow: 'hidden' }}>
              {/* Simulated Area Chart SVG */}
              <svg viewBox="0 0 400 200" style={{ position: 'absolute', bottom: 0, width: '100%' }}>
                <path d="M0,180 C50,160 100,100 150,120 C200,140 250,60 300,80 C350,100 400,40 400,200 L0,200 Z" fill="rgba(0, 255, 170, 0.1)" />
                <path d="M0,180 C50,160 100,100 150,120 C200,140 250,60 300,80 C350,100 400,40" fill="none" stroke="var(--primary)" strokeWidth="3" />
              </svg>
              <div style={{ padding: '20px', zIndex: 1, position: 'relative' }}>
                 <div style={{ fontSize: '24px', fontWeight: '800' }}>94% Accuracy</div>
                 <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>AI Reasoning Verification (CMC Sync)</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
