import React, { useState } from 'react';
import { CmsArticle, AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface CmsViewProps {
  currentAdmin: AdminUser;
}

const DEFAULT_ARTICLES: CmsArticle[] = [
  {
    id: 'art-faq-1',
    slug: 'faq',
    category: 'faq',
    title: 'Frequently Asked Questions (FAQ)',
    contentMarkdown: `### What is Sara AI?
Sara is an emotionally intelligent, conversational Indian female best friend AI powered by Google Gemini 2.5 Flash and Gemini 2.5 Pro.

### How does Voice Calling work?
Sara supports full real-time bidirectional audio streaming via WebSockets and Web Speech Synthesis.

### Is my private chat memory safe?
Yes. All memories and reminders are stored strictly within your personal encrypted user partition.`,
    version: '2.1.0',
    status: 'PUBLISHED',
    updatedAt: new Date().toISOString(),
    updatedBy: 'Nirbhay Sharma'
  },
  {
    id: 'art-privacy-2',
    slug: 'privacy-policy',
    category: 'privacy',
    title: 'Sara AI Privacy Policy',
    contentMarkdown: `### 1. Data Encryption
Your personal preferences, conversations, and custom memories are encrypted at rest using industry-standard AES-256 protocols.

### 2. Zero-Trust Access
Administrative operators do not possess unrestricted arbitrary access to user conversation text without explicit audit logging.`,
    version: '1.4.0',
    status: 'PUBLISHED',
    updatedAt: new Date().toISOString(),
    updatedBy: 'Nirbhay Sharma'
  },
  {
    id: 'art-changelog-3',
    slug: 'changelog',
    category: 'changelog',
    title: 'Sara AI Release Notes & Changelog',
    contentMarkdown: `### Version 2.5.0 (Latest Release)
- Added 35+ Luxury and 3D Hyper-visual themes
- Integrated Google Gemini 2.5 Pro reasoning
- Added Voice Synthesis pitch & rate customization
- Created Enterprise Admin OS Control Plane`,
    version: '2.5.0',
    status: 'PUBLISHED',
    updatedAt: new Date().toISOString(),
    updatedBy: 'Nirbhay Sharma'
  }
];

export const CmsView: React.FC<CmsViewProps> = ({ currentAdmin }) => {
  const [articles, setArticles] = useState<CmsArticle[]>(DEFAULT_ARTICLES);
  const [selectedArticle, setSelectedArticle] = useState<CmsArticle>(DEFAULT_ARTICLES[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSaveArticle = () => {
    setIsSaving(true);
    setArticles(prev =>
      prev.map(a =>
        a.id === selectedArticle.id
          ? {
              ...selectedArticle,
              updatedAt: new Date().toISOString(),
              updatedBy: currentAdmin.email
            }
          : a
      )
    );

    logAdminAction(
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      `Updated CMS Article: "${selectedArticle.title}"`,
      'CMS',
      `cmsArticles/${selectedArticle.id}`,
      'SUCCESS'
    );

    setIsSaving(false);
    setFeedback(`Article "${selectedArticle.title}" updated and published!`);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Content Management System (CMS)</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Maintain public knowledge base, FAQ articles, Privacy Policy, Terms of Service, and Version Release notes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {feedback}
            </div>
          )}
          <button
            onClick={handleSaveArticle}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">publish</span>
            <span>{isSaving ? 'Publishing...' : 'Save & Publish Article'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Article Selector List */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Pages & Documents</div>
          {articles.map(art => (
            <div
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                selectedArticle.id === art.id
                  ? 'bg-purple-950/40 border-purple-500 text-white shadow-md shadow-purple-500/10'
                  : 'bg-[#0F1424]/90 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate">{art.title}</span>
                <span className="text-[9px] font-mono text-pink-400">v{art.version}</span>
              </div>
              <div className="text-[10px] text-slate-500 uppercase mt-1">{art.category}</div>
            </div>
          ))}
        </div>

        {/* Markdown Editor & Preview */}
        <div className="lg:col-span-3 p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={selectedArticle.title}
              onChange={e => setSelectedArticle({ ...selectedArticle, title: e.target.value })}
              className="text-base font-black text-white bg-transparent border-b border-transparent focus:border-pink-500 focus:outline-none w-full"
            />
            <span className="text-xs font-mono text-slate-400">Slug: /{selectedArticle.slug}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              Markdown Body Content
            </label>
            <textarea
              rows={12}
              value={selectedArticle.contentMarkdown}
              onChange={e => setSelectedArticle({ ...selectedArticle, contentMarkdown: e.target.value })}
              className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
            <span>Last updated {new Date(selectedArticle.updatedAt).toLocaleString()}</span>
            <span>By {selectedArticle.updatedBy}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
