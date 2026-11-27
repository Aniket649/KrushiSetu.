import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Power,
  AlertCircle,
  CheckCircle2,
  Eye,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import { useAuth } from '../../context/AuthContext';

const UserManagementPage = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [togglingId, setTogglingId] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [userDetailsModal, setUserDetailsModal] = useState(null);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (roleFilter !== 'All') params.role = roleFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      const res = await api.get('/admin/users', { params });
      if (res.success) {
        setUsers(res.data.users || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter, searchTerm, page]);

  const handleToggleStatus = async () => {
    if (!confirmModal) return;
    const targetUser = confirmModal;
    setTogglingId(targetUser._id);
    setConfirmModal(null);
    setFeedback({ error: '', success: '' });

    try {
      const res = await api.put(`/admin/users/${targetUser._id}/toggle-status`);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUser._id ? { ...u, isActive: res.data.isActive } : u))
        );
        setFeedback({
          success: `User ${targetUser.name} (${targetUser.role}) account has been ${res.data.isActive ? 'activated' : 'suspended'}. Audit log created.`,
          error: '',
        });
      }
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to toggle user status.', success: '' });
    } finally {
      setTogglingId(null);
    }
  };

  const handleInspectUser = async (u) => {
    try {
      const res = await api.get(`/admin/users/${u._id}`);
      if (res.success) {
        setUserDetailsModal(res.data);
      }
    } catch (err) {
      console.error('Error fetching user details:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Platform User Governance & RBAC Control ({pagination.total})
          </h1>
          <p className="text-xs text-slate-500">
            Search, moderate, inspect activity, and manage permissions for all Farmers, Buyers, Customers, and Administrators.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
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

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by user name, mobile, email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-bold outline-none"
          >
            <option value="All">All Roles</option>
            <option value="FARMER">Farmers</option>
            <option value="BUYER">Buyers & Traders</option>
            <option value="CUSTOMER">Customers</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-bold outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Suspended Only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-semibold">Loading platform users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">No users found matching query.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Mobile</th>
                  <th className="p-4">Trust Score</th>
                  <th className="p-4">KYC Status</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {users.map((u) => {
                  const isSelf = (currentAdmin?.id || currentAdmin?._id) === u._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block text-sm">
                              {u.name} {isSelf && <span className="text-[10px] text-purple-700 font-black">(You)</span>}
                            </span>
                            <span className="text-[10px] text-slate-400">{u.email || 'No email provided'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-800'
                              : u.role === 'FARMER'
                              ? 'bg-emerald-100 text-emerald-800'
                              : u.role === 'BUYER' || u.role === 'TRADER'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-semibold">{u.mobile}</td>
                      <td className="p-4">
                        <TrustScoreBadge score={u.trustScore} size="sm" showLabel={false} />
                      </td>
                      <td className="p-4">
                        {u.isVerified ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="text-amber-600 font-bold flex items-center gap-1">
                            Pending KYC
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleInspectUser(u)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-xl flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Inspect</span>
                          </button>

                          {u.role !== 'ADMIN' && (
                            <button
                              onClick={() => setConfirmModal(u)}
                              disabled={togglingId === u._id}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 ${
                                u.isActive
                                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                              }`}
                            >
                              <Power className="w-3 h-3" />
                              <span>{u.isActive ? 'Suspend' : 'Reactivate'}</span>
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
        )}

        {/* Pagination Footer */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} users)</span>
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

      {/* Confirmation Dialog for Destructive Action */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              Confirm {confirmModal.isActive ? 'Account Suspension' : 'Account Reactivation'}
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to {confirmModal.isActive ? 'suspend' : 'reactivate'} user account <strong>{confirmModal.name}</strong> ({confirmModal.mobile}, Role: {confirmModal.role})?
              {confirmModal.isActive && ' They will be blocked from logging in, bidding, or listing crops until reactivated.'}
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleToggleStatus}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow ${
                  confirmModal.isActive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Confirm {confirmModal.isActive ? 'Suspension' : 'Reactivation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect User Details Modal */}
      {userDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                User Activity Dossier: {userDetailsModal.user?.name}
              </h3>
              <button onClick={() => setUserDetailsModal(null)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl">
                <div><span className="text-slate-400 block">Mobile</span><strong className="font-mono">{userDetailsModal.user?.mobile}</strong></div>
                <div><span className="text-slate-400 block">Role</span><strong>{userDetailsModal.user?.role}</strong></div>
                <div><span className="text-slate-400 block">Trust Score</span><TrustScoreBadge score={userDetailsModal.user?.trustScore} size="sm" /></div>
                <div><span className="text-slate-400 block">KYC Status</span><strong>{userDetailsModal.user?.isVerified ? 'Verified' : 'Pending'}</strong></div>
              </div>

              {userDetailsModal.profile && (
                <div className="p-3 border border-slate-200 rounded-2xl space-y-1">
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Linked Profile Snapshot</span>
                  <div className="text-slate-800">{JSON.stringify(userDetailsModal.profile, null, 2)}</div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setUserDetailsModal(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">Close Dossier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
