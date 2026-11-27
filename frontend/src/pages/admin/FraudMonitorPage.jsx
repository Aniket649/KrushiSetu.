import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Activity,
  User,
  Gavel,
  RefreshCw,
  Search,
  CheckCircle2,
  Check,
  Lock,
} from 'lucide-react';
import api from '../../services/api';

const FraudMonitorPage = () => {
  const [riskData, setRiskData] = useState({ summary: {}, alerts: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionModal, setActionModal] = useState({ open: false, alert: null, action: 'MARK_REVIEWED', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/admin/risk-monitor');
      if (res.success) {
        setRiskData(res.data || { summary: {}, alerts: [] });
      }
    } catch (err) {
      console.error('Error fetching risk alerts:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  const handleActionSubmit = async () => {
    if (!actionModal.alert) return;
    setSubmitting(true);
    setFeedback({ error: '', success: '' });

    try {
      const res = await api.put(`/admin/risk-monitor/${actionModal.alert._id}/action`, {
        action: actionModal.action,
        notes: actionModal.notes,
      });

      if (res.success) {
        setFeedback({
          success: `Risk record action '${actionModal.action.replace('_', ' ')}' successfully processed and logged to audit trail.`,
          error: '',
        });
        setActionModal({ open: false, alert: null, action: 'MARK_REVIEWED', notes: '' });
        fetchAlerts();
      }
    } catch (err) {
      setFeedback({ error: err.message || 'Action failed.', success: '' });
    } finally {
      setSubmitting(false);
    }
  };

  const alerts = riskData.alerts || [];
  const highRiskCount = riskData.summary?.highRiskCount || 0;
  const warningCount = riskData.summary?.warningCount || 0;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-600" />
            Auction Guardian — Suspicious Bidding & Risk Center
          </h1>
          <p className="text-xs text-slate-500">
            Real-time algorithmic surveillance for rapid sniping spikes, abnormal jump surges, and behavioral risk signals.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Live Surveillance</span>
        </button>
      </div>

      {feedback.success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span className="font-semibold">{feedback.success}</span>
        </div>
      )}

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>High Risk Auction Signals</span>
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600">{highRiskCount}</div>
          <span className="text-[10px] text-rose-600 font-bold">Requires Immediate Review</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Behavioral Integrity Warnings</span>
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600">{warningCount}</div>
          <span className="text-[10px] text-amber-600 font-bold">Under Continuous Surveillance</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Surveillance Engine Status</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">ACTIVE</div>
          <span className="text-[10px] text-slate-400 font-semibold">Zero-Tolerance Bidding Integrity</span>
        </div>
      </div>

      {/* Alert Feed */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Activity className="w-5 h-5 text-rose-600" />
          Auction Guardian Anomaly Stream ({alerts.length} Detected Signals)
        </h3>

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-semibold">Loading risk anomaly stream...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-70" />
            <h4 className="font-bold text-sm text-slate-800">All Auctions Verified Safe</h4>
            <p className="text-xs text-slate-500">No suspicious bidding signals or collusion anomalies detected.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((al) => {
              const riskScore = al.details?.riskScore || (al.details?.severity === 'CRITICAL' ? 85 : 45);
              const isCritical = riskScore >= 60 || al.details?.severity === 'CRITICAL';
              const isReviewed = al.details?.adminReviewed;

              return (
                <div
                  key={al._id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isCritical
                      ? 'bg-rose-50/70 border-rose-200'
                      : 'bg-amber-50/50 border-amber-200'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          isCritical
                            ? 'bg-rose-200 text-rose-900'
                            : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        {isCritical ? 'HIGH RISK SIGNAL' : 'RISK SIGNAL'} (Score: {riskScore}/100)
                      </span>
                      {isReviewed && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Reviewed: {al.details?.reviewAction}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-bold text-slate-900">
                      Signal: {al.details?.reason || al.details?.flags?.join(', ') || 'Suspicious bidding pattern detected.'}
                    </div>

                    <p className="text-xs text-slate-600">
                      Buyer: <strong>{al.userId?.name || al.details?.traderName || 'Bidder'}</strong> ({al.userId?.mobile || 'N/A'}) • Role: {al.userRole}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                      <span>Produce Lot: <strong>{al.details?.productTitle || 'Crop Lot'}</strong></span>
                      <span>•</span>
                      <span>Bid Amount: <strong>₹{al.details?.bidAmount}</strong></span>
                      <span>•</span>
                      <span className="font-mono">IP: {al.ipAddress || '127.0.0.1'}</span>
                    </div>

                    {al.details?.reviewNotes && (
                      <div className="text-[11px] text-slate-700 bg-white/80 p-2 rounded-lg border border-slate-200 mt-1">
                        <strong>Admin Audit Note:</strong> {al.details.reviewNotes}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col md:items-end gap-2 shrink-0">
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(al.timestamp).toLocaleString()}
                    </span>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setActionModal({ open: true, alert: al, action: 'MARK_REVIEWED', notes: '' })}
                        className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl font-bold text-[11px] shadow-sm"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        onClick={() => setActionModal({ open: true, alert: al, action: 'ESCALATE', notes: '' })}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-[11px] shadow-sm"
                      >
                        Escalate
                      </button>
                      <button
                        onClick={() => setActionModal({ open: true, alert: al, action: 'RESTRICT_BUYER', notes: '' })}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-[11px] shadow-sm"
                      >
                        Restrict Buyer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Modal */}
      {actionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base">
              Take Action on Risk Signal: {actionModal.action.replace('_', ' ')}
            </h3>

            <p className="text-xs text-slate-500 leading-relaxed">
              Target Buyer: <strong>{actionModal.alert?.userId?.name || actionModal.alert?.details?.traderName}</strong>
              {actionModal.action === 'RESTRICT_BUYER' && (
                <span className="text-rose-600 font-bold block mt-1">
                  Warning: Restricting will immediately suspend the buyer's bidding privileges.
                </span>
              )}
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Administrative Action Notes</label>
              <textarea
                value={actionModal.notes}
                onChange={(e) => setActionModal({ ...actionModal, notes: e.target.value })}
                rows={3}
                placeholder="Explain the review outcome or justification..."
                className="w-full p-3 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModal({ open: false, alert: null, action: 'MARK_REVIEWED', notes: '' })}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleActionSubmit}
                disabled={submitting}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow"
              >
                {submitting ? 'Saving...' : 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudMonitorPage;
