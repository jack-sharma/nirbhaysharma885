import React, { useState, useRef, useEffect } from 'react';
import { 
  SaraUserSettings, 
  UserProfile, 
  SaraMemoryItem,
  TeacherSubject
} from '../types';
import { 
  updateUserProfile, 
  setCurrentUser, 
  saveStoredSettings,
  updateStoredMemory,
  addOrUpdateMemory,
  deleteStoredMemory,
  clearStoredMemories,
  exportAllUserData,
  importUserData,
  getStoredPremiumPlan,
  setStoredPremiumPlan,
  PremiumPlanType,
  MASTER_ADMIN_ACCOUNT,
  calculateAgeFromDOB,
  DEVELOPER_DP_URL
} from '../utils/storageManager';
import {
  syncUserProfileToCloud,
  syncUserSettingsToCloud,
  syncMemoriesToCloud,
  deleteMemoryFromCloud,
  performFullCloudSync
} from '../utils/cloudSync';
import { 
  ACTIVE_VOICE_MODELS, 
  getVoiceProfile, 
  VoiceProfile 
} from '../utils/voiceProfiles';
import {
  APP_THEMES,
  AppThemeProfile,
  getAppTheme,
  isUserAdminOrPremium,
  isThemeUnlockedForUser
} from '../utils/themeProfiles';
import { AppThemesSection } from './AppThemesSection';
import { VipPremiumSection } from './VipPremiumSection';
import { PasswordSecuritySection } from './PasswordSecuritySection';
import { SaraAppLogo } from './SaraAppLogo';

export type SettingsTabId = 
  | 'account'
  | 'app_themes'
  | 'vip_premium'
  | 'api_performance'
  | 'password_security'
  | 'custom_area'
  | 'about_app'
  | 'about_dev';

interface SettingsPageProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onUserUpdate: (user: UserProfile | null) => void;
  settings: SaraUserSettings;
  onSettingsUpdate: (settings: SaraUserSettings) => void;
  memories: SaraMemoryItem[];
  onMemoriesUpdate: (memories: SaraMemoryItem[]) => void;
  speakCuteText: (text: string, overrideVoiceId?: string, isForced?: boolean) => void;
  onOpenAdminPortal?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserUpdate,
  settings,
  onSettingsUpdate,
  memories,
  onMemoriesUpdate,
  speakCuteText,
  onOpenAdminPortal
}) => {
  // If activeTab is null, we show the main Settings Menu List (as shown in user screenshot)
  const [activeTab, setActiveTab] = useState<SettingsTabId | null>(null);
  
  // Assistant Voice Feedback Helper (Respects Assistant toggle)
  const assistantVoiceFeedback = settings.assistantVoiceFeedback ?? true;
  const triggerAssistantVoice = (text: string, overrideVoiceId?: string) => {
    if (assistantVoiceFeedback) {
      speakCuteText(text, overrideVoiceId);
    }
  };

  // Premium State
  const [premiumState, setPremiumState] = useState(() => getStoredPremiumPlan());
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [premiumSuccessMsg, setPremiumSuccessMsg] = useState<string | null>(null);

  // Account Form State (Cleaned: Password removed to Password & Security)
  const [firstName, setFirstName] = useState(currentUser?.firstName || '');
  const [lastName, setLastName] = useState(currentUser?.lastName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(currentUser?.gender || 'female');
  const [dateOfBirth, setDateOfBirth] = useState(currentUser?.dateOfBirth || '2000-01-01');
  const [conversationTone, setConversationTone] = useState<'friendly_normal' | 'general_knowledge' | 'mature_flirty' | 'study_academic'>(currentUser?.conversationTone || 'friendly_normal');
  const [accountMsg, setAccountMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Application Themes State
  const [selectedThemeId, setSelectedThemeId] = useState<string>(settings.appThemeId || 'rose_velvet');
  const [appliedThemeId, setAppliedThemeId] = useState<string>(settings.appThemeId || 'rose_velvet');
  const [themeCategoryFilter, setThemeCategoryFilter] = useState<'all' | 'free' | 'premium' | '3d_multicolor' | '3d_premium'>('all');
  const [themeMsg, setThemeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [lockedThemeInfo, setLockedThemeInfo] = useState<AppThemeProfile | null>(null);
  const [showCustomThemeUpload, setShowCustomThemeUpload] = useState(false);
  const [customPrimaryColor, setCustomPrimaryColor] = useState('#ec4899');
  const [customSecondaryColor, setCustomSecondaryColor] = useState('#6366f1');
  const themeScrollContainerRef = useRef<HTMLDivElement>(null);

  // API & Performance State
  const [geminiApiKey, setGeminiApiKey] = useState(settings.customApiKey || '');
  const [voiceId, setVoiceId] = useState(settings.voiceId || 'Kore');
  const [customVoiceInput, setCustomVoiceInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiMsg, setApiMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Custom Area Management State
  const [customAssistantName, setCustomAssistantName] = useState(settings.assistantCustomName || '');
  const [soundEffects, setSoundEffects] = useState(settings.soundEffects ?? true);
  const [autoSpeech, setAutoSpeech] = useState(settings.autoSpeech ?? true);
  const [preferredBoard, setPreferredBoard] = useState<'whiteboard' | 'blackboard'>(settings.preferredBoardType || 'whiteboard');
  const [preferredSubject, setPreferredSubject] = useState<TeacherSubject>(settings.teacherSubject || 'General');
  const [customAreaMsg, setCustomAreaMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sync with current props
  useEffect(() => {
    if (currentUser) {
      setFirstName(currentUser.firstName);
      setLastName(currentUser.lastName);
      setEmail(currentUser.email);
      setGender(currentUser.gender || 'female');
      setDateOfBirth(currentUser.dateOfBirth || '2000-01-01');
      setConversationTone(currentUser.conversationTone || 'friendly_normal');
    }
    setSelectedThemeId(settings.appThemeId || 'rose_velvet');
    setGeminiApiKey(settings.customApiKey || '');
    setVoiceId(settings.voiceId || 'Kore');
    setCustomAssistantName(settings.assistantCustomName || '');
    setSoundEffects(settings.soundEffects ?? true);
    setAutoSpeech(settings.autoSpeech ?? true);
    setPreferredBoard(settings.preferredBoardType || 'whiteboard');
    setPreferredSubject(settings.teacherSubject || 'General');
  }, [currentUser, settings]);

  if (!isOpen) return null;

  // --- ACCOUNT HANDLERS ---
  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAccountMsg(null);

    if (!currentUser) {
      setAccountMsg({ type: 'error', text: 'No user is currently logged in.' });
      return;
    }
    if (!firstName.trim()) {
      setAccountMsg({ type: 'error', text: 'First name cannot be empty.' });
      return;
    }
    if (!email.trim()) {
      setAccountMsg({ type: 'error', text: 'Email cannot be empty.' });
      return;
    }

    const res = updateUserProfile(currentUser.id, {
      firstName,
      lastName,
      email,
      gender,
      dateOfBirth: currentUser.dateOfBirth || dateOfBirth,
      conversationTone: currentUser.conversationTone || conversationTone
    });

    if (res.success && res.user) {
      onUserUpdate(res.user);
      syncUserProfileToCloud(res.user).catch(e => console.warn('Firestore profile sync error:', e));
      setAccountMsg({ type: 'success', text: 'Account profile details saved successfully!' });
      triggerAssistantVoice('Aapki profile details save ho gayi hain!');
    } else {
      setAccountMsg({ type: 'error', text: res.message });
    }
  };

  // --- THEME HANDLERS ---
  const activeTheme = getAppTheme(settings.appThemeId);

  const handleSelectThemeId = (id: string) => {
    setSelectedThemeId(id);
    setThemeMsg(null);
  };

  const handleApplyTheme = (id: string) => {
    const updated = saveStoredSettings({
      appThemeId: id
    });
    setAppliedThemeId(id);
    setSelectedThemeId(id);
    onSettingsUpdate(updated);
    if (currentUser) {
      syncUserSettingsToCloud(currentUser.id, updated).catch(e => console.warn('Firestore theme sync:', e));
    }
    const themeObj = getAppTheme(id);
    setThemeMsg({ type: 'success', text: `Theme updated to "${themeObj.name}" successfully!` });
    triggerAssistantVoice(`Aapka theme "${themeObj.name}" apply ho gaya hai!`);
  };

  const handleCancelTheme = () => {
    setSelectedThemeId(appliedThemeId);
    triggerAssistantVoice('Theme changes cancel kar diye gaye hain.');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    onUserUpdate(null);
    triggerAssistantVoice('Aap logout ho gaye hain. Phir milenge dost!');
  };

  // --- API & PERFORMANCE HANDLERS ---
  const handleSaveApiPerformance = () => {
    const finalVoice = customVoiceInput.trim() ? customVoiceInput.trim() : voiceId;
    const updated = saveStoredSettings({
      customApiKey: geminiApiKey.trim(),
      voiceId: finalVoice
    });
    onSettingsUpdate(updated);
    if (currentUser) {
      syncUserSettingsToCloud(currentUser.id, updated).catch(e => console.warn('Firestore settings sync:', e));
    }
    const activeProf = getVoiceProfile(finalVoice);
    setApiMsg({ type: 'success', text: `Voice set to ${activeProf.name} & saved successfully!` });
    triggerAssistantVoice(activeProf.savedConfirmation, finalVoice);
    setTimeout(() => setApiMsg(null), 3000);
  };

  // --- CUSTOM AREA MANAGEMENT HANDLERS ---
  const handleSaveCustomArea = () => {
    const updated = saveStoredSettings({
      assistantCustomName: customAssistantName.trim() || undefined,
      soundEffects,
      autoSpeech,
      preferredBoardType: preferredBoard,
      teacherSubject: preferredSubject
    });
    onSettingsUpdate(updated);
    if (currentUser) {
      syncUserSettingsToCloud(currentUser.id, updated).catch(e => console.warn('Firestore custom area sync:', e));
    }
    setCustomAreaMsg({ type: 'success', text: 'Custom Area preferences saved & synced to Firebase!' });
    triggerAssistantVoice(customAssistantName.trim() ? `Assistant ka naam "${customAssistantName.trim()}" save ho gaya!` : 'Custom preferences update ho gayi hain!');
    setTimeout(() => setCustomAreaMsg(null), 3000);
  };

  // Navigation Items matching user specification
  const isSuperuser = isUserAdminOrPremium(currentUser?.email);

  const navTabs: { id: SettingsTabId; label: string; icon: string; color: string; badge?: string; isComingSoon?: boolean }[] = [
    { id: 'account', label: 'Account Profile', icon: 'person', color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400' },
    { id: 'app_themes', label: 'Application Themes', icon: 'palette', color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400', badge: '35+ Themes' },
    { id: 'vip_premium', label: 'VIP Premium & Plans', icon: 'workspace_premium', color: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-xs shadow-amber-500/20', badge: 'Coming Soon', isComingSoon: true },
    { id: 'api_performance', label: 'API & Performance', icon: 'code', color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400', badge: 'Fast' },
    { id: 'password_security', label: 'Password & Security', icon: 'shield_lock', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400', badge: 'Protected' },
    { id: 'custom_area', label: 'Custom Area Management', icon: 'tune', color: 'bg-pink-100/60 text-pink-400 dark:bg-pink-950/40 dark:text-pink-500', badge: 'Coming Soon', isComingSoon: true },
    { id: 'about_app', label: 'About App', icon: 'school', color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400' },
    { id: 'about_dev', label: 'About Developer', icon: 'info', color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400' },
  ];

  return (
    <div 
      id="full-page-settings-container"
      className="fixed inset-0 z-50 bg-[#eef2f6] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col overflow-hidden animate-fade-in"
      style={{ backgroundColor: '#eef2f6' }}
    >
      
      {/* 1. TOP HEADER (With Back arrow, App Logo and Settings & Control Center title) */}
      <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex items-center shadow-xs shrink-0 z-20">
        <div className="flex items-center gap-3">
          <button
            id="settings-back-btn"
            onClick={() => {
              if (activeTab !== null) {
                setActiveTab(null);
              } else {
                onClose();
              }
            }}
            className="w-10 h-10 rounded-full bg-pink-50 hover:bg-pink-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-pink-200 dark:border-slate-700 text-pink-600 dark:text-pink-400 flex items-center justify-center transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95 shrink-0"
            title={activeTab !== null ? "Back to Settings Menu" : "Back to Sara Call"}
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
          </button>
          
          <div className="flex items-center gap-2.5">
            <SaraAppLogo size={32} className="rounded-xl overflow-hidden shadow-2xs" />
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
                {activeTab 
                  ? navTabs.find(t => t.id === activeTab)?.label 
                  : 'Settings & Control Center'}
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* 2. MAIN VIEW CONTAINER (Solid dark-white canvas) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#eef2f6] dark:bg-slate-950">
        
        {/* VIEW A: MAIN MENU LIST CARDS (Rendered when no sub-tab is clicked, matching user screenshot) */}
        {activeTab === null ? (
          <div className="max-w-md sm:max-w-lg mx-auto py-4 space-y-3.5 animate-fade-in">
            {navTabs.map((tab) => {
              const isComingSoon = tab.isComingSoon;
              return (
                <div
                  key={tab.id}
                  id={`menu-card-${tab.id}`}
                  onClick={() => {
                    if (!isComingSoon) {
                      setActiveTab(tab.id);
                    }
                  }}
                  className={`w-full bg-white dark:bg-slate-900 border rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm transition-all duration-200 flex items-center justify-between group ${
                    isComingSoon
                      ? 'opacity-75 cursor-not-allowed border-dashed border-slate-200 dark:border-slate-800'
                      : 'border-slate-200/90 dark:border-slate-800 hover:shadow-md hover:border-pink-300 dark:hover:border-pink-500/40 cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl ${tab.color} flex items-center justify-center shadow-2xs ${!isComingSoon && 'group-hover:scale-105'} transition-transform shrink-0`}>
                      <span className="material-symbols-outlined text-2xl">{tab.icon}</span>
                    </div>
                    <div>
                      <h3 className={`font-extrabold text-sm sm:text-base ${
                        isComingSoon 
                          ? 'text-slate-500 dark:text-slate-400' 
                          : 'text-slate-800 dark:text-slate-100 group-hover:text-pink-600 dark:group-hover:text-pink-400'
                      } transition-colors`}>
                        {tab.label}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {tab.badge && (
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        isComingSoon
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60'
                          : 'bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-pink-400 border border-pink-100 dark:border-slate-700'
                      }`}>
                        {tab.badge}
                      </span>
                    )}
                    {!isComingSoon && (
                      <span className="material-symbols-outlined text-pink-500 dark:text-pink-400 text-xl group-hover:translate-x-1 transition-transform">
                        chevron_right
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {onOpenAdminPortal && (
              <div
                id="menu-card-admin-portal"
                onClick={() => {
                  onClose();
                  onOpenAdminPortal();
                }}
                className="w-full bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-lg hover:shadow-purple-500/20 hover:border-pink-500 cursor-pointer transition-all duration-200 flex items-center justify-between group active:scale-[0.99]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-md text-white group-hover:scale-105 transition-transform shrink-0">
                    <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
                  </div>
                  <div>
                    <h3 className="font-black text-sm sm:text-base text-white group-hover:text-pink-300 transition-colors flex items-center gap-2">
                      <span>Sara Admin OS Portal</span>
                    </h3>
                    <p className="text-[11px] text-purple-200/70 font-semibold">
                      Enterprise management, security, RBAC & AI controls
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase px-2.5 py-1 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40 tracking-wider">
                    SECURE /admin
                  </span>
                  <span className="material-symbols-outlined text-pink-400 text-xl group-hover:translate-x-1 transition-transform">
                    chevron_right
                  </span>
                </div>
              </div>
            )}

            <div className="pt-6 text-center">
              <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                Sara AI Voice Companion • Version 2.0
              </p>
            </div>
          </div>
        ) : (
          /* VIEW B: DETAIL SECTIONS (When user taps on any card) */
          <div className="max-w-3xl mx-auto space-y-5">
            {/* ========================================================= */}
            {/* SECTION 1: ACCOUNT PROFILE */}
            {/* ========================================================= */}
            {activeTab === 'account' && (
              <div className="space-y-5 animate-fade-in">
                {/* Clean Top Card Header */}
                <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl">person</span>
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
                      Account Profile
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
                      Manage your personal account credentials, name, email and password.
                    </p>
                  </div>
                </div>

                {currentUser ? (
                  <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-pink-600 to-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-pink-500/20">
                        {currentUser.firstName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-black text-base sm:text-lg text-slate-800 dark:text-slate-100">
                            {currentUser.firstName} {currentUser.lastName}
                          </h3>
                          <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                            Verified User
                          </span>
                        </div>
                        <p className="text-xs text-pink-600 dark:text-pink-400 font-semibold">{currentUser.email}</p>
                        <span className="text-[10px] text-slate-400">Account ID: {currentUser.id}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 border border-red-200 dark:border-red-900/50 rounded-2xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs self-end sm:self-auto"
                    >
                      <span className="material-symbols-outlined text-base">logout</span>
                      <span>Log Out Account</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-3xl text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-3">
                    <span className="material-symbols-outlined text-2xl">warning</span>
                    <div>
                      <p className="font-black text-sm">Guest Session Active</p>
                      <p className="font-normal text-xs mt-0.5">Please create an account or log in from the main call screen to personalize Sara's memory.</p>
                    </div>
                  </div>
                )}

                {accountMsg && (
                  <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
                    accountMsg.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' 
                      : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300'
                  }`}>
                    <span className="material-symbols-outlined text-base">{accountMsg.type === 'success' ? 'check_circle' : 'error'}</span>
                    <span>{accountMsg.text}</span>
                  </div>
                )}

                {currentUser && (
                  <div className="bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider">
                      Edit Profile & Change Password
                    </h3>

                    <form onSubmit={handleSaveAccount} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                            First Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="w-full px-4 py-3 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="w-full px-4 py-3 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 bg-pink-50/40 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </div>

                      {/* Gender Selection */}
                      <div className="pt-2">
                        <label className="block text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 mb-2">
                          Select Gender / लिंग चुनें *
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            id="gender-btn-male"
                            onClick={() => setGender('male')}
                            className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2.5 font-extrabold text-sm transition-all cursor-pointer ${
                              gender === 'male'
                                ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-400 shadow-xs ring-2 ring-blue-400/30'
                                : 'bg-pink-50/20 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-750'
                            }`}
                          >
                            <span className="text-xl">👨</span>
                            <div className="text-left">
                              <span className="block leading-tight">Male</span>
                              <span className="text-[10px] font-medium opacity-80">पुरुष</span>
                            </div>
                            {gender === 'male' && (
                              <span className="material-symbols-outlined text-base ml-auto text-blue-600">check_circle</span>
                            )}
                          </button>

                          <button
                            type="button"
                            id="gender-btn-female"
                            onClick={() => setGender('female')}
                            className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2.5 font-extrabold text-sm transition-all cursor-pointer ${
                              gender === 'female'
                                ? 'bg-pink-50 border-pink-500 text-pink-700 dark:bg-pink-950/70 dark:text-pink-300 dark:border-pink-400 shadow-xs ring-2 ring-pink-400/30'
                                : 'bg-pink-50/20 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-750'
                            }`}
                          >
                            <span className="text-xl">👩</span>
                            <div className="text-left">
                              <span className="block leading-tight">Female</span>
                              <span className="text-[10px] font-medium opacity-80">महिला</span>
                            </div>
                            {gender === 'female' && (
                              <span className="material-symbols-outlined text-base ml-auto text-pink-600">check_circle</span>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="submit"
                          id="save-account-btn"
                          className="px-6 py-3.5 bg-gradient-to-r from-pink-600 to-rose-600 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-pink-500/20 hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                        >
                          <span className="material-symbols-outlined text-base">save</span>
                          <span>Save Account & Gender Details</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SECTION: APPLICATION THEMES (Top Demo + Bottom H-Scroll + Apply/Cancel) */}
            {/* ========================================================= */}
            {activeTab === 'app_themes' && (
              <AppThemesSection
                selectedThemeId={selectedThemeId}
                appliedThemeId={appliedThemeId}
                onSelectThemeId={handleSelectThemeId}
                onApplyTheme={handleApplyTheme}
                onCancelTheme={handleCancelTheme}
                currentUser={currentUser}
                speakCuteText={triggerAssistantVoice}
                onOpenPremiumTab={() => setActiveTab('vip_premium')}
              />
            )}

            {/* ========================================================= */}
            {/* SECTION: VIP PREMIUM & PLANS (3 Plans + Telegram + Promo) */}
            {/* ========================================================= */}
            {activeTab === 'vip_premium' && (
              <VipPremiumSection
                currentUser={currentUser}
                speakCuteText={triggerAssistantVoice}
                onOpenThemesTab={() => setActiveTab('app_themes')}
              />
            )}

            {/* ========================================================= */}
            {/* SECTION 2: API AND PERFORMANCE */}
            {/* ========================================================= */}
            {activeTab === 'api_performance' && (
              <div className="space-y-5 animate-fade-in">
                {/* Clean Top Card Header */}
                <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl">code</span>
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
                      API & Performance
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
                      Configure Google Gemini Multimodal APIs, streaming latency and voice models.
                    </p>
                  </div>
                </div>

                {apiMsg && (
                  <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
                    apiMsg.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' 
                      : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300'
                  }`}>
                    <span className="material-symbols-outlined text-base">{apiMsg.type === 'success' ? 'check_circle' : 'error'}</span>
                    <span>{apiMsg.text}</span>
                  </div>
                )}

                {/* API Box */}
                <div className="bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider">
                        Google Gemini API Key
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Sara works out-of-the-box. You can also provide your own personal Gemini API key.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="px-3 py-1.5 bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-pink-400 rounded-xl text-xs font-bold hover:bg-pink-100 cursor-pointer"
                    >
                      {showApiKey ? 'Hide Key' : 'Show Key'}
                    </button>
                  </div>

                  <div>
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      placeholder="AIzaSy... (Pre-configured environment key is active if blank)"
                      className="w-full px-4 py-3 bg-pink-50/30 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-2xl text-sm font-mono font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      Protected locally via browser storage with zero external transmission.
                    </span>
                  </div>

                  {/* Voice Model Selection */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider">
                          Voice Model & Voice ID
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Select the voice model, acoustic timbre & character personality.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const currentProf = getVoiceProfile(customVoiceInput.trim() || voiceId);
                          speakCuteText(currentProf.testSpeech, currentProf.voiceId, true);
                        }}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-pink-500 to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer hover:opacity-90 shadow-2xs"
                      >
                        <span className="material-symbols-outlined text-sm">volume_up</span>
                        <span>Test Voice</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {ACTIVE_VOICE_MODELS.map((v) => {
                        const isSelected = (voiceId === v.voiceId || voiceId === v.id) && !customVoiceInput;
                        return (
                          <div
                            key={v.id}
                            id={`voice-card-${v.id}`}
                            onClick={() => {
                              setVoiceId(v.voiceId);
                              setCustomVoiceInput('');
                              speakCuteText(v.testSpeech, v.voiceId, true);
                            }}
                            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                              isSelected
                                ? 'border-pink-500 bg-pink-50/70 dark:bg-pink-950/40 shadow-xs ring-2 ring-pink-500/20'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-pink-300 dark:hover:border-pink-600/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{v.name}</span>
                                {v.tag && (
                                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${v.badgeColor}`}>
                                    {v.tag}
                                  </span>
                                )}
                              </div>
                              {isSelected && (
                                <span className="material-symbols-outlined text-pink-500 text-base shrink-0">check_circle</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{v.desc}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-2">
                      <label className="block text-xs font-extrabold uppercase text-slate-600 dark:text-slate-400 mb-1">
                        Or Enter Custom Voice ID / Endpoint
                      </label>
                      <input
                        type="text"
                        value={customVoiceInput}
                        onChange={(e) => setCustomVoiceInput(e.target.value)}
                        placeholder="e.g. Custom Voice Model ID"
                        className="w-full px-4 py-2.5 bg-pink-50/30 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-2xl text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      id="save-api-performance-btn"
                      onClick={handleSaveApiPerformance}
                      className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-emerald-500/20 hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-base">check</span>
                      <span>Save API & Performance Settings</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* SECTION: PASSWORD & SECURITY (Placed below API and above Custom Area) */}
            {/* ========================================================= */}
            {activeTab === 'password_security' && (
              <PasswordSecuritySection
                currentUser={currentUser}
                onUserUpdate={onUserUpdate}
                settings={settings}
                onSettingsUpdate={onSettingsUpdate}
                memories={memories}
                onMemoriesUpdate={onMemoriesUpdate}
                triggerAssistantVoice={triggerAssistantVoice}
              />
            )}

            {/* ========================================================= */}
            {/* SECTION 3: CUSTOM AREA MANAGEMENT */}
            {/* ========================================================= */}
            {activeTab === 'custom_area' && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <span className="material-symbols-outlined text-indigo-600">tune</span>
                    <span>Custom Area Management</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                    Customize study board styles, teacher subject specialization, audio feedback & automatic interaction.
                  </p>
                </div>

                {customAreaMsg && (
                  <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>{customAreaMsg.text}</span>
                  </div>
                )}

                <div className="bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
                  
                  {/* Custom Assistant Name */}
                  <div className="bg-gradient-to-r from-pink-50/60 to-purple-50/60 dark:from-slate-800/60 dark:to-purple-950/20 p-4 sm:p-5 rounded-2xl border border-pink-200/80 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-pink-600 dark:text-pink-400 text-2xl">badge</span>
                        <div>
                          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                            Provide Custom Name for Assistant / नाम बदलें
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Aap assistant ko apna pasandida naam de sakte hain (e.g. Sara, Pari, Angel, Maya, etc.)
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black bg-pink-100 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 px-2.5 py-1 rounded-full shrink-0">
                        Custom Name
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={customAssistantName}
                        onChange={(e) => setCustomAssistantName(e.target.value)}
                        placeholder="e.g. Sara, Pari, Angel, Maya..."
                        className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                      {customAssistantName && (
                        <button
                          type="button"
                          onClick={() => setCustomAssistantName('')}
                          className="px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold rounded-xl transition-all"
                        >
                          Reset to Default
                        </button>
                      )}
                    </div>
                  </div>

                  {/* App Developer & Creator Status Card */}
                  <div className="bg-gradient-to-r from-pink-50/70 via-rose-50/50 to-indigo-50/70 dark:from-slate-800/80 dark:to-slate-850 p-4 sm:p-5 rounded-3xl border border-pink-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                    <div className="flex items-center gap-3.5">
                      <div className="relative shrink-0">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-indigo-600 p-0.5 shadow-sm">
                          <div className="w-full h-full rounded-2xl bg-white dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                            <img
                              src={DEVELOPER_DP_URL}
                              alt="Developer DP"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLElement;
                                target.style.display = 'none';
                                const fallback = document.getElementById('dev-badge-fallback');
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                            <div id="dev-badge-fallback" style={{ display: 'none' }} className="w-full h-full bg-gradient-to-tr from-pink-500 to-indigo-600 items-center justify-center text-white font-black text-lg">
                              NS
                            </div>
                          </div>
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-white dark:border-slate-900 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] shadow-xs font-black">
                          ✓
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
                            Nirbhay Sharma (Lead Developer)
                          </p>
                          <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-300/60">
                            Verified Creator
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Lead Engineer & Architect • Developer Identity Verified
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Subject Mode */}
                  <div>
                    <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider mb-2">
                      Primary Teaching & Study Subject
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { id: 'General' as TeacherSubject, label: 'General / All Rounder', icon: 'school' },
                        { id: 'Mathematics' as TeacherSubject, label: 'Mathematics', icon: 'calculate' },
                        { id: 'Science' as TeacherSubject, label: 'Science & Physics', icon: 'science' },
                        { id: 'English' as TeacherSubject, label: 'English & Grammar', icon: 'spellcheck' },
                      ].map(sub => (
                        <div
                          key={sub.id}
                          onClick={() => setPreferredSubject(sub.id)}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all text-center flex flex-col items-center gap-1.5 ${
                            preferredSubject === sub.id
                              ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-xs text-indigo-900 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                          }`}
                        >
                          <span className="material-symbols-outlined text-2xl">{sub.icon}</span>
                          <span className="text-xs font-black">{sub.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Board Preference */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider mb-2">
                      Interactive Blackboard & Whiteboard Canvas Style
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div
                        onClick={() => setPreferredBoard('whiteboard')}
                        className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 ${
                          preferredBoard === 'whiteboard'
                            ? 'border-pink-500 bg-pink-50/50 dark:bg-pink-950/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 hover:border-pink-200'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-300 flex items-center justify-center font-black text-slate-800 shadow-2xs">
                          W
                        </div>
                        <div>
                          <p className="font-extrabold text-sm">Crisp Whiteboard</p>
                          <p className="text-xs text-slate-500">Light, clean marker drawing board</p>
                        </div>
                      </div>

                      <div
                        onClick={() => setPreferredBoard('blackboard')}
                        className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 ${
                          preferredBoard === 'blackboard'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 hover:border-emerald-200'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-black text-emerald-400 shadow-2xs">
                          B
                        </div>
                        <div>
                          <p className="font-extrabold text-sm">Classic Chalk Blackboard</p>
                          <p className="text-xs text-slate-500">Slate green classroom board style</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Toggle Preferences */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <h3 className="text-sm font-black uppercase text-pink-600 dark:text-pink-400 tracking-wider mb-2">
                      Sound Effects & Audio Feedback
                    </h3>

                    <div className="flex items-center justify-between p-3.5 bg-pink-50/30 dark:bg-slate-800 rounded-2xl border border-pink-100 dark:border-slate-700">
                      <div>
                        <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">Sound Effects</p>
                        <p className="text-xs text-slate-500">Play chime on call connect, disconnect and actions</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={soundEffects}
                        onChange={(e) => setSoundEffects(e.target.checked)}
                        className="w-5 h-5 accent-pink-600 cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-pink-50/30 dark:bg-slate-800 rounded-2xl border border-pink-100 dark:border-slate-700">
                      <div>
                        <p className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100">Auto Voice Pronunciation</p>
                        <p className="text-xs text-slate-500">Speak responses automatically during chat interactions</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={autoSpeech}
                        onChange={(e) => setAutoSpeech(e.target.checked)}
                        className="w-5 h-5 accent-pink-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleSaveCustomArea}
                      className="px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-base">save</span>
                      <span>Save Custom Area Settings</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* SECTION: ABOUT APP */}
            {/* ========================================================= */}
            {activeTab === 'about_app' && (
              <div className="space-y-5 animate-fade-in">
                {/* Clean Top Card Header */}
                <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl">school</span>
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
                      About App
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
                      Multimodal capabilities, educational architecture and core features.
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-tr from-pink-500 via-rose-500 to-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-pink-500/20 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🌸</span>
                    <div>
                      <h3 className="text-lg font-black tracking-wide">Sara — AI Best Friend & Study Companion</h3>
                      <span className="text-xs font-bold text-pink-100">Version 2.0 (Official Release)</span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-pink-50 leading-relaxed font-medium pt-1">
                    Sara is built to be a reliable, caring best friend and step-by-step teacher who speaks Hindi and English naturally. She supports homework learning, friendly emotional companionship, and daily wellness check-ins.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1 */}
                  <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center">
                      <span className="material-symbols-outlined">school</span>
                    </div>
                    <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">Student Learning & Teaching</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      Explains mathematics problems, science phenomena, historical events, and grammar rules step-by-step with interactive whiteboard visuals.
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                      <span className="material-symbols-outlined">favorite</span>
                    </div>
                    <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">Warm Friendly Talk</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      Talks warmly in natural everyday Hindi/Hinglish like a true best friend who asks how your day went and cares about your happiness.
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <span className="material-symbols-outlined">mic</span>
                    </div>
                    <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">Ultra-Low Latency Voice Calls</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      Equipped with bidirectional Web Speech & Gemini Multimodal voice engines for natural real-time phone calls.
                    </p>
                  </div>

                  {/* Card 4 */}
                  <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
                      <span className="material-symbols-outlined">lock</span>
                    </div>
                    <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">Privacy & Local Storage</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      All memories, chat logs, user profile accounts, and settings are stored locally on your device with complete export/import freedom.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* SECTION 6: ABOUT DEVELOPER / DEVELOPER */}
            {/* ========================================================= */}
            {activeTab === 'about_dev' && (
              <div className="space-y-5 animate-fade-in">
                {/* Clean Top Card Header */}
                <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-xs flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl">info</span>
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
                      About Developer
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
                      Meet Nirbhay Sharma — Creator and Full-Stack Developer of Sara.
                    </p>
                  </div>
                </div>

                {/* Developer Profile Card */}
                <div className="bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col items-center text-center space-y-4">
                  
                  {/* Photo / Avatar */}
                  <div className="relative group">
                    <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-indigo-600 p-1.5 shadow-[0_12px_35px_rgba(244,63,94,0.35)]">
                      <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                        <img 
                          src={DEVELOPER_DP_URL} 
                          alt="Nirbhay Sharma DP"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback to stylized vector initials if needed
                            const target = e.target as HTMLElement;
                            target.style.display = 'none';
                            const fallback = document.getElementById('dev-avatar-fallback');
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                        <div id="dev-avatar-fallback" style={{ display: 'none' }} className="w-full h-full bg-gradient-to-tr from-pink-500 to-indigo-600 items-center justify-center text-white font-black text-4xl">
                          NS
                        </div>
                      </div>
                    </div>
                    <div className="absolute bottom-1 right-1 bg-emerald-500 border-4 border-white dark:border-slate-900 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs shadow-md font-black" title="Verified Creator & Developer">
                      ✓
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">
                      Nirbhay Sharma
                    </h3>
                    <p className="text-sm font-extrabold text-pink-600 dark:text-pink-400 mt-0.5">
                      Creator & Full-Stack AI Engineer
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-pink-100 dark:bg-slate-800 text-pink-700 dark:text-pink-300">
                        Age: 17
                      </span>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300">
                        AI & Web Developer
                      </span>
                    </div>
                  </div>

                  {/* Connect Social Links Grid */}
                  <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider mb-3">
                      Connect with the Developer
                    </p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
                      {/* Instagram */}
                      <a
                        href="https://www.instagram.com/nirbhay__07_20/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white font-extrabold text-xs flex flex-col items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                        <span>Instagram</span>
                      </a>

                      {/* Telegram */}
                      <a
                        href="https://t.me/javagoat"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl bg-[#229ED9] text-white font-extrabold text-xs flex flex-col items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                        </svg>
                        <span>Telegram</span>
                      </a>

                      {/* LinkedIn */}
                      <a
                        href="https://www.linkedin.com/in/nirbhaysharma80"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl bg-[#0077B5] text-white font-extrabold text-xs flex flex-col items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                        <span>LinkedIn</span>
                      </a>

                      {/* X (Twitter) */}
                      <a
                        href="https://x.com/NirbhayS22466"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl bg-black text-white font-extrabold text-xs flex flex-col items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                        <span>X (Twitter)</span>
                      </a>
                    </div>
                  </div>

                  {/* Official Developer Note */}
                  <div className="p-4 bg-pink-50/60 dark:bg-slate-800/60 border border-pink-100 dark:border-slate-700/80 rounded-2xl text-left max-w-xl mx-auto space-y-1 mt-2">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      <strong>Creator's Vision:</strong> "Sara was designed and programmed by Nirbhay Sharma to deliver an AI companion that feels truly human, empathetic, and always ready to help students learn and grow. When asked about her creator in conversations, Sara proudly credits Nirbhay Sharma."
                    </p>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}
      </div>

    </div>
  );
};
