import { DiagnosticItem } from '../types';
import { checkSpeechCapability } from './universalTTS';

/**
 * Diagnostic runner that tests all system capabilities on startup and on-demand.
 */
export async function runSystemDiagnostics(apiKey?: string): Promise<DiagnosticItem[]> {
  const errors: DiagnosticItem[] = [];
  const now = Date.now();

  // 1. Check Network Connectivity
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    errors.push({
      id: 'err-network-' + now,
      code: 'NET_OFFLINE',
      whichError: 'Internet connection is offline (Network disconnected)',
      kindOfError: 'Network & Internet',
      severity: 'critical',
      description: 'The device is not connected to the internet. Live voice streaming and API calls will not function.',
      howToFix: 'Check your Wi-Fi, Ethernet, or mobile data connection and ensure internet access is restored.',
      howToResolve: '1. Verify your router or Wi-Fi switch.\n2. Reconnect to a working network.\n3. Reload the application once connected.',
      actionType: 'check_network',
      actionLabel: 'Retry Network Check',
      timestamp: now,
    });
  }

  // 2. Check Microphone Permissions and MediaDevices API
  if (typeof navigator !== 'undefined') {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      errors.push({
        id: 'err-mic-api-' + now,
        code: 'MIC_API_UNAVAILABLE',
        whichError: 'Microphone API (navigator.mediaDevices) is not supported or restricted',
        kindOfError: 'Hardware & Permissions',
        severity: 'critical',
        description: 'The browser cannot access media devices. This occurs if running in an insecure (HTTP) non-localhost context or on an outdated browser engine.',
        howToFix: 'Ensure you are opening Sara over HTTPS or http://localhost:3000 in a modern browser (Chrome, Edge, Firefox).',
        howToResolve: '1. Launch via http://localhost:3000\n2. Use a modern Chromium-based browser.\n3. Verify microphone hardware is plugged in.',
        actionType: 'request_mic',
        actionLabel: 'Test Microphone Access',
        timestamp: now,
      });
    } else {
      // Test permission state if Permissions API supported
      try {
        if (navigator.permissions && typeof navigator.permissions.query === 'function') {
          const micStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          if (micStatus.state === 'denied') {
            errors.push({
              id: 'err-mic-denied-' + now,
              code: 'MIC_PERMISSION_DENIED',
              whichError: 'Microphone permission has been blocked by the browser',
              kindOfError: 'Hardware & Permissions',
              severity: 'critical',
              description: 'Sara cannot hear your voice because the browser has denied access to the microphone.',
              howToFix: 'Grant microphone permission in your browser address bar settings.',
              howToResolve: '1. Click the Lock (🔒) or Site Settings (⚙️) icon next to the URL in the address bar.\n2. Locate "Microphone" and change it to "Allow".\n3. Refresh this page or click "Test Microphone Access".',
              actionType: 'request_mic',
              actionLabel: 'Grant Mic Permission',
              timestamp: now,
            });
          }
        }
      } catch {
        // Permissions query not supported on all browsers, fallback safely
      }
    }
  }

  // 3. Check Gemini API Key Configuration
  const effectiveKey = (apiKey || '').trim();
  if (!effectiveKey || effectiveKey.length < 10) {
    errors.push({
      id: 'err-apikey-' + now,
      code: 'API_KEY_UNSET',
      whichError: 'Gemini API Key is not configured (Running in Smart Offline Voice mode)',
      kindOfError: 'API & Authentication',
      severity: 'warning',
      description: 'No custom Gemini API Key was found in settings. Sara will use the built-in local High-EQ smart speech engine.',
      howToFix: 'Add your free Google Gemini API Key from Google AI Studio to unlock real-time streaming AI voice capabilities.',
      howToResolve: '1. Open Settings -> Click "API Keys" tab.\n2. Paste your Gemini API Key (starts with AIza...).\n3. Click "Save Key" to enable AI Live calls.',
      actionType: 'open_settings_api',
      actionLabel: 'Open API Key Settings',
      timestamp: now,
    });
  }

  // 4. Check Web Audio API & AudioContext support
  if (typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      errors.push({
        id: 'err-webaudio-' + now,
        code: 'WEB_AUDIO_UNSUPPORTED',
        whichError: 'Web Audio API is not available in this browser',
        kindOfError: 'Browser Engine',
        severity: 'critical',
        description: 'Your browser does not support the Web Audio API needed for sound processing and mouth animations.',
        howToFix: 'Update your browser to the latest version of Chrome, Edge, Safari, or Firefox.',
        howToResolve: '1. Download Google Chrome or Microsoft Edge on Windows/PC.\n2. Re-open http://localhost:3000 in the updated browser.',
        timestamp: now,
      });
    }
  }

  // 5. Check Speech Synthesis & Universal Audio Engine
  if (typeof window !== 'undefined') {
    const capability = checkSpeechCapability();
    if (!capability.isFullySupported) {
      errors.push({
        id: 'err-speech-synth-' + now,
        code: 'SPEECH_SYNTHESIS_UNSUPPORTED',
        whichError: 'Speech Synthesis (Text-to-Speech) is not supported',
        kindOfError: 'Browser Engine',
        severity: 'critical',
        description: 'Both native SpeechSynthesis and Web Audio API are unavailable in this environment.',
        howToFix: 'Switch to a browser that supports Web Speech API or Web Audio (Google Chrome, MS Edge, Safari, or Samsung Internet).',
        howToResolve: '1. Launch Sara in Chrome, Edge, or mobile Chrome.\n2. Ensure audio output drivers are enabled.',
        timestamp: now,
      });
    } else if (!capability.hasNativeTTS && capability.hasWebAudio) {
      // Graceful Universal Fallback active
      // Only show as non-blocking informative warning if native hardware TTS is absent
      const isIgnored = localStorage.getItem('sara_ignore_tts_warning') === 'true';
      if (!isIgnored) {
        errors.push({
          id: 'err-speech-synth-' + now,
          code: 'SPEECH_FALLBACK_ACTIVE',
          whichError: 'Native SpeechSynthesis absent (Universal Audio Engine Active)',
          kindOfError: 'Browser Engine',
          severity: 'info',
          description: 'Your browser environment runs the Universal Web Audio Synthesizer fallback for continuous voice output on all Android & mobile devices.',
          howToFix: 'No action required — voice playback is operational using the Universal Multi-Engine audio processor.',
          howToResolve: 'Click "Test Voice Audio" below to verify live audio playback on your device.',
          actionType: 'test_tts',
          actionLabel: 'Test Voice Audio',
          timestamp: now,
        });
      }
    }
  }

  // 6. Check Speech Recognition (Voice Input)
  if (typeof window !== 'undefined') {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      errors.push({
        id: 'err-speech-rec-' + now,
        code: 'SPEECH_RECOGNITION_UNAVAILABLE',
        whichError: 'Web Speech Recognition is not natively supported in this browser',
        kindOfError: 'Browser Engine',
        severity: 'warning',
        description: 'Your current browser does not have webkitSpeechRecognition enabled for continuous hands-free speech transcription.',
        howToFix: 'Use Google Chrome or Microsoft Edge on Windows for 100% native speech transcription support.',
        howToResolve: '1. Launch Sara in Google Chrome or Edge on Windows.\n2. Ensure microphone permissions are allowed.',
        timestamp: now,
      });
    }
  }

  // 7. Check Notification Permissions (Optional Warning)
  if (typeof window !== 'undefined' && 'Notification' in window) {
    const isIgnored = localStorage.getItem('sara_ignore_notification_warning') === 'true';
    if (!isIgnored && Notification.permission === 'denied') {
      errors.push({
        id: 'err-notif-denied-' + now,
        code: 'NOTIFICATION_BLOCKED',
        whichError: 'Browser notification permission is blocked',
        kindOfError: 'Hardware & Permissions',
        severity: 'warning',
        description: 'Desktop alerts for finished timers and reminders cannot be popped up when the window is minimized.',
        howToFix: 'Allow notifications in your browser address bar to receive popup alerts for timers and reminders, or switch to built-in audio alerts.',
        howToResolve: 'Option A (Browser Popups):\n1. Click the lock/site settings icon in your browser address bar.\n2. Set "Notifications" to "Allow" and reload.\n\nOption B (In-App Audio Only):\nClick "Use In-App Sound Alerts" below to use sound chimes and Sara\'s cute voice reminders.',
        actionType: 'enable_notifications',
        actionLabel: 'Enable / Use Audio Alerts',
        timestamp: now,
      });
    }
  }

  return errors;
}

/**
 * Format a single diagnostic error item into a clean, copyable text summary.
 */
export function generateSingleErrorText(err: DiagnosticItem): string {
  let text = `========================================================\n`;
  text += `[${err.severity.toUpperCase()}] ERROR: ${err.code}\n`;
  text += `========================================================\n`;
  text += `Which Error:        ${err.whichError}\n`;
  text += `What Kind of Error: ${err.kindOfError}\n`;
  text += `Description:        ${err.description}\n`;
  text += `How to Fix it:      ${err.howToFix}\n`;
  text += `How to Resolve it:\n${err.howToResolve}\n`;
  text += `Recorded At:        ${new Date(err.timestamp).toLocaleString()}\n`;
  text += `========================================================\n`;
  return text;
}

/**
 * Format a human-readable diagnosis text report for copying or batch logging.
 */
export function generateDiagnosticReport(errors: DiagnosticItem[]): string {
  const dateStr = new Date().toISOString();
  let report = `========================================================\n`;
  report += `         SARA SYSTEM DIAGNOSTIC REPORT\n`;
  report += `         Generated: ${dateStr}\n`;
  report += `========================================================\n\n`;

  if (errors.length === 0) {
    report += `[OK] All System Checks Passed (0 Errors Detected)\n`;
    report += `Status: Healthy, ready for voice calling.\n`;
  } else {
    report += `Total Issues Found: ${errors.length}\n\n`;
    errors.forEach((err, idx) => {
      report += `--------------------------------------------------------\n`;
      report += `[ISSUE #${idx + 1}] [${err.severity.toUpperCase()}] ${err.code}\n`;
      report += `Which Error:       ${err.whichError}\n`;
      report += `What Kind of Error:${err.kindOfError}\n`;
      report += `Description:       ${err.description}\n`;
      report += `How to Fix it:     ${err.howToFix}\n`;
      report += `How to Resolve it: \n${err.howToResolve}\n`;
      report += `--------------------------------------------------------\n\n`;
    });
  }

  report += `========================================================\n`;
  return report;
}
