import React, { useState, useEffect } from 'react';
import { AiSystemSettings, AdminUser } from '../../../types/admin';
import { fetchAiSystemSettings, saveAiSystemSettings } from '../../../utils/adminService';

interface AiManagementViewProps {
  currentAdmin: AdminUser;
}

export const AiManagementView: React.FC<AiManagementViewProps> = ({ currentAdmin }) => {
  const [settings, setSettings] = useState<AiSystemSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetchAiSystemSettings().then(setSettings);
  }, []);

  if (!settings) {
    return (
      <div className="p-8 text-center text-slate-400">
        <span className="material-symbols-outlined text-3xl animate-spin text-pink-500">progress_activity</span>
        <p className="text-xs mt-2">Loading AI configuration...</p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await saveAiSystemSettings(settings, currentAdmin.uid, currentAdmin.email, currentAdmin.role);
    setIsSaving(false);
    setFeedback('AI parameters & prompts successfully updated across all nodes!');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">AI Engine & Model Governance</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure Google Gemini models, core conversational persona, token quotas, and maintenance status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {feedback}
            </div>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">save</span>
            <span>{isSaving ? 'Deploying...' : 'Deploy AI Settings'}</span>
          </button>
        </div>
      </div>

      {/* Grid of Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Models, Prompts, Parameters */}
        <div className="lg:col-span-2 space-y-6">
          {/* Model Selection */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="material-symbols-outlined text-indigo-400 text-base">neurology</span>
              <span>Model Routing Configuration</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Primary Model Engine
                </label>
                <select
                  value={settings.defaultModel}
                  onChange={e => setSettings({ ...settings, defaultModel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra-fast / Default)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Intelligence)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Legacy)</option>
                  <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Experimental</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Fallback Resilience Model
                </label>
                <select
                  value={settings.fallbackModel}
                  onChange={e => setSettings({ ...settings, fallbackModel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                </select>
              </div>
            </div>
          </div>

          {/* System Prompt Editor */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-pink-400 text-base">edit_note</span>
                <span>Sara Master System Prompt</span>
              </h2>
              <span className="text-[10px] text-slate-500 font-mono">Injected in all conversation sessions</span>
            </div>

            <textarea
              rows={6}
              value={settings.systemPrompt}
              onChange={e => setSettings({ ...settings, systemPrompt: e.target.value })}
              className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-sans leading-relaxed focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
              placeholder="Define Sara's emotional tone, rules, and boundaries..."
            />
          </div>

          {/* Sampling Parameters Sliders */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Sampling & Token Controls
            </h2>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-300">Creativity Temperature ({settings.temperature})</span>
                  <span className="text-slate-500">0.0 (Strict) - 1.0 (Creative)</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={settings.temperature}
                  onChange={e => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                  className="w-full accent-pink-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-300">Max Tokens per Reply ({settings.maxOutputTokens})</span>
                  <span className="text-slate-500">256 - 4096 tokens</span>
                </div>
                <input
                  type="range"
                  min="256"
                  max="4096"
                  step="128"
                  value={settings.maxOutputTokens}
                  onChange={e => setSettings({ ...settings, maxOutputTokens: parseInt(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Persona & Quota Matrix */}
        <div className="space-y-6">
          {/* Persona & Tone */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Persona & Language Tone
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Sara Persona</label>
                <select
                  value={settings.assistantPersona}
                  onChange={e => setSettings({ ...settings, assistantPersona: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                >
                  <option value="caring_bestie">Caring Indian Bestie (Warm & Loyal)</option>
                  <option value="friendly_companion">Friendly Companion (Playful)</option>
                  <option value="smart_mentor">Smart Mentor (Intellectual & Supportive)</option>
                  <option value="professional_ai">Professional Assistant</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Default Linguistic Tone</label>
                <select
                  value={settings.languageTone}
                  onChange={e => setSettings({ ...settings, languageTone: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
                >
                  <option value="natural_hinglish">Natural Hinglish (Hindi + English)</option>
                  <option value="pure_hindi">Pure Hindi (Devanagari / Romanized)</option>
                  <option value="pure_english">International English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tier Quotas */}
          <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Daily Request Limits
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Free Tier Daily Limit</label>
                <input
                  type="number"
                  value={settings.freeTierDailyLimit}
                  onChange={e => setSettings({ ...settings, freeTierDailyLimit: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-indigo-400 font-bold mb-1">Pro Tier Daily Limit</label>
                <input
                  type="number"
                  value={settings.proTierDailyLimit}
                  onChange={e => setSettings({ ...settings, proTierDailyLimit: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-pink-400 font-bold mb-1">VIP Max Daily Limit (9999 = Unlimited)</label>
                <input
                  type="number"
                  value={settings.vipTierDailyLimit}
                  onChange={e => setSettings({ ...settings, vipTierDailyLimit: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
