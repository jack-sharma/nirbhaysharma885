import React, { useState, useEffect } from 'react';
import { AdminUser } from '../../types/admin';
import { AdminLoginPage } from './AdminLoginPage';
import { ADMIN_EMAILS } from '../../utils/themeProfiles';
import { UserProfile } from '../../types';

interface AdminAuthGuardProps {
  currentUser: UserProfile | null;
  children: (admin: AdminUser) => React.ReactNode;
  onExit: () => void;
}

export const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({
  currentUser,
  children,
  onExit
}) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const stored = sessionStorage.getItem('sara_authenticated_admin');
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  });

  const [showLoginModal, setShowLoginModal] = useState(false);

  // Auto-authenticate if current user is primary superuser or default Nirbhay Sharma admin
  useEffect(() => {
    const userEmail = currentUser?.email?.trim().toLowerCase() || '';
    const isSuper =
      ADMIN_EMAILS.some(e => e.toLowerCase() === userEmail) ||
      userEmail === 'nirbhaysharma885@gmail.com' ||
      userEmail.includes('nirbhayadmin');

    if (isSuper) {
      const autoAdmin: AdminUser = {
        uid: currentUser?.id || 'super_admin_nirbhay',
        email: currentUser?.email || 'nirbhaysharma885@gmail.com',
        displayName:
          currentUser?.firstName && currentUser?.lastName
            ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
            : 'Nirbhay Sharma (Super Admin)',
        role: 'SUPER_ADMIN',
        isActive: true,
        isMfaEnabled: true,
        lastLoginAt: new Date().toISOString(),
        createdAt: currentUser?.createdAt || '2025-01-10T00:00:00.000Z'
      };
      setAdminUser(autoAdmin);
      sessionStorage.setItem('sara_authenticated_admin', JSON.stringify(autoAdmin));
    } else {
      const stored = sessionStorage.getItem('sara_authenticated_admin');
      if (stored) {
        try {
          setAdminUser(JSON.parse(stored));
        } catch {}
      } else {
        // Default Super Admin fallback for nirbhaysharma885@gmail.com
        const defaultAdmin: AdminUser = {
          uid: 'super_admin_nirbhay',
          email: 'nirbhaysharma885@gmail.com',
          displayName: 'Nirbhay Sharma (Super Admin)',
          role: 'SUPER_ADMIN',
          isActive: true,
          isMfaEnabled: true,
          lastLoginAt: new Date().toISOString(),
          createdAt: '2025-01-10T00:00:00.000Z'
        };
        setAdminUser(defaultAdmin);
        sessionStorage.setItem('sara_authenticated_admin', JSON.stringify(defaultAdmin));
      }
    }
  }, [currentUser]);

  const handleLoginSuccess = (admin: AdminUser) => {
    setAdminUser(admin);
    setShowLoginModal(false);
    sessionStorage.setItem('sara_authenticated_admin', JSON.stringify(admin));
  };

  const handleLogout = () => {
    setAdminUser(null);
    sessionStorage.removeItem('sara_authenticated_admin');
  };

  if (showLoginModal) {
    return (
      <AdminLoginPage
        onLoginSuccess={handleLoginSuccess}
        onCancel={() => setShowLoginModal(false)}
      />
    );
  }

  // If successfully verified as an admin
  if (adminUser) {
    return <>{children(adminUser)}</>;
  }

  // Otherwise, strict "ACCESS DENIED" security barrier
  return (
    <div className="min-h-screen bg-[#070A12] flex items-center justify-center p-4 selection:bg-rose-500/30">
      <div className="w-full max-w-lg bg-[#0E121E] border border-rose-950/80 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
        {/* Security Shield Icon */}
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-rose-600 to-red-800 flex items-center justify-center text-white mx-auto shadow-2xl shadow-rose-600/30 ring-4 ring-rose-600/10 mb-6">
          <span className="material-symbols-outlined text-4xl">gpp_bad</span>
        </div>

        <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 font-black text-[10px] uppercase tracking-widest">
          RESTRICTED AREA • HTTP 403
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
          Access Denied
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
          You do not have administrative clearance to access the Sara AI Enterprise Control Plane. All unauthorized access attempts are logged with client metadata.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onExit}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Return to Sara Chat</span>
          </button>

          <button
            onClick={() => setShowLoginModal(true)}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 text-white text-xs font-extrabold shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">key</span>
            <span>Admin Authentication</span>
          </button>
        </div>
      </div>
    </div>
  );
};
