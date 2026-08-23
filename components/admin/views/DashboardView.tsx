import React from 'react';
import { AdminDashboardMetrics, ManagedUser, TransactionRecord, AuditLogEntry } from '../../../types/admin';
import { AdminTab } from '../AdminLayout';

interface DashboardViewProps {
  metrics: AdminDashboardMetrics;
  users: ManagedUser[];
  transactions: TransactionRecord[];
  auditLogs: AuditLogEntry[];
  onNavigateTab: (tab: AdminTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  users,
  onNavigateTab
}) => {
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-purple-950/60 via-indigo-950/50 to-pink-950/50 border border-purple-500/30 relative overflow-hidden backdrop-blur-xl shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                System Operational
              </span>
              <span className="text-xs text-slate-400 font-medium">Single Admin Master View</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
              Sara Executive Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Simple, high-clarity control plane for user accounts, voice engines, custom theme palettes, and live telemetry.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigateTab('users')}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-extrabold text-xs shadow-lg shadow-pink-500/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">group</span>
              <span>Manage Users</span>
            </button>
            <button
              onClick={() => onNavigateTab('themes')}
              className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-sm text-pink-400">palette</span>
              <span>Theme Studio</span>
            </button>
            <button
              onClick={() => onNavigateTab('voice')}
              className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-sm text-indigo-400">record_voice_over</span>
              <span>Voices</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users Card */}
        <div 
          onClick={() => onNavigateTab('users')}
          className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800/80 hover:border-pink-500/40 transition-all shadow-lg cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-pink-400 transition-colors">Total Accounts</span>
            <div className="w-10 h-10 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">group</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{metrics.totalUsers}</div>
            <div className="flex items-center gap-2 mt-1 text-xs">
              <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                {users.filter(u => u.status === 'active').length} Active
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-rose-400 font-medium">
                {users.filter(u => u.status === 'suspended').length} Suspended
              </span>
            </div>
          </div>
        </div>

        {/* AI Queries Card */}
        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800/80 hover:border-indigo-500/40 transition-all shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Queries (24h)</span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <span className="material-symbols-outlined text-xl">psychology</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{metrics.totalAiRequests24h.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1 text-xs">
              <span className="text-indigo-400 font-semibold">Gemini 2.5 Flash</span>
              <span className="text-slate-500">•</span>
              <span className="text-emerald-400 font-bold">Optimal</span>
            </div>
          </div>
        </div>

        {/* Voice Engine Card */}
        <div 
          onClick={() => onNavigateTab('voice')}
          className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800/80 hover:border-cyan-500/40 transition-all shadow-lg cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-cyan-400 transition-colors">Voice Models</span>
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">record_voice_over</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{metrics.totalVoiceMinutes24h} <span className="text-sm font-normal text-slate-400">mins</span></div>
            <div className="flex items-center gap-2 mt-1 text-xs">
              <span className="text-cyan-400 font-semibold">Web Audio Live</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">Low Latency</span>
            </div>
          </div>
        </div>

        {/* Subscription Revenue Card (Locked Pre-Launch) */}
        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800/80 hover:border-amber-500/40 transition-all shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Revenue</span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300 font-extrabold text-[9px] uppercase tracking-wider">
                Locked
              </span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <span className="material-symbols-outlined text-xl">lock</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-baseline gap-2">
              ₹0.00
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs">
              <span className="text-slate-400 font-medium">Pre-Launch Admin Mode</span>
              <span className="text-slate-500">•</span>
              <span className="text-indigo-300 font-semibold">{metrics.vipMaxUsersCount} Super Admin</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core Quick Hubs: Users, Themes, Voices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* User Hub */}
        <div 
          onClick={() => onNavigateTab('users')}
          className="p-6 rounded-3xl bg-gradient-to-b from-[#0F1424] to-[#0A0E1A] border border-slate-800 hover:border-pink-500/50 transition-all shadow-lg cursor-pointer group space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl">group</span>
            </div>
            <span className="text-xs text-pink-400 font-extrabold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Manage <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white group-hover:text-pink-300 transition-colors">
              User Directory & Bans
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              View real accounts, manage VIP upgrades, and permanently suspend or reactivate users.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Real Accounts: <strong className="text-white">{users.length}</strong></span>
            <span className="text-emerald-400 font-bold">100% Real Users</span>
          </div>
        </div>

        {/* Theme Hub */}
        <div 
          onClick={() => onNavigateTab('themes')}
          className="p-6 rounded-3xl bg-gradient-to-b from-[#0F1424] to-[#0A0E1A] border border-slate-800 hover:border-purple-500/50 transition-all shadow-lg cursor-pointer group space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl">palette</span>
            </div>
            <span className="text-xs text-purple-400 font-extrabold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Open Studio <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white group-hover:text-purple-300 transition-colors">
              Theme Studio & Palettes
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Customize primary & accent colors, test with live preview phone, or upload custom JSON & HTML themes.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Interactive Palettes</span>
            <span className="text-purple-400 font-bold">JSON & HTML Ready</span>
          </div>
        </div>

        {/* Voice Hub */}
        <div 
          onClick={() => onNavigateTab('voice')}
          className="p-6 rounded-3xl bg-gradient-to-b from-[#0F1424] to-[#0A0E1A] border border-slate-800 hover:border-indigo-500/50 transition-all shadow-lg cursor-pointer group space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl">record_voice_over</span>
            </div>
            <span className="text-xs text-indigo-400 font-extrabold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Configure <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white group-hover:text-indigo-300 transition-colors">
              Voice & Audio Engine
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Add or remove voice models, tune pitch & speech rate, and test real-time speech synthesis.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Speech Synthesis</span>
            <span className="text-indigo-400 font-bold">Live Audio Test</span>
          </div>
        </div>
      </div>

      {/* Real Users Quick Table */}
      <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800/80 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Registered Accounts</h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold text-slate-300">
              {users.length} Total
            </span>
          </div>
          <button 
            onClick={() => onNavigateTab('users')}
            className="text-xs text-pink-400 hover:text-pink-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All in Directory</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {users.slice(0, 6).map(u => (
            <div 
              key={u.id} 
              onClick={() => onNavigateTab('users')}
              className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/70 hover:border-slate-700 flex items-center justify-between cursor-pointer transition-all hover:bg-slate-900"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                  {u.firstName?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{u.firstName} {u.lastName}</div>
                  <div className="text-[10px] text-slate-400 truncate">{u.email}</div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${
                  u.status === 'suspended' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                  u.planTier === 'vip_max' ? 'bg-pink-500/20 text-pink-300 border-pink-500/40' :
                  u.planTier === 'pro' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' :
                  'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {u.status === 'suspended' ? 'SUSPENDED' : (u.planTier === 'vip_max' ? 'SUPER ADMIN' : u.planTier.toUpperCase())}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
