import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Download, Search, AlertCircle, Database, Calendar } from 'lucide-react';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/history');
      setHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ["ID,Timestamp,Prediction,Confidence,RiskLevel,Text\n"];
    const csvContent = history.map(item => 
      `${item.id},"${item.timestamp}",${item.prediction},${item.confidence},${item.risk_level},"${item.article_text.replace(/"/g, '""').substring(0, 100)}..."`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "truthlens_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredHistory = history.filter(item => 
    item.article_text?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.prediction?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-end gap-6 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">Analysis History</h1>
          <p className="text-slate-400">View past predictions stored securely in your local database.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search articles..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-white"
            />
          </div>
          <button 
            onClick={exportCSV}
            disabled={history.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-surface hover:bg-white/5 text-white rounded-xl border border-white/10 transition-colors whitespace-nowrap"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-20 flex justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface/50 text-slate-400 text-xs uppercase tracking-wider border-b border-white/10">
                  <th className="p-6 font-semibold w-48">Date / Time</th>
                  <th className="p-6 font-semibold w-32">Prediction</th>
                  <th className="p-6 font-semibold w-24">Score</th>
                  <th className="p-6 font-semibold w-32">Risk Level</th>
                  <th className="p-6 font-semibold">Article Snippet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((item, index) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
                      key={item.id} 
                      className="hover:bg-white/5 transition-colors group cursor-default"
                    >
                      <td className="p-6 text-sm text-slate-400 font-mono flex items-center gap-2">
                        <Calendar size={14} className="text-slate-600"/>
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td className="p-6">
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          item.prediction === 'REAL' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {item.prediction}
                        </span>
                      </td>
                      <td className="p-6 text-sm font-display font-bold text-white">{item.confidence}%</td>
                      <td className="p-6">
                        <span className={`text-xs font-medium uppercase tracking-wider ${
                          item.risk_level === 'HIGH' ? 'text-red-400' : item.risk_level === 'MEDIUM' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {item.risk_level || 'UNKNOWN'}
                        </span>
                      </td>
                      <td className="p-6 text-sm text-slate-300 max-w-md truncate" title={item.article_text}>
                        {item.article_text.substring(0, 80)}...
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center gap-3">
                        <Database size={40} className="opacity-20 mb-2" />
                        <p className="text-lg font-display">No history records found.</p>
                        <p className="text-sm">Try analyzing an article first.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
