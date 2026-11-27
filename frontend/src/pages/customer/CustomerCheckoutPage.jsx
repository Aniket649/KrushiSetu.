import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Lock,
} from 'lucide-react';
import api from '../../services/api';
import SandboxPaymentModal from '../../components/SandboxPaymentModal';

const CustomerCheckoutPage = () => {
  const { user, profile, cartItems, cartTotal, clearCart } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    recipientName: user?.name || '',
    mobile: user?.mobile || '',
    addressLine: profile?.savedAddresses?.[0]?.street || 'Flat 402, Green Acre Farms Road',
    city: profile?.savedAddresses?.[0]?.city || 'Nashik',
    district: profile?.savedAddresses?.[0]?.district || 'Nashik',
    state: profile?.savedAddresses?.[0]?.state || 'Maharashtra',
    pincode: profile?.savedAddresses?.[0]?.pincode || '422001',
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });
  const [createdOrder, setCreatedOrder] = useState(null);

  const platformFee = Math.round(cartTotal * 0.015);
  const estimatedDelivery = cartItems.length > 0 ? (cartTotal > 1500 ? 0 : 80) : 0;
  const grandTotal = cartTotal + platformFee + estimatedDelivery;

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setFeedback({ error: 'Your cart is empty. Add farm produce first.', success: '' });
      return;
    }

    setIsSubmitting(true);
    setFeedback({ error: '', success: '' });

    try {
      // Place order for first item (or sequentially for all cart items)
      const primaryItem = cartItems[0];
      const prodId = primaryItem.productId?._id || primaryItem.productId;

      const res = await api.post('/orders', {
        productId: prodId,
        quantity: primaryItem.quantity || 1,
        deliveryAddress: address,
      });

      if (res.success) {
        setCreatedOrder(res.data);
        await clearCart();
      } else {
        setFeedback({ error: res.message || 'Failed to initiate order.', success: '' });
      }
    } catch (err) {
      setFeedback({ error: err.message || 'Server error while processing checkout.', success: '' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/customer/cart')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
          </button>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Lock className="w-6 h-6 text-emerald-600" />
            Direct Farm-to-Door Checkout
          </h1>
          <p className="text-xs text-slate-500">
            Escrow-protected direct farm purchases with instant milestone OTP tracking.
          </p>
        </div>
      </div>

      {feedback.error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{feedback.error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Delivery Address & Payment Method (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Address Section */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-emerald-600" />
              1. Delivery Shipping Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Name</label>
                <input
                  type="text"
                  name="recipientName"
                  required
                  value={address.recipientName}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Mobile Number</label>
                <input
                  type="text"
                  name="mobile"
                  required
                  value={address.mobile}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Street Address / House / Landmark</label>
                <input
                  type="text"
                  name="addressLine"
                  required
                  value={address.addressLine}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City / Town</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={address.city}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  name="district"
                  required
                  value={address.district}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={address.state}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  required
                  value={address.pincode}
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              2. Digital Payment Method (KrushiSetu Sandbox)
            </h3>

            <div className="space-y-2.5">
              {[
                { id: 'UPI', label: 'Instant UPI (Google Pay, PhonePe, Paytm)', desc: 'Fast, secure UPI verification' },
                { id: 'CARD', label: 'Credit / Debit Card (Visa, RuPay, Mastercard)', desc: 'Direct bank authorization' },
                { id: 'NETBANKING', label: 'Net Banking (SBI, HDFC, ICICI, Axis, BoB)', desc: 'Instant NEFT/RTGS gateway' },
                { id: 'COD', label: 'Cash on Farm Delivery (COD with Escrow Handover)', desc: 'Pay cash upon OTP verification' },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === m.id
                      ? 'bg-emerald-50/80 border-emerald-500 ring-1 ring-emerald-500'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="mt-1 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <span className="font-extrabold text-xs text-slate-900 block">{m.label}</span>
                    <span className="text-[11px] text-slate-500">{m.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Items in Order & Confirm (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3">
            Review Selected Farm Lots
          </h3>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cartItems.map((it) => {
              const p = it.productId || {};
              const price = p.expectedPrice || p.minBidPrice || 0;
              return (
                <div key={p._id || p.id} className="flex items-center justify-between text-xs py-1">
                  <div>
                    <h5 className="font-bold text-slate-900">{p.title}</h5>
                    <span className="text-[11px] text-slate-500">
                      {it.quantity} {p.unit} × ₹{price}
                    </span>
                  </div>
                  <span className="font-black text-slate-900">₹{(price * it.quantity).toLocaleString('en-IN')}</span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-900">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee:</span>
              <span className="font-bold text-slate-900">{estimatedDelivery === 0 ? 'FREE' : `₹${estimatedDelivery}`}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Platform Fee (1.5%):</span>
              <span className="font-bold text-slate-900">₹{platformFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="border-t border-slate-100 pt-2 flex justify-between text-base font-black text-slate-900">
              <span>Total Payable:</span>
              <span className="text-emerald-700">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || cartItems.length === 0}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Securing Order...' : `Pay & Confirm Order (₹${grandTotal.toLocaleString('en-IN')})`}</span>
          </button>
        </div>
      </form>

      {/* Sandbox Payment Modal Popup */}
      {createdOrder && (
        <SandboxPaymentModal
          order={createdOrder}
          isOpen={!!createdOrder}
          onClose={() => {
            setCreatedOrder(null);
            navigate('/customer/orders');
          }}
          onSuccess={() => {
            setCreatedOrder(null);
            navigate('/customer/orders');
          }}
        />
      )}
    </div>
  );
};

export default CustomerCheckoutPage;
