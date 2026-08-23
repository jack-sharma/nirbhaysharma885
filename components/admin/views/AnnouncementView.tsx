import React, { useState } from 'react';
import { AppAnnouncement, AdminUser } from '../../../types/admin';
import { logAdminAction } from '../../../utils/adminService';

interface AnnouncementViewProps {
  currentAdmin: AdminUser;
}

export const AnnouncementView: React.FC<AnnouncementViewProps> = ({ currentAdmin }) => {
  const [announcements, setAnnouncements] = useState<AppAnnouncement[]>([
    {
      id: 'ann-1',
      title: '🌟 Meet Sara 2.0 with Gemini 2.5 Live Voice!',
      content: 'Experience ultra-expressive real-time speech and 35+ brand new luxury themes.',
      type: 'banner',
      bannerBgGradient: 'from-pink-500 to-purple-600',
      priority: 'high',
      isActive: true,
      startsAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 86400000 * 30).toISOString(),
      dismissible: true,
      createdAt: new Date().toISOString(),
      createdBy: 'Nirbhay Sharma'
    }
  ]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<AppAnnouncement['priority']>('medium');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newAnn: AppAnnouncement = {
      id: 'ann-' + Date.now(),
      title: title.trim(),
      content: content.trim(),
      type: 'banner',
      bannerBgGradient: 'from-purple-600 to-indigo-600',
      priority,
      isActive: true,
      startsAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 86400000 * 14).toISOString(),
      dismissible: true,
      createdAt: new Date().toISOString(),
      createdBy: currentAdmin.email
    };

    setAnnouncements([newAnn, ...announcements]);
    setTitle('');
    setContent('');
    logAdminAction(
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role,
      `Published Announcement Banner: "${newAnn.title}"`,
      'CMS',
      `announcements/${newAnn.id}`,
      'SUCCESS'
    );
    setFeedback('Banner announcement published live!');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleToggleActive = (id: string) => {
    setAnnouncements(prev =>
      prev.map(a => (a.id === id ? { ...a, isActive: !a.isActive } : a))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Announcements & Top Banners</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Display responsive dismissible banners, critical maintenance warnings, and promotional ribbons on the user chat screen.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            {feedback}
          </div>
        )}
      </div>

      {/* Banner Composer */}
      <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-400 text-base">campaign</span>
          <span>Create Live Banner Alert</span>
        </h2>

        <form onSubmit={handleCreateAnnouncement} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 mb-1">Banner Headline</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="E.g., ⚡ Server Upgrade Notice..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              >
                <option value="low">Low (Info)</option>
                <option value="medium">Medium (Promotion)</option>
                <option value="high">High (Announcement)</option>
                <option value="critical">Critical (Maintenance)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Detailed Banner Text</label>
            <textarea
              required
              rows={2}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Enter message text shown to users..."
              className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-xs shadow-lg shadow-amber-500/25 hover:opacity-95 transition-all cursor-pointer"
            >
              Publish Banner Alert
            </button>
          </div>
        </form>
      </div>

      {/* Active Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {announcements.map(ann => (
          <div
            key={ann.id}
            className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {ann.priority} Priority
                </span>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                  ann.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500'
                }`}>
                  {ann.isActive ? 'LIVE' : 'PAUSED'}
                </span>
              </div>

              <h3 className="text-sm font-black text-white">{ann.title}</h3>
              <p className="text-xs text-slate-400">{ann.content}</p>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">By {ann.createdBy}</span>
              <button
                onClick={() => handleToggleActive(ann.id)}
                className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700"
              >
                {ann.isActive ? 'Pause' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
