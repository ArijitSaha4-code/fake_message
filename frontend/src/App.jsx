import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Shield, Home, Activity, History as HistoryIcon } from 'lucide-react';
import LandingPage from './pages/LandingPage';
import DetectorPage from './pages/DetectorPage';
import HistoryPage from './pages/HistoryPage';

function Navigation() {
  const location = useLocation();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/5 bg-surface/30 backdrop-blur-3xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="absolute inset-0 bg-primary blur-lg opacity-50 rounded-full animate-pulse-glow"></div>
              <Shield className="w-10 h-10 text-primary relative z-10" />
            </div>
            <span className="text-2xl font-display font-bold text-gradient">
              TruthLens AI
            </span>
          </div>
          <div className="hidden md:flex space-x-1 items-center">
            {[
              { path: '/', name: 'Home', icon: Home },
              { path: '/detect', name: 'Detector', icon: Activity },
              { path: '/history', name: 'History', icon: HistoryIcon },
            ].map((item) => (
              <Link 
                key={item.name} 
                to={item.path} 
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                  location.pathname === item.path 
                  ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background text-slate-100 overflow-hidden relative aurora-bg">
        <Navigation />
        <main className="pt-24 pb-12 relative z-10 min-h-screen flex flex-col">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/detect" element={<DetectorPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
