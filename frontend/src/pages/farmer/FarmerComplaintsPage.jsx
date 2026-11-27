import React, { useState, useEffect } from 'react';
import { AlertTriangle, PlusCircle, CheckCircle2, Clock, Send } from 'lucide-react';
import api from '../../services/api';

const FarmerComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: 'Payment Issue',
    subject: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ error: '', success: '' });

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints/my');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ error: '', success: '' });

    try {
      const res = await api.post('/complaints', formData);
      if (res.success) {
        setMsg({ success: 'Grievance ticket created successfully! Our admin team has been notified.', error: '' });
        setFormData({ category: 'Payment Issue', subject: '', description: '' });
        setShowForm(false);
        fetchComplaints();
      }
    } catch (err) {
      setMsg({ error: err.message || 'Failed to file complaint.', success: '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
            Farmer Grievance & Dispute Redressal
          </h1>
          <p className="text-xs text-slate-500">
            Submit issues regarding payments, produce transport, or trader disputes for fast admin resolution.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : '+ File Grievance Ticket'}</span>
        </button>
      </div>

      {msg.success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{msg.success}</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-fade-in">
          <h3 className="font-bold text-sm text-slate-900">New Dispute Ticket Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issue Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option>Payment Issue</option>
                <option>Product Quality</option>
                <option>Quantity Issue</option>
                <option>Delivery Issue</option>
                <option>Trader Issue</option>
                <option>Bidding Issue</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Brief summary of dispute"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Explanation</label>
            <textarea
              rows="3"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide order number, date, vehicle number, or transaction details..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : 'Submit Grievance Ticket'}</span>
          </button>
        </form>
      )}

      {/* Ticket List */}
      <div className="space-y-3">
        {complaints.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
            No grievance tickets filed. All transactions running smoothly.
          </div>
        ) : (
          complaints.map((c) => (
            <div key={c._id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-800">#{c.ticketNumber}</span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    c.status === 'RESOLVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">{c.subject}</h4>
              <p className="text-xs text-slate-600">{c.description}</p>
              {c.resolutionSummary && (
                <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium">
                  <strong>Admin Resolution:</strong> {c.resolutionSummary}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FarmerComplaintsPage;
