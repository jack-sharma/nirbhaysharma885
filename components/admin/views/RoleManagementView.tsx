import React from 'react';
import { AdminRole, AdminUser } from '../../../types/admin';
import { ROLE_DEFINITIONS } from '../../../utils/adminService';

interface RoleManagementViewProps {
  currentAdmin: AdminUser;
}

export const RoleManagementView: React.FC<RoleManagementViewProps> = ({ currentAdmin }) => {
  const roles: AdminRole[] = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'SUPPORT'];

  const permissionKeys = [
    { key: 'canManageUsers', label: 'Manage & Edit Users' },
    { key: 'canDeleteUsers', label: 'Permanently Delete Users' },
    { key: 'canManageAi', label: 'Modify AI Models & Prompts' },
    { key: 'canManageVoice', label: 'Modify Voice Synthesizers' },
    { key: 'canManageThemes', label: 'Manage Visual Themes' },
    { key: 'canManagePricing', label: 'Edit Pricing & VIP Plans' },
    { key: 'canProcessRefunds', label: 'Authorize Financial Refunds' },
    { key: 'canManageApiKeys', label: 'Manage & Rotate API Keys' },
    { key: 'canAccessDatabase', label: 'View Database Telemetry' },
    { key: 'canSendBroadcasts', label: 'Send Notifications & Banners' },
    { key: 'canManageSecurity', label: 'Manage Security Policies' },
    { key: 'canAssignRoles', label: 'Assign Administrative Roles' },
    { key: 'canViewAuditLogs', label: 'View Immutable Audit Ledger' },
    { key: 'canExecuteEmergency', label: 'Execute Emergency Kill-Switches' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Role-Based Access Control (RBAC)</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Strict authorization hierarchy enforcing zero trust across all operational layers and Firestore security rules.
        </p>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {roles.map(r => {
          const info = ROLE_DEFINITIONS[r];
          return (
            <div key={r} className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${info.badgeColor}`}>
                  {r.replace('_', ' ')}
                </span>
                <h3 className="text-sm font-black text-white mt-2">{info.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{info.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
                {Object.values(info.permissions).filter(Boolean).length} Granted Privileges
              </div>
            </div>
          );
        })}
      </div>

      {/* Permissions Matrix Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-xs text-white uppercase tracking-wider">
          Complete Operational Privilege Matrix
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">System Capability</th>
                <th className="py-3 px-4 text-center">Super Admin</th>
                <th className="py-3 px-4 text-center">Admin</th>
                <th className="py-3 px-4 text-center">Moderator</th>
                <th className="py-3 px-4 text-center">Support</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {permissionKeys.map(perm => (
                <tr key={perm.key} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-white">{perm.label}</td>
                  {roles.map(r => {
                    const isGranted = (ROLE_DEFINITIONS[r].permissions as any)[perm.key];
                    return (
                      <td key={r} className="py-3 px-4 text-center">
                        {isGranted ? (
                          <span className="material-symbols-outlined text-emerald-400 text-sm">check_circle</span>
                        ) : (
                          <span className="material-symbols-outlined text-slate-600 text-sm">cancel</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
