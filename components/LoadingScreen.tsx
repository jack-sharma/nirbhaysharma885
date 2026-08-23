import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onFinish?: () => void;
  onComplete?: () => void;
  assistantName?: string;
}

interface StarItem {
  id: number;
  size: number;
  left: number;
  top: number;
  duration: number;
  delay: number;
  isSparkle: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  onFinish,
  onComplete,
  assistantName = 'Sara'
}) => {
  const [progress, setProgress] = useState(0);
  const [dots, setDots] = useState('');
  const [typewriterText, setTypewriterText] = useState('');
  const [isBlinking, setIsBlinking] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [stars, setStars] = useState<StarItem[]>([]);

  const handleDone = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onFinish) onFinish();
      if (onComplete) onComplete();
    }, 400);
  };

  // Generate stars on mount
  useEffect(() => {
    const starList: StarItem[] = [];
    for (let i = 0; i < 28; i++) {
      starList.push({
        id: i,
        size: Math.random() * 4 + 2,
        left: Math.random() * 96 + 2,
        top: Math.random() * 90 + 2,
        duration: Math.random() * 1.2 + 1.2,
        delay: Math.random() * 2,
        isSparkle: Math.random() > 0.65
      });
    }
    setStars(starList);
  }, []);

  // Animated loading dots
  useEffect(() => {
    let count = 0;
    const interval = setInterval(() => {
      count = (count + 1) % 4;
      setDots('.'.repeat(count));
    }, 450);
    return () => clearInterval(interval);
  }, []);

  // Typewriter effect for "Preparing something amazing for you"
  useEffect(() => {
    const fullText = `Preparing something amazing for you...`;
    let charIdx = 0;
    let isDeleting = false;

    const typeInterval = setInterval(() => {
      if (!isDeleting) {
        if (charIdx <= fullText.length) {
          setTypewriterText(fullText.slice(0, charIdx));
          charIdx++;
        } else {
          // pause then keep
          clearInterval(typeInterval);
        }
      }
    }, 45);

    return () => clearInterval(typeInterval);
  }, [assistantName]);

  // Mascot Blinking Eyes
  useEffect(() => {
    const blinkCycle = () => {
      setIsBlinking(true);
      setTimeout(() => {
        setIsBlinking(false);
        const nextTime = Math.random() * 2500 + 2500;
        timer = setTimeout(blinkCycle, nextTime);
      }, 160);
    };

    let timer = setTimeout(blinkCycle, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Progress Bar Increment
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(handleDone, 300);
          return 100;
        }
        // Smooth progression
        const step = prev < 60 ? 3 : prev < 90 ? 2 : 1;
        return Math.min(100, prev + step);
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      id="app-loading-screen"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between select-none overflow-hidden transition-opacity duration-500 font-sans ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: 'linear-gradient(180deg, #ff7fa4 0%, #ff94b4 30%, #fec8d8 70%, #fff0f5 100%)'
      }}
    >
      {/* Background Twinkle Stars & Sparkles */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full transition-all"
            style={{
              width: `${star.isSparkle ? star.size * 2.2 : star.size}px`,
              height: `${star.isSparkle ? star.size * 2.2 : star.size}px`,
              left: `${star.left}%`,
              top: `${star.top}%`,
              opacity: 0.85,
              animation: `twinkle ${star.duration}s ease-in-out infinite alternate`,
              animationDelay: `${star.delay}s`,
              clipPath: star.isSparkle 
                ? 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' 
                : 'none',
              boxShadow: star.isSparkle ? '0 0 8px rgba(255,255,255,0.9)' : '0 0 4px rgba(255,255,255,0.7)'
            }}
          />
        ))}
      </div>

      {/* Top Bar with Brand & Developer Signature */}
      <div className="w-full pt-8 px-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-2 bg-white/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/60 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-pink-600 animate-ping"></span>
          <span className="text-xs font-black text-rose-950 tracking-wide uppercase">
            {assistantName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/60 shadow-xs">
          <span className="text-[11px] font-bold text-rose-900">Developer:</span>
          <span className="text-[11px] font-black text-rose-950 bg-white/70 px-2 py-0.5 rounded-full">
            Nirbhay
          </span>
        </div>
      </div>

      {/* Main Center Canvas: Mascot, Loading Text & Progress */}
      <main className="w-full max-w-sm px-6 flex flex-col items-center justify-center z-20 space-y-6 my-auto">
        
        {/* Homepage Mascot Face Orb (Matches homepage character and uploaded screenshot exactly) */}
        <div 
          className="w-56 h-56 sm:w-64 sm:h-64 relative flex items-center justify-center cursor-pointer active:scale-95 transition-transform group"
          onClick={() => setIsBlinking(true)}
          title="Tap mascot to blink!"
        >
          {/* Main Glowing Face Orb */}
          <div 
            className="orb-gradient w-full h-full rounded-full flex flex-col items-center justify-center relative shadow-[0_20px_50px_rgba(255,100,150,0.35)] transition-all duration-500 float-animation"
          >
            {/* Facial Features Container */}
            <div className="flex flex-col items-center justify-center -mt-4 relative w-full">
              
              {/* Eyes Container with Homepage Eyelashes and Oval Pupils */}
              <div className="flex gap-14 mb-4 relative">
                
                {/* Left Eye with curved double eyelashes */}
                <div className="relative transition-transform duration-300">
                  <div className="absolute -top-3 -left-1 flex gap-0.5 transform -rotate-12">
                    <div className="w-[2.5px] h-[8px] bg-[#3B3B3B] rounded-full rotate-[-15deg]"></div>
                    <div className="w-[2.5px] h-[9px] bg-[#3B3B3B] rounded-full rotate-[-5deg]"></div>
                  </div>
                  <div className={`w-5 h-7 bg-[#3B3B3B] rounded-full transition-all duration-150 relative ${isBlinking ? 'scale-y-0' : 'scale-y-100'}`}>
                    <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-90"></div>
                  </div>
                </div>

                {/* Right Eye with curved double eyelashes */}
                <div className="relative transition-transform duration-300">
                  <div className="absolute -top-3 -right-1 flex gap-0.5 transform rotate-12">
                    <div className="w-[2.5px] h-[9px] bg-[#3B3B3B] rounded-full rotate-[5deg]"></div>
                    <div className="w-[2.5px] h-[8px] bg-[#3B3B3B] rounded-full rotate-[15deg]"></div>
                  </div>
                  <div className={`w-5 h-7 bg-[#3B3B3B] rounded-full transition-all duration-150 relative ${isBlinking ? 'scale-y-0' : 'scale-y-100'}`}>
                    <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-90"></div>
                  </div>
                </div>
              </div>

              {/* Mouth - Sweet Homepage Smile */}
              <div className="h-12 flex items-center justify-center relative">
                <div 
                  style={{ 
                    height: '10px',
                    width: '40px',
                    borderRadius: '0 0 100px 100px',
                    borderBottom: '3.5px solid #FF85A2',
                    transform: 'translateY(5px)'
                  }}
                  className="transition-all duration-75"
                ></div>
              </div>

              {/* Soft Blushing Rosy Cheeks (Homepage blurred circles) */}
              <div className="absolute left-9 top-[60%] w-10 h-6 bg-pink-500/35 blur-lg rounded-full transition-all duration-500"></div>
              <div className="absolute right-9 top-[60%] w-10 h-6 bg-pink-500/35 blur-lg rounded-full transition-all duration-500"></div>
            </div>

            {/* Sparkles on Orb */}
            <div className="sparkle w-3 h-3 top-[20%] left-[15%]"></div>
            <div className="sparkle w-2 h-2 top-[10%] right-[30%] opacity-50"></div>
          </div>

          {/* Top-Right Floating Sparkle Star (Matches screenshot) */}
          <div className="absolute -top-3 -right-2 text-pink-500 text-3xl rotate-12 drop-shadow-sm animate-pulse pointer-events-none">
            ✨
          </div>
        </div>

        {/* Loading Heading & Typewriter Subtitle */}
        <div className="text-center w-full space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center justify-center drop-shadow-sm">
            <span>Loading</span>
            <span className="w-[1.2em] text-left inline-block">{dots}</span>
          </h1>
          <p className="text-xs sm:text-sm font-bold text-rose-950/80 h-5">
            {typewriterText}
            <span className="inline-block w-1 h-3.5 bg-rose-900 ml-0.5 animate-pulse align-middle"></span>
          </p>
        </div>

        {/* Tactile Frosted Progress Bar */}
        <div className="w-full space-y-2 pt-2">
          <div className="h-4 rounded-full bg-white/40 backdrop-blur-md p-0.5 w-full overflow-hidden relative shadow-inner border border-white/60">
            <div 
              className="h-full rounded-full transition-all duration-150 ease-out shadow-[0_0_15px_rgba(255,255,255,0.9)] relative"
              style={{ 
                width: `${progress}%`,
                background: 'linear-gradient(90deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,1) 100%)'
              }}
            >
              {/* Sparkle highlight at head */}
              <div className="absolute right-0 top-0 bottom-0 w-3 bg-white rounded-full shadow-[0_0_8px_#ffffff]"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-xs font-black text-rose-950 px-1">
            <span className="text-[11px] font-bold text-rose-900/80">Connecting Neural Companion</span>
            <span className="bg-white/60 px-2 py-0.5 rounded-full border border-white/60 shadow-2xs">
              {progress}%
            </span>
          </div>
        </div>

        {/* Skip button for fast preview */}
        <button
          type="button"
          onClick={handleDone}
          className="text-xs font-bold text-rose-900 hover:text-rose-950 transition-colors underline cursor-pointer pt-1"
        >
          Tap to enter app &rarr;
        </button>

      </main>

      {/* Layered Organic Bottom Clouds (Matching HTML / CSS) */}
      <div className="w-full relative h-28 sm:h-36 overflow-hidden pointer-events-none z-10">
        {/* Cloud Layer 1 */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-28 opacity-40 bg-repeat-x bg-bottom"
          style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"><path fill="%23ffffff" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>')`,
            backgroundSize: '100% 100%'
          }}
        />
        {/* Cloud Layer 2 */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-20 opacity-70 bg-repeat-x bg-bottom"
          style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"><path fill="%23ffffff" d="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,234.7C672,245,768,235,864,208C960,181,1056,139,1152,144C1248,149,1344,203,1392,229.3L1440,256L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>')`,
            backgroundSize: '100% 100%'
          }}
        />
      </div>

    </div>
  );
};
