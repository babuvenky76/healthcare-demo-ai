import React, { useState, useEffect } from 'react';
import { Lock, Unlock, ShieldCheck, User, Stethoscope, HeartPulse, Activity } from 'lucide-react';

export default function Sidebar({ user, onLogin, onLogout, loading }) {
  const [profile, setProfile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Auto-fill logic when role selection changes
  useEffect(() => {
    if (profile === 'physician') {
      setEmail('doctor@health.demo');
      setPassword('doctor-pass');
    } else if (profile === 'patient') {
      setEmail('mahesh@hospital.com');
      setPassword('password123');
    } else {
      setEmail('');
      setPassword('');
    }
  }, [profile]);

  // Force reset when user state changes (logout)
  useEffect(() => {
    if (!user) {
        setProfile('');
        setEmail('');
        setPassword('');
    }
  }, [user]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (email && password) {
        onLogin(email, password);
    }
  };

  return (
    <aside className="sidebar glass">
      <div className="flex-row gap-10" style={{ alignItems: 'center', marginBottom: '35px' }}>
        <div className="logo-badge pulse-anim">
          <HeartPulse size={26} color="#000" strokeWidth={2.5} />
        </div>
        <div>
          <h2 style={{ fontSize: '20px', letterSpacing: '-0.5px', fontWeight: '800' }}>Health<span style={{ color: 'var(--primary)' }}>Ease</span></h2>
          <div className="flex-row gap-5" style={{ alignItems: 'center', opacity: 0.8 }}>
            <Activity size={10} color="var(--primary)" />
            <span style={{ fontSize: '10px', color: 'var(--text-2)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>AI Medical Node</span>
          </div>
        </div>
      </div>

      <div className="sidebar-label">Security Protocol</div>
      
      <div className="glass-card p-20 flex-column" style={{ background: 'rgba(255,255,255,0.01)', position: 'relative' }}>
        <div style={{ fontSize: '11px', color: (user ? 'var(--primary)' : 'var(--text-3)'), marginBottom: '15px', fontWeight: '600' }}>
          {user ? `Active Session: ${user.name}` : 'No Session Active'}
        </div>

        {!user ? (
          <form onSubmit={handleLogin} className="flex-column gap-15">
            <select 
              className="inp" 
              value={profile} 
              onChange={(e) => setProfile(e.target.value)}
              disabled={loading}
              style={{ cursor: 'pointer' }}
            >
              <option value="">-- Role Selection --</option>
              <option value="physician">🩺 Physician Profile</option>
              <option value="patient">👤 Patient Profile</option>
            </select>

            <input 
              type="email" 
              className="inp" 
              placeholder="Clinical ID / Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />

            <input 
              type="password" 
              className="inp" 
              placeholder="Security Passphrase" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '5px' }}
              disabled={loading || !email || !password}
            >
              <Unlock size={18} style={{ marginRight: '8px' }} />
              {loading ? 'Verifying...' : 'Start Secure Session'}
            </button>
          </form>
        ) : (
          <div className="flex-column gap-10">
            <div style={{ background: 'rgba(0, 255, 170, 0.05)', padding: '15px', borderRadius: '10px', border: '1px solid rgba(0, 255, 170, 0.2)' }}>
               <div style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: '800', marginBottom: '5px' }}>NODE ACTIVE</div>
               <div style={{ fontSize: '12px', fontWeight: '700' }}>{user.email || user.sub}</div>
            </div>
            <button 
              type="button" 
              className="btn-secondary" 
              style={{ width: '100%', marginTop: '10px', borderColor: 'var(--primary)', color: 'var(--primary)', fontWeight: '700' }}
              onClick={onLogout}
            >
              <Lock size={18} style={{ marginRight: '8px' }} />
              End Medical Session
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 'auto', padding: '10px', fontSize: '11px', color: 'var(--text-3)' }}>
        <div style={{ marginBottom: '4px' }}><strong>System Status:</strong> Node-1 (Active)</div>
        <div>Encryption: AES-256 (Clinician RSA)</div>
      </div>
    </aside>
  );
}
