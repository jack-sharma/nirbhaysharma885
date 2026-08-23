import React, { useState, useEffect } from 'react';
import { EmergencyControlsState, AdminUser } from '../../../types/admin';
import { fetchEmergencyState, executeEmergencyKillSwitch } from '../../../utils/adminService';

interface EmergencyControlsViewProps {
  currentAdmin: AdminUser;
  onStateUpdated: (state: EmergencyControlsState) => void;
}

export const EmergencyControlsView: React.FC<EmergencyControlsViewProps> = ({
  currentAdmin,
  onStateUpdated
}) => {
  const [state, setState] = useState<EmergencyControlsState>({
    aiKillSwitch: false,
    voiceKillSwitch: false,
    registrationKillSwitch: false,
    paymentKillSwitch: false,
    cloudSyncKillSwitch: false,
    globalMaintenanceMode: false
  });

  const [activeModalSwitch, setActiveModalSwitch] = useState<keyof EmergencyControlsState | null>(null);
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [reason, setReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetchEmergencyState().then(s => {
      setState(s);
      onStateUpdated(s);
    });
  }, []);

  const handleToggleClick = (key: keyof EmergencyControlsState) => {
    if (currentAdmin.role !== 'SUPER_ADMIN') {
      alert('Permission Denied: Only Super Administrators can trigger emergency kill-switch protocols.');
      return;
    }
    setActiveModalSwitch(key);
    setConfirmPhrase('');
    setReason('');
  };

  const handleConfirmSwitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalSwitch || confirmPhrase !== 'CONFIRM') return;

    const newValue = !state[activeModalSwitch];
    setIsProcessing(true);
    await executeEmergencyKillSwitch(
      activeModalSwitch,
      newValue,
      reason || 'Super Admin emergency command',
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role
    );

    const updated = { ...state, [activeModalSwitch]: newValue };
    setState(updated);
    onStateUpdated(updated);
    setIsProcessing(false);
    setActiveModalSwitch(null);
    setFeedback(`Emergency protocol ${activeModalSwitch} is now ${newValue ? 'ENGAGED' : 'DISENGAGED'}!`);
    setTimeout(() => setFeedback(null), 4000);
  };

  const killSwitches: { key: keyof EmergencyControlsState; title: string; desc: string; danger: boolean }[] = [
    {
      key: 'globalMaintenanceMode',
      title: 'Global Maintenance Lockdown',
      desc: 'Halts all public access and displays full-screen maintenance message across all client platforms.',
      danger: true
    },
    {
      key: 'aiKillSwitch',
      title: 'AI Chat Inference Kill-Switch',
      desc: 'Instantly stops all Gemini model inference requests to prevent runaway token expenditure or API rate storms.',
      danger: true
    },
    {
      key: 'voiceKillSwitch',
      title: 'Voice Calling Master Kill-Switch',
      desc: 'Terminates all active and incoming audio streaming and Web Speech calls.',
      danger: true
    },
    {
      key: 'paymentKillSwitch',
      title: 'Payment & VIP Billing Freeze',
      desc: 'Temporarily disables checkout gates, UPI endpoints, and plan upgrades.',
      danger: true
    },
    {
      key: 'registrationKillSwitch',
      title: 'Lock New User Registrations',
      desc: 'Blocks new account creation to protect system from bot attacks or registration bursts.',
      danger: false
    }
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950/60 via-red-950/40 to-slate-900 border border-rose-600/40 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-black text-[10px] uppercase tracking-wider animate-pulse">
                Super Admin Protocol
              </span>
              <span className="text-xs text-rose-300 font-mono">2-Step Cryptographic Verification</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1.5">
              Emergency Kill-Switches & Maintenance
            </h1>
            <p className="text-xs text-rose-200/80 mt-1 max-w-2xl leading-relaxed">
              These switches take immediate effect across all distributed edge nodes. Any engagement triggers high-priority alerts and immutable security logging.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400">
              Clearance: <span className="text-rose-400 font-black">{currentAdmin.role}</span>
            </span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-in">
          {feedback}
        </div>
      )}

      {/* Switches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {killSwitches.map(item => {
          const isEngaged = state[item.key];
          return (
            <div
              key={item.key}
              className={`p-6 rounded-3xl border shadow-xl flex flex-col justify-between space-y-4 transition-all ${
                isEngaged
                  ? 'bg-rose-950/40 border-rose-500/80 ring-2 ring-rose-500/20'
                  : 'bg-[#0F1424]/90 border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md ${
                    isEngaged
                      ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 animate-pulse'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {isEngaged ? 'ENGAGED • BLOCKED' : 'NORMAL STANDBY'}
                  </span>

                  <span className="material-symbols-outlined text-xl text-rose-400">
                    {item.danger ? 'dangerous' : 'gpp_maybe'}
                  </span>
                </div>

                <h3 className="text-base font-black text-white mt-3">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  {isEngaged ? 'Status: Restricting traffic' : 'Status: Passing normal traffic'}
                </span>

                <button
                  onClick={() => handleToggleClick(item.key)}
                  className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all shadow-md cursor-pointer ${
                    isEngaged
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                  }`}
                >
                  {isEngaged ? 'Disengage Protocol' : 'Trigger Kill-Switch'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2-Step Confirmation Modal */}
      {activeModalSwitch && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleConfirmSwitch} className="w-full max-w-md bg-[#0F1424] border border-rose-600/60 rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-rose-400">
                <span className="material-symbols-outlined text-2xl">warning</span>
                <h3 className="text-base font-black text-white">Emergency Authorization</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalSwitch(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs leading-relaxed">
              You are altering: <span className="font-bold text-white uppercase">{activeModalSwitch}</span>. This action takes immediate effect across the network.
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                Mandatory Incident Reason (Recorded to Immutable Log)
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="E.g., Mitigating API quota flood..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                Type <span className="text-rose-400 font-mono font-black">CONFIRM</span> to authenticate
              </label>
              <input
                type="text"
                required
                value={confirmPhrase}
                onChange={e => setConfirmPhrase(e.target.value.toUpperCase())}
                placeholder="CONFIRM"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-center text-xs font-black text-rose-400 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveModalSwitch(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                Abort
              </button>
              <button
                type="submit"
                disabled={isProcessing || confirmPhrase !== 'CONFIRM'}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-extrabold shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
              >
                {isProcessing ? 'Executing...' : 'Authorize Kill-Switch'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
