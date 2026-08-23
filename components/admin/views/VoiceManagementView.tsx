import React, { useState, useEffect } from 'react';
import { VoiceSystemSettings, AdminUser } from '../../../types/admin';
import { fetchVoiceSystemSettings, saveVoiceSystemSettings } from '../../../utils/adminService';
import {
  VoiceProfile,
  getAllVoiceProfiles,
  saveCustomVoice,
  deleteVoice,
  testSpeakVoice
} from '../../../utils/voiceProfiles';

interface VoiceManagementViewProps {
  currentAdmin: AdminUser;
}

export const VoiceManagementView: React.FC<VoiceManagementViewProps> = ({ currentAdmin }) => {
  const [settings, setSettings] = useState<VoiceSystemSettings | null>(null);
  const [voicesList, setVoicesList] = useState<VoiceProfile[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);

  // Add Voice Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newVoiceName, setNewVoiceName] = useState('');
  const [newVoiceId, setNewVoiceId] = useState('');
  const [newVoiceGender, setNewVoiceGender] = useState<'female' | 'male' | 'neutral'>('female');
  const [newVoiceTag, setNewVoiceTag] = useState('Custom Voice');
  const [newVoiceDesc, setNewVoiceDesc] = useState('Warm, expressive and friendly voice tone.');
  const [newVoicePitch, setNewVoicePitch] = useState(1.1);
  const [newVoiceRate, setNewVoiceRate] = useState(1.0);
  const [newGeminiVoice, setNewGeminiVoice] = useState<'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Aoede'>('Kore');
  const [newTestSpeech, setNewTestSpeech] = useState('Namaste! Main naye custom voice engine se bol rahi hoon.');
  const [newWelcomeSpeech, setNewWelcomeSpeech] = useState('Namaste dost! Main hoon aapka AI saathi.');

  const loadData = async () => {
    const s = await fetchVoiceSystemSettings();
    setSettings(s);
    setVoicesList(getAllVoiceProfiles());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTestAudio = (voice: VoiceProfile) => {
    setActivePlayingId(voice.id);
    testSpeakVoice(voice);
    setTimeout(() => setActivePlayingId(null), 3500);
  };

  const handleSetDefaultVoice = async (voiceId: string) => {
    if (!settings) return;
    const updated = { ...settings, defaultVoiceId: voiceId };
    setSettings(updated);
    await saveVoiceSystemSettings(updated, currentAdmin.uid, currentAdmin.email, currentAdmin.role);
    setFeedback(`Default voice updated to "${voiceId}"!`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDeleteVoice = async (voice: VoiceProfile) => {
    if (voicesList.length <= 1) {
      alert('Cannot delete the last remaining voice profile.');
      return;
    }

    if (!window.confirm(`Are you sure you want to remove voice profile "${voice.name}" (${voice.voiceId})?`)) {
      return;
    }

    const ok = deleteVoice(voice.id);
    if (ok) {
      setFeedback(`Voice "${voice.name}" successfully removed.`);
      loadData();
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleCreateVoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVoiceName.trim()) {
      alert('Please provide a Voice Name.');
      return;
    }

    const id = newVoiceId.trim() || `voice_${newVoiceName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString(36)}`;
    const profile: VoiceProfile = {
      id: id,
      voiceId: id,
      name: newVoiceName.trim(),
      gender: newVoiceGender,
      tag: newVoiceTag.trim() || 'Custom Added',
      badgeColor: newVoiceGender === 'female' ? 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
      desc: newVoiceDesc.trim(),
      pitch: newVoicePitch,
      rate: newVoiceRate,
      preferMale: newVoiceGender === 'male',
      testSpeech: newTestSpeech.trim(),
      welcomeSpeech: newWelcomeSpeech.trim(),
      savedConfirmation: `Main hoon ${newVoiceName.trim()}! Voice successfully save ho gayi.`,
      geminiLiveVoice: newGeminiVoice,
      isCustom: true,
      createdAt: new Date().toISOString()
    };

    const ok = saveCustomVoice(profile);
    if (ok) {
      setFeedback(`Voice "${profile.name}" successfully created and added!`);
      setIsAddModalOpen(false);
      // Reset form
      setNewVoiceName('');
      setNewVoiceId('');
      setNewVoiceTag('Custom Voice');
      setNewVoiceDesc('Warm, expressive and friendly voice tone.');
      loadData();
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  const handleSaveGlobal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    await saveVoiceSystemSettings(settings, currentAdmin.uid, currentAdmin.email, currentAdmin.role);
    setIsSaving(false);
    setFeedback('Global voice synthesis parameters updated successfully!');
    setTimeout(() => setFeedback(null), 3000);
  };

  if (!settings) {
    return (
      <div className="p-8 text-center text-slate-400">
        <span className="material-symbols-outlined text-3xl animate-spin text-cyan-500">progress_activity</span>
        <p className="text-xs mt-2">Loading Voice synthesizer configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-extrabold text-[10px] uppercase tracking-wider">
              {voicesList.length} Active Voice Models
            </span>
            <span className="text-xs text-slate-400 font-mono">Web Speech & Gemini Live</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            Voice Engine & Speech Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Add custom voices, remove profiles, test live audio synthesis, and tune speech pitch and rate.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-in">
              {feedback}
            </div>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            <span>Add New Voice</span>
          </button>
        </div>
      </div>

      {/* Voice Profiles Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400 text-base">record_voice_over</span>
            <span>Registered Voice Profiles ({voicesList.length})</span>
          </h2>
          <span className="text-xs text-slate-400">Click speaker to preview audio</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {voicesList.map(voice => {
            const isDefault = settings.defaultVoiceId === voice.id || settings.defaultVoiceId === voice.voiceId || settings.defaultVoiceId === voice.name;
            const isPlaying = activePlayingId === voice.id;

            return (
              <div
                key={voice.id}
                className={`p-5 rounded-3xl border transition-all shadow-lg flex flex-col justify-between space-y-4 ${
                  isDefault
                    ? 'bg-cyan-950/30 border-cyan-500/60 shadow-cyan-500/10'
                    : 'bg-[#0F1424]/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Top Bar: Icon, Name, Gender Badge, IsDefault */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shadow-md ${
                          voice.gender === 'female'
                            ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg">
                          {voice.gender === 'female' ? 'face_3' : 'face_6'}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-black text-white">{voice.name}</h3>
                          {voice.isCustom && (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                              Custom
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 truncate block max-w-[120px]">
                          {voice.voiceId}
                        </span>
                      </div>
                    </div>

                    {isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[9px] font-black uppercase tracking-wider">
                        Default
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                    {voice.desc}
                  </p>

                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                      Pitch: {voice.pitch}x
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                      Rate: {voice.rate}x
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-bold text-indigo-300">
                      {voice.geminiLiveVoice}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleTestAudio(voice)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      isPlaying
                        ? 'bg-cyan-500 text-white shadow-md animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">
                      {isPlaying ? 'graphic_eq' : 'volume_up'}
                    </span>
                    <span>{isPlaying ? 'Playing...' : 'Test Voice'}</span>
                  </button>

                  {!isDefault && (
                    <button
                      onClick={() => handleSetDefaultVoice(voice.id)}
                      title="Set as Default Voice"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold border border-slate-700"
                    >
                      <span className="material-symbols-outlined text-sm">check</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteVoice(voice)}
                    title="Remove Voice"
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/30"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Dynamics Configuration Form */}
      <form onSubmit={handleSaveGlobal} className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-400 text-base">tune</span>
            <span>Global Voice Dynamics & Quotas</span>
          </h2>

          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">save</span>
            <span>{isSaving ? 'Saving...' : 'Save Dynamics'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-300">Global Speech Rate</span>
              <span className="text-cyan-400 font-mono">{settings.speechRate}x</span>
            </div>
            <input
              type="range"
              min="0.75"
              max="1.5"
              step="0.05"
              value={settings.speechRate}
              onChange={e => setSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500"
            />
            <span className="text-[10px] text-slate-500">0.75x (Calm) to 1.5x (Fast)</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-300">Global Speech Pitch</span>
              <span className="text-cyan-400 font-mono">{settings.speechPitch}x</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.3"
              step="0.05"
              value={settings.speechPitch}
              onChange={e => setSettings({ ...settings, speechPitch: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500"
            />
            <span className="text-[10px] text-slate-500">0.8x (Deep) to 1.3x (Higher/Sweet)</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-300">Free Tier Voice Call Quota</span>
              <span className="text-cyan-400 font-mono">{settings.maxDailyVoiceMinutesFree} mins/day</span>
            </div>
            <input
              type="number"
              value={settings.maxDailyVoiceMinutesFree}
              onChange={e => setSettings({ ...settings, maxDailyVoiceMinutesFree: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </form>

      {/* Add New Voice Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl p-6 rounded-3xl bg-[#0F1424] border border-slate-800 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">mic</span>
                </div>
                <h3 className="text-base font-black text-white">Create New Voice Model</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateVoice} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Voice Name *</label>
                  <input
                    type="text"
                    required
                    value={newVoiceName}
                    onChange={e => setNewVoiceName(e.target.value)}
                    placeholder="e.g. Sara Soft, Aarav Warm"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Voice ID / Token (Optional)</label>
                  <input
                    type="text"
                    value={newVoiceId}
                    onChange={e => setNewVoiceId(e.target.value)}
                    placeholder="e.g. RXe6OFmxoC0nlSWpuCDy"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Gender</label>
                  <select
                    value={newVoiceGender}
                    onChange={e => setNewVoiceGender(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-cyan-500"
                  >
                    <option value="female">Female (Sara Companion)</option>
                    <option value="male">Male (Deep Baritone / Confident)</option>
                    <option value="neutral">Neutral Synthesizer</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Gemini Live Voice Fallback</label>
                  <select
                    value={newGeminiVoice}
                    onChange={e => setNewGeminiVoice(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Kore">Kore (Warm Female Bestie)</option>
                    <option value="Aoede">Aoede (Melodic Soft Tone)</option>
                    <option value="Puck">Puck (Cheerful & Lively)</option>
                    <option value="Fenrir">Fenrir (Deep Articulate Male)</option>
                    <option value="Charon">Charon (Calm Deep Voice)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Pitch ({newVoicePitch}x)</label>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={newVoicePitch}
                    onChange={e => setNewVoicePitch(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Speed Rate ({newVoiceRate}x)</label>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={newVoiceRate}
                    onChange={e => setNewVoiceRate(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Voice Description</label>
                  <input
                    type="text"
                    value={newVoiceDesc}
                    onChange={e => setNewVoiceDesc(e.target.value)}
                    placeholder="e.g. Caring, polite and soothing voice for daily calls"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Test Speech Phrase (Hindi/Hinglish)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newTestSpeech}
                      onChange={e => setNewTestSpeech(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        testSpeakVoice({
                          id: 'preview',
                          voiceId: 'preview',
                          name: newVoiceName || 'Preview',
                          gender: newVoiceGender,
                          tag: 'Test',
                          badgeColor: '',
                          desc: '',
                          pitch: newVoicePitch,
                          rate: newVoiceRate,
                          preferMale: newVoiceGender === 'male',
                          testSpeech: newTestSpeech,
                          welcomeSpeech: newWelcomeSpeech,
                          savedConfirmation: '',
                          geminiLiveVoice: newGeminiVoice
                        });
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold border border-slate-700 flex items-center gap-1 shrink-0"
                    >
                      <span className="material-symbols-outlined text-sm">volume_up</span>
                      <span>Preview</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black shadow-lg shadow-cyan-500/25 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">save</span>
                  <span>Save & Register Voice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
