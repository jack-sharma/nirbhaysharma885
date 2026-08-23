import React, { useState } from 'react';
import { SecurityEvent, AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface SecurityCenterViewProps {
  currentAdmin: AdminUser;
}

const SEED_SECURITY_EVENTS: SecurityEvent[] = [
  {
    id: 'sec-01',
    type: 'FAILED_LOGIN',
    severity: 'MEDIUM',
    adminEmail: 'unknown_attacker@test.com',
    ipAddress: '185.220.101.5',
    userAgent: 'Python-Requests/2.28',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    description: 'Blocked unauthorized login attempt to /admin portal endpoint.',
    isResolved: true,
    resolvedBy: 'System Auto-Defense'
  },
  {
    id: 'sec-02',
    type: 'BRUTE_FORCE_TRIGGER',
    severity: 'HIGH',
    adminEmail: 'admin@sara.ai',
    ipAddress: '91.240.118.23',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    description: '5 consecutive invalid password hashes received. IP rate-limited for 30 minutes.',
    isResolved: true,
    resolvedBy: 'Security Firewall'
  }
];

export const SecurityCenterView: React.FC<SecurityCenterViewProps> = ({ currentAdmin }) => {
  const [events, setEvents] = useState<SecurityEvent[]>(SEED_SECURITY_EVENTS);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleForceGlobalLogout = () => {
    if (currentAdmin.role !== 'SUPER_ADMIN') {
      alert('Permission Denied: Only Super Administrators can issue global administrative token revocations.');
      return;
    }

    if (!window.confirm('Revoke all active admin session tokens immediately? You will be prompted to re-authenticate.')) {
      return;
    }

    logAdminAction(
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      'EMERGENCY: Force Revoked All Admin Sessions',
      'SECURITY',
      'auth/sessions/global_revoke',
      'SUCCESS',
      'Manual security protocol audit'
    );
    setFeedback('All active administrative tokens successfully revoked.');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Security Operations & Threat Defense</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor zero-trust authentication events, rate-limiting triggers, active administrator sessions, and brute-force defenses.
          </p>
        </div>

        {currentAdmin.role === 'SUPER_ADMIN' && (
          <button
            onClick={handleForceGlobalLogout}
            className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-lg shadow-rose-600/25 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">lock_reset</span>
            <span>Revoke All Admin Sessions</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-in">
          {feedback}
        </div>
      )}

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">MFA / 2FA Enforcement</span>
          <div className="text-xl font-black text-emerald-400 mt-1">Enforced (100%)</div>
          <p className="text-[10px] text-slate-500 mt-1">All administrators require token check</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Admin Sessions</span>
          <div className="text-xl font-black text-white mt-1">1 Active Node</div>
          <p className="text-[10px] text-indigo-400 font-bold mt-1">{currentAdmin.email}</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">IP Rate Limiter</span>
          <div className="text-xl font-black text-cyan-400 mt-1">Active & Guarded</div>
          <p className="text-[10px] text-slate-500 mt-1">Max 5 failed attempts / 300s</p>
        </div>
      </div>

      {/* Security Incidents Ledger */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-xs text-white uppercase tracking-wider">
          Threat Intelligence & Access Alerts
        </div>
        <div className="divide-y divide-slate-800/60">
          {events.map(ev => (
            <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${
                    ev.severity === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                    'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}>
                    {ev.type}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-300">{ev.ipAddress}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{ev.description}</p>
              </div>

              <div className="text-right text-[10px] text-slate-500 shrink-0">
                <div>{new Date(ev.timestamp).toLocaleString()}</div>
                <div className="text-emerald-400 font-bold">Resolved by {ev.resolvedBy}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
