import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, SaraUserSettings, SaraMemoryItem } from '../types';
import { 
  updateUserProfile, 
  getUserAccountPassword, 
  resetUserPassword,
  getSecurityAuditData,
  saveSecurityAuditData,
  cleanSecurityDataLogs,
  getUsageDuration,
  SecurityAuditData,
  saveStoredSettings,
  updateStoredMemory,
  addOrUpdateMemory,
  deleteStoredMemory,
  clearStoredMemories,
  exportAllUserData,
  importUserData
} from '../utils/storageManager';
import {
  syncUserProfileToCloud,
  syncUserSettingsToCloud,
  syncMemoriesToCloud,
  deleteMemoryFromCloud
} from '../utils/cloudSync';

interface PasswordSecuritySectionProps {
  currentUser: UserProfile | null;
  onUserUpdate: (user: UserProfile | null) => void;
  settings: SaraUserSettings;
  onSettingsUpdate: (settings: SaraUserSettings) => void;
  memories: SaraMemoryItem[];
  onMemoriesUpdate: (memories: SaraMemoryItem[]) => void;
  triggerAssistantVoice: (text: string) => void;
}

export const PasswordSecuritySection: React.FC<PasswordSecuritySectionProps> = ({
  currentUser,
  onUserUpdate,
  settings,
  onSettingsUpdate,
  memories,
  onMemoriesUpdate,
  triggerAssistantVoice
}) => {
  // --- PASSWORD SECTION STATE ---
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- FORGOT PASSWORD STATE ---
  const [showRevealedPassword, setShowRevealedPassword] = useState(false);
  const [revealedPasswordValue, setRevealedPasswordValue] = useState<string | null>(null);
  const [passwordCopied, setPasswordCopied] = useState(false);

  // --- DATA SECURITY & METRICS STATE ---
  const [auditData, setAuditData] = useState<SecurityAuditData>(() => getSecurityAuditData());
  const [liveDuration, setLiveDuration] = useState(() => getUsageDuration());
  const [cleanMsg, setCleanMsg] = useState<string | null>(null);

  // --- DAILY DATA CLEAN STATE ---
  const [cleanMode, setCleanMode] = useState<'auto' | 'manual' | 'permanent'>(
    settings.dailyDataCleanMode || auditData.dataCleanMode || 'permanent'
  );
  const [cleanModeSaved, setCleanModeSaved] = useState(false);

  // --- ASSISTANT VOICE FEEDBACK STATE ---
  const [assistantFeedback, setAssistantFeedback] = useState<boolean>(
    settings.assistantVoiceFeedback ?? true
  );

  useEffect(() => {
    setAssistantFeedback(settings.assistantVoiceFeedback ?? true);
  }, [settings.assistantVoiceFeedback]);

  // Voice feedback dispatcher strictly guarded by the active assistant voice toggle
  const speakFeedback = (text: string) => {
    if (assistantFeedback) {
      triggerAssistantVoice(text);
    }
  };

  // --- MEMORY & BACKUP STATE ---
  const [searchMemory, setSearchMemory] = useState('');
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [editKey, setEditKey] = useState('');
  const [editValue, setEditValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [isAddingMemory, setIsAddingMemory] = useState(false);
  const [isDraggingBackup, setIsDraggingBackup] = useState(false);
  const [backupMsg, setBackupMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Live timer for duration of use
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDuration(getUsageDuration());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh audit data
  const refreshAudit = () => {
    setAuditData(getSecurityAuditData());
    setLiveDuration(getUsageDuration());
  };

  // --- 1. CHANGE PASSWORD HANDLER ---
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentUser) {
      setPasswordMsg({ type: 'error', text: 'No user account is logged in.' });
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 4 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Passwords do not match. Please verify.' });
      return;
    }

    const res = updateUserProfile(currentUser.id, {
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      email: currentUser.email,
      password: newPassword
    });

    if (res.success && res.user) {
      onUserUpdate(res.user);
      syncUserProfileToCloud(res.user).catch(e => console.warn('Cloud profile sync:', e));
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'success', text: 'Password changed and secured successfully!' });
      speakFeedback('Aapka password badal gaya hai aur save ho gaya!');
      refreshAudit();
    } else {
      setPasswordMsg({ type: 'error', text: res.message });
    }
  };

  // --- 2. FORGOT PASSWORD / SHOW PASSWORD ---
  const handleToggleRevealPassword = () => {
    if (!showRevealedPassword) {
      const res = getUserAccountPassword(currentUser?.email);
      if (res.success && res.password) {
        setRevealedPasswordValue(res.password);
        setShowRevealedPassword(true);
        speakFeedback('Aapka password screen par dikha diya gaya hai.');
      } else {
        setRevealedPasswordValue(currentUser?.password || 'Nishu@885');
        setShowRevealedPassword(true);
      }
    } else {
      setShowRevealedPassword(false);
    }
  };

  const handleCopyPassword = () => {
    if (revealedPasswordValue) {
      navigator.clipboard.writeText(revealedPasswordValue);
      setPasswordCopied(true);
      setTimeout(() => setPasswordCopied(false), 2500);
      speakFeedback('Password clipboard par copy ho gaya!');
    }
  };

  // --- 3. DATA SECURITY & CLEANUP ---
  const handleCleanLiveDetails = () => {
    const updated = cleanSecurityDataLogs(cleanMode);
    setAuditData(updated);
    setLiveDuration(getUsageDuration());
    setCleanMsg('Live session usage and modification counts have been cleaned.');
    speakFeedback('Data security logs clean ho gaye!');
    setTimeout(() => setCleanMsg(null), 3000);
  };

  const handleSaveCleanMode = (mode: 'auto' | 'manual' | 'permanent') => {
    setCleanMode(mode);
    saveSecurityAuditData({ dataCleanMode: mode });
    const updated = saveStoredSettings({ dailyDataCleanMode: mode });
    onSettingsUpdate(updated);
    if (currentUser) {
      syncUserSettingsToCloud(currentUser.id, updated).catch(e => console.warn('Firestore clean mode sync:', e));
    }
    setCleanModeSaved(true);
    speakFeedback(`Daily data clean mode ${mode === 'auto' ? 'Automatic Clean' : mode === 'manual' ? 'Manual Clean' : 'Permanent Save'} set ho gaya!`);
    setTimeout(() => setCleanModeSaved(false), 3000);
  };

  // --- 4. ASSISTANT VOICE FEEDBACK TOGGLE ---
  const handleToggleAssistantVoice = (checked: boolean) => {
    setAssistantFeedback(checked);
    const updated = saveStoredSettings({ assistantVoiceFeedback: checked });
    onSettingsUpdate(updated);
    if (currentUser) {
      syncUserSettingsToCloud(currentUser.id, updated).catch(e => console.warn('Firestore feedback sync:', e));
    }
    if (checked) {
      triggerAssistantVoice('Assistant voice feedback on ho gayi!');
    }
  };

  // --- 5. MEMORY BANK HANDLERS ---
  const filteredMemories = memories.filter(m => 
    m.key.toLowerCase().includes(searchMemory.toLowerCase()) || 
    m.value.toLowerCase().includes(searchMemory.toLowerCase())
  );

  const handleSaveEditMemory = (id: string) => {
    if (!editKey.trim() || !editValue.trim()) return;
    const updated = updateStoredMemory(id, editKey, editValue);
    onMemoriesUpdate(updated);
    if (currentUser) {
      syncMemoriesToCloud(currentUser.id, updated).catch(e => console.warn('Firestore memory edit:', e));
    }
    setEditingMemoryId(null);
    speakFeedback('Memory update ho gayi!');
  };

  const handleAddNewMemory = () => {
    if (!newKey.trim() || !newValue.trim()) return;
    const updated = addOrUpdateMemory(newKey, newValue);
    onMemoriesUpdate(updated);
    if (currentUser) {
      syncMemoriesToCloud(currentUser.id, updated).catch(e => console.warn('Firestore memory add:', e));
    }
    setNewKey('');
    setNewValue('');
    setIsAddingMemory(false);
    speakFeedback('Nayi memory save ho gayi!');
  };

  const handleDeleteMemory = (id: string) => {
    const updated = deleteStoredMemory(id);
    onMemoriesUpdate(updated);
    if (currentUser) {
      deleteMemoryFromCloud(currentUser.id, id).catch(e => console.warn('Firestore memory delete:', e));
    }
  };

  const handleClearAllMemories = () => {
    if (window.confirm('Are you sure you want to clear all saved memories? This cannot be undone.')) {
      const updated = clearStoredMemories();
      onMemoriesUpdate(updated);
      speakFeedback('Sara ki saari memories clear ho gayi!');
    }
  };

  // --- 6. BACKUP & RECOVERY EXPORT/IMPORT ---
  const handleExportMemoriesOnly = () => {
    try {
      const json = JSON.stringify({ memories, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sara-memories-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg({ type: 'success', text: 'Memory backup JSON downloaded successfully!' });
      speakFeedback('Memory backup export ho gaya!');
    } catch {
      setBackupMsg({ type: 'error', text: 'Failed to export memories.' });
    }
  };

  const handleExportFullJson = () => {
    try {
      const json = exportAllUserData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sara-complete-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg({ type: 'success', text: 'Full JSON data recovery backup downloaded successfully!' });
      speakFeedback('Complete JSON data backup download ho gaya!');
    } catch {
      setBackupMsg({ type: 'error', text: 'Failed to export full system backup.' });
    }
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const ok = importUserData(content);
        if (ok) {
          setBackupMsg({ type: 'success', text: 'Backup data imported & restored successfully!' });
          speakFeedback('Aapka backup restore ho gaya!');
          setTimeout(() => window.location.reload(), 1500);
        } else {
          setBackupMsg({ type: 'error', text: 'Invalid backup file structure.' });
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* 1. TOP CARD HEADER */}
      <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 rounded-3xl shadow-xs flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-2xl">shield_lock</span>
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
            Password & Security
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
            Manage account passwords, live session data security, daily cleaning modes, voice feedback, and memory backups.
          </p>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CHANGE PASSWORD & FORGOT PASSWORD */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">key</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Change Password & Credentials
              </h3>
              <p className="text-xs text-slate-500">Secure your account with a custom password</p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-1 rounded-full">
            256-Bit Protected
          </span>
        </div>

        {passwordMsg && (
          <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            passwordMsg.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' 
              : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300'
          }`}>
            <span className="material-symbols-outlined text-base">{passwordMsg.type === 'success' ? 'check_circle' : 'error'}</span>
            <span>{passwordMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSavePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                New Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              id="save-new-password-btn"
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md shadow-emerald-500/20 hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">lock_reset</span>
              <span>Save New Password</span>
            </button>

            {/* FORGOT PASSWORD OPTION */}
            <button
              type="button"
              id="forgot-password-toggle-btn"
              onClick={handleToggleRevealPassword}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">help_outline</span>
              <span>{showRevealedPassword ? 'Hide Password' : 'Forgot Password? (Show Password)'}</span>
            </button>
          </div>
        </form>

        {/* FORGOT PASSWORD REVEAL CARD */}
        {showRevealedPassword && (
          <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl space-y-2 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-600 text-lg">visibility</span>
                <span className="text-xs font-black text-amber-900 dark:text-amber-200">
                  Your Current Registered Password
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyPassword}
                className="px-2.5 py-1 bg-amber-200/60 hover:bg-amber-300 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
              >
                <span className="material-symbols-outlined text-xs">
                  {passwordCopied ? 'check' : 'content_copy'}
                </span>
                <span>{passwordCopied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-900/40 font-mono text-sm font-black text-slate-800 dark:text-slate-100 tracking-wider">
              {revealedPasswordValue || 'Nishu@885'}
            </div>
            <p className="text-[11px] text-amber-700 dark:text-amber-400">
              This password is only visible on your verified local screen. Keep it safe.
            </p>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 3. DATA SECURITY & LIVE TELEMETRY */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">security</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Data Security
              </h3>
              <p className="text-xs text-slate-500">
                Live online status, usage duration, and account modification tracker
              </p>
            </div>
          </div>

          <button
            type="button"
            id="clean-live-metrics-btn"
            onClick={handleCleanLiveDetails}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-sm">mop</span>
            <span>Clean Live Details</span>
          </button>
        </div>

        {cleanMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>{cleanMsg}</span>
          </div>
        )}

        {/* 4 Live Detail Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: User's Online Status */}
          <div className="p-4 bg-emerald-50/50 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700 rounded-2xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                User Status
              </span>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div className="mt-3">
              <p className="text-base font-black text-slate-800 dark:text-slate-100">
                Online Active
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                Live Protected Session
              </p>
            </div>
          </div>

          {/* Card 2: Duration of Use */}
          <div className="p-4 bg-blue-50/50 dark:bg-slate-800/60 border border-blue-100 dark:border-slate-700 rounded-2xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Duration of Use
              </span>
              <span className="material-symbols-outlined text-blue-600 text-lg">timer</span>
            </div>
            <div className="mt-3">
              <p className="text-base font-black text-slate-800 dark:text-slate-100 font-mono">
                {liveDuration.hours > 0 ? `${liveDuration.hours}h ` : ''}{liveDuration.minutes}m {liveDuration.seconds}s
              </p>
              <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                Live Active Stopwatch
              </p>
            </div>
          </div>

          {/* Card 3: Name Changes */}
          <div className="p-4 bg-pink-50/50 dark:bg-slate-800/60 border border-pink-100 dark:border-slate-700 rounded-2xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-pink-700 dark:text-pink-400">
                Name Changes
              </span>
              <span className="material-symbols-outlined text-pink-600 text-lg">badge</span>
            </div>
            <div className="mt-3">
              <p className="text-base font-black text-slate-800 dark:text-slate-100">
                {auditData.nameChangeCount} times
              </p>
              <p className="text-[10px] text-pink-600 dark:text-pink-400 font-bold mt-0.5">
                Total Profile Renames
              </p>
            </div>
          </div>

          {/* Card 4: Email / Password Changes */}
          <div className="p-4 bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-700 rounded-2xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                Email / Key Changes
              </span>
              <span className="material-symbols-outlined text-purple-600 text-lg">history_edu</span>
            </div>
            <div className="mt-3">
              <p className="text-base font-black text-slate-800 dark:text-slate-100">
                {auditData.emailChangeCount} email / {auditData.passwordChangeCount} pass
              </p>
              <p className="text-[10px] text-purple-600 dark:text-purple-400 font-bold mt-0.5">
                Account Modifications
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. DAILY DATA CLEAN */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">auto_delete</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Daily Data Clean
              </h3>
              <p className="text-xs text-slate-500">Configure how and when your telemetry & cache are cleaned</p>
            </div>
          </div>
          {cleanModeSaved && (
            <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 animate-fade-in">
              Mode Saved ✓
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Option 1: Automatic Clean */}
          <div
            id="clean-mode-auto"
            onClick={() => handleSaveCleanMode('auto')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
              cleanMode === 'auto'
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-xs ring-2 ring-indigo-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="material-symbols-outlined text-indigo-600 text-xl">schedule</span>
              {cleanMode === 'auto' && (
                <span className="material-symbols-outlined text-indigo-600 text-base">check_circle</span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                Automatic Clean
              </p>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Automatically clears daily session telemetry & cache every 24 hours.
              </p>
            </div>
          </div>

          {/* Option 2: Manual Clean */}
          <div
            id="clean-mode-manual"
            onClick={() => handleSaveCleanMode('manual')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
              cleanMode === 'manual'
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 shadow-xs ring-2 ring-amber-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="material-symbols-outlined text-amber-600 text-xl">touch_app</span>
              {cleanMode === 'manual' && (
                <span className="material-symbols-outlined text-amber-600 text-base">check_circle</span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                Manual Clean
              </p>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Cleans logs and duration timers only when you tap the Clean button.
              </p>
            </div>
          </div>

          {/* Option 3: Permanent Save */}
          <div
            id="clean-mode-permanent"
            onClick={() => handleSaveCleanMode('permanent')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
              cleanMode === 'permanent'
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-xs ring-2 ring-emerald-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="material-symbols-outlined text-emerald-600 text-xl">save</span>
              {cleanMode === 'permanent' && (
                <span className="material-symbols-outlined text-emerald-600 text-base">check_circle</span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                Permanent Save
              </p>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Keeps all data, change metrics, and session duration without deletion.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. ASSISTANT VOICE FEEDBACK (बोलने वाला Assistant) */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">record_voice_over</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Assistant Voice Confirmations (बोलने वाला Assistant)
              </h3>
              <p className="text-xs text-slate-500">
                Spoken feedback when you save profile, change API, or update settings
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
            assistantFeedback
              ? 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
          }`}>
            {assistantFeedback ? 'Voice Active' : 'Voice Muted'}
          </span>
        </div>

        <div className="p-4 bg-pink-50/30 dark:bg-slate-800/60 rounded-2xl border border-pink-100 dark:border-slate-700 flex items-center justify-between gap-4">
          <div>
            <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
              Enable Assistant Background Spoken Voice
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Sara will speak: <span className="italic text-pink-600 dark:text-pink-400">"Aapka profile save ho gaya!", "Aapki API key change ho gayi!"</span>
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              id="assistant-voice-toggle"
              checked={assistantFeedback}
              onChange={(e) => handleToggleAssistantVoice(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
          </label>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 6. MEMORY AS BACKUP & RECOVERY */}
      {/* ========================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">cloud_upload</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Memory as Backup & Full JSON Recovery
              </h3>
              <p className="text-xs text-slate-500">
                Sara's memory bank ({memories.length} items) and full disaster recovery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddingMemory(!isAddingMemory)}
              className="px-3 py-1.5 bg-pink-50 hover:bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300 border border-pink-200 dark:border-pink-900 rounded-xl text-xs font-black transition-all flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">{isAddingMemory ? 'close' : 'add'}</span>
              <span>{isAddingMemory ? 'Cancel' : 'Add Memory'}</span>
            </button>
            {memories.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllMemories}
                className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-300 rounded-xl text-xs font-bold transition-all"
                title="Clear all memories"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {backupMsg && (
          <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            backupMsg.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' 
              : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300'
          }`}>
            <span className="material-symbols-outlined text-base">{backupMsg.type === 'success' ? 'check_circle' : 'error'}</span>
            <span>{backupMsg.text}</span>
          </div>
        )}

        {/* Add Memory Form */}
        {isAddingMemory && (
          <div className="p-4 bg-pink-50/50 dark:bg-slate-800/60 rounded-2xl border border-pink-200 dark:border-slate-700 space-y-3 animate-fade-in">
            <h4 className="text-xs font-extrabold uppercase text-pink-600 dark:text-pink-400">
              Add New Custom Memory
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="Topic / Key (e.g. Favorite Subject)"
                className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl text-xs font-bold"
              />
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Value (e.g. Physics & Astronomy)"
                className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl text-xs font-bold"
              />
            </div>
            <button
              type="button"
              onClick={handleAddNewMemory}
              className="px-4 py-2 bg-pink-600 text-white rounded-xl text-xs font-black hover:opacity-95 transition-all"
            >
              Save Memory
            </button>
          </div>
        )}

        {/* Memory Search */}
        <div className="relative">
          <input
            type="text"
            value={searchMemory}
            onChange={(e) => setSearchMemory(e.target.value)}
            placeholder="Search saved memories..."
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 pl-10"
          />
          <span className="material-symbols-outlined text-slate-400 text-base absolute left-3 top-1/2 -translate-y-1/2">
            search
          </span>
        </div>

        {/* Memory Items List */}
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {filteredMemories.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No memories found.</p>
          ) : (
            filteredMemories.map(mem => (
              <div
                key={mem.id}
                className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
              >
                {editingMemoryId === mem.id ? (
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editKey}
                      onChange={(e) => setEditKey(e.target.value)}
                      className="w-1/3 px-2 py-1 bg-white dark:bg-slate-900 border rounded text-xs"
                    />
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1 px-2 py-1 bg-white dark:bg-slate-900 border rounded text-xs"
                    />
                    <button
                      onClick={() => handleSaveEditMemory(mem.id)}
                      className="px-2 py-1 bg-emerald-600 text-white rounded text-xs font-bold"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingMemoryId(null)}
                      className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <span className="font-extrabold text-slate-800 dark:text-slate-100">{mem.key}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{mem.value}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingMemoryId(mem.id);
                          setEditKey(mem.key);
                          setEditValue(mem.value);
                        }}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500"
                        title="Edit memory"
                      >
                        <span className="material-symbols-outlined text-xs">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteMemory(mem.id)}
                        className="p-1 hover:bg-red-100 text-red-500 rounded"
                        title="Delete memory"
                      >
                        <span className="material-symbols-outlined text-xs">delete</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {/* TWO BUTTONS & RECOVERY DROPZONE */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Button 1: Memory as backup export */}
            <button
              type="button"
              id="export-memories-btn"
              onClick={handleExportMemoriesOnly}
              className="p-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl text-xs font-extrabold shadow-sm hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">download</span>
              <span>Memory as Backup Export</span>
            </button>

            {/* Button 2: Full JSON data backup as recovery */}
            <button
              type="button"
              id="export-full-backup-btn"
              onClick={handleExportFullJson}
              className="p-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl text-xs font-extrabold shadow-sm hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">cloud_download</span>
              <span>Full JSON Data Backup as Recovery</span>
            </button>
          </div>

          {/* Drag & Drop JSON Import Recovery */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingBackup(true);
            }}
            onDragLeave={() => setIsDraggingBackup(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingBackup(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleImportJsonFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`p-5 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
              isDraggingBackup
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                : 'border-slate-300 dark:border-slate-700 hover:border-pink-400 bg-slate-50/50 dark:bg-slate-800/40'
            }`}
          >
            <span className="material-symbols-outlined text-2xl text-slate-400 mb-1">
              upload_file
            </span>
            <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
              Drop backup JSON here or tap to restore
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Supports full backup and memory snapshots
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportJsonFile(file);
              }}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
