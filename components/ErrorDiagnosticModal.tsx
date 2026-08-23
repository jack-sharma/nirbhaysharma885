import React, { useState } from 'react';
import { DiagnosticItem } from '../types';
import { generateDiagnosticReport, generateSingleErrorText } from '../utils/diagnostics';
import { speakUniversal } from '../utils/universalTTS';

interface ErrorDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  errors: DiagnosticItem[];
  onRecheck: () => void;
  onOpenApiSettings: () => void;
  onRequestMic: () => void;
  onEnableNotifications: () => void;
  onClearErrors: () => void;
}

export const ErrorDiagnosticModal: React.FC<ErrorDiagnosticModalProps> = ({
  isOpen,
  onClose,
  errors,
  onRecheck,
  onOpenApiSettings,
  onRequestMic,
  onEnableNotifications,
  onClearErrors,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedSingleId, setCopiedSingleId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

  if (!isOpen) return null;

  const criticalCount = errors.filter(e => e.severity === 'critical').length;
  const warningCount = errors.filter(e => e.severity === 'warning').length;

  const filteredErrors = errors.filter(e => {
    if (filter === 'critical') return e.severity === 'critical';
    if (filter === 'warning') return e.severity === 'warning';
    return true;
  });

  const handleCopyAll = () => {
    const report = generateDiagnosticReport(errors);
    navigator.clipboard.writeText(report).then(() => {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    });
  };

  const handleCopySingle = (item: DiagnosticItem) => {
    const text = generateSingleErrorText(item);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedSingleId(item.id || item.code);
      setTimeout(() => setCopiedSingleId(null), 2500);
    });
  };

  const handleAction = (item: DiagnosticItem) => {
    if (item.actionType === 'open_settings_api') {
      onClose();
      onOpenApiSettings();
    } else if (item.actionType === 'request_mic') {
      onRequestMic();
    } else if (item.actionType === 'enable_notifications') {
      onEnableNotifications();
    } else if (item.actionType === 'test_tts') {
      speakUniversal("Namaste! Universal speech synthesis audio test successful. Sara is ready on your device!");
    } else if (item.actionType === 'check_network' || item.actionType === 'refresh_page') {
      onRecheck();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-pink-950/50 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white/95 border border-pink-200 rounded-[2rem] w-full max-w-2xl max-h-[90vh] shadow-2xl overflow-hidden animate-scale-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500/15 via-pink-500/15 to-indigo-500/15 px-6 py-5 border-b border-pink-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-500 text-white flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-2xl">error_outline</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-gray-900 font-extrabold text-lg">System Diagnostics & Error Inspector</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-black uppercase ${
                  errors.length === 0 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : criticalCount > 0 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {errors.length === 0 ? 'All Clear' : `${errors.length} ${errors.length === 1 ? 'Issue' : 'Issues'}`}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">Detailed error breakdown and 1-click copy & resolution guide</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white border border-pink-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        {/* Filter bar & Action Buttons (Copy All & Recheck) */}
        <div className="flex flex-wrap items-center justify-between px-6 py-3 bg-pink-50/40 border-b border-pink-100 gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'all' 
                  ? 'bg-gray-900 text-white shadow-xs' 
                  : 'bg-white text-gray-600 hover:bg-pink-100 border border-pink-100'
              }`}
            >
              All ({errors.length})
            </button>
            <button
              onClick={() => setFilter('critical')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'critical' 
                  ? 'bg-red-600 text-white shadow-xs' 
                  : 'bg-white text-red-600 hover:bg-red-50 border border-red-100'
              }`}
            >
              Critical ({criticalCount})
            </button>
            <button
              onClick={() => setFilter('warning')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'warning' 
                  ? 'bg-amber-600 text-white shadow-xs' 
                  : 'bg-white text-amber-600 hover:bg-amber-50 border border-amber-100'
              }`}
            >
              Warnings ({warningCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Copy All Errors Button */}
            <button
              onClick={handleCopyAll}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border shadow-2xs ${
                copiedAll
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white hover:bg-pink-50 text-pink-700 border-pink-200'
              }`}
              title="Copy all system diagnostic errors and resolution steps"
            >
              <span className="material-symbols-outlined text-sm">
                {copiedAll ? 'done_all' : 'copy_all'}
              </span>
              <span>{copiedAll ? 'Copied All Errors!' : `Copy All (${errors.length})`}</span>
            </button>

            {/* Recheck Now Button */}
            <button
              onClick={onRecheck}
              className="px-3.5 py-1.5 bg-primary hover:bg-pink-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
              title="Run live diagnostic tests again"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
              Recheck Now
            </button>
          </div>
        </div>

        {/* Error Items List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 max-h-[58vh]">
          {filteredErrors.length === 0 ? (
            <div className="py-12 px-4 text-center bg-emerald-50/50 rounded-2xl border border-emerald-100">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="material-symbols-outlined text-3xl">check_circle</span>
              </div>
              <h4 className="text-base font-bold text-emerald-900 mb-1">0 Errors Detected! All Systems Operational</h4>
              <p className="text-xs text-emerald-700 max-w-md mx-auto leading-relaxed">
                Microphone permissions, audio context, speech synthesis, and network endpoints are ready. You can initiate a call with Sara anytime!
              </p>
            </div>
          ) : (
            filteredErrors.map((err, idx) => {
              const isThisCopied = copiedSingleId === (err.id || err.code);

              return (
                <div 
                  key={err.id || idx}
                  className={`p-5 rounded-2xl border transition-all relative ${
                    err.severity === 'critical' 
                      ? 'bg-red-50/40 border-red-200 shadow-sm' 
                      : 'bg-amber-50/40 border-amber-200 shadow-sm'
                  }`}
                >
                  {/* Top Bar: Error Code, Category, Timestamp, and Single Item Copy Button */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black uppercase tracking-wider ${
                        err.severity === 'critical' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                      }`}>
                        {err.code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-white border border-pink-200 text-gray-700 text-[11px] font-bold">
                        {err.kindOfError}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Individual Copy Error Button for this single item */}
                      <button
                        onClick={() => handleCopySingle(err)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer border shadow-2xs ${
                          isThisCopied
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200 hover:border-pink-300'
                        }`}
                        title="Copy this single error details"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {isThisCopied ? 'done' : 'content_copy'}
                        </span>
                        <span>{isThisCopied ? 'Copied!' : 'Copy Error'}</span>
                      </button>

                      <span className="text-[10px] text-gray-400 font-mono hidden sm:inline">
                        {new Date(err.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  {/* 1. Which Error It Is */}
                  <div className="mb-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block mb-0.5">
                      1. Which Error It Is
                    </span>
                    <h4 className="text-sm font-extrabold text-gray-900 leading-snug">
                      {err.whichError}
                    </h4>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      {err.description}
                    </p>
                  </div>

                  {/* 2. What Kind of Error It Is */}
                  <div className="mb-3 bg-white/70 p-3 rounded-xl border border-pink-100/60">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-600 block mb-1">
                      2. What Kind of Error It Is
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
                      <span className="material-symbols-outlined text-pink-500 text-base">category</span>
                      Category: <strong className="font-bold text-gray-900">{err.kindOfError}</strong>
                      <span className="text-gray-400 text-[11px]">({err.severity === 'critical' ? 'Blocks real-time calling' : 'Optional feature warning'})</span>
                    </div>
                  </div>

                  {/* 3. How to Fix It */}
                  <div className="mb-3 bg-white/80 p-3 rounded-xl border border-pink-100">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 block mb-1">
                      3. How to Fix It (Guidance)
                    </span>
                    <p className="text-xs text-gray-700 leading-relaxed font-medium">
                      {err.howToFix}
                    </p>
                  </div>

                  {/* 4. How to Resolve It (Actionable Steps, Copy Item & Action Buttons) */}
                  <div className="bg-white p-3.5 rounded-xl border border-pink-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 block mb-1">
                        4. How to Resolve It (Step-by-Step)
                      </span>
                      <div className="text-xs text-gray-800 whitespace-pre-line font-medium leading-relaxed">
                        {err.howToResolve}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-stretch sm:self-auto">
                      {/* Button to copy this item */}
                      <button
                        onClick={() => handleCopySingle(err)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                          isThisCopied
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                        }`}
                        title="Copy error details to clipboard"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {isThisCopied ? 'check' : 'content_copy'}
                        </span>
                        <span>{isThisCopied ? 'Copied' : 'Copy'}</span>
                      </button>

                      {err.actionType && (
                        <button
                          onClick={() => handleAction(err)}
                          className="px-4 py-2 bg-gradient-to-r from-primary to-call-pink hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">build</span>
                          {err.actionLabel || 'Resolve Now'}
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/80 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAll}
              className="text-xs text-pink-600 hover:text-pink-800 font-bold transition-colors flex items-center gap-1 cursor-pointer"
              title="Copy entire error report"
            >
              <span className="material-symbols-outlined text-sm">copy_all</span>
              {copiedAll ? 'Copied All to Clipboard!' : 'Copy All Errors'}
            </button>
            <span className="text-gray-300">|</span>
            <button
              onClick={onClearErrors}
              className="text-xs text-gray-500 hover:text-red-600 font-bold transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">clear_all</span>
              Clear Dismissed Errors
            </button>
          </div>
          
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Close Diagnostics
          </button>
        </div>

      </div>
    </div>
  );
};

