import React, { useState, useRef } from 'react';
import { AdminUser } from '../../../types/admin';
import { AppThemeProfile, ThemeCategory, saveCustomTheme, importThemeFromJson, importThemeFromHtml, exportThemeToJson, getAppTheme } from '../../../utils/themeProfiles';

interface ThemeBuilderViewProps {
  currentAdmin: AdminUser;
  initialThemeId?: string;
  onBack: () => void;
  onThemeSaved: (theme: AppThemeProfile) => void;
}

export const ThemeBuilderView: React.FC<ThemeBuilderViewProps> = ({
  currentAdmin,
  initialThemeId,
  onBack,
  onThemeSaved
}) => {
  const initial = initialThemeId ? getAppTheme(initialThemeId) : null;

  // Mode: 'visual' (Color Decision) | 'json' (Upload/Paste JSON) | 'html' (Upload/Paste HTML)
  const [activeMode, setActiveMode] = useState<'visual' | 'json' | 'html'>('visual');

  // Theme State
  const [themeId, setThemeId] = useState(initial?.id || `custom_${Date.now().toString(36)}`);
  const [themeName, setThemeName] = useState(initial?.name || 'My Custom Aurora');
  const [subtitle, setSubtitle] = useState(initial?.subtitle || 'Luminescent twilight glow with soothing celestial tones');
  const [category, setCategory] = useState<ThemeCategory>(initial?.category || '3d_multicolor');
  const [isLocked, setIsLocked] = useState(initial?.isLocked ?? false);
  const [is3D, setIs3D] = useState(initial?.is3D ?? true);
  const [previewColor, setPreviewColor] = useState(initial?.previewColor || '#EC4899');
  const [tags, setTags] = useState(initial?.tags?.join(', ') || 'Custom, Vibrant, 3D Glow');

  // 1. Background & Atmosphere
  const [bgFrom, setBgFrom] = useState('#0f172a');
  const [bgVia, setBgVia] = useState('#1e1b4b');
  const [bgTo, setBgTo] = useState('#311042');
  const [orb1Color, setOrb1Color] = useState('#ec4899');
  const [orb2Color, setOrb2Color] = useState('#8b5cf6');
  const [cardBgColor, setCardBgColor] = useState('rgba(15, 23, 42, 0.82)');
  const [cardBorderColor, setCardBorderColor] = useState('rgba(236, 72, 153, 0.35)');

  // 2. Settings Logo / Icon
  const [settingsBg, setSettingsBg] = useState('#1e293b');
  const [settingsBorder, setSettingsBorder] = useState('rgba(236, 72, 153, 0.4)');
  const [settingsIconColor, setSettingsIconColor] = useState('#f472b6');

  // 3. Smile / Face Icon & Character
  const [faceFrom, setFaceFrom] = useState('#ec4899');
  const [faceVia, setFaceVia] = useState('#a855f7');
  const [faceTo, setFaceTo] = useState('#38bdf8');
  const [faceCheekColor, setFaceCheekColor] = useState('#f43f5e');
  const [faceMouthColor, setFaceMouthColor] = useState('#ec4899');
  const [faceSparkleColor, setFaceSparkleColor] = useState('#fbbf24');
  const [faceAccessoryColor, setFaceAccessoryColor] = useState('#ec4899');

  // 4. Buttons (Call, Action, End Call)
  const [callFrom, setCallFrom] = useState('#10b981');
  const [callTo, setCallTo] = useState('#06b6d4');
  const [callShadowColor, setCallShadowColor] = useState('rgba(16, 185, 129, 0.4)');

  const [endFrom, setEndFrom] = useState('#f43f5e');
  const [endTo, setEndTo] = useState('#e11d48');
  const [endShadowColor, setEndShadowColor] = useState('rgba(244, 63, 94, 0.4)');

  const [actionFrom, setActionFrom] = useState('#ec4899');
  const [actionTo, setActionTo] = useState('#8b5cf6');

  // 5. Header, Accents & Text
  const [headerTextColor, setHeaderTextColor] = useState('#fdf2f8');
  const [accentTextColor, setAccentTextColor] = useState('#f472b6');
  const [statusDotColor, setStatusDotColor] = useState('#10b981');

  // JSON & HTML upload states
  const [jsonInput, setJsonInput] = useState('');
  const [htmlInput, setHtmlInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const jsonFileInputRef = useRef<HTMLInputElement | null>(null);
  const htmlFileInputRef = useRef<HTMLInputElement | null>(null);

  // Construct current compiled AppThemeProfile
  const compiledTheme: AppThemeProfile = {
    id: themeId.trim().toLowerCase().replace(/\s+/g, '_'),
    name: themeName.trim() || 'Untitled Theme',
    subtitle: subtitle.trim(),
    category: category,
    isLocked: isLocked,
    lockedBadge: isLocked ? 'VIP ONLY' : undefined,
    is3D: is3D,
    previewColor: previewColor,
    tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    bgGradient: `from-[${bgFrom}] via-[${bgVia}] to-[${bgTo}]`,
    bgOrb1: `bg-[${orb1Color}]/25`,
    bgOrb2: `bg-[${orb2Color}]/25`,
    cardBg: `bg-[${cardBgColor}] backdrop-blur-xl`,
    cardBorder: `border-[${cardBorderColor}] shadow-xl`,
    ambient3DClass: is3D ? 'shadow-[0_20px_60px_rgba(236,72,153,0.15)]' : '',
    settingsBtnBg: `bg-[${settingsBg}]`,
    settingsBtnBorder: `border-[${settingsBorder}]`,
    settingsIconColor: `text-[${settingsIconColor}]`,
    settingsHoverBg: 'hover:opacity-80',
    faceOrbGradient: `bg-gradient-to-tr from-[${faceFrom}] via-[${faceVia}] to-[${faceTo}]`,
    faceCheekColor: `bg-[${faceCheekColor}]/40`,
    faceMouthBorder: faceMouthColor,
    faceMouthBg: faceMouthColor,
    faceSparkleColor: `text-[${faceSparkleColor}]`,
    faceAccessoryColor: `text-[${faceAccessoryColor}]`,
    callBtnGradient: `from-[${callFrom}] to-[${callTo}]`,
    callBtnShadow: `shadow-[0_12px_24px_${callShadowColor}]`,
    callBtnBorder: 'border-emerald-300/40',
    endBtnGradient: `from-[${endFrom}] to-[${endTo}]`,
    endBtnShadow: `shadow-[0_12px_24px_${endShadowColor}]`,
    actionBtnGradient: `from-[${actionFrom}] to-[${actionTo}]`,
    actionBtnShadow: 'shadow-lg shadow-pink-500/25',
    headerTextColor: `text-[${headerTextColor}]`,
    accentTextColor: `text-[${accentTextColor}]`,
    statusDotColor: `bg-[${statusDotColor}]`,
    badgeBg: 'bg-slate-900/80 text-pink-300 border-pink-500/30'
  };

  // Handle Save
  const handleSaveTheme = () => {
    if (!themeName.trim()) {
      setFeedback({ type: 'error', message: 'Please enter a valid Theme Name.' });
      return;
    }

    const ok = saveCustomTheme(compiledTheme);
    if (ok) {
      setFeedback({ type: 'success', message: `Theme "${compiledTheme.name}" successfully created and saved!` });
      setTimeout(() => {
        onThemeSaved(compiledTheme);
      }, 1200);
    } else {
      setFeedback({ type: 'error', message: 'Failed to save custom theme.' });
    }
  };

  // Handle JSON Import
  const handleApplyJson = () => {
    if (!jsonInput.trim()) {
      setFeedback({ type: 'error', message: 'Please paste valid Theme JSON first.' });
      return;
    }

    const res = importThemeFromJson(jsonInput);
    if (res.success && res.theme) {
      const t = res.theme;
      setThemeId(t.id);
      setThemeName(t.name);
      setSubtitle(t.subtitle);
      setCategory(t.category);
      setIsLocked(Boolean(t.isLocked));
      setIs3D(Boolean(t.is3D));
      setPreviewColor(t.previewColor);
      setTags(t.tags ? t.tags.join(', ') : '');
      setFeedback({ type: 'success', message: `Imported theme "${t.name}" from JSON!` });
      setActiveMode('visual');
    } else {
      setFeedback({ type: 'error', message: res.error || 'Invalid JSON format.' });
    }
  };

  // Handle JSON File Upload
  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonInput(content);
      const res = importThemeFromJson(content);
      if (res.success && res.theme) {
        const t = res.theme;
        setThemeId(t.id);
        setThemeName(t.name);
        setSubtitle(t.subtitle);
        setCategory(t.category);
        setIsLocked(Boolean(t.isLocked));
        setIs3D(Boolean(t.is3D));
        setPreviewColor(t.previewColor);
        setTags(t.tags ? t.tags.join(', ') : '');
        setFeedback({ type: 'success', message: `Loaded file "${file.name}" successfully!` });
        setActiveMode('visual');
      } else {
        setFeedback({ type: 'error', message: res.error || 'Failed to parse JSON file.' });
      }
    };
    reader.readAsText(file);
  };

  // Handle HTML Import
  const handleApplyHtml = () => {
    if (!htmlInput.trim()) {
      setFeedback({ type: 'error', message: 'Please paste HTML or CSS snippet first.' });
      return;
    }

    const res = importThemeFromHtml(htmlInput);
    if (res.success && res.theme) {
      const t = res.theme;
      setThemeId(t.id);
      setThemeName(t.name);
      setSubtitle(t.subtitle);
      setCategory(t.category);
      setPreviewColor(t.previewColor);
      setFeedback({ type: 'success', message: `Parsed HTML/CSS into theme "${t.name}"!` });
      setActiveMode('visual');
    } else {
      setFeedback({ type: 'error', message: res.error || 'Failed to parse HTML/CSS.' });
    }
  };

  // Handle HTML File Upload
  const handleHtmlFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setHtmlInput(content);
      const res = importThemeFromHtml(content);
      if (res.success && res.theme) {
        const t = res.theme;
        setThemeId(t.id);
        setThemeName(t.name);
        setSubtitle(t.subtitle);
        setCategory(t.category);
        setPreviewColor(t.previewColor);
        setFeedback({ type: 'success', message: `Parsed "${file.name}" into theme "${t.name}"!` });
        setActiveMode('visual');
      } else {
        setFeedback({ type: 'error', message: res.error || 'Failed to parse HTML file.' });
      }
    };
    reader.readAsText(file);
  };

  // Quick Preset Gradients
  const applyPresetGradient = (preset: 'aurora' | 'cyberpunk' | 'sunset' | 'emerald' | 'gold') => {
    if (preset === 'aurora') {
      setBgFrom('#0f172a');
      setBgVia('#1e1b4b');
      setBgTo('#311042');
      setOrb1Color('#ec4899');
      setOrb2Color('#8b5cf6');
      setFaceFrom('#ec4899');
      setFaceVia('#a855f7');
      setFaceTo('#38bdf8');
      setPreviewColor('#ec4899');
    } else if (preset === 'cyberpunk') {
      setBgFrom('#050510');
      setBgVia('#1a0826');
      setBgTo('#081b2e');
      setOrb1Color('#06b6d4');
      setOrb2Color('#f43f5e');
      setFaceFrom('#06b6d4');
      setFaceVia('#ec4899');
      setFaceTo('#eab308');
      setPreviewColor('#06b6d4');
    } else if (preset === 'sunset') {
      setBgFrom('#1c1017');
      setBgVia('#381223');
      setBgTo('#2e1208');
      setOrb1Color('#fb923c');
      setOrb2Color('#f43f5e');
      setFaceFrom('#f97316');
      setFaceVia('#ec4899');
      setFaceTo('#fbbf24');
      setPreviewColor('#f97316');
    } else if (preset === 'emerald') {
      setBgFrom('#041f1a');
      setBgVia('#063329');
      setBgTo('#04181f');
      setOrb1Color('#10b981');
      setOrb2Color('#14b8a6');
      setFaceFrom('#34d399');
      setFaceVia('#14b8a6');
      setFaceTo('#06b6d4');
      setPreviewColor('#10b981');
    } else if (preset === 'gold') {
      setBgFrom('#1c160c');
      setBgVia('#382810');
      setBgTo('#1f1708');
      setOrb1Color('#f59e0b');
      setOrb2Color('#fbbf24');
      setFaceFrom('#fbbf24');
      setFaceVia('#f59e0b');
      setFaceTo('#f97316');
      setPreviewColor('#f59e0b');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-[#0F1424]/95 border border-slate-800 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-all border border-slate-700 shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-500/30 text-pink-300 font-extrabold text-[10px] uppercase tracking-wider">
                Theme Studio & Laboratory
              </span>
              <span className="text-xs text-slate-400 font-mono">Live Color Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
              Add & Design Custom Theme
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              const sampleJson = exportThemeToJson(compiledTheme);
              navigator.clipboard.writeText(sampleJson);
              setFeedback({ type: 'success', message: 'Theme JSON copied to clipboard!' });
              setTimeout(() => setFeedback(null), 3000);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">content_copy</span>
            <span>Copy JSON</span>
          </button>

          <button
            onClick={handleSaveTheme}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-pink-500/30 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">save</span>
            <span>Save & Activate Theme</span>
          </button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold ${
            feedback.type === 'success'
              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base">
              {feedback.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 max-w-md">
        <button
          onClick={() => setActiveMode('visual')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeMode === 'visual'
              ? 'bg-pink-600 text-white shadow-md shadow-pink-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-sm">palette</span>
          <span>1. Decide Colors</span>
        </button>

        <button
          onClick={() => setActiveMode('json')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeMode === 'json'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-sm">code</span>
          <span>2. Upload JSON</span>
        </button>

        <button
          onClick={() => setActiveMode('html')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeMode === 'html'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-sm">html</span>
          <span>3. Upload HTML</span>
        </button>
      </div>

      {/* Main Grid: Controls on Left, Live Phone Simulation on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Mode Editors */}
        <div className="lg:col-span-7 space-y-6">
          {/* VISUAL COLOR STUDIO MODE */}
          {activeMode === 'visual' && (
            <div className="space-y-6">
              {/* Preset Gradients Row */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-3">
                <span className="text-xs font-black text-slate-300 uppercase tracking-wider">
                  Quick Gradient Starter Palettes
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button
                    onClick={() => applyPresetGradient('aurora')}
                    className="p-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white text-[11px] font-bold shadow-md hover:scale-[1.02] transition-all"
                  >
                    Aurora Glow
                  </button>
                  <button
                    onClick={() => applyPresetGradient('cyberpunk')}
                    className="p-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-500 text-white text-[11px] font-bold shadow-md hover:scale-[1.02] transition-all"
                  >
                    Cyberpunk
                  </button>
                  <button
                    onClick={() => applyPresetGradient('sunset')}
                    className="p-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 text-white text-[11px] font-bold shadow-md hover:scale-[1.02] transition-all"
                  >
                    Sunset Velvet
                  </button>
                  <button
                    onClick={() => applyPresetGradient('emerald')}
                    className="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white text-[11px] font-bold shadow-md hover:scale-[1.02] transition-all"
                  >
                    Emerald Mint
                  </button>
                  <button
                    onClick={() => applyPresetGradient('gold')}
                    className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 text-slate-900 text-[11px] font-black shadow-md hover:scale-[1.02] transition-all"
                  >
                    Royal Gold
                  </button>
                </div>
              </div>

              {/* Theme Identity Card */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-pink-400 text-base">badge</span>
                  <span>Theme Identity & Metadata</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Theme Name</label>
                    <input
                      type="text"
                      value={themeName}
                      onChange={(e) => setThemeName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-pink-500"
                      placeholder="e.g. Neon Galaxy"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Theme ID (slug)</label>
                    <input
                      type="text"
                      value={themeId}
                      onChange={(e) => setThemeId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-mono text-xs focus:outline-none focus:border-pink-500"
                      placeholder="e.g. neon_galaxy"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Subtitle / Description</label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-pink-500"
                      placeholder="e.g. Deep luminescent neon aesthetic with starry backdrop"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ThemeCategory)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-pink-500"
                    >
                      <option value="free">Free Theme</option>
                      <option value="premium">Premium Pro</option>
                      <option value="3d_multicolor">3D Multicolor</option>
                      <option value="3d_premium">3D Luxury VIP</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Preview Swatch Hex</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={previewColor}
                        onChange={(e) => setPreviewColor(e.target.value)}
                        className="w-9 h-9 rounded-xl bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={previewColor}
                        onChange={(e) => setPreviewColor(e.target.value)}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2 border-t border-slate-800 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={is3D}
                      onChange={(e) => setIs3D(e.target.checked)}
                      className="w-4 h-4 rounded text-pink-600 focus:ring-0"
                    />
                    <span className="text-slate-300 font-bold">Enable 3D Atmospheric Depth</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLocked}
                      onChange={(e) => setIsLocked(e.target.checked)}
                      className="w-4 h-4 rounded text-pink-600 focus:ring-0"
                    />
                    <span className="text-slate-300 font-bold">Lock for VIP Subscribers</span>
                  </label>
                </div>
              </div>

              {/* Color Studio Section 1: Background & Atmosphere */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400 text-base">wallpaper</span>
                  <span>1. Background Canvas & Atmosphere</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Gradient Start (From)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={bgFrom}
                        onChange={(e) => setBgFrom(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={bgFrom}
                        onChange={(e) => setBgFrom(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Gradient Center (Via)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={bgVia}
                        onChange={(e) => setBgVia(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={bgVia}
                        onChange={(e) => setBgVia(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Gradient End (To)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={bgTo}
                        onChange={(e) => setBgTo(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={bgTo}
                        onChange={(e) => setBgTo(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Glowing Ambient Orb 1</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={orb1Color}
                        onChange={(e) => setOrb1Color(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={orb1Color}
                        onChange={(e) => setOrb1Color(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Glowing Ambient Orb 2</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={orb2Color}
                        onChange={(e) => setOrb2Color(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={orb2Color}
                        onChange={(e) => setOrb2Color(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Studio Section 2: Sara Smiling Face Character */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-pink-400 text-base">sentiment_very_satisfied</span>
                  <span>2. Sara Smiling Character & Avatar Colors</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Face Orb (Start)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceFrom}
                        onChange={(e) => setFaceFrom(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceFrom}
                        onChange={(e) => setFaceFrom(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Face Orb (Mid)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceVia}
                        onChange={(e) => setFaceVia(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceVia}
                        onChange={(e) => setFaceVia(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Face Orb (End)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceTo}
                        onChange={(e) => setFaceTo(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceTo}
                        onChange={(e) => setFaceTo(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Cheek Blush</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceCheekColor}
                        onChange={(e) => setFaceCheekColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceCheekColor}
                        onChange={(e) => setFaceCheekColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Mouth / Smile</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceMouthColor}
                        onChange={(e) => setFaceMouthColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceMouthColor}
                        onChange={(e) => setFaceMouthColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Sparkle Glow</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={faceSparkleColor}
                        onChange={(e) => setFaceSparkleColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={faceSparkleColor}
                        onChange={(e) => setFaceSparkleColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Studio Section 3: Buttons & Controls */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400 text-base">smart_button</span>
                  <span>3. Calling & Action Buttons</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Call Button */}
                  <div className="space-y-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs font-bold text-emerald-400">Start Call Button</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={callFrom}
                        onChange={(e) => setCallFrom(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={callTo}
                        onChange={(e) => setCallTo(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400 font-mono">Gradient Duo</span>
                    </div>
                  </div>

                  {/* End Button */}
                  <div className="space-y-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs font-bold text-rose-400">End Call Button</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={endFrom}
                        onChange={(e) => setEndFrom(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={endTo}
                        onChange={(e) => setEndTo(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400 font-mono">Gradient Duo</span>
                    </div>
                  </div>

                  {/* Action/Send Button */}
                  <div className="space-y-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs font-bold text-pink-400">Action / Send Button</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={actionFrom}
                        onChange={(e) => setActionFrom(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={actionTo}
                        onChange={(e) => setActionTo(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400 font-mono">Gradient Duo</span>
                    </div>
                  </div>

                  {/* Settings Gear Button */}
                  <div className="space-y-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs font-bold text-slate-300">Settings Gear Icon Tint</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={settingsIconColor}
                        onChange={(e) => setSettingsIconColor(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={settingsBg}
                        onChange={(e) => setSettingsBg(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400 font-mono">Icon & BG</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Studio Section 4: Typography & Accents */}
              <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-400 text-base">format_paint</span>
                  <span>4. Typography & Accents</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Header Title Text</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={headerTextColor}
                        onChange={(e) => setHeaderTextColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={headerTextColor}
                        onChange={(e) => setHeaderTextColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Accent Subtitle</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={accentTextColor}
                        onChange={(e) => setAccentTextColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={accentTextColor}
                        onChange={(e) => setAccentTextColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Status Dot Pulse</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={statusDotColor}
                        onChange={(e) => setStatusDotColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={statusDotColor}
                        onChange={(e) => setStatusDotColor(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* JSON UPLOAD & CODE STUDIO MODE */}
          {activeMode === 'json' && (
            <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-indigo-400 text-base">code</span>
                    <span>Upload or Paste Theme JSON</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Import ready-made theme definitions, tweak CSS variables, or load custom community templates.
                  </p>
                </div>

                <input
                  type="file"
                  accept=".json"
                  ref={jsonFileInputRef}
                  onChange={handleJsonFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => jsonFileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-sm">upload_file</span>
                  <span>Upload .JSON File</span>
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">theme.json schema</span>
                  <button
                    onClick={() => {
                      setJsonInput(exportThemeToJson(compiledTheme));
                    }}
                    className="text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    Populate Current Form Values
                  </button>
                </div>

                <textarea
                  rows={14}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder={`{\n  "id": "my_neon_theme",\n  "name": "Neon Dreams",\n  "subtitle": "Cyberpunk night ambiance",\n  "category": "3d_multicolor",\n  "previewColor": "#EC4899",\n  "bgGradient": "from-slate-950 via-purple-950 to-indigo-950",\n  "cardBg": "bg-slate-900/80 backdrop-blur-md"\n}`}
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none focus:border-indigo-500 shadow-inner"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={handleApplyJson}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>Validate & Load JSON into Studio</span>
                </button>
              </div>
            </div>
          )}

          {/* HTML UPLOAD & CSS STUDIO MODE */}
          {activeMode === 'html' && (
            <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-400 text-base">html</span>
                    <span>Upload or Paste Theme HTML / CSS</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Paste raw HTML snippets, CSS gradient rules, or upload an exported `.html` template.
                  </p>
                </div>

                <input
                  type="file"
                  accept=".html,.htm,.css"
                  ref={htmlFileInputRef}
                  onChange={handleHtmlFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => htmlFileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-sm">upload_file</span>
                  <span>Upload .HTML File</span>
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">HTML / CSS template snippet</span>
                  <button
                    onClick={() => {
                      setHtmlInput(
                        `<div class="sara-theme" style="background: linear-gradient(135deg, ${bgFrom}, ${bgVia}, ${bgTo});">\n` +
                        `  <h1 style="color: ${headerTextColor};">${themeName}</h1>\n` +
                        `  <div class="card" style="background: ${cardBgColor}; border: 1px solid ${cardBorderColor};">\n` +
                        `    <button style="background: linear-gradient(to right, ${callFrom}, ${callTo});">Start Call</button>\n` +
                        `  </div>\n` +
                        `</div>`
                      );
                    }}
                    className="text-purple-400 hover:text-purple-300 font-bold"
                  >
                    Generate Sample HTML Snippet
                  </button>
                </div>

                <textarea
                  rows={14}
                  value={htmlInput}
                  onChange={(e) => setHtmlInput(e.target.value)}
                  placeholder={`<div class="sara-theme" style="background: linear-gradient(135deg, #0f172a, #311042); color: #f472b6;">\n  <h1>Custom Midnight Neon</h1>\n  <style>\n    .primary { color: #ec4899; background: #1e1b4b; }\n    .btn-call { background: #10b981; }\n  </style>\n</div>`}
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-purple-300 font-mono text-xs leading-relaxed focus:outline-none focus:border-purple-500 shadow-inner"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={handleApplyHtml}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                  <span>Extract Colors & Load Theme</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Live Interactive Sandbox Simulation */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-6">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Interactive Sandbox Simulation</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">360 x 640 dp</span>
            </div>

            {/* Simulated Phone Shell */}
            <div
              className="relative w-full aspect-[9/16] max-h-[640px] rounded-[36px] p-4 shadow-2xl border border-slate-700 overflow-hidden flex flex-col justify-between select-none"
              style={{
                background: `linear-gradient(145deg, ${bgFrom}, ${bgVia}, ${bgTo})`
              }}
            >
              {/* Animated Floating Ambient Orbs */}
              <div
                className="absolute top-10 left-6 w-48 h-48 rounded-full blur-3xl opacity-40 pointer-events-none animate-pulse"
                style={{ backgroundColor: orb1Color }}
              />
              <div
                className="absolute bottom-16 right-4 w-52 h-52 rounded-full blur-3xl opacity-40 pointer-events-none animate-pulse"
                style={{ backgroundColor: orb2Color }}
              />

              {/* Phone Top Bar */}
              <div className="relative z-10 flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full animate-ping"
                    style={{ backgroundColor: statusDotColor }}
                  />
                  <span
                    className="text-xs font-black tracking-wide"
                    style={{ color: headerTextColor }}
                  >
                    Sara AI
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-900/60 text-slate-300 border border-slate-700">
                    {category}
                  </span>
                </div>

                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center border shadow-sm"
                  style={{
                    backgroundColor: settingsBg,
                    borderColor: settingsBorder,
                    color: settingsIconColor
                  }}
                >
                  <span className="material-symbols-outlined text-sm">settings</span>
                </div>
              </div>

              {/* Sara Character Avatar Center */}
              <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-4">
                {/* 3D Orb Face */}
                <div className="relative group cursor-pointer">
                  <div
                    className="w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 shadow-2xl flex items-center justify-center relative overflow-hidden transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: `linear-gradient(135deg, ${faceFrom}, ${faceVia}, ${faceTo})`,
                      boxShadow: is3D ? `0 15px 35px ${orb1Color}60` : undefined
                    }}
                  >
                    {/* Face Details: Sparkle Eyes & Smile */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-8 mb-2">
                        {/* Left Eye Sparkle */}
                        <span
                          className="material-symbols-outlined text-lg animate-bounce"
                          style={{ color: faceSparkleColor }}
                        >
                          sparkles
                        </span>
                        {/* Right Eye Sparkle */}
                        <span
                          className="material-symbols-outlined text-lg animate-bounce"
                          style={{ color: faceSparkleColor }}
                        >
                          sparkles
                        </span>
                      </div>

                      {/* Cheeks Blush */}
                      <div className="flex items-center gap-12 -mt-1 mb-1">
                        <div
                          className="w-3.5 h-2 rounded-full opacity-70"
                          style={{ backgroundColor: faceCheekColor }}
                        />
                        <div
                          className="w-3.5 h-2 rounded-full opacity-70"
                          style={{ backgroundColor: faceCheekColor }}
                        />
                      </div>

                      {/* Sweet Smiling Mouth */}
                      <div
                        className="w-6 h-3 rounded-b-full border-b-2"
                        style={{
                          borderColor: faceMouthColor,
                          backgroundColor: `${faceMouthColor}30`
                        }}
                      />
                    </div>
                  </div>

                  {/* Sparkle badge */}
                  <span
                    className="absolute -top-1 -right-1 material-symbols-outlined text-xl"
                    style={{ color: faceSparkleColor }}
                  >
                    auto_awesome
                  </span>
                </div>

                {/* Subtitle / Speech Bubble */}
                <div
                  className="px-4 py-2.5 rounded-2xl border max-w-[260px] text-center shadow-lg backdrop-blur-md"
                  style={{
                    backgroundColor: cardBgColor,
                    borderColor: cardBorderColor
                  }}
                >
                  <p className="text-xs font-bold leading-snug" style={{ color: headerTextColor }}>
                    {themeName}
                  </p>
                  <p className="text-[11px] mt-0.5 line-clamp-2" style={{ color: accentTextColor }}>
                    {subtitle}
                  </p>
                </div>
              </div>

              {/* Bottom Action / Calling Buttons */}
              <div className="relative z-10 space-y-3 pb-2">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className="py-3 rounded-2xl text-white font-black text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all"
                    style={{
                      background: `linear-gradient(to right, ${callFrom}, ${callTo})`,
                      boxShadow: `0 8px 20px ${callShadowColor}`
                    }}
                  >
                    <span className="material-symbols-outlined text-base">call</span>
                    <span>Start Call</span>
                  </button>

                  <button
                    className="py-3 rounded-2xl text-white font-black text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all"
                    style={{
                      background: `linear-gradient(to right, ${endFrom}, ${endTo})`,
                      boxShadow: `0 8px 20px ${endShadowColor}`
                    }}
                  >
                    <span className="material-symbols-outlined text-base">call_end</span>
                    <span>End Call</span>
                  </button>
                </div>

                {/* Action Input Bar */}
                <div
                  className="p-1.5 rounded-2xl border flex items-center gap-2 backdrop-blur-md"
                  style={{
                    backgroundColor: cardBgColor,
                    borderColor: cardBorderColor
                  }}
                >
                  <input
                    type="text"
                    disabled
                    placeholder="Type message to Sara..."
                    className="flex-1 bg-transparent px-2.5 text-xs text-slate-300 placeholder-slate-500 focus:outline-none"
                  />
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-md"
                    style={{
                      background: `linear-gradient(to right, ${actionFrom}, ${actionTo})`
                    }}
                  >
                    <span className="material-symbols-outlined text-sm">send</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Save Card */}
            <div className="mt-4 p-4 rounded-2xl bg-[#0F1424]/90 border border-slate-800 flex items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full border border-white/40"
                  style={{ backgroundColor: previewColor }}
                />
                <span className="text-xs font-bold text-slate-200">
                  Ready to deploy "{themeName}"
                </span>
              </div>
              <button
                onClick={handleSaveTheme}
                className="px-4 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-black transition-all shadow-md"
              >
                Save Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
