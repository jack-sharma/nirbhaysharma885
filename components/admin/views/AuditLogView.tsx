import React, { useState } from 'react';
import { AuditLogEntry, AdminUser } from '../../../types/admin';

interface AuditLogViewProps {
  auditLogs: AuditLogEntry[];
  currentAdmin: AdminUser;
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ auditLogs, currentAdmin }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = auditLogs.filter(log => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.adminEmail.toLowerCase().includes(search.toLowerCase()) ||
      log.targetResource.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'all' || log.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Immutable Audit Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Cryptographically timestamped record of every administrative action, configuration change, and security event.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs text-emerald-400 font-bold">Write-Once Append-Only</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-3xl bg-[#0F1424]/90 border border-slate-800 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-base">
            search
          </span>
          <input
            type="text"
            placeholder="Search action, administrator email, resource..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 focus:outline-none focus:border-pink-500"
        >
          <option value="all">All Categories</option>
          <option value="AUTH">Authentication</option>
          <option value="USER">User Operations</option>
          <option value="AI">AI Governance</option>
          <option value="VOICE">Voice Engine</option>
          <option value="BILLING">Billing & Refunds</option>
          <option value="SECURITY">Security Actions</option>
          <option value="EMERGENCY">Emergency Triggers</option>
        </select>
      </div>

      {/* Audit Logs Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Admin Operator</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Action Summary</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filtered.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white leading-tight">{log.adminEmail}</div>
                      <span className="text-[9px] font-black uppercase text-pink-400">{log.adminRole}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-slate-800 text-slate-300 border border-slate-700">
                        {log.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-white max-w-xs truncate">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-indigo-300">
                      {log.targetResource}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        log.result === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        log.result === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {log.result}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
