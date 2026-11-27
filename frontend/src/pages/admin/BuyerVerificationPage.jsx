import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  User,
  Building,
  AlertCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileCheck,
} from 'lucide-react';
import api from '../../services/api';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const BuyerVerificationPage = () => {
  const [buyers, setBuyers] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [inspectModal, setInspectModal] = useState(null);
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionType, setActionType] = useState('APPROVE');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  const fetchBuyers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/buyers', {
        params: { search, status: statusFilter, page, limit: 15 },
      });
      if (res.success) {
        setBuyers(res.data.buyers || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching buyer verification queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuyers();
  }, [search, statusFilter, page]);

  const handleVerify = async () => {
    if (!selectedBuyer) return;
    if (actionType === 'REJECT' && !actionRemarks.trim()) {
      setFeedback({ error: 'Rejection reason is mandatory when rejecting verification.', success: '' });
      return;
    }

    setSubmitting(true);
    setFeedback({ error: '', success: '' });

    try {
      const res = await api.put(`/admin/buyers/${selectedBuyer._id}/verify`, {
        action: actionType,
        remarks: actionRemarks,
      });

      if (res.success) {
        setFeedback({
          success: `Buyer ${selectedBuyer.businessName || selectedBuyer.userId?.name} successfully ${actionType === 'APPROVE' ? 'verified & approved' : actionType === 'SUSPEND' ? 'suspended' : 'rejected'}. Audit log updated.`,
          error: '',
        });
        setSelectedBuyer(null);
        setActionRemarks('');
        fetchBuyers();
      } else {
        setFeedback({ error: res.message || 'Action failed.', success: '' });
      }
    } catch (err) {
      setFeedback({ error: err.message || 'Server error updating verification.', success: '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-600" />
            Buyer Verification & Mandi Licenses ({pagination.total})
          </h1>
          <p className="text-xs text-slate-500">
            Verify GSTIN compliance, Mandi trading licenses, payment history, and approve authorized wholesale buyers.
          </p>
        </div>

        <button
          onClick={fetchBuyers}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {feedback.success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span className="font-semibold">{feedback.success}</span>
        </div>
      )}

      {feedback.error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center gap-2 shadow-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span className="font-semibold">{feedback.error}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search business name, GST, mobile, city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
          {['ALL', 'PENDING', 'VERIFIED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-lg transition-all ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Buyers Table */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Querying live buyer verification records...</p>
        </div>
      ) : buyers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400 space-y-2">
          <ShieldCheck className="w-10 h-10 text-amber-500 mx-auto opacity-70" />
          <p className="text-sm font-semibold text-slate-700">No buyer verification records found.</p>
          <p className="text-xs text-slate-500">Try adjusting your search criteria or filter state.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Business / Buyer</th>
                  <th className="p-4">Location & Type</th>
                  <th className="p-4">GST / Mandi License</th>
                  <th className="p-4">Trust & Reliability</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {buyers.map((b) => {
                  const status = b.verificationStatus || (b.userId?.isVerified ? 'VERIFIED' : 'PENDING');
                  return (
                    <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{b.businessName}</div>
                        <div className="text-[11px] text-slate-500">Contact: <strong>{b.userId?.name}</strong> ({b.userId?.mobile})</div>
                      </td>
                      <td className="p-4">
                        <div>{b.city}, {b.district}</div>
                        <span className="text-[10px] text-slate-500 font-bold block">{b.businessType} ({b.state})</span>
                      </td>
                      <td className="p-4">
                        <div className="font-mono font-bold text-slate-800">{b.gstNumber || 'Not Uploaded'}</div>
                        <span className="text-[10px] text-slate-500 font-mono block">Mandi: {b.mandiLicenseNumber || 'N/A'}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <TrustScoreBadge score={b.userId?.trustScore} size="sm" />
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {b.paymentReliabilityScore || 95}% Pay
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                            status === 'VERIFIED'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-800 border-rose-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setInspectModal(b)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-xl flex items-center gap-1 transition-all"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>

                          {status !== 'VERIFIED' && (
                            <button
                              onClick={() => {
                                setSelectedBuyer(b);
                                setActionType('APPROVE');
                                setActionRemarks('GST compliance and APMC Mandi business license verified.');
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-xl shadow-sm transition-all"
                            >
                              Approve
                            </button>
                          )}

                          {status !== 'REJECTED' && (
                            <button
                              onClick={() => {
                                setSelectedBuyer(b);
                                setActionType('REJECT');
                                setActionRemarks('');
                              }}
                              className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-bold text-[11px] rounded-xl transition-all"
                            >
                              Reject
                            </button>
                          )}

                          {status === 'VERIFIED' && (
                            <button
                              onClick={() => {
                                setSelectedBuyer(b);
                                setActionType('SUSPEND');
                                setActionRemarks('Buyer business account suspended pending compliance audit.');
                              }}
                              className="px-3 py-1.5 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold text-[11px] rounded-xl transition-all"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} records)</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detailed Inspection Modal */}
      {inspectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Buyer Enterprise Inspection: {inspectModal.businessName}
              </h3>
              <button onClick={() => setInspectModal(null)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl">
                <div>
                  <span className="text-slate-400 block">Owner / Signatory</span>
                  <strong className="text-slate-800">{inspectModal.userId?.name}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Mobile & Email</span>
                  <strong className="text-slate-800 font-mono">{inspectModal.userId?.mobile}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Trust Score</span>
                  <TrustScoreBadge score={inspectModal.userId?.trustScore} size="sm" />
                </div>
                <div>
                  <span className="text-slate-400 block">Payment Reliability</span>
                  <strong className="text-emerald-700 font-bold">{inspectModal.paymentReliabilityScore || 95}% On-Time</strong>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Business & Registration Profile</span>
                <div className="p-3 border border-slate-200 rounded-2xl space-y-1.5">
                  <div className="flex justify-between"><span>Business Type:</span><strong>{inspectModal.businessType}</strong></div>
                  <div className="flex justify-between"><span>GSTIN:</span><strong className="font-mono">{inspectModal.gstNumber || 'Not Provided'}</strong></div>
                  <div className="flex justify-between"><span>Mandi License:</span><strong className="font-mono">{inspectModal.mandiLicenseNumber || 'Not Provided'}</strong></div>
                  <div className="flex justify-between"><span>Address:</span><strong>{inspectModal.businessAddress}, {inspectModal.city}</strong></div>
                  <div className="flex justify-between"><span>Service Radius:</span><strong>{inspectModal.serviceRadiusKm || 250} km</strong></div>
                  <div className="flex justify-between"><span>Total Purchases:</span><strong>₹{(inspectModal.totalPurchasesAmount || 0).toLocaleString('en-IN')}</strong></div>
                </div>
              </div>

              {inspectModal.verificationRemarks && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl">
                  <span className="font-bold text-amber-900 block">Previous Audit Remarks:</span>
                  <p className="text-amber-800 mt-0.5">{inspectModal.verificationRemarks}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectModal(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation & Rejection Modal with Reason */}
      {selectedBuyer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base">
              {actionType === 'APPROVE'
                ? 'Approve Buyer Business Account'
                : actionType === 'SUSPEND'
                ? 'Suspend Buyer Business Account'
                : 'Reject Buyer Verification'}
            </h3>

            <p className="text-xs text-slate-500">
              Business: <strong>{selectedBuyer.businessName}</strong> ({selectedBuyer.userId?.mobile}) • GST: {selectedBuyer.gstNumber || 'N/A'}
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {actionType === 'REJECT' ? 'Mandatory Rejection Reason *' : 'Administrative Audit Remarks'}
              </label>
              <textarea
                value={actionRemarks}
                onChange={(e) => setActionRemarks(e.target.value)}
                rows={3}
                required={actionType === 'REJECT'}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder={
                  actionType === 'REJECT'
                    ? 'State specific discrepancy (e.g. Invalid GST format, expired Mandi license)...'
                    : 'Enter audit remarks...'
                }
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedBuyer(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleVerify}
                disabled={submitting}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow ${
                  actionType === 'APPROVE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : actionType === 'SUSPEND'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {submitting ? 'Updating...' : `Confirm ${actionType}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuyerVerificationPage;
