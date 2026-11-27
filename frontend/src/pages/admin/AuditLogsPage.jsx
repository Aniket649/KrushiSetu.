import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Filter,
  AlertTriangle,
  RefreshCw,
  Eye,
  X,
  Lock,
  Download,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [actionSearch, setActionSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = async (customAction = actionSearch) => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (customAction) params.action = customAction;

      const res = await adminApi.getAuditLogs(params);
      if (res.success) {
        setLogs(res.data.logs || res.data || []);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [roleFilter]);

  const handleCategoryFilter = (catKey, actionKeyword) => {
    setActiveCategory(catKey);
    setActionSearch(actionKeyword);
    fetchLogs(actionKeyword);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', `krushisetu_audit_trail_${Date.now()}.json`);
    dl.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            Platform Tamper-Evident Audit Trail & Security Ledger
          </h1>
          <p className="text-xs text-slate-500">
            Cryptographically linked immutable log records of every admin override, verification decision, live bid, and escrow transaction.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export Audit JSON
          </button>
          <button
            onClick={() => fetchLogs()}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex items-center justify-between gap-4 flex-wrap bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={actionSearch}
            onChange={(e) => setActionSearch(e.target.value)}
            placeholder="Search action event, entity ID..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </form>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-bold text-slate-700"
        >
          <option value="">All User Roles</option>
          <option value="FARMER">FARMER</option>
          <option value="TRADER">TRADER / BUYER</option>
          <option value="ADMIN">PLATFORM ADMIN</option>
          <option value="SYSTEM">SYSTEM DAEMON</option>
        </select>
      </div>

      {/* Quick Security & Action Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => handleCategoryFilter('ALL', '')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
            activeCategory === 'ALL'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Audit Events ({logs.length})
        </button>

        <button
          onClick={() => handleCategoryFilter('FRAUD', 'SUSPICIOUS_BIDDING')}
          className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
            activeCategory === 'FRAUD'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Security & Risk Events</span>
        </button>

        <button
          onClick={() => handleCategoryFilter('BIDS', 'BID')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
            activeCategory === 'BIDS'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100'
          }`}
        >
          Bidding Audits
        </button>

        <button
          onClick={() => handleCategoryFilter('PAYMENTS', 'PAYMENT')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
            activeCategory === 'PAYMENTS'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          Payments & Settlements
        </button>

        <button
          onClick={() => handleCategoryFilter('PRODUCTS', 'PRODUCT')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
            activeCategory === 'PRODUCTS'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100'
          }`}
        >
          Listing Verifications
        </button>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Loading audit trail...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">
            No audit logs recorded matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Actor Role</th>
                  <th className="p-3.5">Action Event</th>
                  <th className="p-3.5">Target Entity</th>
                  <th className="p-3.5">IP Address</th>
                  <th className="p-3.5 text-right">Payload Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 text-[11px] transition-colors">
                    <td className="p-3.5 whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp || log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3.5 font-sans">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800">
                        {log.userRole || 'SYSTEM'}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-emerald-800 font-sans">{log.action}</td>
                    <td className="p-3.5 font-sans text-slate-600">{log.entityType}</td>
                    <td className="p-3.5 text-slate-400">{log.ipAddress || '127.0.0.1'}</td>
                    <td className="p-3.5 text-right font-sans">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold inline-flex items-center gap-1 transition-all"
                      >
                        <Eye className="w-3 h-3" />
                        Inspect JSON
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payload Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Audit Record #{selectedLog._id.substring(0, 8)}
                </h3>
                <span className="text-[11px] text-slate-400">
                  Action: <strong>{selectedLog.action}</strong> • Role: {selectedLog.userRole}
                </span>
              </div>
              <button onClick={() => setSelectedLog(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-900 text-emerald-400 rounded-2xl font-mono text-[11px] max-h-64 overflow-y-auto">
              <pre>{JSON.stringify(selectedLog.details || selectedLog, null, 2)}</pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
