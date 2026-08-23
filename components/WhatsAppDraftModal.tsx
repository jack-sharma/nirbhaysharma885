import React, { useState } from 'react';
import { APP_CONFIG } from '../utils/config';

interface WhatsAppDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContact?: string;
  initialMessage?: string;
  onSentConfirmation?: () => void;
}

export const WhatsAppDraftModal: React.FC<WhatsAppDraftModalProps> = ({
  isOpen,
  onClose,
  initialContact = '',
  initialMessage = '',
  onSentConfirmation
}) => {
  const [contact, setContact] = useState(initialContact);
  const [message, setMessage] = useState(initialMessage);

  if (!isOpen) return null;

  const waUrl = APP_CONFIG.getWhatsAppUrl(contact.trim() ? contact.trim() : undefined, message.trim());

  const handleOpenWhatsApp = () => {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (onSentConfirmation) onSentConfirmation();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/40 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl">
              💬
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider bg-white/25 px-2 py-0.5 rounded-full">
                WhatsApp Assistant
              </span>
              <h2 className="text-base font-bold">Prepare WhatsApp Message</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Recipient Phone / Contact (Optional)
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. +919876543210 (or leave blank to choose in WhatsApp)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Message Text
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
            🔒 <strong>Safe & Authorized Integration</strong>: Clicking "Open in WhatsApp" will safely launch official WhatsApp Web/App with your message drafted. You retain 100% control to confirm and send.
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 p-4 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleOpenWhatsApp}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all"
          >
            <span>🚀</span> Open in WhatsApp
          </button>
        </div>

      </div>
    </div>
  );
};
