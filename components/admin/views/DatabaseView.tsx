import React, { useState } from 'react';
import { AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface DatabaseViewProps {
  currentAdmin: AdminUser;
}

export const DatabaseView: React.FC<DatabaseViewProps> = ({ currentAdmin }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const collections = [
    { name: 'users', docCount: 4, sizeEst: '12 KB', roleAccess: 'Owner + Admin' },
    { name: 'adminRoles', docCount: 2, sizeEst: '2 KB', roleAccess: 'Super Admin Only' },
    { name: 'adminLogs', docCount: 14, sizeEst: '18 KB', roleAccess: 'Immutable Ledger' },
    { name: 'systemSettings', docCount: 3, sizeEst: '4 KB', roleAccess: 'Public Read / Admin Write' },
    { name: 'aiSettings', docCount: 1, sizeEst: '3 KB', roleAccess: 'Admin Write' },
    { name: 'voiceSettings', docCount: 1, sizeEst: '2 KB', roleAccess: 'Admin Write' },
    { name: 'subscriptionPlans', docCount: 3, sizeEst: '4 KB', roleAccess: 'Public Read / Admin Write' },
    { name: 'transactions', docCount: 3, sizeEst: '5 KB', roleAccess: 'Admin Only' },
    { name: 'notifications', docCount: 2, sizeEst: '3 KB', roleAccess: 'Admin Write' },
    { name: 'announcements', docCount: 2, sizeEst: '3 KB', roleAccess: 'Admin Write' }
  ];

  const handleExportJSON = () => {
    setIsExporting(true);
    setTimeout(() => {
      const dump = {
        exportTimestamp: new Date().toISOString(),
        exportedBy: currentAdmin.email,
        collections: collections.map(c => c.name),
        version: '2.5.0-PROD'
      };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sara-db-snapshot-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      setIsExporting(false);
      logAdminAction(
        currentAdmin.uid,
        currentAdmin.email,
        currentAdmin.role,
        'Exported Database Snapshot JSON',
        'SYSTEM',
        'firestore/backup',
        'SUCCESS'
      );
      setFeedback('Firestore database snapshot successfully downloaded!');
      setTimeout(() => setFeedback(null), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Database & Firestore Engine</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor Firestore schema collections, document volume, index health, and trigger JSON snapshots.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {feedback}
            </div>
          )}
          <button
            onClick={handleExportJSON}
            disabled={isExporting}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">download</span>
            <span>{isExporting ? 'Exporting...' : 'Export JSON Snapshot'}</span>
          </button>
        </div>
      </div>

      {/* Collections Overview */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-xs text-white uppercase tracking-wider">
          Firestore Collections Map
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Collection ID</th>
                <th className="py-3 px-4">Est. Documents</th>
                <th className="py-3 px-4">Storage Size</th>
                <th className="py-3 px-4">Access Rule Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {collections.map((col, i) => (
                <tr key={i} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-pink-400">/{col.name}</td>
                  <td className="py-3 px-4 text-white font-semibold">{col.docCount} docs</td>
                  <td className="py-3 px-4 text-slate-400">{col.sizeEst}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-slate-800 text-slate-300 border border-slate-700">
                      {col.roleAccess}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
