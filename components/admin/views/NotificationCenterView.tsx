import React, { useState } from 'react';
import { SystemNotification, AdminUser } from '../../../types/admin';
import { createNotification } from '../../../utils/adminService';

interface NotificationCenterViewProps {
  notifications: SystemNotification[];
  currentAdmin: AdminUser;
  onRefresh: () => void;
}

export const NotificationCenterView: React.FC<NotificationCenterViewProps> = ({
  notifications,
  currentAdmin,
  onRefresh
}) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<SystemNotification['type']>('in_app');
  const [targetAudience, setTargetAudience] = useState<SystemNotification['targetAudience']>('ALL');
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setIsSending(true);
    await createNotification(
      {
        title: title.trim(),
        message: message.trim(),
        type,
        targetAudience,
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        createdBy: currentAdmin.email
      },
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role
    );
    setIsSending(false);
    setTitle('');
    setMessage('');
    setFeedback('Notification broadcast sent to all active devices!');
    setTimeout(() => setFeedback(null), 3000);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Notification Center & Broadcasts</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Deliver in-app toast notices, maintenance updates, and targeted promotional messages to Sara users.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            {feedback}
          </div>
        )}
      </div>

      {/* Broadcast Composer */}
      <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <span className="material-symbols-outlined text-pink-400 text-base">send</span>
          <span>Compose Realtime Broadcast</span>
        </h2>

        <form onSubmit={handleSendBroadcast} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 mb-1">Notification Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="E.g., Special Weekend Voice Bonus!"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Target Audience</label>
              <select
                value={targetAudience}
                onChange={e => setTargetAudience(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
              >
                <option value="ALL">All Users</option>
                <option value="FREE">Free Tier Only</option>
                <option value="PRO">Pro Tier Only</option>
                <option value="VIP_MAX">VIP Max Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Message Content</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write your broadcast announcement..."
              className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white leading-relaxed focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSending}
              className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">campaign</span>
              <span>{isSending ? 'Transmitting...' : 'Send Broadcast Now'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Broadcast History Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-xs text-white uppercase tracking-wider">
          Broadcast History
        </div>
        <div className="divide-y divide-slate-800/60">
          {notifications.map(notif => (
            <div key={notif.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-xs">{notif.title}</h3>
                  <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-pink-500/20 text-pink-300 border border-pink-500/40">
                    {notif.targetAudience}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{notif.message}</p>
              </div>

              <div className="text-right text-[10px] text-slate-500 shrink-0">
                <div>Published {new Date(notif.createdAt).toLocaleDateString()}</div>
                <div>by {notif.createdBy}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
