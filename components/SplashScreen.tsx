
import React, { useState, useEffect } from 'react';

const SplashScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);

  const logs = [
    "Initializing neural core...",
    "Syncing document vector space...",
    "Calibrating RAG pipeline thresholds...",
    "Securing enterprise endpoints...",
    "System ready."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 20);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const logInterval = setInterval(() => {
      setLogIndex(prev => (prev < logs.length - 1 ? prev + 1 : prev));
    }, 600);
    return () => clearInterval(logInterval);
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-[100] overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent"></div>
      </div>

      {/* Center Logo Area */}
      <div className="relative mb-12 animate-pulse">
        <div className="w-24 h-24 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.5)] relative z-10">
          <i className="fa-solid fa-brain text-white text-5xl"></i>
          {/* Scanning Line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-white/50 shadow-[0_0_10px_white] animate-[scan_2s_ease-in-out_infinite]"></div>
        </div>
        {/* Orbiting Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-indigo-500/20 rounded-full animate-[spin_3s_linear_infinite]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border border-indigo-500/10 rounded-full animate-[spin_5s_linear_infinite_reverse]"></div>
      </div>

      <div className="text-center relative z-10 max-w-xs w-full px-6">
        <h2 className="text-2xl font-black text-white tracking-tighter mb-2">
          DOCINTEL<span className="text-indigo-500">PRO</span>
        </h2>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-900 rounded-full h-1 mb-6 overflow-hidden border border-white/5">
          <div 
            className="bg-indigo-500 h-full transition-all duration-100 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {/* Initialization Logs */}
        <div className="h-6 overflow-hidden">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em] animate-in slide-in-from-bottom-2 fade-in duration-300">
            {logs[logIndex]}
          </p>
        </div>
      </div>

      {/* Decorative Text */}
      <div className="absolute bottom-12 text-center">
        <p className="text-[10px] text-slate-600 font-bold tracking-widest uppercase">
          Enterprise Intelligence Infrastructure v3.1
        </p>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
