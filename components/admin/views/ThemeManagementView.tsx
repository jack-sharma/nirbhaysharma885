import React, { useState, useEffect } from 'react';
import { getAllAppThemes, AppThemeProfile, deleteCustomTheme, getCustomThemes } from '../../../utils/themeProfiles';
import { AdminUser } from '../../../types/admin';
import { ThemeBuilderView } from './ThemeBuilderView';

interface ThemeManagementViewProps {
  currentAdmin: AdminUser;
}

export const ThemeManagementView: React.FC<ThemeManagementViewProps> = ({ currentAdmin }) => {
  const [themes, setThemes] = useState<AppThemeProfile[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState<string | undefined>(undefined);

  const loadThemes = () => {
    setThemes(getAllAppThemes());
  };

  useEffect(() => {
    loadThemes();
  }, []);

  const customThemes = getCustomThemes();

  const filteredThemes = themes.filter(t => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'custom') return customThemes.some(c => c.id === t.id);
    return t.category === categoryFilter;
  });

  const handleToggleLock = (themeId: string) => {
    setThemes(prev =>
      prev.map(t => (t.id === themeId ? { ...t, isLocked: !t.isLocked } : t))
    );
    setFeedback(`Theme lock status updated for #${themeId}!`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDeleteTheme = (theme: AppThemeProfile) => {
    if (!window.confirm(`Are you sure you want to remove custom theme "${theme.name}"?`)) {
      return;
    }

    const ok = deleteCustomTheme(theme.id);
    if (ok) {
      loadThemes();
      setFeedback(`Theme "${theme.name}" deleted successfully.`);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  if (isBuilderOpen) {
    return (
      <ThemeBuilderView
        currentAdmin={currentAdmin}
        initialThemeId={editingThemeId}
        onBack={() => {
          setIsBuilderOpen(false);
          setEditingThemeId(undefined);
          loadThemes();
        }}
        onThemeSaved={(savedTheme) => {
          setIsBuilderOpen(false);
          setEditingThemeId(undefined);
          loadThemes();
          setFeedback(`Theme "${savedTheme.name}" successfully created and added to Sara!`);
          setTimeout(() => setFeedback(null), 4000);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-500/30 text-pink-300 font-extrabold text-[10px] uppercase tracking-wider">
              {themes.length} Live Themes Loaded
            </span>
            {customThemes.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-purple-300 font-extrabold text-[10px] uppercase tracking-wider">
                {customThemes.length} Custom Built
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">Theme Studio & Visual Aesthetics</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Decide theme colors, design gradients, upload JSON/HTML stylesheets, and test in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {feedback && (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-in">
              {feedback}
            </div>
          )}

          <button
            onClick={() => {
              setEditingThemeId(undefined);
              setIsBuilderOpen(true);
            }}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-pink-600/30 transition-all flex items-center gap-2 active:scale-95"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            <span>Add New Theme</span>
          </button>
        </div>
      </div>

      {/* Categories Toolbar */}
      <div className="p-4 rounded-3xl bg-[#0F1424]/90 border border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: `All Themes (${themes.length})` },
            { id: 'custom', label: `Custom Themes (${customThemes.length})` },
            { id: 'free', label: 'Free Themes' },
            { id: 'premium', label: 'Premium Pro' },
            { id: '3d_multicolor', label: '3D Multicolor' },
            { id: '3d_premium', label: 'VIP 3D Hyper' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                categoryFilter === cat.id
                  ? 'bg-pink-500 text-white shadow-md shadow-pink-500/25'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setEditingThemeId(undefined);
            setIsBuilderOpen(true);
          }}
          className="text-xs text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-sm">palette</span>
          <span>Open Color Laboratory</span>
        </button>
      </div>

      {/* Themes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredThemes.map(theme => {
          const isCustom = customThemes.some(c => c.id === theme.id);

          return (
            <div
              key={theme.id}
              className="p-4 rounded-3xl bg-[#0F1424]/90 border border-slate-800 hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between space-y-3 relative group"
            >
              <div>
                {/* Color Swatch & Category Pill */}
                <div
                  className="h-24 rounded-2xl p-3 flex flex-col justify-between relative overflow-hidden shadow-inner border border-white/10"
                  style={{ background: theme.previewColor }}
                >
                  <div className="flex items-center justify-between z-10">
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-black/50 text-white backdrop-blur-xs border border-white/10">
                      {theme.category.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1">
                      {isCustom && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-emerald-600 text-white">
                          Custom
                        </span>
                      )}
                      {theme.is3D && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-purple-600/80 text-white">
                          3D
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-white font-black text-xs drop-shadow-md z-10">
                    {theme.name}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{theme.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">#{theme.id}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{theme.subtitle}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                  theme.isLocked ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {theme.isLocked ? (theme.lockedBadge || 'VIP ONLY') : 'FREE'}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditingThemeId(theme.id);
                      setIsBuilderOpen(true);
                    }}
                    title="Edit Theme in Laboratory"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700"
                  >
                    <span className="material-symbols-outlined text-xs">edit</span>
                  </button>

                  {isCustom && (
                    <button
                      onClick={() => handleDeleteTheme(theme)}
                      title="Delete Custom Theme"
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all border border-rose-500/30"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleToggleLock(theme.id)}
                    className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold transition-all border border-slate-700"
                  >
                    {theme.isLocked ? 'Unlock' : 'Lock'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
