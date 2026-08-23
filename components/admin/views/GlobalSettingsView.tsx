import React, { useState } from 'react';
import { GlobalAppSettings, AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface GlobalSettingsViewProps {
  currentAdmin: AdminUser;
}

export const GlobalSettingsView: React.FC<GlobalSettingsViewProps> = ({ currentAdmin }) => {
  const [settings, setSettings] = useState<GlobalAppSettings>({
    appName: 'Sara AI',
    appLogoUrl: '',
    appVersion: '2.5.0-PROD',
    isRegistrationEnabled: true,
    allowedAuthMethods: ['email_password', 'google', 'guest'],
    defaultLanguage: 'Hinglish (Hindi + English)',
    defaultThemeId: 'rose_velvet',
    defaultVoiceId: 'Kore',
    isGlobalMaintenanceMode: false,
    maxFileUploadMb: 10,
    contactSupportEmail: 'nirbhaysharma885@gmail.com',
    supportTelegramUrl: 'https://t.me/nirbhayadmin',
    updatedAt: new Date().toISOString(),
    updatedBy: 'Nirbhay Sharma'
  });

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      logAdminAction(
        currentAdmin.uid,
        currentAdmin.email,
        currentAdmin.role,
        'Saved Global Application Settings',
        'SYSTEM',
        'systemSettings/global_config',
        'SUCCESS'
      );
      setFeedback('Global app configuration updated across client bundles!');
      setTimeout(() => setFeedback(null), 3000);
    }, 600);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Global App Environment Settings</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure application branding, registration permissions, default fallback themes, and support handles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {feedback}
            </div>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">save</span>
            <span>{isSaving ? 'Deploying...' : 'Save Global Settings'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* App Info Card */}
        <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Branding & Versioning</h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Application Name</label>
              <input
                type="text"
                value={settings.appName}
                onChange={e => setSettings({ ...settings, appName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Production Version Code</label>
              <input
                type="text"
                value={settings.appVersion}
                onChange={e => setSettings({ ...settings, appVersion: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-slate-300 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Support Email</label>
              <input
                type="email"
                value={settings.contactSupportEmail}
                onChange={e => setSettings({ ...settings, contactSupportEmail: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Support Telegram Link</label>
              <input
                type="text"
                value={settings.supportTelegramUrl}
                onChange={e => setSettings({ ...settings, supportTelegramUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>
        </div>

        {/* Feature Switches */}
        <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Access Controls & Defaults</h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-white">Public User Registration</div>
                <div className="text-[10px] text-slate-500">Allow new users to sign up</div>
              </div>
              <input
                type="checkbox"
                checked={settings.isRegistrationEnabled}
                onChange={e => setSettings({ ...settings, isRegistrationEnabled: e.target.checked })}
                className="w-4 h-4 accent-pink-500 rounded"
              />
            </label>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Default Theme Profile</label>
              <select
                value={settings.defaultThemeId}
                onChange={e => setSettings({ ...settings, defaultThemeId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              >
                <option value="rose_velvet">Rose Velvet (Classic Feminine)</option>
                <option value="cyber_matrix">Cyber Matrix 3D</option>
                <option value="crimson_fire">Crimson Fire</option>
                <option value="deep_space_noir">Deep Space Noir</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Default Conversational Language</label>
              <input
                type="text"
                value={settings.defaultLanguage}
                onChange={e => setSettings({ ...settings, defaultLanguage: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
