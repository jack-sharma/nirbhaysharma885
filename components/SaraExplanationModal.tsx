import React, { useState } from 'react';
import { ExplanationData } from '../types';

interface SaraExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ExplanationData | null;
  onVoiceExplain?: (text: string) => void;
}

export const SaraExplanationModal: React.FC<SaraExplanationModalProps> = ({
  isOpen,
  onClose,
  data,
  onVoiceExplain
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !data) return null;

  const handleCopySolution = () => {
    let fullText = `📚 TOPIC: ${data.topic}\n`;
    fullText += `❓ QUESTION: ${data.question}\n`;
    if (data.conceptUsed) fullText += `💡 CONCEPT: ${data.conceptUsed}\n\n`;
    fullText += `--- STEP-BY-STEP SOLUTION ---\n`;
    data.steps.forEach(s => {
      fullText += `Step ${s.stepNumber}: ${s.title}\n${s.explanation}\n\n`;
    });
    fullText += `✅ FINAL ANSWER:\n${data.finalAnswer}\n`;
    if (data.exampleOrPractice) fullText += `\n🎯 PRACTICE:\n${data.exampleOrPractice}\n`;

    navigator.clipboard.writeText(fullText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {});
  };

  const handleSpeakAloud = () => {
    if (!onVoiceExplain) return;
    const speechScript = `Aapka sawaal tha: ${data.question}. Chaliye ise step by step samajhte hain. ${data.steps.map(s => `Step ${s.stepNumber}: ${s.explanation}`).join('. ')}. Toh iska final answer hai: ${data.finalAnswer}.`;
    onVoiceExplain(speechScript);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white/95 dark:bg-slate-900/95 border border-pink-200 dark:border-pink-900/40 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100">
        
        {/* TOP: Header Bar */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 text-white p-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl shadow-inner">
              📖
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold tracking-wider bg-white/25 px-2 py-0.5 rounded-full">
                  {data.subject || 'Interactive Teacher'}
                </span>
                <span className="text-xs text-pink-100 opacity-90">Display Mode</span>
              </div>
              <h2 className="text-lg font-bold truncate max-w-xs sm:max-w-md">{data.topic}</h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopySolution}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-all text-xs font-semibold flex items-center gap-1 shadow-sm"
              title="Copy solution text"
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center text-lg font-bold transition-all shadow-sm"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* MIDDLE: Step-by-Step Explanation Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          
          {/* Question / Given Concept Card */}
          <div className="bg-rose-50/70 dark:bg-slate-800/60 border border-rose-200/70 dark:border-slate-700 p-4 rounded-2xl">
            <div className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wide mb-1">
              Question / Problem Statement
            </div>
            <div className="text-base font-semibold text-slate-800 dark:text-slate-100">
              {data.question}
            </div>
            {data.conceptUsed && (
              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                <span className="font-bold text-pink-600 dark:text-pink-400">💡 Concept Applied:</span> {data.conceptUsed}
              </div>
            )}
          </div>

          {/* Steps list */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>Step-by-Step Breakdown</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>
            </div>

            {data.steps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-pink-100 dark:bg-pink-950/80 text-pink-600 dark:text-pink-400 font-bold text-sm flex items-center justify-center shrink-0 border border-pink-200 dark:border-pink-800/40">
                    {step.stepNumber}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                      {step.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {step.explanation}
                    </p>

                    {step.codeSnippet && (
                      <pre className="mt-2 p-3 bg-slate-900 text-pink-200 text-xs font-mono rounded-xl overflow-x-auto border border-slate-800">
                        <code>{step.codeSnippet}</code>
                      </pre>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Practice Question or Extra Example */}
          {data.exampleOrPractice && (
            <div className="bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40 p-4 rounded-2xl">
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                <span>🎯 Practice Challenge / Example</span>
              </div>
              <p className="text-xs text-indigo-900 dark:text-indigo-200">
                {data.exampleOrPractice}
              </p>
            </div>
          )}
        </div>

        {/* BOTTOM: Final Answer Highlight & Voice Button */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto flex-1">
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Final Answer
            </div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              {data.finalAnswer}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onVoiceExplain && (
              <button
                onClick={handleSpeakAloud}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-pink-100 hover:bg-pink-200 text-pink-700 dark:bg-pink-900/40 dark:hover:bg-pink-900/60 dark:text-pink-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <span>🔊</span> Listen to Explanation
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold transition-all shadow-sm"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
