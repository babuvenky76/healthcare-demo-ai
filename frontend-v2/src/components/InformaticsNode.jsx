import React from 'react';
import { BookOpen, Sparkles, ShieldCheck, Map, Lightbulb, Mail, Phone, ExternalLink, ChevronRight, CheckCircle2, Lock } from 'lucide-react';

export default function InformaticsNode({ user }) {
  const isPhysician = user?.role === 'physician';

  if (!isPhysician) {
    return (
      <div className="p-20 flex-column gap-30" style={{ height: '100%', overflowY: 'auto', paddingBottom: '100px' }}>
        <section className="flex-column gap-15">
          <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
            <Sparkles size={24} color="var(--primary)" />
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Patient Service Companion</h2>
          </div>
          <div className="glass-card p-20 flex-column gap-10">
            <div style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '15px' }}>Your Data, Your Control</div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: '1.4' }}>
              Welcome to your clinical health bridge. This node is securely linked to your personal medical records.
              You may use the <b>Intelligence Hub</b> to ask clinical questions, set health goals, and understand 
              your diagnostic status.
            </div>
          </div>
        </section>

        <section className="p-30 glass-card flex-column gap-20" style={{ background: 'rgba(0, 255, 170, 0.03)', borderColor: 'var(--primary)' }}>
          <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
            <ShieldCheck size={24} color="var(--primary)" />
            <h2 style={{ fontSize: '20px' }}>Zero-Knowledge Privacy Policy</h2>
          </div>
          <div className="flex-column gap-15">
            <div style={{ fontSize: '13px', color: 'var(--text-1)', fontWeight: '700' }}>🔒 Strict Record Isolation</div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>
              In compliance with medical security protocols, you can <b>only query your own records</b>. 
              The AI reasoning engine will not provide information on other facility patients or hospital-wide 
              operational data.
            </div>
          </div>
        </section>

        <section className="flex-column gap-15">
          <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
            <BookOpen size={24} color="var(--primary)" />
            <h2 style={{ fontSize: '20px' }}>Patient Manual</h2>
          </div>
          <div className="glass-card p-20 flex-column gap-15">
            <NavItem tab="Intelligence Hub" desc="Your primary chat window. Use voice or text to inquire about your health markers." />
            <NavItem tab="Medical Support" desc="Need help with your account or medical appointments? Reach out to the clinic below." />
          </div>
        </section>

        <section className="flex-column gap-15">
           <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
             <Lightbulb size={24} color="var(--primary)" />
             <h2 style={{ fontSize: '20px' }}>Try Your First Clinical Query</h2>
           </div>
           <UseCaseCard 
             scenario="Analyze Your Status" 
             prompt="Explain my HbA1c result of 8.4% and what it means for my health." 
             data="Factual health explanations delivered in plain language."
           />
        </section>

        <ContactFooter />
      </div>
    );
  }

  // Physician Implementation
  return (
    <div className="p-20 flex-column gap-30" style={{ height: '100%', overflowY: 'auto', paddingBottom: '100px' }}>
      
      <section className="flex-column gap-15">
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <Sparkles size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Physician Intelligence Hub</h2>
        </div>
        <div className="grid-2" style={{ gap: '15px' }}>
          <FeatureCard 
            title="Reasoning Engine v2.4" 
            desc="Role-adaptive LLM for point-blank physician insights or supportive patient health explainers." 
          />
          <FeatureCard 
            title="Multimodal Clinical Input" 
            desc="Support for high-fidelity speech-to-text and medical record file attachments." 
          />
          <FeatureCard 
            title="Observability Hub" 
            desc="Live Prometheus telemetry integrated with Grafana for clinical node health monitoring." 
          />
          <FeatureCard 
            title="HIPAA-Grade Security" 
            desc="Zero-trust database access with dynamic PII masking and session-isolated clinical nodes." 
          />
        </div>
      </section>

      <section className="p-30 glass-card flex-column gap-20" style={{ background: 'rgba(0, 255, 170, 0.03)', borderColor: 'var(--primary)' }}>
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <ShieldCheck size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '20px' }}>Solving Modern Healthcare Painpoints</h2>
        </div>
        <div className="flex-column gap-10">
          <PainpointItem text="✅ Reduced Physician Burnout: Automates clinical summarization and ICD-10 coding." />
          <PainpointItem text="✅ Eradicated Data Silos: Unifies billing revenue with clinical analytics in one node." />
          <PainpointItem text="✅ Enhanced Patient Trust: Provides transparent, factual health metrics directly to patients." />
          <PainpointItem text="✅ Eliminated Reasoning Blind-Spots: Live observability ensures medical AI accuracy." />
        </div>
      </section>

      <section className="flex-column gap-15">
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <BookOpen size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '20px' }}>Physician Navigation Guide (Full Node)</h2>
        </div>
        <div className="glass-card p-20 flex-column gap-15">
          <NavItem tab="Intelligence Hub" desc="Your primary workspace for clinical chat and voice-driven diagnostic inquiries." />
          <NavItem tab="Clinical Summary" desc="Tool for generating PDF/printed summaries from medical reports and physician notes." />
          <NavItem tab="Revenue Sync" desc="Live monitoring of hospital billings, collections, and audit trails." />
          <NavItem tab="Clinical Analytics" desc="Overview of facility health trends, retention rates, and demographic shifts." />
          <NavItem tab="Reliability Node" desc="System performance overview: Latency, CPU load, and storage health." />
          <NavItem tab="Observability Hub" desc="Deep-dive into synchronized Grafana dashboards for real-time telemetry." />
        </div>
      </section>

      <ContactFooter />
    </div>
  );
}

function ContactFooter() {
  return (
    <footer className="p-30 glass-card flex-row" style={{ marginTop: '20px', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
      <div className="flex-column gap-5">
        <div style={{ fontSize: '12px', opacity: 0.5 }}>Clinical Support Hub</div>
        <div style={{ fontWeight: '700', fontSize: '18px' }}>Need Assistance?</div>
      </div>
      <div className="flex-row gap-30">
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <Mail size={18} color="var(--primary)" />
          <span style={{ fontSize: '14px' }}>support@healthease.io</span>
        </div>
        <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
          <Phone size={18} color="var(--primary)" />
          <span style={{ fontSize: '14px' }}>+1 (555) 789-NODE</span>
        </div>
      </div>
    </footer>
  );
}

function FeatureCard({ title, desc }) {
  return (
    <div className="glass-card p-20 flex-column gap-10">
      <div style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '15px' }}>{title}</div>
      <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: '1.4' }}>{desc}</div>
    </div>
  );
}

function PainpointItem({ text }) {
  return (
    <div className="flex-row gap-10" style={{ fontSize: '13px', color: 'var(--text-1)' }}>
      {text}
    </div>
  );
}

function NavItem({ tab, desc }) {
  return (
    <div className="flex-row gap-15" style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ width: '130px', flexShrink: 0, fontWeight: '700', fontSize: '13px' }}>{tab}</div>
      <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{desc}</div>
    </div>
  );
}

function UseCaseCard({ scenario, prompt, data }) {
  return (
    <div className="glass-card p-20 flex-column gap-12" style={{ borderLeft: '3px solid var(--primary)' }}>
      <div style={{ fontSize: '12px', fontWeight: '800', opacity: 0.7 }}>{scenario}</div>
      <div className="p-10" style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '6px' }}>
         <code>&gt; {prompt}</code>
      </div>
      <div style={{ fontSize: '10px', color: 'var(--primary)' }}>Sample Data Trace: {data}</div>
    </div>
  );
}
