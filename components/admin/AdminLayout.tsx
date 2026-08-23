import React, { useState, useEffect } from 'react';
import { AdminRole, AdminUser } from '../../types/admin';
import { ROLE_DEFINITIONS } from '../../utils/adminService';

export type AdminTab = 'dashboard' | 'users' | 'themes' | 'voice';

interface AdminLayoutProps {
  currentAdmin: AdminUser;
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onLogout: () => void;
  onExitToApp: () => void;
  children: React.ReactNode;
  isEmergencyActive?: boolean;
}

interface NavOption {
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

const PRIMARY_TABS: NavOption[] = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    shortLabel: 'Overview', 
    icon: 'dashboard',
    description: 'System health, real-time stats & activity'
  },
  { 
    id: 'users', 
    label: 'User Management', 
    shortLabel: 'Users', 
    icon: 'group',
    description: 'Manage users, permanent bans & VIP tiers'
  },
  { 
    id: 'themes', 
    label: 'Theme Studio', 
    shortLabel: 'Themes', 
    icon: 'palette',
    description: 'Live color workshop & JSON/HTML upload'
  },
  { 
    id: 'voice', 
    label: 'Voice Engine', 
    shortLabel: 'Voices', 
    icon: 'record_voice_over',
    description: 'Add/remove voice models & speech tuning'
  }
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentAdmin,
  activeTab,
  onTabChange,
  onLogout,
  onExitToApp,
  children
}) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isAndroidDevice, setIsAndroidDevice] = useState(false);

  // Detect Android or mobile viewport
  useEffect(() => {
    const userAgent = navigator.userAgent || '';
    const isAndroid = /android/i.test(userAgent);
    const isMobileWidth = window.innerWidth <= 768;
    setIsAndroidDevice(isAndroid || isMobileWidth);

    const handleResize = () => {
      setIsAndroidDevice(/android/i.test(navigator.userAgent) || window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const roleInfo = ROLE_DEFINITIONS[currentAdmin.role] || ROLE_DEFINITIONS.SUPER_ADMIN;

  return (
    <div className={`min-h-screen w-screen h-screen flex flex-col ${isDarkMode ? 'bg-[#0B0F19] text-gray-100' : 'bg-slate-50 text-gray-800'} font-sans antialiased overflow-hidden select-none`}>
      
      {/* 1. TOP APP BAR (ADAPTED FOR ANDROID & DESKTOP) */}
      <header className={`h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between border-b ${isDarkMode ? 'bg-[#0E1322]/95 border-slate-800/90' : 'bg-white border-slate-200'} backdrop-blur-md sticky top-0 z-40 shrink-0`}>
        
        {/* Left Branding & Back Arrow */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Native Back Arrow for Android view */}
          <button
            onClick={onExitToApp}
            className="p-2 -ml-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center active:scale-90"
            title="Return to Sara"
          >
            <span className="material-symbols-outlined text-xl sm:text-2xl text-pink-400">arrow_back</span>
          </button>

          {/* Logo Badge */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-pink-500/25 shrink-0">
              <span className="material-symbols-outlined text-lg sm:text-xl">admin_panel_settings</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">SARA ADMIN</span>
                <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-gradient-to-r from-pink-500 to-purple-600 text-white uppercase tracking-wider">
                  OS 2.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">Control Center</p>
            </div>
          </div>
        </div>

        {/* Center: 4 Desktop Nav Tabs (Hidden on mobile/Android view to favor bottom nav) */}
        <div className="hidden md:flex items-center bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-inner">
          {PRIMARY_TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md shadow-pink-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="material-symbols-outlined text-base">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Exit to User Chat (Desktop Button) */}
          <button
            onClick={onExitToApp}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer active:scale-95"
            title="Switch back to Sara App"
          >
            <span className="material-symbols-outlined text-sm text-pink-400">arrow_back</span>
            <span>Back to App</span>
          </button>

          {/* Theme Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 border border-slate-800 transition-colors cursor-pointer"
            title="Toggle theme"
          >
            <span className="material-symbols-outlined text-lg">
              {isDarkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Admin User Badge */}
          <div className="flex items-center gap-1.5 pl-1.5 sm:pl-2 border-l border-slate-800">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold ring-1 ring-purple-400/40 shrink-0">
              {currentAdmin.displayName?.[0]?.toUpperCase() || 'N'}
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-bold text-slate-200 leading-tight truncate max-w-[120px]">
                {currentAdmin.displayName || 'Nirbhay'}
              </div>
              <span className={`text-[8px] font-black uppercase px-1 py-0.2 rounded border ${roleInfo.badgeColor}`}>
                {roleInfo.role.replace('_', ' ')}
              </span>
            </div>

            {/* Logout Action */}
            <button
              onClick={onLogout}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
              title="Admin Logout"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. SUB-HEADER FOR MOBILE & TABLETS (4 CLEAN TABS) */}
      <div className="md:hidden px-2 py-1.5 border-b border-slate-800/80 bg-[#0A0E1A] flex items-center justify-around shrink-0 shadow-sm">
        {PRIMARY_TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center py-1 px-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                isActive
                  ? 'text-pink-400 bg-pink-500/10 border border-pink-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-lg">{tab.icon}</span>
              <span className="text-[10px] leading-tight mt-0.5">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 md:p-6 lg:p-8 space-y-6 scroll-smooth pb-24 md:pb-8" style={{ scrollbarWidth: 'thin' }}>
        {children}
      </main>

      {/* 4. ANDROID NATIVE BOTTOM NAVIGATION BAR (FIXED PINNED BOTTOM ON MOBILE/ANDROID) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0E1322]/95 border-t border-slate-800/90 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-pb"
        aria-label="Android Bottom Navigation"
      >
        {PRIMARY_TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex-1 flex flex-col items-center justify-center py-1 px-1 group cursor-pointer active:scale-95 transition-transform"
            >
              {/* Material 3 Pill Indicator */}
              <div className={`px-4 py-1 rounded-full flex items-center justify-center transition-all ${
                isActive 
                  ? 'bg-gradient-to-r from-pink-500/25 to-purple-600/25 text-pink-400 ring-1 ring-pink-500/40 shadow-sm' 
                  : 'text-slate-400 group-hover:text-slate-200'
              }`}>
                <span className="material-symbols-outlined text-xl" style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}>
                  {tab.icon}
                </span>
              </div>
              <span className={`text-[10px] font-bold tracking-tight mt-0.5 ${isActive ? 'text-pink-400 font-black' : 'text-slate-400'}`}>
                {tab.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

    </div>
  );
};
