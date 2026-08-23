import { SaraMemoryItem, SaraReminderItem, SaraTimerItem } from '../types';
import {
  getStoredMemories as getSM,
  saveStoredMemories as saveSM,
  addOrUpdateMemory,
  deleteStoredMemory,
  getStoredTimers as getST,
  saveStoredTimers as saveST,
  getStoredReminders as getSR,
  saveStoredReminders as saveSR
} from './storageManager';

// Web Audio Chime Sound (Zero external network dependencies)
export const playAlarmChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Play a sweet 4-note chime (C5, E5, G5, C6)
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.25, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
  } catch (e) {
    console.error("Audio chime playback error:", e);
  }
};

// Web Browser Native Desktop & Mobile Notifications
export const triggerBrowserNotification = (title: string, body: string) => {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.ico' });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(title, { body, icon: '/favicon.ico' });
        }
      });
    }
  }
};

// Intelligent Parser for Time or Delay Strings -> Milliseconds
export const parseTimeOrDelayToMs = (input: string): number => {
  if (!input) return 60000; // Default 1 minute
  const text = input.toLowerCase().trim();

  // Relative match: e.g., "10 seconds", "5 mins", "2 hours", "30 sec"
  const secMatch = text.match(/(\d+)\s*(sec|second|seconds|s\b)/);
  if (secMatch) return parseInt(secMatch[1], 10) * 1000;

  const minMatch = text.match(/(\d+)\s*(min|minute|minutes|m\b)/);
  if (minMatch) return parseInt(minMatch[1], 10) * 60 * 1000;

  const hrMatch = text.match(/(\d+)\s*(hr|hour|hours|h\b)/);
  if (hrMatch) return parseInt(hrMatch[1], 10) * 3600 * 1000;

  // Simple number check (assume seconds if <= 300, else ms)
  const numOnly = parseInt(text, 10);
  if (!isNaN(numOnly)) {
    return numOnly <= 300 ? numOnly * 1000 : numOnly * 60 * 1000;
  }

  // Exact Clock Time match: e.g. "5:30 PM", "17:30", "8 AM"
  const clockMatch = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (clockMatch) {
    let hours = parseInt(clockMatch[1], 10);
    const minutes = clockMatch[2] ? parseInt(clockMatch[2], 10) : 0;
    const ampm = clockMatch[3];

    if (ampm === 'pm' && hours < 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;

    const target = new Date();
    target.setHours(hours, minutes, 0, 0);

    // If target time has already passed today, set for tomorrow
    if (target.getTime() <= Date.now()) {
      target.setDate(target.getDate() + 1);
    }

    const diff = target.getTime() - Date.now();
    return Math.max(5000, diff); // Minimum 5 seconds
  }

  return 60000; // Default 1 min fallback
};

// --- MEMORY STORAGE HELPERS (Backed by robust storage engine) ---
export const getStoredMemories = (): SaraMemoryItem[] => {
  return getSM();
};

export const saveMemory = (key: string, value: string): SaraMemoryItem[] => {
  return addOrUpdateMemory(key, value);
};

export const deleteMemory = (id: string): SaraMemoryItem[] => {
  return deleteStoredMemory(id);
};

export const clearAllMemories = (): SaraMemoryItem[] => {
  saveSM([]);
  return [];
};

export const formatMemoriesForPrompt = (memories: SaraMemoryItem[]): string => {
  if (!memories || memories.length === 0) return "No personal memories recorded yet.";
  return memories.map(m => `• ${m.key}: ${m.value}`).join('\n');
};

// --- REMINDER STORAGE HELPERS ---
export const getStoredReminders = (): SaraReminderItem[] => {
  return getSR();
};

export const saveReminders = (reminders: SaraReminderItem[]) => {
  saveSR(reminders);
};

// --- TIMER STORAGE HELPERS ---
export const getStoredTimers = (): SaraTimerItem[] => {
  return getST();
};

export const saveTimers = (timers: SaraTimerItem[]) => {
  saveST(timers);
};
