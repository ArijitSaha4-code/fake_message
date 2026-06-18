import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Brain, Zap, CheckCircle, Globe2, ChevronRight, Activity } from 'lucide-react';

const AnimatedCounter = ({ value, suffix = '', duration = 2 }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    const totalFrames = Math.round((duration * 1000) / 16);
    let frame = 0;
    
    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const currentCount = (end * progress).toFixed(value.toString().includes('.') ? 1 : 0);
      setCount(currentCount);
      
      if (frame === totalFrames) {
        clearInterval(counter);
        setCount(value);
      }
    }, 16);
    
    return () => clearInterval(counter);
  }, [value, duration]);

  return <span className="font-display">{count}{suffix}</span>;
};

const StatCard = ({ icon: Icon, title, value, suffix, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -5, scale: 1.02 }}
    className="glass-card p-6 flex flex-col justify-between group overflow-hidden relative"
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500"></div>
    <div className="flex items-center space-x-4 mb-4 relative z-10">
      <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-primary group-hover:text-accent transition-colors duration-300">
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-sm font-medium text-slate-400 tracking-wide uppercase">{title}</p>
    </div>
    <div className="relative z-10">
      <p className="text-4xl font-bold text-white tracking-tight">
        <AnimatedCounter value={value} suffix={suffix} />
      </p>
    </div>
  </motion.div>
);

const LandingPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl aspect-square pointer-events-none opacity-20 z-0 flex items-center justify-center">
         <Globe2 className="w-full h-full text-primary animate-[spin_120s_linear_infinite]" />
      </div>

      <div className="text-center max-w-5xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center space-x-2 bg-surface/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full mb-8 shadow-xl"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-300">TruthLens AI Engine v2.0 Live</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl font-display font-bold tracking-tighter mb-6 leading-tight"
        >
          Detect Fake News with <br className="hidden md:block"/>
          <span className="text-gradient drop-shadow-2xl">AI Confidence</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-xl md:text-2xl text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed font-light"
        >
          Analyze articles using traditional Machine Learning paired with Large Language Models for deeper reasoning, tone mapping, and source credibility analysis.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6"
        >
          <Link to="/detect">
            <button className="group relative px-8 py-4 bg-white text-background rounded-2xl font-bold text-lg overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all hover:scale-105 hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] flex items-center gap-2">
              <span className="relative z-10 flex items-center gap-2">Start Detection <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </button>
          </Link>
          <a href="#demo">
            <button className="px-8 py-4 glass-panel rounded-2xl text-white font-semibold text-lg hover:bg-white/10 transition-all flex items-center gap-2">
              <Activity className="w-5 h-5" /> Explore Demo
            </button>
          </a>
        </motion.div>
      </div>

      <div className="w-full mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        <StatCard icon={CheckCircle} title="Accuracy" value="99.1" suffix="%" delay={0.4} />
        <StatCard icon={Zap} title="Avg Response" value="0.8" suffix="s" delay={0.5} />
        <StatCard icon={Shield} title="Articles Checked" value="1.2" suffix="M+" delay={0.6} />
        <StatCard icon={Brain} title="AI Models" value="3" suffix="" delay={0.7} />
      </div>
    </div>
  );
};

export default LandingPage;
