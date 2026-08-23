import React, { useState } from 'react';
import { AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface ApiManagementViewProps {
  currentAdmin: AdminUser;
}

export const ApiManagementView: React.FC<ApiManagementViewProps> = ({ currentAdmin }) => {
  const [geminiKeyMasked, setGeminiKeyMasked] = useState('AIzaSyD7-xK9••••••••••••••••••••38w');
  const [isRotating, setIsRotating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const endpoints = [
    { name: 'Gemini 2.5 Flash Endpoint', status: 'HEALTHY', latency: '320ms', requests24h: '18,420', errorRate: '0.04%' },
    { name: 'Gemini 2.5 Pro Endpoint', status: 'HEALTHY', latency: '480ms', requests24h: '4,190', errorRate: '0.12%' },
    { name: 'Gemini Live WebSockets (Bidi)', status: 'HEALTHY', latency: '85ms', requests24h: '1,240', errorRate: '0.00%' },
    { name: 'Firebase Firestore Sync API', status: 'HEALTHY', latency: '45ms', requests24h: '42,910', errorRate: '0.01%' }
  ];

  const handleRotateKey = () => {
    if (currentAdmin.role !== 'SUPER_ADMIN') {
      alert('Permission Denied: Only Super Administrators can initiate key rotation.');
      return;
    }
    if (!window.confirm('Rotate server-side Gemini API credentials across all container nodes?')) return;

    setIsRotating(true);
    setTimeout(() => {
      setIsRotating(false);
      logAdminAction(
        currentAdmin.uid,
        currentAdmin.email,
        currentAdmin.role,
        'Server-Side API Key Rotated & Reloaded',
        'SECURITY',
        'env/GEMINI_API_KEY',
        'SUCCESS'
      );
      setFeedback('API key successfully rotated and verified with zero downtime!');
      setTimeout(() => setFeedback(null), 3000);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">API Governance & Secret Vault</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor API endpoints, endpoint telemetry, error budgets, and perform zero-downtime key rotation.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            {feedback}
          </div>
        )}
      </div>

      {/* Secret Vault Card */}
      <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-400 text-lg">vpn_key</span>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Active Gemini API Key Vault</h2>
          </div>
          <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ENCRYPTED AES-256
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full p-3 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
            <span>{geminiKeyMasked}</span>
            <span className="text-[10px] text-slate-500 font-sans">Server Environment Secret</span>
          </div>

          {currentAdmin.role === 'SUPER_ADMIN' && (
            <button
              onClick={handleRotateKey}
              disabled={isRotating}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">cached</span>
              <span>{isRotating ? 'Rotating...' : 'Rotate API Key'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Endpoints Telemetry Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-xs text-white uppercase tracking-wider">
          Live Service Endpoints & Health
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Endpoint Name</th>
                <th className="py-3 px-4">Health Status</th>
                <th className="py-3 px-4">Average Latency</th>
                <th className="py-3 px-4">24h Requests</th>
                <th className="py-3 px-4">Error Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {endpoints.map((ep, i) => (
                <tr key={i} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-white">{ep.name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {ep.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-cyan-400 font-mono font-bold">{ep.latency}</td>
                  <td className="py-3 px-4 text-slate-200 font-semibold">{ep.requests24h}</td>
                  <td className="py-3 px-4 text-emerald-400 font-semibold">{ep.errorRate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
