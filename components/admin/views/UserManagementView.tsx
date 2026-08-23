import React, { useState } from 'react';
import { ManagedUser, AdminUser } from '../../../types/admin';
import { updateUserAccountState, isUserSuspendedPermanently } from '../../../utils/adminService';

interface UserManagementViewProps {
  users: ManagedUser[];
  currentAdmin: AdminUser;
  onRefresh: () => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  users,
  currentAdmin,
  onRefresh
}) => {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'suspended' | 'vip'>('all');
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ message: string; type: 'success' | 'danger' } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredUsers = users.filter(u => {
    const isSuspended = u.status === 'suspended' || isUserSuspendedPermanently(u.email) || isUserSuspendedPermanently(u.id);
    const matchesSearch = 
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      u.id.toLowerCase().includes(search.toLowerCase());
    
    if (!matchesSearch) return false;

    if (activeFilter === 'active') return !isSuspended && u.status === 'active';
    if (activeFilter === 'suspended') return isSuspended;
    if (activeFilter === 'vip') return u.planTier === 'vip_max' || u.planTier === 'pro';
    return true;
  });

  const showToast = (message: string, type: 'success' | 'danger' = 'success') => {
    setActionFeedback({ message, type });
    setTimeout(() => setActionFeedback(null), 3500);
  };

  const handlePlanChange = async (userId: string, newPlan: 'free' | 'pro' | 'vip_max') => {
    setIsProcessing(true);
    await updateUserAccountState(
      userId,
      { planTier: newPlan },
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      `Tier changed to ${newPlan.toUpperCase()}`
    );
    setIsProcessing(false);
    if (selectedUser && selectedUser.id === userId) {
      setSelectedUser({ ...selectedUser, planTier: newPlan });
    }
    showToast(`Plan tier updated to ${newPlan.toUpperCase()}!`, 'success');
    onRefresh();
  };

  const handlePermanentSuspend = async (user: ManagedUser) => {
    setIsProcessing(true);
    await updateUserAccountState(
      user.id,
      { status: 'suspended' },
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      'Permanently suspended account'
    );
    setIsProcessing(false);
    if (selectedUser && selectedUser.id === user.id) {
      setSelectedUser({ ...selectedUser, status: 'suspended' });
    }
    showToast(`User ${user.email} is now PERMANENTLY SUSPENDED.`, 'danger');
    onRefresh();
  };

  const handleReactivateUser = async (user: ManagedUser) => {
    setIsProcessing(true);
    await updateUserAccountState(
      user.id,
      { status: 'active' },
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      'Reactivated user account'
    );
    setIsProcessing(false);
    if (selectedUser && selectedUser.id === user.id) {
      setSelectedUser({ ...selectedUser, status: 'active' });
    }
    showToast(`User ${user.email} reactivated successfully!`, 'success');
    onRefresh();
  };

  const handleDeleteUser = async (user: ManagedUser) => {
    if (currentAdmin.role !== 'SUPER_ADMIN') {
      alert('Permission Denied: Only Super Administrators can delete user accounts.');
      return;
    }

    if (!window.confirm(`Permanently delete ${user.email}? This action is irreversible.`)) {
      return;
    }

    setIsProcessing(true);
    await updateUserAccountState(
      user.id,
      { status: 'disabled' },
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      'Super Admin deleted account'
    );
    setIsProcessing(false);
    setSelectedUser(null);
    setIsEditModalOpen(false);
    showToast(`Account for ${user.email} deleted.`, 'danger');
    onRefresh();
  };

  const activeUsersCount = users.filter(u => u.status === 'active' && !isUserSuspendedPermanently(u.email)).length;
  const suspendedUsersCount = users.filter(u => u.status === 'suspended' || isUserSuspendedPermanently(u.email)).length;
  const vipUsersCount = users.filter(u => u.planTier === 'vip_max' || u.planTier === 'pro').length;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            User Directory & Access Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real registered users • Manage VIP tiers, inspect usage, and enforce permanent bans.
          </p>
        </div>

        {actionFeedback && (
          <div className={`px-4 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all animate-bounce ${
            actionFeedback.type === 'danger'
              ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
              : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
          }`}>
            {actionFeedback.message}
          </div>
        )}
      </div>

      {/* Search & 4 Simple Quick Filter Buttons */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-3 shadow-lg">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-base">
            search
          </span>
          <input
            type="text"
            placeholder="Search real accounts by name, email, or UID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500/60"
          />
        </div>

        {/* 4 Clean Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 select-none" style={{ scrollbarWidth: 'none' }}>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-pink-500 text-white shadow-md shadow-pink-500/25'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Accounts ({users.length})
          </button>

          <button
            onClick={() => setActiveFilter('active')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'active'
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                : 'bg-slate-900 text-emerald-400 hover:bg-emerald-950/40 border border-slate-800'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Active ({activeUsersCount})
          </button>

          <button
            onClick={() => setActiveFilter('suspended')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'suspended'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25'
                : 'bg-slate-900 text-rose-400 hover:bg-rose-950/40 border border-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-sm">block</span>
            Suspended ({suspendedUsersCount})
          </button>

          <button
            onClick={() => setActiveFilter('vip')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'vip'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md shadow-pink-500/25'
                : 'bg-slate-900 text-purple-300 hover:bg-purple-950/40 border border-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-sm">diamond</span>
            VIP / Pro ({vipUsersCount})
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-4">Plan Tier</th>
                <th className="py-3.5 px-4">AI Queries</th>
                <th className="py-3.5 px-4">Voice Time</th>
                <th className="py-3.5 px-4 text-right">Action Buttons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No users matching current filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => {
                  const isSuspended = user.status === 'suspended' || isUserSuspendedPermanently(user.email);
                  return (
                    <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-xs ${
                            isSuspended 
                              ? 'bg-rose-900/80 border border-rose-500/40' 
                              : 'bg-gradient-to-tr from-pink-500 to-indigo-600'
                          }`}>
                            {user.firstName?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-white leading-tight">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{user.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          isSuspended 
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isSuspended ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'}`} />
                          {isSuspended ? 'PERMANENTLY SUSPENDED' : 'ACTIVE'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border ${
                          user.planTier === 'vip_max' ? 'bg-pink-500/20 text-pink-300 border-pink-500/40' :
                          user.planTier === 'pro' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' :
                          'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {user.planTier === 'vip_max' ? 'SUPER ADMIN VIP' : user.planTier.toUpperCase()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-200">
                        {user.aiRequestsToday} <span className="text-[10px] text-slate-500 font-normal">queries</span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-200">
                        {user.voiceMinutesUsed} <span className="text-[10px] text-slate-500 font-normal">mins</span>
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-2">
                        {/* Quick Suspend / Reactivate Button */}
                        {isSuspended ? (
                          <button
                            onClick={() => handleReactivateUser(user)}
                            disabled={isProcessing}
                            className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-all cursor-pointer shadow-sm active:scale-95"
                            title="Lift suspension and activate user"
                          >
                            Reactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePermanentSuspend(user)}
                            disabled={isProcessing}
                            className="px-2.5 py-1 rounded-xl bg-rose-600/30 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 font-bold text-[11px] transition-all cursor-pointer active:scale-95"
                            title="Permanently suspend this user"
                          >
                            Suspend
                          </button>
                        )}

                        {/* Open Details & Action Overlay */}
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setIsEditModalOpen(true);
                          }}
                          className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all border border-slate-700 cursor-pointer active:scale-95"
                        >
                          Manage User
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modern User Details & Action Modal Overlay */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-lg bg-[#0E1322] border border-slate-700/80 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 animate-scale-up">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3.5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-base ${
                  selectedUser.status === 'suspended' || isUserSuspendedPermanently(selectedUser.email)
                    ? 'bg-rose-900/80 border border-rose-500/50'
                    : 'bg-gradient-to-tr from-pink-500 to-indigo-600 shadow-md shadow-pink-500/25'
                }`}>
                  {selectedUser.firstName?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h3>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      selectedUser.status === 'suspended' || isUserSuspendedPermanently(selectedUser.email)
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}>
                      {selectedUser.status === 'suspended' || isUserSuspendedPermanently(selectedUser.email) ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedUser.email}</p>
                </div>
              </div>
              
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* User Telemetry Stats */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Current Tier</div>
                <div className="text-xs font-black text-pink-400 mt-1 uppercase">
                  {selectedUser.planTier === 'vip_max' ? 'SUPER ADMIN' : selectedUser.planTier.toUpperCase()}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold uppercase">AI Queries</div>
                <div className="text-xs font-black text-indigo-400 mt-1">{selectedUser.aiRequestsToday} Today</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Voice Mins</div>
                <div className="text-xs font-black text-cyan-400 mt-1">{selectedUser.voiceMinutesUsed} mins</div>
              </div>
            </div>

            {/* Permanent Suspension Action Section */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-white tracking-wide flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-rose-400">shield</span>
                  Account Access & Permanent Suspension
                </label>
              </div>

              {selectedUser.status === 'suspended' || isUserSuspendedPermanently(selectedUser.email) ? (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-[11px] text-rose-300">
                    ⚠️ <strong>User is Permanently Suspended:</strong> Access to chat, voice synthesis, and private memories is blocked.
                  </div>
                  <button
                    onClick={() => handleReactivateUser(selectedUser)}
                    disabled={isProcessing}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95"
                  >
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>Reactivate Account & Lift Ban</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-400">
                    Suspending this account will permanently block login, API queries, and voice calls.
                  </p>
                  <button
                    onClick={() => handlePermanentSuspend(selectedUser)}
                    disabled={isProcessing}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-base">block</span>
                    <span>Permanently Suspend User Account</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modify Subscription Plan Tier */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                Change Plan Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['free', 'pro', 'vip_max'] as const).map(tier => (
                  <button
                    key={tier}
                    onClick={() => handlePlanChange(selectedUser.id, tier)}
                    disabled={isProcessing}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold uppercase transition-all cursor-pointer ${
                      selectedUser.planTier === tier
                        ? 'bg-pink-500 text-white shadow-md shadow-pink-500/30 ring-2 ring-pink-400'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {tier === 'vip_max' ? 'VIP Max' : tier.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Danger Zone: Hard Delete (Super Admin only) */}
            {currentAdmin.role === 'SUPER_ADMIN' && (
              <div className="pt-3 border-t border-slate-800">
                <button
                  onClick={() => handleDeleteUser(selectedUser)}
                  disabled={isProcessing}
                  className="w-full py-2 px-4 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-rose-500/30 text-rose-400 hover:text-rose-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">delete_forever</span>
                  <span>Permanently Delete User Record</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
