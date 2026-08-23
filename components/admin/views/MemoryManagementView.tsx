import React, { useState } from 'react';
import { AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface MemoryManagementViewProps {
  currentAdmin: AdminUser;
}

export const MemoryManagementView: React.FC<MemoryManagementViewProps> = ({ currentAdmin }) => {
  const [retentionDays, setRetentionDays] = useState(365);
  const [maxMemoriesPerUser, setMaxMemoriesPerUser] = useState(100);
  const [isMemoryEngineEnabled, setIsMemoryEngineEnabled] = useState(true);
  const [isPrivacyProtected, setIsPrivacyProtected] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSaveMemorySettings = (e: React.FormEvent) => {
    e.preventDefault();
    logAdminAction(
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      `Saved Memory Engine Policy (Retention: ${retentionDays}d, Max: ${maxMemoriesPerUser})`,
      'SYSTEM',
      'systemSettings/memory_policy',
      'SUCCESS'
    );
    setFeedback('Memory retention & security policy updated!');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Memory Bank & Context Engine</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure long-term user context retention, auto-recall rules, category capacity, and privacy access boundaries.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            {feedback}
          </div>
        )}
      </div>

      <form onSubmit={handleSaveMemorySettings} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Engine Controls */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="material-symbols-outlined text-purple-400 text-base">psychology_alt</span>
              <span>Memory Engine Parameters</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Global Memory Auto-Recall Switch
                </label>
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-white">Enable Long-Term User Fact Recall</div>
                    <div className="text-[10px] text-slate-500">Injects relevant user context into conversation turns</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isMemoryEngineEnabled}
                    onChange={e => setIsMemoryEngineEnabled(e.target.checked)}
                    className="w-4 h-4 accent-purple-500 rounded"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">
                    Retention Expiry (Days)
                  </label>
                  <input
                    type="number"
                    value={retentionDays}
                    onChange={e => setRetentionDays(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">
                    Max Memories per User (Default Cap)
                  </label>
                  <input
                    type="number"
                    value={maxMemoriesPerUser}
                    onChange={e => setMaxMemoriesPerUser(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Privacy & Security */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-400 text-base">lock</span>
              <span>Privacy Boundary</span>
            </h2>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                <span className="material-symbols-outlined text-sm">shield</span>
                <span>User Data Privacy Active</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Admins are barred from arbitrary inspection of raw user memory text without an approved audit clearance request.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs shadow-lg shadow-purple-600/25 transition-all"
            >
              Save Memory Policy
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
