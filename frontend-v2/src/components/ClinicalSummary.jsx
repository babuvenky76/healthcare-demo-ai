import React, { useState } from 'react';
import { FileText, Paperclip, Send, Loader2, ClipboardCheck, Sparkles, Printer, Download, Copy, Check, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import jsPDF from 'jspdf';

export default function ClinicalSummary() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState('');
  const [protocol, setProtocol] = useState('comprehensive');
  const [fileName, setFileName] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const generateSummary = async () => {
    if (!notes && !fileName) {
        alert("Please provide clinical notes or attach a medical record.");
        return;
    }
    setLoading(true);
    setResult('');
    
    try {
        const token = localStorage.getItem('hc_token');
        const res = await axios.post('/api/llm/query', { 
            prompt: `### CLINICAL SUMMARY REQUEST\nProtocol: ${protocol}\nObservations: ${notes}\nAttached File: ${fileName || 'None'}`,
            format: protocol // We use format field to trigger the template on the backend
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        setResult(res.data.result || "No clinical summary generated.");
    } catch (err) {
        setResult(`❌ **Clinical Extraction Error:** ${err.response?.data?.error || err.message}`);
    } finally {
        setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(result.replace(/[#*]/g, ''), 180);
    doc.setFontSize(14);
    doc.text(`Clinical Diagnostic Summary - ${new Date().toLocaleDateString()}`, 10, 20);
    doc.setFontSize(10);
    doc.text(splitText, 10, 30);
    doc.save(`Clinical_Summary_${Date.now()}.pdf`);
  };

  const printSummary = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>Clinical Summary</title><style>body{font-family: sans-serif; padding: 40px; line-height: 1.6;}</style></head>
        <body>
          <h2>Clinical Summary Output</h2>
          <hr/>
          <pre style="white-space: pre-wrap;">${result.replace(/[#*]/g, '')}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-20 flex-column gap-20" style={{ height: 'calc(100vh - 100px)', overflow: 'hidden' }}>
      <header className="flex-row" style={{ alignItems: 'center', gap: '10px' }}>
        <Sparkles size={24} color="var(--primary)" />
        <h2 style={{ fontSize: '20px' }}>Advanced Clinical Case Summarizer</h2>
      </header>

      <div className="grid-2" style={{ flex: 1, overflow: 'hidden' }}>
        {/* Left: Input Console */}
        <div className="flex-column gap-15" style={{ overflowY: 'auto', paddingRight: '10px' }}>
          <div className="sidebar-label">Clinical Data Input</div>
          
          <div className="glass-card p-20 flex-column gap-15">
             <label className="flex-column gap-5">
               <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-2)' }}>Summary Protocol</span>
               <select className="inp" value={protocol} onChange={(e) => setProtocol(e.target.value)}>
                 <option value="comprehensive">Comprehensive Case Study</option>
                 <option value="er-triage">ER Triage Brief</option>
                 <option value="discharge">Discharge Summary</option>
                 <option value="billing">Revenue/Billing Audit</option>
               </select>
             </label>

             <label className="flex-column gap-5">
               <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-2)' }}>Additional Clinical Observations</span>
               <textarea 
                className="inp" 
                style={{ minHeight: '180px' }} 
                placeholder="Paste clinical history or add physician notes here..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
               />
             </label>

             <div className="flex-row gap-10" style={{ alignItems: 'center' }}>
                <label className="btn-secondary flex-row gap-10" style={{ cursor: 'pointer', flex: 1, justifyContent: 'center' }}>
                   <Paperclip size={18} />
                   <span>{fileName || 'Attach Record'}</span>
                   <input type="file" hidden onChange={handleFileChange} />
                </label>
                <button 
                  className="btn-primary flex-row gap-10" 
                  style={{ flex: 1.5, justifyContent: 'center' }}
                  onClick={generateSummary}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="spin" size={20} /> : <Sparkles size={20} />}
                  <span>Generate Summary</span>
                </button>
             </div>
          </div>
        </div>

        {/* Right: Structured Output Area (Scrollable) */}
        <div className="flex-column gap-15" style={{ height: '100%', overflow: 'hidden' }}>
           <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="sidebar-label" style={{ margin: 0 }}>Clinical Intelligence Output</div>
                <div className="flex-row gap-10">
                    <button className="btn-icon" onClick={copyResult} title="Copy" disabled={!result}>
                        {copied ? <Check size={16} color="var(--primary)" /> : <Copy size={16} />}
                    </button>
                    <button className="btn-icon" onClick={downloadPDF} title="Download PDF" disabled={!result}>
                        <Download size={16} />
                    </button>
                    <button className="btn-icon" onClick={printSummary} title="Print" disabled={!result}>
                        <Printer size={16} />
                    </button>
                </div>
           </div>

           <div 
            className="glass-card flex-column" 
            style={{ 
              flex: 1, 
              background: 'rgba(0,0,0,0.3)', 
              overflowY: 'auto',
              padding: '24px',
              fontFamily: 'monospace',
              fontSize: '13px',
              border: '1px solid var(--border)',
              position: 'relative',
              borderRadius: '12px'
            }}
           >
             <AnimatePresence mode="wait">
               {loading ? (
                 <motion.div 
                   key="loading"
                   className="flex-column" 
                   style={{ height: '100%', alignItems: 'center', justifyContent: 'center', gap: '20px' }}
                   initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 >
                    <Loader2 className="spin" size={48} color="var(--primary)" />
                    <span style={{ color: 'var(--primary)', fontWeight: '600', letterSpacing: '1px' }}>REASONING OVER CLINICAL NODES...</span>
                 </motion.div>
               ) : result ? (
                 <motion.div 
                   key="result"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   style={{ height: '100%' }}
                 >
                    <div style={{ color: 'var(--text-1)', lineHeight: '1.8' }} dangerouslySetInnerHTML={{ __html: result.replace(/\n/g, '<br/>') }} />
                 </motion.div>
               ) : (
                 <div className="flex-column" style={{ height: '100%', alignItems: 'center', justifyContent: 'center', opacity: 0.3, textAlign: 'center' }}>
                   <Bot size={64} style={{ marginBottom: '20px' }} />
                   <div>Structured diagnostic summary will appear here after clinical session.</div>
                 </div>
               )}
             </AnimatePresence>
           </div>
        </div>
      </div>
    </div>
  );
}
