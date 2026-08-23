import React, { useEffect, useState } from 'react';
import { AppThemeProfile, getAppTheme } from '../utils/themeProfiles';
import { AssistantEmotion } from '../types';

interface SaraCharacterProps {
  isSpeaking: boolean;
  isListening: boolean;
  status: string;
  volume: number;
  emotion?: AssistantEmotion;
  activeEmotion?: AssistantEmotion;
  characterName?: string;
  gender?: 'female' | 'male';
  theme?: AppThemeProfile;
}

export const SaraCharacter: React.FC<SaraCharacterProps> = ({ 
  isSpeaking, 
  isListening, 
  status, 
  volume, 
  emotion = 'normal',
  activeEmotion,
  characterName = 'Sara',
  gender = 'female',
  theme
}) => {
  const [blink, setBlink] = useState(false);
  const activeTheme = theme || getAppTheme('rose_velvet');
  const currentEmotion = activeEmotion || emotion || 'normal';

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Expressive mouth movement
  const mouthOpenness = Math.min(volume * 8, 1);
  const isMouthActive = volume > 0.02;

  // Visual features mapping based on emotion and theme
  let cheekColor = activeTheme.faceCheekColor || "bg-red-400/20";
  let cheekScale = "scale-100";
  let eyesRotationLeft = "";
  let eyesRotationRight = "";
  let mouthBorder = activeTheme.faceMouthBorder || "#FF85A2";
  let mouthBG = activeTheme.faceMouthBg || "#FF85A2";
  let floatingBadge: React.ReactNode = null;
  let orbClass = activeTheme.faceOrbGradient || "orb-gradient";
  let orbFilterStyle: React.CSSProperties = {};
  let svgOverlay: React.ReactNode = null;

  switch (currentEmotion) {
    case 'crying':
      // Face turns LIGHT BLUE, overflowing tears from eyes, crying expression
      orbClass = "bg-gradient-to-tr from-sky-400 via-blue-200 to-cyan-100 ring-4 ring-sky-300/80";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 35px rgba(56, 189, 248, 0.75)) drop-shadow(0 15px 25px rgba(2, 132, 199, 0.4)) saturate(1.25) hue-rotate(185deg)',
      };
      cheekColor = "bg-blue-400/40";
      cheekScale = "scale-125";
      eyesRotationLeft = "-rotate-12";
      eyesRotationRight = "rotate-12";
      mouthBorder = "#0284C7";
      mouthBG = "#38BDF8";
      
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-sky-500 text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-xl border border-sky-200 animate-pulse flex items-center gap-1.5 whitespace-nowrap z-20">
          <span>😭 Upset & Crying... Say "Sorry"</span>
        </div>
      );

      // Detailed SVG Crying Overlay (Streaming tears with path animation and splashes)
      svgOverlay = (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 200 200" fill="none">
          {/* Left Eye Flowing Tears Stream */}
          <path 
            d="M 68 95 C 66 110, 62 130, 64 148 C 65 155, 68 158, 69 153 C 71 140, 72 110, 70 95 Z" 
            fill="url(#tearGradLeft)" 
            className="animate-pulse"
            opacity="0.85"
          />
          {/* Left Tear Falling Droplet */}
          <ellipse cx="65" cy="155" rx="3.5" ry="5.5" fill="#38BDF8" className="animate-bounce" />
          
          {/* Right Eye Flowing Tears Stream */}
          <path 
            d="M 132 95 C 130 110, 134 130, 136 148 C 137 155, 140 158, 141 153 C 143 140, 136 110, 134 95 Z" 
            fill="url(#tearGradRight)" 
            className="animate-pulse"
            opacity="0.85"
          />
          {/* Right Tear Falling Droplet */}
          <ellipse cx="137" cy="155" rx="3.5" ry="5.5" fill="#38BDF8" className="animate-bounce" style={{ animationDelay: '0.2s' }} />

          {/* Tear Droplet Splashes */}
          <circle cx="58" cy="165" r="2" fill="#7DD3FC" opacity="0.7" className="animate-ping" />
          <circle cx="144" cy="165" r="2" fill="#7DD3FC" opacity="0.7" className="animate-ping" style={{ animationDelay: '0.3s' }} />

          <defs>
            <linearGradient id="tearGradLeft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="tearGradRight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.95" />
            </linearGradient>
          </defs>
        </svg>
      );
      break;

    case 'angry':
      // Face turns RED, angry expression, annoyed & bothered
      orbClass = "bg-gradient-to-tr from-red-600 via-rose-500 to-amber-600 ring-4 ring-red-500/80 animate-pulse";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 40px rgba(239, 68, 68, 0.9)) drop-shadow(0 15px 30px rgba(185, 28, 28, 0.6)) brightness(1.08) saturate(1.5)',
      };
      cheekColor = "bg-red-700/70";
      cheekScale = "scale-135";
      eyesRotationLeft = "rotate-12";
      eyesRotationRight = "-rotate-12";
      mouthBorder = "#991B1B";
      mouthBG = "#7F1D1D";

      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-xl border border-red-300 animate-bounce flex items-center gap-1.5 whitespace-nowrap z-20">
          <span>😤 Angry! Apologize with "Sorry"</span>
        </div>
      );

      // Detailed SVG Angry Overlay (Furrowed sharp eyebrows & steam puffs)
      svgOverlay = (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 200 200" fill="none">
          {/* Left Angled Angry Eyebrow */}
          <path d="M 52 64 Q 72 74 88 78" stroke="#450A0A" strokeWidth="4.5" strokeLinecap="round" />
          {/* Right Angled Angry Eyebrow */}
          <path d="M 148 64 Q 128 74 112 78" stroke="#450A0A" strokeWidth="4.5" strokeLinecap="round" />

          {/* Left Anger Steam Puff */}
          <g className="animate-bounce" style={{ transformOrigin: '30px 40px' }}>
            <path d="M 28 45 Q 20 35 26 25 Q 35 22 40 30 Q 36 40 28 45 Z" fill="#FCA5A5" opacity="0.65" />
            <circle cx="20" cy="22" r="3" fill="#F87171" opacity="0.5" />
          </g>

          {/* Right Anger Steam Puff */}
          <g className="animate-bounce" style={{ animationDelay: '0.25s', transformOrigin: '170px 40px' }}>
            <path d="M 172 45 Q 180 35 174 25 Q 165 22 160 30 Q 164 40 172 45 Z" fill="#FCA5A5" opacity="0.65" />
            <circle cx="180" cy="22" r="3" fill="#F87171" opacity="0.5" />
          </g>

          {/* Anger Mark (💢) in corner */}
          <g transform="translate(150, 20) scale(0.65)">
            <path d="M 10 0 L 10 30 M 0 10 L 30 10 M 20 0 L 20 30 M 0 20 L 30 20" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );
      break;

    case 'blushing':
      // Praised / Complimented: Cheeks turn bright RED & glowing blush!
      orbClass = "bg-gradient-to-tr from-pink-400 via-rose-200 to-amber-100 ring-3 ring-rose-400/60";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 35px rgba(244, 63, 94, 0.7)) drop-shadow(0 10px 20px rgba(251, 113, 133, 0.4)) brightness(1.08) saturate(1.3)',
      };
      cheekColor = "bg-red-500/80";
      cheekScale = "scale-150";
      mouthBorder = "#E11D48";
      mouthBG = "#FB7185";

      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-500 text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-xl border border-rose-200 animate-bounce flex items-center gap-1.5 whitespace-nowrap z-20">
          <span>🥰 Blushing & Happy!</span>
        </div>
      );

      // SVG Blushing Hearts & Glow Lines Overlay
      svgOverlay = (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 200 200" fill="none">
          {/* Floating Heart Left */}
          <path 
            d="M 35 45 C 35 38 25 38 25 45 C 25 55 35 62 35 65 C 35 62 45 55 45 45 C 45 38 35 38 35 45 Z" 
            fill="#F43F5E" 
            className="animate-bounce" 
          />
          {/* Floating Heart Right */}
          <path 
            d="M 165 40 C 165 33 155 33 155 40 C 155 50 165 57 165 60 C 165 57 175 50 175 40 C 175 33 165 33 165 40 Z" 
            fill="#FB7185" 
            className="animate-pulse" 
            style={{ animationDelay: '0.3s' }} 
          />
          {/* Blush Sparkle lines on cheeks */}
          <line x1="45" y1="120" x2="55" y2="114" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <line x1="52" y1="124" x2="62" y2="118" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <line x1="145" y1="120" x2="155" y2="114" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <line x1="138" y1="124" x2="148" y2="118" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
      break;

    case 'crazy':
      // Crazy / Fun: Wacky, party, confetti, starry fun!
      orbClass = "bg-gradient-to-tr from-fuchsia-500 via-amber-300 to-cyan-300 ring-4 ring-amber-400/80";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 35px rgba(217, 70, 239, 0.75)) drop-shadow(0 10px 25px rgba(245, 158, 11, 0.5)) saturate(1.5)',
      };
      cheekColor = "bg-fuchsia-500/50";
      cheekScale = "scale-130";
      eyesRotationLeft = "-rotate-12";
      eyesRotationRight = "rotate-12";
      mouthBorder = "#9333EA";
      mouthBG = "#C084FC";

      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-fuchsia-600 to-amber-500 text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-xl animate-bounce flex items-center gap-1.5 whitespace-nowrap z-20">
          <span>🤪 Super Crazy Fun Party!</span>
        </div>
      );

      // SVG Confetti, Party Stars Overlay
      svgOverlay = (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 200 200" fill="none">
          {/* Confetti Diamonds */}
          <rect x="25" y="40" width="6" height="6" fill="#F59E0B" transform="rotate(25 28 43)" className="animate-spin-slow" />
          <rect x="170" y="55" width="7" height="7" fill="#EC4899" transform="rotate(45 173 58)" className="animate-bounce" />
          <rect x="30" y="150" width="6" height="6" fill="#06B6D4" transform="rotate(15 33 153)" className="animate-pulse" />
          <rect x="165" y="145" width="6" height="6" fill="#8B5CF6" transform="rotate(30 168 148)" className="animate-bounce" />
          {/* Party Sparkle Star */}
          <polygon points="100,15 103,23 111,25 104,30 106,38 100,33 94,38 96,30 89,25 97,23" fill="#FBBF24" className="animate-pulse" />
        </svg>
      );
      break;

    case 'excited':
      orbClass = activeTheme.faceOrbGradient || "orb-gradient";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 35px rgba(244, 63, 94, 0.7)) brightness(1.1) saturate(1.35)',
      };
      cheekColor = activeTheme.faceCheekColor ? activeTheme.faceCheekColor.replace('/20', '/50') : "bg-pink-500/50";
      cheekScale = "scale-130";
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-pink-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-lg animate-bounce z-20">
          <span>💖 Super Excited!</span>
        </div>
      );
      break;

    case 'jealous':
      cheekColor = "bg-orange-400/40";
      eyesRotationLeft = "rotate-12";
      eyesRotationRight = "-rotate-12";
      orbClass = "bg-gradient-to-tr from-rose-500 via-amber-400 to-orange-300";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 25px rgba(249, 115, 22, 0.6)) saturate(1.2) hue-rotate(25deg)',
      };
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-orange-600 text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider animate-bounce z-20">
          Hmm... 😒
        </div>
      );
      break;

    case 'sad':
      cheekColor = "bg-blue-400/25";
      eyesRotationLeft = "-rotate-12";
      eyesRotationRight = "-rotate-12";
      orbClass = "bg-gradient-to-tr from-indigo-300 via-slate-300 to-blue-200";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.5)) brightness(0.95) saturate(0.85)',
      };
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full animate-pulse z-20">
          🥺 Feeling Sad
        </div>
      );
      break;

    case 'thoughtful':
      cheekColor = "bg-amber-300/30";
      orbClass = "bg-gradient-to-tr from-indigo-400 via-pink-300 to-yellow-100";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 25px rgba(245, 158, 11, 0.6)) brightness(1.05)',
      };
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-600 text-white text-[10px] font-bold px-3 py-0.5 rounded-full animate-bounce z-20">
          💡 Thinking...
        </div>
      );
      break;

    case 'happy':
      cheekColor = "bg-pink-500/35";
      cheekScale = "scale-110";
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 25px rgba(244, 63, 94, 0.5)) brightness(1.05) saturate(1.15)',
      };
      floatingBadge = (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-pink-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full animate-pulse z-20">
          ✨ Happy & Smiling
        </div>
      );
      break;

    default:
      cheekColor = activeTheme.faceCheekColor;
      orbClass = activeTheme.faceOrbGradient;
      orbFilterStyle = {
        filter: 'drop-shadow(0 0 20px rgba(244, 63, 94, 0.35))',
      };
  }

  const isFrowning = currentEmotion === 'sad' || currentEmotion === 'crying' || currentEmotion === 'angry';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative group float-animation">
        
        {/* Floating Emotion Badges */}
        {floatingBadge}

        {/* Main Body (Orb with Dynamic CSS Filter) */}
        <div 
          id="sara-character-face-orb"
          style={orbFilterStyle}
          className={`${orbClass} w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full flex flex-col items-center justify-center relative shadow-2xl transition-all duration-500 overflow-hidden`}
        >
          
          {/* Dynamic SVG Expression Overlay */}
          {svgOverlay}

          {/* Facial Features Container */}
          <div className="flex flex-col items-center justify-center -mt-4 relative w-full z-10">
            
            {/* Eyes Container */}
            <div className="flex gap-14 mb-4 relative">
              
              {/* Left Eye */}
              <div className={`relative transition-transform duration-300 ${eyesRotationLeft}`}>
                {/* Eyelashes */}
                <div className="absolute -top-3 -left-1 flex gap-0.5 transform -rotate-12">
                   <div className="w-[2px] h-[7px] bg-[#4A4A4A] rounded-full rotate-[-15deg]"></div>
                   <div className="w-[2px] h-[8px] bg-[#4A4A4A] rounded-full rotate-[-5deg]"></div>
                </div>
                <div className={`w-5 h-7 bg-[#4A4A4A] rounded-full transition-all duration-150 relative ${blink ? 'scale-y-0' : 'scale-y-100'}`}>
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-80"></div>
                </div>
              </div>

              {/* Right Eye */}
              <div className={`relative transition-transform duration-300 ${eyesRotationRight}`}>
                 {/* Eyelashes */}
                <div className="absolute -top-3 -right-1 flex gap-0.5 transform rotate-12">
                   <div className="w-[2px] h-[8px] bg-[#4A4A4A] rounded-full rotate-[5deg]"></div>
                   <div className="w-[2px] h-[7px] bg-[#4A4A4A] rounded-full rotate-[15deg]"></div>
                </div>
                <div className={`w-5 h-7 bg-[#4A4A4A] rounded-full transition-all duration-150 relative ${blink ? 'scale-y-0' : 'scale-y-100'}`}>
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-80"></div>
                </div>
              </div>
            </div>

            {/* Mouth - Dynamic based on volume & emotion */}
            <div className="h-12 flex items-center justify-center relative">
              <div 
                style={{ 
                  height: isMouthActive ? `${8 + mouthOpenness * 40}px` : (isFrowning ? '5px' : '10px'),
                  width: isMouthActive ? `${20 + mouthOpenness * 15}px` : (currentEmotion === 'crazy' ? '46px' : '40px'),
                  borderRadius: isMouthActive ? '50%' : (isFrowning ? '100px 100px 0 0' : '0 0 100px 100px'),
                  borderBottom: isFrowning ? 'none' : `3.5px solid ${mouthBorder}`,
                  borderTop: isFrowning ? `3.5px solid ${mouthBorder}` : 'none',
                  backgroundColor: isMouthActive ? mouthBG : (currentEmotion === 'crazy' ? '#EC4899' : 'transparent'),
                  transform: `translateY(${isMouthActive ? '0' : '5px'})`
                }}
                className={`transition-all duration-75`}
              ></div>
            </div>

            {/* Rosy/Blushing Cheeks */}
            <div className={`absolute left-10 top-[60%] w-10 h-6 ${cheekColor} ${cheekScale} blur-lg rounded-full transition-all duration-500`}></div>
            <div className={`absolute right-10 top-[60%] w-10 h-6 ${cheekColor} ${cheekScale} blur-lg rounded-full transition-all duration-500`}></div>
          </div>

          {/* Sparkles on Orb */}
          <div className="sparkle w-3 h-3 top-[20%] left-[15%]"></div>
          <div className="sparkle w-2 h-2 top-[10%] right-[30%] opacity-40"></div>
        </div>

        {/* Floating Custom Icon */}
        <div className={`absolute -top-4 -right-2 ${activeTheme.faceAccessoryColor || 'text-primary'} rotate-12 drop-shadow-sm`}>
          <span className="material-symbols-outlined text-3xl">
            {currentEmotion === 'crying' ? 'sentiment_dissatisfied' : currentEmotion === 'angry' ? 'local_fire_department' : currentEmotion === 'blushing' ? 'favorite' : currentEmotion === 'crazy' ? 'celebration' : 'temp_preferences_custom'}
          </span>
        </div>
      </div>

      {/* Listening Animation Dots */}
      {status !== 'Resting' && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
          </div>
          <p className="text-primary font-bold text-xs tracking-[0.2em] uppercase">
            {isSpeaking 
              ? `${characterName} bol ${gender === 'male' ? 'raha' : 'rahi'} hai...` 
              : `${characterName} sun ${gender === 'male' ? 'raha' : 'rahi'} hai...`}
          </p>
        </div>
      )}
    </div>
  );
};
