import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Clock,
  Filter,
  Search,
  User,
  Phone,
  ShieldAlert,
  RefreshCw,
  X,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [newStatus, setNewStatus] = useState('RESOLVED');
  const [resolving, setResolving] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getComplaints();
      if (res.success) {
        setComplaints(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleResolve = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setResolving(true);

    try {
      const res = await adminApi.resolveComplaint(selectedTicket._id, {
        status: newStatus,
        resolutionSummary: resolutionNote,
      });

      if (res.success) {
        setSelectedTicket(null);
        setResolutionNote('');
        fetchComplaints();
      }
    } catch (err) {
      alert(err.message || 'Failed to resolve ticket.');
    } finally {
      setResolving(false);
    }
  };

  const filtered = complaints.filter((c) => {
    const matchesSearch =
      !search ||
      c.ticketNumber?.toLowerCase().includes(search.toLowerCase()) ||
      c.subject?.toLowerCase().includes(search.toLowerCase()) ||
      c.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
            Dispute Resolution & Grievance Redressal Center
          </h1>
          <p className="text-xs text-slate-500">
            Mediate disputes between farmers, buyers, and logistics providers to maintain high platform trust indices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchComplaints}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Filed Tickets</span>
          <div className="text-2xl font-black text-slate-900">{complaints.length}</div>
          <span className="text-[10px] text-slate-400">All registered grievance dockets</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Active & Under Investigation</span>
          <div className="text-2xl font-black text-rose-600">
            {complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length}
          </div>
          <span className="text-[10px] text-rose-600 font-bold">Action required by Admin</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Successfully Resolved</span>
          <div className="text-2xl font-black text-emerald-700">
            {complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">100% resolution tracking</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search ticket #, subject, user, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {['ALL', 'OPEN', 'UNDER_REVIEW', 'INVESTIGATION', 'RESOLVED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Loading dispute center...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">No grievance tickets found.</div>
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => (
              <div
                key={c._id}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100/60 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                      #{c.ticketNumber || `TKT-${c._id.substring(0, 8)}`}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                      {c.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        c.status === 'RESOLVED' || c.status === 'CLOSED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{c.subject}</h4>
                  <p className="text-slate-600 max-w-2xl leading-relaxed">{c.description}</p>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Filed by: <strong className="text-slate-700">{c.userId?.name}</strong> ({c.userId?.role}) • Mobile: {c.userId?.mobile} • Date: {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  {c.resolutionSummary && (
                    <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 font-medium">
                      <strong>Admin Resolution Summary:</strong> {c.resolutionSummary}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    setSelectedTicket(c);
                    setResolutionNote(c.resolutionSummary || '');
                    setNewStatus(c.status || 'RESOLVED');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-amber-600 text-white font-bold text-xs whitespace-nowrap self-start md:self-auto transition-all shadow"
                >
                  Manage Ticket →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolution Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                Resolve Grievance #{selectedTicket.ticketNumber || selectedTicket._id.substring(0, 8)}
              </h3>
              <button onClick={() => setSelectedTicket(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-700">
              <div className="font-bold text-slate-900">{selectedTicket.subject}</div>
              <p className="text-slate-600 text-[11px]">{selectedTicket.description}</p>
            </div>

            <form onSubmit={handleResolve} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Set Ticket Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                >
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="INVESTIGATION">INVESTIGATION</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Resolution Summary Note (Required)</label>
                <textarea
                  rows="3"
                  required
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Explain mediation outcome, escrow refund, or logistics re-routing..."
                  className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow"
                >
                  {resolving ? 'Saving...' : 'Confirm Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintsPage;
