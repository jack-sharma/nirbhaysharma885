import React, { useState, useEffect } from 'react';
import { AdminUser, ManagedUser, TransactionRecord, AuditLogEntry, EmergencyControlsState } from '../../types/admin';
import { UserProfile } from '../../types';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminLayout, AdminTab } from './AdminLayout';
import {
  fetchManagedUsers,
  fetchTransactions,
  fetchAdminAuditLogs,
  getLiveDashboardMetrics,
  fetchEmergencyState
} from '../../utils/adminService';

import { DashboardView } from './views/DashboardView';
import { UserManagementView } from './views/UserManagementView';
import { ThemeManagementView } from './views/ThemeManagementView';
import { VoiceManagementView } from './views/VoiceManagementView';

interface AdminPortalProps {
  currentUser: UserProfile | null;
  onExitToApp: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ currentUser, onExitToApp }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [emergencyState, setEmergencyState] = useState<EmergencyControlsState>({
    aiKillSwitch: false,
    voiceKillSwitch: false,
    registrationKillSwitch: false,
    paymentKillSwitch: false,
    cloudSyncKillSwitch: false,
    globalMaintenanceMode: false
  });

  const loadData = async () => {
    const [u, t, a, e] = await Promise.all([
      fetchManagedUsers(),
      fetchTransactions(),
      fetchAdminAuditLogs(50),
      fetchEmergencyState()
    ]);
    setUsers(u);
    setTransactions(t);
    setAuditLogs(a);
    setEmergencyState(e);
  };

  useEffect(() => {
    loadData();
  }, []);

  const metrics = getLiveDashboardMetrics(users, transactions);
  const isAnyEmergencyActive = Object.values(emergencyState).some(v => v === true);

  return (
    <AdminAuthGuard currentUser={currentUser} onExit={onExitToApp}>
      {(admin: AdminUser) => (
        <AdminLayout
          currentAdmin={admin}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={() => {
            sessionStorage.removeItem('sara_authenticated_admin');
            window.location.reload();
          }}
          onExitToApp={onExitToApp}
          isEmergencyActive={isAnyEmergencyActive}
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              users={users}
              transactions={transactions}
              auditLogs={auditLogs}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'users' && (
            <UserManagementView
              users={users}
              currentAdmin={admin}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'themes' && (
            <ThemeManagementView currentAdmin={admin} />
          )}

          {activeTab === 'voice' && (
            <VoiceManagementView currentAdmin={admin} />
          )}
        </AdminLayout>
      )}
    </AdminAuthGuard>
  );
};
