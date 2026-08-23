import React, { useState, useEffect } from 'react';

interface SystemSimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartCall: () => void;
}

export const SystemSimulationModal: React.FC<SystemSimulationModalProps> = ({
  isOpen,
  onClose,
  onStartCall,
}) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const simulationSteps = [
    "Initializing Sara Neural Core v3.7...",
    "Verifying Local High-EQ Conversational Engine...",
    "Synchronizing Web Audio & Speech Recognition Pipelines...",
    "Loading Long-Term Memory Matrix & Context Caches...",
    "Testing Bi-directional Audio Channels & Hardware Access...",
    "System Healthy (0 Errors) - All Core Pipelines Active!",
  ];

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      setStep(0);
      setLogs([]);
      return;
    }

    setLogs(["[SYSTEM_BOOT] Starting Sara Autonomous Subsystems..."]);
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < simulationSteps.length) {
        setStep(currentStep);
        setProgress(Math.min(100, Math.round((currentStep / (simulationSteps.length - 1)) * 100)));
        setLogs(prev => [...prev, `[OK] ${simulationSteps[currentStep]}`]);
      } else {
        clearInterval(interval);
        setProgress(100);
      }
    }, 450);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-lg bg-slate-950/95 border border-pink-500/30 rounded-3xl p-6 sm:p-7 shadow-[0_25px_60px_rgba(244,63,94,0.25)] text-white relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow */}
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-pink-500/20 blur-[60px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-indigo-500/20 blur-[60px] rounded-full pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <span className="material-symbols-outlined text-white text-xl animate-pulse">terminal</span>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                Sara System Simulation
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                  {progress === 100 ? 'ONLINE' : 'RUNNING...'}
                </span>
              </h3>
              <p className="text-xs text-slate-400">System initialization & runtime simulation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Close"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-5 space-y-1.5">
          <div className="flex justify-between text-xs font-mono font-bold">
            <span className="text-pink-300">System Boot: {simulationSteps[step] || "Finalizing..."}</span>
            <span className="text-emerald-400">{progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/60">
            <div 
              className="h-full bg-gradient-to-r from-pink-500 via-rose-400 to-emerald-400 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Terminal Log Console */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 font-mono text-xs text-slate-300 h-44 overflow-y-auto space-y-1.5 shadow-inner scrollbar-thin scrollbar-thumb-slate-700">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="text-pink-400 select-none">❯</span>
              <span className={idx === logs.length - 1 ? 'text-emerald-300 font-semibold' : 'text-slate-300'}>
                {log}
              </span>
            </div>
          ))}
          {progress < 100 && (
            <div className="flex items-center gap-2 text-pink-400 animate-pulse">
              <span>❯</span>
              <span className="inline-block w-2 h-4 bg-pink-400"></span>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            Dismiss
          </button>

          <button
            onClick={() => {
              onClose();
              onStartCall();
            }}
            disabled={progress < 60}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
              progress >= 60
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-emerald-500 hover:scale-105 active:scale-95 text-white shadow-pink-500/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-base">call</span>
            Click "Call" to Connect with Sara
          </button>
        </div>
      </div>
    </div>
  );
};
