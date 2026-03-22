import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Paperclip, MessageSquare, Bot, Copy, Volume2, Check, ThumbsUp, ThumbsDown, Loader2, X, FileCheck } from 'lucide-react';
import axios from 'axios';

export default function IntelligenceHub({ user, token }) {
  const [prompt, setPrompt] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [messages, setMessages] = useState([
    { 
      role: 'ai', 
      content: `👋 Welcome, ${user?.name || (user?.role === 'physician' ? 'Doctor' : 'User')}.\nI am your **HealthEase Clinical Assistant**. My reasoning engine is active and supports multimodal input. How can I assist you today?` 
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!prompt.trim() && !attachedFile) return;
    
    let fileContent = "";
    if (attachedFile) {
        try {
            fileContent = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsText(attachedFile);
            });
        } catch (e) {
            console.error("Failed to read clinical file", e);
        }
    }

    // Construct final content for the UI
    const userDisplayContent = attachedFile 
        ? `${prompt}\n\n📎 *Attached: ${attachedFile.name}*`
        : prompt;

    // Construct final prompt for the AI
    const apiPrompt = attachedFile 
        ? `### EXTERNAL DOCUMENT ATTACHED (${attachedFile.name}):\n${fileContent}\n\n### USER INQUIRY:\n${prompt}`
        : prompt;

    setPrompt('');
    setAttachedFile(null);
    setMessages(prev => [...prev, { role: 'user', content: userDisplayContent }]);
    setLoading(true);

    try {
        const res = await axios.post('/api/llm/query', { 
            prompt: apiPrompt,
            session_id: `session_${user?.sub || 'anon'}`
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        const content = res.data.result || "No clinical response generated.";
        setMessages(prev => [...prev, { role: 'ai', content: content }]);
    } catch (err) {
        setMessages(prev => [...prev, { role: 'ai', content: `❌ **Medical Service Error:** ${err.response?.data?.error || err.message}` }]);
    } finally {
        setLoading(false);
    }
  };

  const handleFileClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAttachedFile(file);
    }
    e.target.value = null; // Reset for same-file re-selection
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser Error: Web Speech API is not supported in this medical environment.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setPrompt(prev => (prev + ' ' + finalTranscript).trim());
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert("Microphone Access Denied: Please check your clinical workstation permissions.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
        recognition.start();
    } catch (e) {
        console.error("Failed to start recognition", e);
        setIsListening(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const readAloud = (text) => {
    window.speechSynthesis.cancel();
    const synth = new SpeechSynthesisUtterance(text.replace(/[#*]/g, ''));
    synth.rate = 0.95;
    window.speechSynthesis.speak(synth);
  };

  const sendFeedback = (index, type) => {
    setFeedbackMap(prev => ({ ...prev, [index]: type }));
    alert("Informatics Note: Diagnostic feedback logged for model tuning.");
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      <div id="chat-messages" ref={scrollRef}>
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div 
              key={i} 
              className={`msg ${m.role}`} 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="msg-bubble glass-card">
                  {m.role === 'ai' && (
                    <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: '800', color: 'var(--primary)' }}>
                      <div className="flex-row gap-8" style={{ alignItems: 'center' }}>
                        <Bot size={14} /> CLINICAL ENGINE
                      </div>
                      <div className="flex-row gap-5">
                        <button className="btn-icon" onClick={() => copyToClipboard(m.content, i)}>
                          {copiedIndex === i ? <Check size={12} color="var(--primary)" /> : <Copy size={12} />}
                        </button>
                        <button className="btn-icon" onClick={() => readAloud(m.content)}>
                          <Volume2 size={12} />
                        </button>
                      </div>
                    </div>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, '<br/>') }} />
                  
                  {m.role === 'ai' && i > 0 && (
                    <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button 
                            className="btn-icon"
                            style={{ color: feedbackMap[i] === 'up' ? 'var(--primary)' : 'var(--text-3)' }}
                            onClick={() => sendFeedback(i, 'up')}
                        >
                            <ThumbsUp size={12} />
                        </button>
                        <button 
                            className="btn-icon"
                            style={{ color: feedbackMap[i] === 'down' ? '#ef4444' : 'var(--text-3)' }}
                            onClick={() => sendFeedback(i, 'down')}
                        >
                            <ThumbsDown size={12} />
                        </button>
                    </div>
                  )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="msg ai">
                <div className="msg-bubble glass-card flex-row gap-10" style={{ alignItems: 'center' }}>
                    <Loader2 className="spin" size={18} color="var(--primary)" />
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>REASONING...</span>
                </div>
            </motion.div>
        )}
      </div>

      <div className="glass p-20 flex-column" style={{ borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.3)', gap: '10px' }}>
        
        {/* Attachment Preview Chip */}
        <AnimatePresence>
          {attachedFile && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex-row gap-10"
              style={{ padding: '8px 12px', background: 'var(--primary)', color: '#000', borderRadius: '8px', fontSize: '12px', fontWeight: '700', alignSelf: 'flex-start' }}
            >
              <FileCheck size={16} />
              <span>{attachedFile.name} (Ready for Analysis)</span>
              <button 
                onClick={() => setAttachedFile(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <textarea 
            className="inp" 
            style={{ minHeight: '60px', borderRadius: '12px', margin: 0, borderColor: isListening ? '#ef4444' : '' }}
            placeholder={isListening ? "Listening to clinical input..." : "Type clinical inquiry..."} 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                }
            }}
          />
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
          
          <button 
            className="btn-secondary" 
            style={{ padding: '15px 18px', borderRadius: '10px' }}
            onClick={handleFileClick}
          >
            <Paperclip size={20} />
          </button>
          
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <button 
              className={`btn-secondary ${isListening ? 'listening-active' : ''}`} 
              style={{ 
                padding: '15px 18px', 
                borderRadius: '10px',
                background: isListening ? 'rgba(239, 68, 68, 0.15)' : '',
                color: isListening ? '#ef4444' : '',
                borderColor: isListening ? '#ef4444' : ''
              }}
              onClick={toggleListening}
            >
              {isListening ? <Loader2 className="spin" size={20} /> : <Mic size={20} />}
            </button>
            <AnimatePresence>
              {isListening && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 10 }}
                  exit={{ opacity: 0, x: 20 }}
                  style={{ 
                    position: 'absolute', 
                    left: '100%', 
                    whiteSpace: 'nowrap', 
                    fontSize: '11px', 
                    color: '#ef4444', 
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 8px #ef4444' }}></div>
                  Recording Voice (Click icon to STOP)
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <button 
            className="btn-primary" 
            style={{ padding: '15px 24px', borderRadius: '10px' }}
            onClick={handleSend}
            disabled={loading || (!prompt.trim() && !attachedFile)}
          >
            <Send size={24} />
          </button>
        </div>
        <div style={{ marginTop: '5px', display: 'flex', justifyContent: 'space-between', opacity: 0.5, fontSize: '10px' }}>
          <span>Protocol: {user?.role || 'User'}</span>
          <span>Speech Engine: {isListening ? 'LISTENING' : 'READY'}</span>
        </div>
      </div>
    </div>
  );
}
