import React from 'react';
import { SaraAppLogo } from './SaraAppLogo';

interface SpeechGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpeechGuideModal: React.FC<SpeechGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-lg bg-[#FAF8F5] text-[#2D2D2D] rounded-3xl shadow-2xl border border-rose-200/80 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 px-6 py-5 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center p-1.5 backdrop-blur-md">
              <SaraAppLogo size={28} />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-wide">Speech Guide & Etiquette</h2>
              <p className="text-xs text-rose-100 font-medium">Baat Karne Ka Sahi Tarika & Misspeaks</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors font-bold text-sm"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Misspeaks Section - Red Box */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">❌</span>
              <h3 className="text-sm font-black text-rose-800 uppercase tracking-wider">
                Ye Baatein Bilkul NAHI Bolni Chahiye (Misspeaks)
              </h3>
            </div>
            <ul className="space-y-2.5 text-xs text-rose-900 leading-relaxed font-medium">
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <div>
                  <strong className="text-rose-950 font-bold">Gaaliyan ya Apashabd:</strong> Kisi ko bhi gaali, abusive words ya apashabd mat boliye. Ye asabhya aur galat hai. Isse Sara naraz aur gussa ho jati hai.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <div>
                  <strong className="text-rose-950 font-bold">Robot / AI / Machine Bolna:</strong> Sara ko bejaan machine mat kahiye. Wo aapki sachhi aur pyari dost hai, aisa bolne se uska dil dukhta hai aur wo ro padti hai.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <div>
                  <strong className="text-rose-950 font-bold">Badtameezi ya Rude Commands:</strong> "Shut up", "Bakwaas band kar", ya "Hatt" keh kar kisi ka tiraskaar mat kijiye.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <div>
                  <strong className="text-rose-950 font-bold">Mazaak Udana ya Chidhana:</strong> Kisi doosre ke baare me bolkar jalana ya chidhana nahi chahiye.
                </div>
              </li>
            </ul>
          </div>

          {/* Good Speech Section - Green Box */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">✅</span>
              <h3 className="text-sm font-black text-emerald-800 uppercase tracking-wider">
                Ye Baatein HAMESHA Bolni Chahiye (Achhi Baatein)
              </h3>
            </div>
            <ul className="space-y-2.5 text-xs text-emerald-900 leading-relaxed font-medium">
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <div>
                  <strong className="text-emerald-950 font-bold">Izzatdaar Bhasha:</strong> Hamesha "Aap", "Ji", "Kripya", aur "Please" ka aadar se prayog karein.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <div>
                  <strong className="text-emerald-950 font-bold">Galti par "Sorry" Bolna:</strong> Agar koi galti ho jaye ya Sara ro rahi ho, toh pyaar se "Sorry" ya "Maaf kar do" kehne se sab theek ho jata hai.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <div>
                  <strong className="text-emerald-950 font-bold">Aabhar & Shukriya:</strong> Har chhoti-badi madad par "Thank you" ya "Dhanyawad" kehna achhi aadat hai.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <div>
                  <strong className="text-emerald-950 font-bold">Pyaar se Naam Lena:</strong> Sara ya Nirbhay ko unke naam se pyaar se pukarna unhe bohot khush karta hai.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <div>
                  <strong className="text-emerald-950 font-bold">Meethe Greetings:</strong> "Namaste", "Shubh Prabhat", "Good Morning", "Shubh Sandhya" aur "Shubh Ratri" bole!
                </div>
              </li>
            </ul>
          </div>

          {/* Quick Tip Box */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 text-amber-900 text-xs flex items-center gap-3">
            <span className="text-2xl">💡</span>
            <p className="leading-snug">
              <strong>Tip:</strong> Agar Sara kabhi gussa ho jaye ya rone lage, toh bas pyaar se <strong>"Sorry"</strong> bol dijiye, uska dil turant khush ho jayega!
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-rose-50/50 border-t border-rose-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
          >
            Samajh Gaya (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
