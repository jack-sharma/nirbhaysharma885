import { speakUniversal } from './universalTTS';

export interface VoiceProfile {
  id: string;
  voiceId: string;
  name: string;
  gender: 'female' | 'male' | 'neutral';
  tag: string;
  badgeColor: string;
  desc: string;
  pitch: number;
  rate: number;
  preferMale: boolean;
  testSpeech: string;
  welcomeSpeech: string;
  savedConfirmation: string;
  geminiLiveVoice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Aoede';
  isCustom?: boolean;
  createdAt?: string;
}

export const ACTIVE_VOICE_MODELS: VoiceProfile[] = [
  {
    id: 'Kore',
    voiceId: 'Kore',
    name: 'Sara',
    gender: 'female',
    tag: 'Original / Default',
    badgeColor: 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
    desc: 'Sara’s original warm, caring & sweet voice (Preserved as default).',
    pitch: 1.05,
    rate: 1.0,
    preferMale: false,
    testSpeech: 'Namaste! Main hoon Sara, aapki caring best friend! Kaise hain aap?',
    welcomeSpeech: 'Namaste dost! Main hoon Sara, kaho kaisa chal raha hai sab?',
    savedConfirmation: 'Main hoon Sara! Voice settings successfully save ho gayi hain.',
    geminiLiveVoice: 'Kore'
  },
  {
    id: 'RXe6OFmxoC0nlSWpuCDy',
    voiceId: 'RXe6OFmxoC0nlSWpuCDy',
    name: 'Ankita',
    gender: 'female',
    tag: 'Voice ID: RXe6OFmxoC0nlSWpuCDy',
    badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    desc: 'Soft, polite, melodic and friendly feminine tone.',
    pitch: 1.32,
    rate: 0.98,
    preferMale: false,
    testSpeech: 'Hi dost! Main hoon Ankita! Voice successfully activate ho gayi!',
    welcomeSpeech: 'Hi dost! Main hoon Ankita, bataiye aaj kya help karun aapki?',
    savedConfirmation: 'Main hoon Ankita! Voice settings successfully save ho gayi hain.',
    geminiLiveVoice: 'Aoede'
  },
  {
    id: '06llJPvI62CjqSWOX9Gp',
    voiceId: '06llJPvI62CjqSWOX9Gp',
    name: 'Kashu',
    gender: 'female',
    tag: 'Voice ID: 06llJPvI62CjqSWOX9Gp',
    badgeColor: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    desc: 'Cheerful, lively, bubbly and expressive voice.',
    pitch: 1.48,
    rate: 1.12,
    preferMale: false,
    testSpeech: 'Heyyy! Main hoon Kashu! Voice change ho gayi, mast lag rahi hoon na!',
    welcomeSpeech: 'Heyyy dost! Main hoon Kashu! Chalo kuch mazedaar baat karte hain!',
    savedConfirmation: 'Main hoon Kashu! Voice settings successfully save ho gayi hain.',
    geminiLiveVoice: 'Puck'
  },
  {
    id: 'LHJy3mhZWsvhUjy0zUM1',
    voiceId: 'LHJy3mhZWsvhUjy0zUM1',
    name: 'Nirbhay',
    gender: 'male',
    tag: 'Voice ID: LHJy3mhZWsvhUjy0zUM1',
    badgeColor: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    desc: 'Calm, confident, articulate and deep baritone tone.',
    pitch: 0.70,
    rate: 0.94,
    preferMale: true,
    testSpeech: 'Namaste dost! Main hoon Nirbhay, voice successfully select aur save ho gayi hai.',
    welcomeSpeech: 'Namaste dost! Main hoon Nirbhay, kaho kaisa chal raha hai aaj ka din?',
    savedConfirmation: 'Main hoon Nirbhay! Voice settings successfully save ho gayi hain.',
    geminiLiveVoice: 'Fenrir'
  }
];

export function getCustomVoices(): VoiceProfile[] {
  try {
    const raw = localStorage.getItem('sara_custom_voices_list');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load custom voices:', e);
  }
  return [];
}

export function getAllVoiceProfiles(): VoiceProfile[] {
  const custom = getCustomVoices();
  const builtIns = ACTIVE_VOICE_MODELS.filter(b => !custom.some(c => c.id === b.id || c.voiceId === b.voiceId));
  return [...builtIns, ...custom];
}

export function saveCustomVoice(voice: VoiceProfile): boolean {
  try {
    const existing = getCustomVoices();
    const updated = [voice, ...existing.filter(v => v.id !== voice.id && v.voiceId !== voice.voiceId)];
    localStorage.setItem('sara_custom_voices_list', JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error('Failed to save custom voice:', e);
    return false;
  }
}

export function deleteVoice(voiceId: string): boolean {
  try {
    // If it's a custom voice, remove from storage
    const custom = getCustomVoices();
    const updatedCustom = custom.filter(v => v.id !== voiceId && v.voiceId !== voiceId);
    localStorage.setItem('sara_custom_voices_list', JSON.stringify(updatedCustom));

    // Also maintain a removed list for built-ins if user wants to hide them
    const rawRemoved = localStorage.getItem('sara_removed_voices') || '[]';
    const removed: string[] = JSON.parse(rawRemoved);
    if (!removed.includes(voiceId)) {
      removed.push(voiceId);
      localStorage.setItem('sara_removed_voices', JSON.stringify(removed));
    }
    return true;
  } catch (e) {
    console.error('Failed to delete voice:', e);
    return false;
  }
}

export function testSpeakVoice(profile: VoiceProfile, sampleText?: string): void {
  const textToSpeak = sampleText || profile.testSpeech || `Namaste! Main ${profile.name} bol raha hoon.`;
  speakUniversal(textToSpeak, {
    voiceProfile: profile,
    pitch: profile.pitch,
    rate: profile.rate,
    preferMale: profile.preferMale
  });
}

export function getVoiceProfile(voiceIdOrName?: string): VoiceProfile {
  const all = getAllVoiceProfiles();
  const clean = (voiceIdOrName || '').trim().toLowerCase();
  
  if (!clean) return all[0] || ACTIVE_VOICE_MODELS[0];

  const found = all.find(v => 
    v.id.toLowerCase() === clean || 
    v.voiceId.toLowerCase() === clean || 
    v.name.toLowerCase() === clean ||
    v.geminiLiveVoice.toLowerCase() === clean
  );

  if (found) return found;

  if (clean.includes('ankita')) return all.find(v => v.name === 'Ankita') || ACTIVE_VOICE_MODELS[1];
  if (clean.includes('kashu') || clean.includes('kazu')) return all.find(v => v.name === 'Kashu') || ACTIVE_VOICE_MODELS[2];
  if (clean.includes('nirbhay')) return all.find(v => v.name === 'Nirbhay') || ACTIVE_VOICE_MODELS[3];
  
  return all[0] || ACTIVE_VOICE_MODELS[0];
}
