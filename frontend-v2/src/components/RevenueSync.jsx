import React from 'react';
import { TrendingUp, DollarSign, Wallet, ArrowUpRight, BarChart3, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RevenueSync({ stats }) {
  const totalRevenue = stats?.total_revenue || 0;
  const collections = Math.floor(totalRevenue * 0.92);
  const pending = totalRevenue - collections;

  return (
    <div className="p-20 flex-column gap-20" style={{ height: '100%', overflowY: 'auto' }}>
      <header className="flex-row" style={{ alignItems: 'center', gap: '10px' }}>
        <TrendingUp size={24} color="var(--primary)" />
        <h2 style={{ fontSize: '20px' }}>Operational Revenue Sync (CMC Node)</h2>
      </header>

      <div className="grid-2">
        {/* Main Card */}
        <div className="glass-card p-24 flex-column gap-15" style={{ background: 'rgba(0, 255, 170, 0.05)', border: '1px solid rgba(0, 255, 170, 0.2)' }}>
          <div className="flex-row" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase' }}>Total Facility Billings</span>
            <DollarSign size={20} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '48px', fontWeight: '800', letterSpacing: '-1px' }}>₹{totalRevenue.toLocaleString()}</div>
          <div className="flex-row gap-10" style={{ alignItems: 'center', fontSize: '13px', color: 'var(--text-2)' }}>
            <ArrowUpRight size={16} color="var(--primary)" /> 
            <span>+12.4% vs last diagnostic cycle</span>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="flex-column gap-15">
           <div className="glass-card p-20 flex-row gap-15" style={{ alignItems: 'center' }}>
              <div style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <Wallet size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>Actual Collections (Received)</div>
                <div style={{ fontWeight: '700' }}>₹{collections.toLocaleString()}</div>
              </div>
           </div>
           
           <div className="glass-card p-20 flex-row gap-15" style={{ alignItems: 'center' }}>
              <div style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>Pending Insurance Settlement</div>
                <div style={{ fontWeight: '700', color: '#f59e0b' }}>₹{pending.toLocaleString()}</div>
              </div>
           </div>
        </div>
      </div>

      <div className="glass-card p-20">
         <div className="sidebar-label" style={{ marginBottom: '15px' }}>Automated Billing Audit Feed</div>
         <div className="flex-column gap-10">
            {[
              { id: 'TXN-901', amount: '₹14,500', status: 'Verified', patient: 'CH-ANI-004' },
              { id: 'TXN-902', amount: '₹2,100', status: 'Syncing', patient: 'CH-SAR-012' },
              { id: 'TXN-903', amount: '₹8,900', status: 'Verified', patient: 'CH-MEH-001' }
            ].map(tx => (
              <div key={tx.id} className="flex-row" style={{ justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '13px' }}>
                <span>{tx.id} - Patient {tx.patient}</span>
                <div className="flex-row gap-10">
                  <span style={{ fontWeight: '700' }}>{tx.amount}</span>
                  <span style={{ color: tx.status === 'Verified' ? 'var(--primary)' : '#f59e0b' }}>● {tx.status}</span>
                </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
