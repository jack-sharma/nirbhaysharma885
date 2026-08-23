import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  getStoredPremiumPlan, 
  setStoredPremiumPlan, 
  StoredPremiumState, 
  MASTER_ADMIN_ACCOUNT 
} from '../utils/storageManager';
import { isUserAdminOrPremium, TELEGRAM_SUPPORT_URL, TELEGRAM_ADMIN_HANDLE } from '../utils/themeProfiles';

interface VipPremiumSectionProps {
  currentUser: UserProfile | null;
  speakCuteText: (text: string) => void;
  onOpenThemesTab: () => void;
}

export const VipPremiumSection: React.FC<VipPremiumSectionProps> = ({
  currentUser,
  speakCuteText,
  onOpenThemesTab
}) => {
  const [premiumState, setPremiumState] = useState<StoredPremiumState>(() => getStoredPremiumPlan());
  const [promoCode, setPromoCode] = useState('');
  const [comingSoonPlan, setComingSoonPlan] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  const isAdmin = isUserAdminOrPremium(currentUser?.email);

  const handlePlanClick = (planName: 'standard' | 'pro' | 'max') => {
    setComingSoonPlan(planName);
    setFeedbackMsg({
      type: 'info',
      text: `✨ ${planName.toUpperCase()} Plan is Coming Soon! All current themes and capabilities are free for testing.`
    });
    speakCuteText(`${planName} plan features are coming soon!`);
  };

  const handleApplyPromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    const cleanCode = promoCode.trim();
    if (!cleanCode) {
      setFeedbackMsg({ type: 'info', text: 'Please enter a promo code or admin key.' });
      return;
    }

    if (
      cleanCode.toUpperCase() === 'NIRBHAY_ADMIN_885' ||
      cleanCode.toUpperCase() === 'ADMIN_JACK_885' ||
      cleanCode === 'Nishu@885' ||
      cleanCode.toLowerCase() === 'nirbhaysharma885@gmail.com' ||
      cleanCode.toLowerCase() === 'program.pc.jack@gmail.com' ||
      cleanCode.toUpperCase() === 'SARA_MAX_VIP' ||
      cleanCode.toUpperCase() === 'LIFETIME2026'
    ) {
      const updated = setStoredPremiumPlan('max', 'promo');
      setPremiumState(updated);
      setPromoCode('');
      setFeedbackMsg({ 
        type: 'success', 
        text: '👑 Super VIP Max Lifetime Activated! All 3D spatial effects & themes are unlocked!' 
      });
      speakCuteText('Badhai ho! VIP Max Lifetime Plan activate ho gaya hai!');
    } else if (cleanCode.toUpperCase() === 'PRO_PASS_2026') {
      const updated = setStoredPremiumPlan('pro', 'promo');
      setPremiumState(updated);
      setPromoCode('');
      setFeedbackMsg({ type: 'success', text: '⭐ Sara AI Pro VIP Plan Activated!' });
      speakCuteText('Sara Pro Plan activate ho gaya!');
    } else {
      setFeedbackMsg({ 
        type: 'info', 
        text: `Promo code not recognized. Contact @${TELEGRAM_ADMIN_HANDLE} on Telegram for early VIP access.` 
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 rounded-3xl shadow-lg shadow-amber-500/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">👑</span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-slate-950">
                Sara AI VIP & Premium Plans
              </h2>
              <span className="px-2.5 py-0.5 bg-slate-950 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-wider ml-1">
                Coming Soon 🚀
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-900/80 max-w-xl">
              VIP functions and plan subscriptions are currently planned and coming soon. All 3D themes and core capabilities are free for testing!
            </p>
          </div>

          <div className="shrink-0">
            {isAdmin ? (
              <div className="px-4 py-2 bg-slate-950 text-amber-300 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-2">
                <span>👑 Superuser Admin Active</span>
              </div>
            ) : premiumState.isActive ? (
              <div className="px-4 py-2 bg-slate-950 text-yellow-300 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-2">
                <span>⭐ Active Plan: {premiumState.plan.toUpperCase()}</span>
              </div>
            ) : (
              <div className="px-4 py-2 bg-slate-950/80 backdrop-blur-xs text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span>Coming Soon Tier</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Planned Feature Notice */}
      <div className="p-4 bg-gradient-to-r from-amber-500/10 via-pink-500/10 to-indigo-500/10 dark:bg-slate-800/60 border border-amber-300/80 dark:border-amber-700/60 rounded-3xl flex items-center gap-3.5 shadow-2xs">
        <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shrink-0">
          🚀
        </div>
        <div>
          <h4 className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
            VIP Premium Functions in Planned Phase (Coming Soon)
          </h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            The engineering team has planned to roll out VIP direct billing soon. Meanwhile, you can test all features and themes freely with zero restrictions!
          </p>
        </div>
      </div>

      {/* Admin Master Superuser Notice */}
      {isAdmin && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 dark:border-amber-700 rounded-3xl flex items-center gap-3.5 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-2xl shrink-0">
            👑
          </div>
          <div>
            <h4 className="text-sm font-black text-amber-900 dark:text-amber-200">
              Admin Master Account Active ({currentUser?.email || MASTER_ADMIN_ACCOUNT.email})
            </h4>
            <p className="text-xs text-amber-800 dark:text-amber-300 font-medium">
              All themes, 3D spatial backgrounds, multi-color presets, and AI speeds are permanently 100% free and unlocked for your account.
            </p>
          </div>
        </div>
      )}

      {feedbackMsg && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
          feedbackMsg.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' 
            : 'bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
        }`}>
          <span className="material-symbols-outlined text-base">
            {feedbackMsg.type === 'success' ? 'check_circle' : 'info'}
          </span>
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. THE THREE PREMIUM PLANS (NO PRICES, LISTED AS COMING SOON) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* PLAN 1: STANDARD PLAN */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between transition-all hover:shadow-md">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Starter VIP
              </span>
              <span className="material-symbols-outlined text-pink-500">palette</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                Standard Plan
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Ideal for personal daily conversations and custom styling.
              </p>
            </div>

            {/* Coming Soon Status Pill (No Price) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-900/50">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
              <span className="text-xs font-black text-pink-700 dark:text-pink-300">
                Feature Tier • Coming Soon
              </span>
            </div>

            <ul className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 font-medium">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-500 text-base">check_circle</span>
                <span><strong>10 Premium Themes</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-500 text-base">check_circle</span>
                <span>Fast Neural AI Response Time</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-500 text-base">check_circle</span>
                <span>500+ Cloud Memory Storage</span>
              </li>
            </ul>
          </div>

          <div className="pt-6 mt-4">
            <button
              type="button"
              id="buy-standard-plan-btn"
              onClick={() => handlePlanClick('standard')}
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-900 dark:bg-pink-600 dark:hover:bg-pink-700 text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <span className="material-symbols-outlined text-base">rocket_launch</span>
              <span>{comingSoonPlan === 'standard' ? 'Coming Soon 🚀' : 'Coming Soon'}</span>
            </button>
          </div>
        </div>

        {/* PLAN 2: PRO PLAN (MOST POPULAR) */}
        <div className="bg-gradient-to-b from-purple-50/50 via-white to-pink-50/50 dark:from-slate-900 dark:to-purple-950/20 border-2 border-purple-300 dark:border-purple-800 rounded-3xl p-6 shadow-md flex flex-col justify-between relative">
          {/* Top highlight badge */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-0.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-md">
            ⭐ Most Popular
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-extrabold">
                Pro VIP
              </span>
              <span className="material-symbols-outlined text-purple-600">auto_awesome</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                Pro Plan
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Maximum versatility with 3D multi-color themes and unlimited voice.
              </p>
            </div>

            {/* Coming Soon Status Pill (No Price) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-900/50">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
              <span className="text-xs font-black text-purple-700 dark:text-purple-300">
                Feature Tier • Coming Soon
              </span>
            </div>

            <ul className="space-y-2.5 pt-3 border-t border-purple-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 font-medium">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600 text-base">check_circle</span>
                <span><strong>10 Premium + 5 3D Multi-Color Themes</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600 text-base">check_circle</span>
                <span>Ultra-Fast Neural Voice Processing</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600 text-base">check_circle</span>
                <span>Unlimited Memories, Timers & Cloud Sync</span>
              </li>
            </ul>
          </div>

          <div className="pt-6 mt-4">
            <button
              type="button"
              id="buy-pro-plan-btn"
              onClick={() => handlePlanClick('pro')}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-black text-xs rounded-2xl shadow-md shadow-purple-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <span className="material-symbols-outlined text-base">rocket_launch</span>
              <span>{comingSoonPlan === 'pro' ? 'Coming Soon 🚀' : 'Coming Soon'}</span>
            </button>
          </div>
        </div>

        {/* PLAN 3: MAX PLAN (ULTIMATE LIFETIME) */}
        <div className="bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700 rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-black">
                👑 Ultimate Lifetime
              </span>
              <span className="material-symbols-outlined text-amber-500">workspace_premium</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                Max Plan
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Complete unlimited access forever with 3D spatial backgrounds.
              </p>
            </div>

            {/* Coming Soon Status Pill (No Price) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span className="text-xs font-black text-amber-800 dark:text-amber-300">
                Feature Tier • Coming Soon
              </span>
            </div>

            <ul className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 font-medium">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-base">check_circle</span>
                <span><strong>All 3D Spatial Background Themes</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-base">check_circle</span>
                <span>VIP Master Crown Badge</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-base">check_circle</span>
                <span>Lifetime Free Future Updates</span>
              </li>
            </ul>
          </div>

          <div className="pt-6 mt-4">
            <button
              type="button"
              id="buy-max-plan-btn"
              onClick={() => handlePlanClick('max')}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black text-xs rounded-2xl shadow-md shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <span className="material-symbols-outlined text-base">rocket_launch</span>
              <span>{comingSoonPlan === 'max' ? 'Coming Soon 🚀' : 'Coming Soon'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. DIRECT TELEGRAM CONTACT & PROMO CODE REDEEM SECTION */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Telegram Direct Connect Card */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-3xl shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-xl">send</span>
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Direct Telegram Contact
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Connect with @{TELEGRAM_ADMIN_HANDLE} on Telegram for queries or early beta access.
              </p>
            </div>
          </div>

          <a
            href={TELEGRAM_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">chat</span>
            <span>Open @{TELEGRAM_ADMIN_HANDLE} on Telegram</span>
          </a>
        </div>

        {/* Promo Code / Admin Secret Key Unlock */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 rounded-3xl shadow-xs space-y-3">
          <div>
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
              Redeem VIP Key / Admin Promo
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Have a creator VIP promo code or admin master key? Redeem it below.
            </p>
          </div>

          <form onSubmit={handleApplyPromoCode} className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="e.g. NIRBHAY_ADMIN_885 or PRO_PASS"
              className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 outline-hidden focus:border-pink-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 text-white text-xs font-black rounded-xl hover:opacity-95 cursor-pointer shrink-0 shadow-xs"
            >
              Redeem
            </button>
          </form>
        </div>

      </div>

      {/* Button to quickly view themes */}
      <div className="pt-2 flex justify-center">
        <button
          type="button"
          onClick={onOpenThemesTab}
          className="px-6 py-3 rounded-2xl bg-pink-50 hover:bg-pink-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-pink-600 dark:text-pink-400 font-black text-xs border border-pink-200 dark:border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <span className="material-symbols-outlined text-base">palette</span>
          <span>Go to Application Themes Gallery</span>
        </button>
      </div>
    </div>
  );
};
