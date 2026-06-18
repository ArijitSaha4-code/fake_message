import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Upload, FileText, Trash2, CheckCircle, AlertOctagon, Activity, ChevronRight, Mic, Volume2, Info, Link as LinkIcon, ShieldAlert, Brain } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const STEPS = [
  "Reading article...",
  "Cleaning text...",
  "Generating TF-IDF vectors...",
  "Running Random Forest...",
  "Consulting Groq AI...",
  "Comparing predictions...",
  "Building explanation..."
];

const DetectorPage = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;
  const readTime = Math.ceil(wordCount / 200);

  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setText('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (e) => setText(e.target.result);
      reader.readAsText(file);
    } else {
      setError("Please upload a valid .txt file");
    }
  };

  const analyzeNews = async () => {
    if (!text.trim()) {
      setError("Please enter some news text.");
      return;
    }
    setError('');
    setIsLoading(true);
    setResult(null);

    // Simulate Cinematic Pipeline
    for (let i = 0; i < STEPS.length; i++) {
      setCurrentStep(i);
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/predict', { text });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Backend unavailable.");
    } finally {
      setIsLoading(false);
      setCurrentStep(0);
    }
  };

  const readExplanation = () => {
    if (result?.groq_analysis?.explanation) {
      const utterance = new SpeechSynthesisUtterance(result.groq_analysis.explanation);
      window.speechSynthesis.speak(utterance);
    }
  };

  const renderLoader = () => (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="glass-card p-12 flex flex-col items-center justify-center min-h-[500px]"
    >
      <div className="w-full max-w-md space-y-6">
        <h3 className="text-2xl font-display font-bold text-center mb-8 text-white">Hybrid AI Pipeline Active</h3>
        {STEPS.map((step, index) => (
          <div key={step} className="flex items-center gap-4">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors duration-500 ${
              index < currentStep ? 'bg-green-500/20 text-green-400' : 
              index === currentStep ? 'bg-blue-500/20 text-blue-400 animate-pulse' : 'bg-slate-800 text-slate-600'
            }`}>
              {index < currentStep ? <CheckCircle size={14} /> : <Activity size={14} />}
            </div>
            <p className={`font-mono text-sm transition-colors duration-500 ${
              index < currentStep ? 'text-slate-300' : 
              index === currentStep ? 'text-blue-400 font-bold' : 'text-slate-600'
            }`}>{step}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderResult = () => {
    if (!result) return null;
    const { prediction, confidence, groq_analysis } = result;
    const isReal = prediction === 'REAL';
    
    // Tone formatting for Radar Chart
    const toneData = groq_analysis?.tone ? Object.entries(groq_analysis.tone).map(([key, val]) => ({
      subject: key, A: val, fullMark: 100
    })) : [];

    return (
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        
        {/* Top Badge Card */}
        <div className="glass-card overflow-hidden relative p-8">
          <div className={`absolute top-0 left-0 w-2 h-full ${isReal ? 'bg-green-500' : 'bg-red-500'}`} />
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <p className="text-sm tracking-widest uppercase text-slate-400 font-semibold mb-2">Authenticity Score</p>
              <div className="flex items-end gap-4">
                <span className={`text-6xl font-display font-black tracking-tighter ${isReal ? 'text-green-400' : 'text-red-500'}`}>
                  {confidence}%
                </span>
                <span className={`text-2xl font-bold mb-1 ${isReal ? 'text-green-500/50' : 'text-red-500/50'}`}>
                  {isReal ? 'VERIFIED' : 'HIGH RISK'}
                </span>
              </div>
            </div>

            {/* Circular Gauge */}
            <div className="w-32 h-32 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{value: confidence}, {value: 100 - confidence}]}
                    cx="50%" cy="50%" innerRadius={45} outerRadius={60}
                    startAngle={90} endAngle={-270} dataKey="value" stroke="none"
                  >
                    <Cell fill={isReal ? '#10b981' : '#ef4444'} />
                    <Cell fill="rgba(255,255,255,0.05)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain className={`w-8 h-8 ${isReal ? 'text-green-500' : 'text-red-500'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* AI Explanation & Red Flags */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-display font-bold text-white flex items-center gap-2"><Info className="text-primary"/> AI Explanation</h3>
              <button onClick={readExplanation} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"><Volume2 size={18}/></button>
            </div>
            <p className="text-slate-300 leading-relaxed font-light">{groq_analysis?.explanation || "No advanced explanation available."}</p>
            
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2 mt-6 mb-3"><FileText className="text-accent"/> Summary</h3>
            <p className="text-sm text-slate-400 leading-relaxed italic">{groq_analysis?.summary}</p>
          </div>

          <div className="glass-card p-6 flex flex-col justify-between">
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-4"><ShieldAlert className="text-secondary"/> Risk Analysis</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-sm text-slate-300">Clickbait Probability</span>
                <span className="font-mono font-bold text-accent">{groq_analysis?.clickbait_probability}%</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Political Bias", value: groq_analysis?.political_bias },
                  { label: "Sensationalism", value: groq_analysis?.sensationalism },
                  { label: "Propaganda", value: groq_analysis?.propaganda },
                  { label: "Unsupported", value: groq_analysis?.unsupported_claims ? 'YES' : 'NO' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <p className="text-xs text-slate-500 uppercase">{item.label}</p>
                    <p className={`font-bold text-sm ${['HIGH', 'YES'].includes(item.value) ? 'text-red-400' : 'text-slate-200'}`}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tone Radar & Facts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 min-h-[300px] flex flex-col">
            <h3 className="text-lg font-display font-bold text-white mb-4">Emotional Tone</h3>
            <div className="flex-1 -ml-6 -mr-6">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={toneData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Radar name="Tone" dataKey="A" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2"><LinkIcon size={18}/> Verification Sources</h3>
            <p className="text-sm text-slate-400 mb-4">Groq recommends cross-referencing this topic with:</p>
            <div className="flex flex-wrap gap-3">
              {groq_analysis?.sources?.map((src, idx) => (
                <a key={idx} href={`https://www.google.com/search?q=${src}+news`} target="_blank" rel="noreferrer" className="px-4 py-2 bg-surface/80 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium text-blue-300">
                  {src}
                </a>
              ))}
            </div>

            {groq_analysis?.suspicious_sentences?.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-bold text-red-400 mb-2">⚠ Suspicious Claims Detected</h4>
                <ul className="list-disc pl-5 space-y-2">
                  {groq_analysis.suspicious_sentences.map((sent, idx) => (
                    <li key={idx} className="text-xs text-slate-400">{sent}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 flex flex-col h-[calc(100vh-160px)] min-h-[600px]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-display font-bold">Input</h2>
              <div className="flex gap-2">
                <button 
                  onClick={toggleListen}
                  className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse' : 'bg-surface border border-white/10 text-slate-400 hover:text-white'}`}
                  title="Voice Input"
                >
                  <Mic size={18} />
                </button>
                <label className="p-2 bg-surface border border-white/10 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer">
                  <Upload size={18} />
                  <input type="file" accept=".txt" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex-1 relative mb-4">
              <textarea
                className="absolute inset-0 w-full h-full bg-surface/50 border border-white/10 rounded-2xl p-6 text-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 custom-scrollbar resize-none transition-all"
                placeholder="Paste your news article or headline here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="flex justify-between items-center text-xs text-slate-500 uppercase tracking-widest font-semibold mb-6">
              <div className="flex gap-4">
                <span>{wordCount} Words</span>
                <span>{charCount} Chars</span>
                <span>{readTime}m Read</span>
              </div>
              <button onClick={() => setText('')} className="hover:text-red-400 transition-colors flex items-center gap-1">
                <Trash2 size={14} /> Clear
              </button>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-3">
                <AlertOctagon size={18} /> {error}
              </motion.div>
            )}

            <button
              onClick={analyzeNews}
              disabled={isLoading || !text.trim()}
              className="w-full py-5 bg-gradient-to-r from-primary to-accent rounded-2xl font-display font-bold text-xl text-white shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_50px_rgba(79,70,229,0.5)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"
            >
              Analyze with AI <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {isLoading ? renderLoader() : result ? renderResult() : (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass-card p-12 flex flex-col items-center justify-center h-[calc(100vh-160px)] min-h-[600px] border-dashed border-white/20"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                  <Brain className="w-24 h-24 text-slate-700 relative z-10" />
                </div>
                <h3 className="mt-8 text-2xl font-display font-bold text-slate-500">Awaiting Article Input</h3>
                <p className="text-slate-600 mt-2 text-center max-w-sm">Enter text to unleash the TruthLens Hybrid Decision Engine</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default DetectorPage;
