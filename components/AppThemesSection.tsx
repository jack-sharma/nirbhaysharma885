import React, { useRef } from 'react';
import { AppThemeProfile, APP_THEMES, getAppTheme } from '../utils/themeProfiles';
import { UserProfile } from '../types';

interface AppThemesSectionProps {
  selectedThemeId: string;
  appliedThemeId: string;
  onSelectThemeId: (id: string) => void;
  onApplyTheme: (id: string) => void;
  onCancelTheme: () => void;
  currentUser: UserProfile | null;
  speakCuteText: (text: string) => void;
  onOpenPremiumTab: () => void;
}

export const AppThemesSection: React.FC<AppThemesSectionProps> = ({
  selectedThemeId,
  appliedThemeId,
  onSelectThemeId,
  onApplyTheme,
  onCancelTheme,
  speakCuteText
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const previewTheme = getAppTheme(selectedThemeId);
  const isSelectedDifferentFromApplied = selectedThemeId !== appliedThemeId;

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 260;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleCardClick = (theme: AppThemeProfile) => {
    onSelectThemeId(theme.id);
    speakCuteText(`${theme.name} theme selected`);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-900 dark:text-slate-100">
      
      {/* 1. TOP LIVE THEME PREVIEW & DEMO (High-contrast guaranteed visibility) */}
      <div 
        id="theme-top-live-preview"
        className={`p-5 sm:p-6 rounded-3xl bg-gradient-to-br ${previewTheme.bgGradient} border-2 border-slate-300 dark:border-slate-700 shadow-xl relative overflow-hidden transition-all duration-300`}
      >
        {/* Ambient atmospheric orbs */}
        <div className={`absolute -top-10 -right-10 w-48 h-48 rounded-full ${previewTheme.bgOrb1} blur-2xl pointer-events-none transition-all duration-500`}></div>
        <div className={`absolute -bottom-10 -left-10 w-48 h-48 rounded-full ${previewTheme.bgOrb2} blur-2xl pointer-events-none transition-all duration-500`}></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Left: Theme Details & Identity inside high-contrast frosted badge */}
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/80 dark:border-slate-700 shadow-sm space-y-2 text-center md:text-left w-full md:w-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-pink-100 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-900/50">
              <span className={`w-2.5 h-2.5 rounded-full ${previewTheme.statusDotColor} animate-pulse`}></span>
              <span>
                {previewTheme.is3D ? '✨ 3D Spatial Palette' : '🎨 Live Theme Palette'}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white">
                {previewTheme.name}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mt-1 max-w-md">
                {previewTheme.subtitle}
              </p>
            </div>
          </div>

          {/* Right: Live Interactive Demo Box */}
          <div className="flex items-center gap-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-white/80 dark:border-slate-700 shadow-sm shrink-0">
            {/* Live Character Face / Avatar Demo */}
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-16 h-16 rounded-full ${previewTheme.faceOrbGradient} shadow-md p-1 flex items-center justify-center relative transition-all duration-300 ring-2 ring-white/80`}>
                {/* 3D Gloss highlight */}
                <div className="absolute top-1.5 left-2 w-4 h-2 bg-white/80 rounded-full blur-[0.5px]"></div>
                
                {/* Cute Eyes & Expression */}
                <div className="flex flex-col items-center justify-center gap-1 w-full h-full">
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-1.5 h-2 bg-slate-900 rounded-full"></div>
                    <div className="w-1.5 h-2 bg-slate-900 rounded-full"></div>
                  </div>
                  {/* Cheeks */}
                  <div className="flex items-center justify-between w-9 px-1">
                    <div className={`w-2 h-1 rounded-full ${previewTheme.faceCheekColor}`}></div>
                    <div className={`w-2 h-1 rounded-full ${previewTheme.faceCheekColor}`}></div>
                  </div>
                  {/* Smile */}
                  <div 
                    className="w-4 h-1.5 rounded-b-full border-b-2"
                    style={{ borderColor: previewTheme.faceMouthBorder }}
                  ></div>
                </div>
              </div>
              <span className="text-[11px] font-black text-slate-800 dark:text-slate-200">Face Icon</span>
            </div>

            {/* Live Call Button Demo */}
            <div className="flex flex-col items-center gap-1.5">
              <div className={`px-5 py-3 rounded-full bg-gradient-to-r ${previewTheme.callBtnGradient} text-white font-black text-xs flex items-center gap-2 shadow-md ${previewTheme.callBtnShadow}`}>
                <span className="material-symbols-outlined text-sm animate-bounce">call</span>
                <span>Call Sara</span>
              </div>
              <span className="text-[11px] font-black text-slate-800 dark:text-slate-200">Call Button</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE HORIZONTAL SCROLLING THEMES CAROUSEL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-pink-500 text-lg">palette</span>
            <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              Select Application Theme ({APP_THEMES.length} Options)
            </h3>
          </div>

          {/* Left/Right Scroll Arrows */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              id="theme-scroll-left-btn"
              onClick={() => handleScroll('left')}
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 hover:bg-pink-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90"
              title="Scroll Left"
            >
              <span className="material-symbols-outlined text-sm">arrow_back_ios_new</span>
            </button>
            <button
              type="button"
              id="theme-scroll-right-btn"
              onClick={() => handleScroll('right')}
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 hover:bg-pink-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90"
              title="Scroll Right"
            >
              <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
            </button>
          </div>
        </div>

        {/* THE HORIZONTAL SCROLL CONTAINER */}
        <div
          ref={scrollRef}
          id="theme-horizontal-scroll-container"
          className="flex items-center gap-3.5 overflow-x-auto py-2 px-1 scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: 'thin' }}
        >
          {APP_THEMES.map((theme) => {
            const isSelected = selectedThemeId === theme.id;
            const isApplied = appliedThemeId === theme.id;

            return (
              <div
                key={theme.id}
                id={`theme-card-${theme.id}`}
                onClick={() => handleCardClick(theme)}
                className={`w-44 min-w-[176px] shrink-0 snap-start p-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer flex flex-col justify-between relative group select-none ${
                  isSelected
                    ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/40 shadow-md ring-2 ring-pink-500/30 scale-[1.02]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-pink-300 dark:hover:border-pink-600 hover:shadow-xs'
                }`}
              >
                {/* 1. TOP CAPSULE / PILL WITH FACE ORB & CALL BUTTON */}
                <div className={`h-16 w-full rounded-full bg-gradient-to-r ${theme.bgGradient} border border-slate-300/80 dark:border-slate-600/80 px-3 flex items-center justify-between relative overflow-hidden shadow-inner`}>
                  {/* Subtle 3D glossy highlight */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/40 pointer-events-none"></div>

                  {/* Left: Mini 3D Face Avatar */}
                  <div className={`w-8 h-8 rounded-full ${theme.faceOrbGradient} shadow-xs flex items-center justify-center relative ring-1 ring-white/80 shrink-0`}>
                    <div className="absolute top-0.5 left-1 w-2 h-1 bg-white/80 rounded-full blur-[0.5px]"></div>
                    {/* Neutral/Cute Face Expression */}
                    <div className="w-2.5 h-0.5 bg-slate-800 rounded-full"></div>
                  </div>

                  {/* Right: Mini Call Button Pill */}
                  <div className={`w-9 h-5 rounded-full bg-gradient-to-r ${theme.callBtnGradient} shadow-xs shrink-0 flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-[10px] text-white">call</span>
                  </div>
                </div>

                {/* 2. THEME TITLE & STATUS (High-Contrast Guaranteed) */}
                <div className="mt-2.5 px-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-extrabold text-xs text-slate-950 dark:text-white truncate">
                      {theme.name}
                    </h4>
                    {isApplied && (
                      <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/90 border border-emerald-300 dark:border-emerald-800 px-1.5 py-0.5 rounded-md shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                    {theme.is3D ? '✨ 3D Spatial' : '🎨 Standard'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. BOTTOM ACTION BUTTONS: APPLY AND CANCEL ONLY */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="text-xs text-slate-800 dark:text-slate-200 text-center sm:text-left font-medium">
          {isSelectedDifferentFromApplied ? (
            <span>Selected <strong>{previewTheme.name}</strong>. Tap Apply Theme to activate everywhere.</span>
          ) : (
            <span>Currently Active: <strong>{previewTheme.name}</strong></span>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {/* Cancel Button */}
          <button
            type="button"
            id="cancel-theme-selection-btn"
            onClick={onCancelTheme}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-extrabold text-xs transition-all cursor-pointer active:scale-95 shadow-2xs"
          >
            Cancel
          </button>

          {/* Apply Button */}
          <button
            type="button"
            id="apply-theme-selection-btn"
            onClick={() => onApplyTheme(selectedThemeId)}
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-extrabold text-xs transition-all cursor-pointer active:scale-95 shadow-md shadow-pink-500/25 flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm font-black">check</span>
            <span>Apply Theme</span>
          </button>
        </div>
      </div>
    </div>
  );
};
