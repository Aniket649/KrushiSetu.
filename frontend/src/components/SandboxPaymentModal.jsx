import React, { useState } from 'react';
import {
  QrCode,
  CreditCard,
  Building2,
  Wallet,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Printer,
  Download,
  Lock,
} from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const SandboxPaymentModal = ({ order, isOpen, onClose, onSuccess }) => {
  const { t } = useLanguage();
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);

  if (!isOpen || !order) return null;

  const handleProcessPayment = async () => {
    setIsProcessing(true);
    setErrorMessage('');

    try {
      // Step 1: Simulate small gateway delay for realistic demonstration
      await new Promise((res) => setTimeout(res, 1200));

      // Step 2: Call backend payment verification
      const res = await api.post('/payments/verify', {
        orderId: order._id,
        paymentMethod,
        transactionId: `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
        receiptNumber: `REC-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        simulateFailure,
        paymentDetails: {
          method: paymentMethod,
          upiId: paymentMethod === 'UPI' ? 'trader.agro@upi' : undefined,
          cardLast4: paymentMethod === 'DEBIT_CARD' ? '4242' : undefined,
          bankName: paymentMethod === 'NET_BANKING' ? 'HDFC Bank' : undefined,
        },
      });

      if (res.success) {
        setPaymentSuccessData(res.data);
        if (onSuccess) onSuccess(res.data);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Payment simulation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base">KrushiSetu Digital Escrow Gateway</h3>
              <p className="text-xs text-emerald-100">Sandbox Test Payment Mode</p>
            </div>
          </div>
          {!paymentSuccessData && (
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        {paymentSuccessData ? (
          /* Success Screen & Printable Receipt */
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h4 className="text-xl font-black text-slate-900">Payment Successful!</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Funds locked in KrushiSetu Escrow until verified produce delivery.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs space-y-2 border border-slate-200 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Reference:</span>
                <span className="font-bold text-slate-800">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="font-bold text-emerald-700">
                  {paymentSuccessData.payment?.transactionId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Produce:</span>
                <span className="font-semibold text-slate-800">
                  {order.productId?.title || 'Agricultural Lot'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Quantity:</span>
                <span className="font-semibold text-slate-800">
                  {order.quantity} {order.unit}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-sans font-bold">
                <span className="text-slate-800">Amount Paid:</span>
                <span className="text-emerald-700 text-base">
                  ₹{order.finalAmount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handlePrint}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100"
              >
                <Printer className="w-4 h-4" /> Print Invoice
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30"
              >
                Done & View Order
              </button>
            </div>
          </div>
        ) : (
          /* Payment Selection Form */
          <div className="p-6 space-y-5">
            {/* Order Overview Card */}
            <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-800">
                  Total Payable Amount
                </span>
                <div className="text-2xl font-black text-emerald-950">
                  ₹{order.finalAmount?.toLocaleString('en-IN')}
                </div>
                <span className="text-xs text-slate-600">
                  Produce: {order.productId?.title} ({order.quantity} {order.unit})
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">Farmer Recipient</span>
                <span className="text-xs font-bold text-slate-800">
                  {order.farmerId?.name || 'Verified Farmer'}
                </span>
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Select Payment Method
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'UPI', label: 'UPI / QR', icon: <QrCode className="w-4 h-4" /> },
                  { id: 'DEBIT_CARD', label: 'Card', icon: <CreditCard className="w-4 h-4" /> },
                  { id: 'NET_BANKING', label: 'NetBanking', icon: <Building2 className="w-4 h-4" /> },
                  { id: 'WALLET', label: 'Wallet', icon: <Wallet className="w-4 h-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setPaymentMethod(tab.id)}
                    className={`py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold border transition-all ${
                      paymentMethod === tab.id
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm ring-1 ring-emerald-500'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tab.icon}
                    <span className="text-[10px]">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Method Content */}
            {paymentMethod === 'UPI' && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-3">
                <div className="w-36 h-36 bg-white p-2 rounded-xl border border-slate-300 mx-auto flex items-center justify-center shadow-inner">
                  {/* Dynamic SVG QR Code Simulation */}
                  <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="10" y="10" width="30" height="30" rx="4" />
                    <rect x="60" y="10" width="30" height="30" rx="4" />
                    <rect x="10" y="60" width="30" height="30" rx="4" />
                    <rect x="16" y="16" width="18" height="18" fill="white" rx="2" />
                    <rect x="66" y="16" width="18" height="18" fill="white" rx="2" />
                    <rect x="16" y="66" width="18" height="18" fill="white" rx="2" />
                    <rect x="22" y="22" width="6" height="6" />
                    <rect x="72" y="22" width="6" height="6" />
                    <rect x="22" y="72" width="6" height="6" />
                    <circle cx="50" cy="50" r="12" fill="#16a34a" />
                  </svg>
                </div>
                <div className="text-xs text-slate-600">
                  UPI ID: <span className="font-mono font-bold text-slate-800">krushisetu.escrow@icici</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Scan via GPay, PhonePe, Paytm or click the button below to authorize simulation.
                </p>
              </div>
            )}

            {paymentMethod === 'DEBIT_CARD' && (
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Card Number (Sandbox Prefill)</label>
                  <input
                    type="text"
                    readOnly
                    value="4242 •••• •••• 4242"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Expiry</label>
                    <input
                      type="text"
                      readOnly
                      value="12/28"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">CVV</label>
                    <input
                      type="password"
                      readOnly
                      value="123"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-700"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'NET_BANKING' && (
              <div className="space-y-2 text-xs">
                <label className="block text-slate-600 font-medium">Select Bank</label>
                <select className="w-full p-2.5 rounded-xl border border-slate-200 bg-white">
                  <option>State Bank of India (Agri Banking)</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Bank of Baroda</option>
                  <option>Punjab National Bank</option>
                </select>
              </div>
            )}

            {paymentMethod === 'WALLET' && (
              <div className="space-y-2 text-xs">
                <label className="block text-slate-600 font-medium">Select Wallet</label>
                <select className="w-full p-2.5 rounded-xl border border-slate-200 bg-white">
                  <option>Paytm Wallet</option>
                  <option>Amazon Pay</option>
                  <option>Mobikwik</option>
                </select>
              </div>
            )}

            {/* Simulate Failure Checkbox (For SIH Demonstration) */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="simFailure"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500 h-4 w-4"
              />
              <label htmlFor="simFailure" className="text-xs text-slate-500 select-none">
                Simulate gateway bank decline (Demo failure handling)
              </label>
            </div>

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl border border-slate-300 font-bold text-xs text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProcessPayment}
                disabled={isProcessing}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Authorizing Escrow...
                  </span>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    Pay ₹{order.finalAmount?.toLocaleString('en-IN')}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SandboxPaymentModal;
