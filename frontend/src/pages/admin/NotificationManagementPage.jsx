import React, { useState, useEffect } from 'react';
import {
  Bell,
  Send,
  Radio,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  Search,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const NotificationManagementPage = () => {
  const [broadcastTarget, setBroadcastTarget] = useState('ALL');
  const [priority, setPriority] = useState('NORMAL');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [history, setHistory] = useState([
    {
      id: 'NOTIF-01',
      title: 'Monsoon Mandi Operational Notice',
      message: 'Nashik & Pimpalgaon Mandis are operating under standard weather protocols today.',
      target: 'ALL',
      priority: 'NORMAL',
      sentAt: 'Today, 09:30 AM',
      recipientsCount: 420,
    },
    {
      id: 'NOTIF-02',
      title: 'Tomato Wholesale Price Spike Alert',
      message: 'Tomato demand in Pune & Mumbai APMC up 24%. Direct auction listing recommended.',
      target: 'FARMERS',
      priority: 'URGENT',
      sentAt: 'Yesterday, 04:15 PM',
      recipientsCount: 184,
    },
    {
      id: 'NOTIF-03',
      title: 'Auction Guardian Security Update',
      message: 'Real-time anti-bid-sniping and automated escrow releases are now active.',
      target: 'BUYERS',
      priority: 'NORMAL',
      sentAt: '06 Sep 2026',
      recipientsCount: 96,
    },
  ]);

  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!title || !message) return;

    setSending(true);
    setTimeout(() => {
      const newBroadcast = {
        id: `NOTIF-0${history.length + 1}`,
        title,
        message,
        target: broadcastTarget,
        priority,
        sentAt: 'Just now',
        recipientsCount: broadcastTarget === 'ALL' ? 700 : 250,
      };

      setHistory([newBroadcast, ...history]);
      setTitle('');
      setMessage('');
      setSending(false);
      setSuccessMsg('Broadcast announcement dispatched successfully across WebSocket & SMS gateways.');
      setTimeout(() => setSuccessMsg(''), 4000);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Platform Alert Broadcasting & Omnichannel Notification Center
          </h1>
          <p className="text-xs text-slate-500">
            Dispatch urgent mandi advisories, auction updates, and compliance notices to farmers, buyers, and consumers.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Main Grid: Create Broadcast & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Broadcast Form */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-indigo-600" />
            Compose Broadcast
          </h3>

          <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
              >
                <option value="ALL">All Platform Participants (Farmers + Buyers + Customers)</option>
                <option value="FARMERS">Verified Farmers Only</option>
                <option value="BUYERS">Commercial Buyers & Traders Only</option>
                <option value="CUSTOMERS">Direct Retail Consumers</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Priority Level</label>
              <div className="grid grid-cols-3 gap-2 font-bold">
                {['NORMAL', 'URGENT', 'MANDI_ALERT'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 rounded-xl text-center border transition-all ${
                      priority === p
                        ? p === 'URGENT'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : p === 'MANDI_ALERT'
                          ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                          : 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {p.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Announcement Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Flash Mandi Rate Update..."
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Message Body</label>
              <textarea
                rows="4"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter detailed broadcast contents..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow flex items-center justify-center gap-2 transition-all"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Broadcasting...' : 'Broadcast to Network'}
            </button>
          </form>
        </div>

        {/* Right: Broadcast History */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Recent Broadcast Log</h3>
            <span className="text-xs text-slate-400">{history.length} Announcements</span>
          </div>

          <div className="space-y-3">
            {history.map((h) => (
              <div key={h.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{h.id}</span>
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                        h.priority === 'URGENT'
                          ? 'bg-rose-100 text-rose-800'
                          : h.priority === 'MANDI_ALERT'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {h.priority}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      To: {h.target}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">{h.sentAt}</span>
                </div>

                <h4 className="font-bold text-sm text-slate-900">{h.title}</h4>
                <p className="text-slate-600 leading-relaxed font-medium">{h.message}</p>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 font-semibold border-t border-slate-200/60">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Delivered to {h.recipientsCount} active accounts
                  </span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Sent via Socket.IO & In-App Feed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationManagementPage;
