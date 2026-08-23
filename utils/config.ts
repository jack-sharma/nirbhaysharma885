/**
 * Centralized Application Configuration
 * Provides consistent endpoints, brand URLs, and feature configuration.
 */

export const APP_CONFIG = {
  APP_NAME: 'Sara - Your Caring Friend',
  APP_VERSION: '2.0.0',
  APP_ID: 'com.sara.bestfriend.app',
  
  // Base URLs and Endpoints
  BASE_URL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
  DEFAULT_PORT: 3000,
  DEFAULT_HOST: '0.0.0.0',
  
  // Official Support and Documentation URLs
  WEBSITE_URL: 'http://localhost:3000',
  SUPPORT_URL: 'http://localhost:3000/support',
  DOCUMENTATION_URL: 'http://localhost:3000/docs',
  
  // Gemini AI Models
  GEMINI_LIVE_MODEL: 'gemini-3.1-flash-live-preview',
  GEMINI_CHAT_MODEL: 'gemini-3.7-flash',
  GEMINI_FAST_MODEL: 'gemini-2.5-flash',
  
  // Default Voice and Audio Configuration
  DEFAULT_VOICE: 'Kore',
  AUDIO_SAMPLE_RATE_INPUT: 16000,
  AUDIO_SAMPLE_RATE_OUTPUT: 24000,
  SPEECH_LANG_PRIMARY: 'hi-IN',
  SPEECH_LANG_FALLBACK: 'en-US',
  
  // WhatsApp Integration URL Generator
  getWhatsAppUrl: (phone?: string, text?: string): string => {
    const encodedText = text ? encodeURIComponent(text) : '';
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9+]/g, '');
      return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    }
    return `https://api.whatsapp.com/send?text=${encodedText}`;
  },
  
  // External Safe Action Launchers (Allowlisted)
  ALLOWED_LAUNCH_DOMAINS: [
    'google.com',
    'youtube.com',
    'wikipedia.org',
    'spotify.com',
    'github.com',
    'mail.google.com',
    'web.whatsapp.com',
    'api.whatsapp.com',
    'wa.me'
  ]
};
