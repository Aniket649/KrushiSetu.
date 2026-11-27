import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Store,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';

const CustomerCartPage = () => {
  const { cartItems, removeFromCart, updateCartQty, clearCart, cartTotal, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const platformFee = Math.round(cartTotal * 0.015);
  const estimatedDelivery = cartItems.length > 0 ? (cartTotal > 1500 ? 0 : 80) : 0;
  const grandTotal = cartTotal + platformFee + estimatedDelivery;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-emerald-600" />
            Farm Fresh Cart ({cartItems.length} Produce Lots)
          </h1>
          <p className="text-xs text-slate-500">
            Fresh harvest reserved directly from local farmers with verified quality grades.
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900">Your Cart is Empty</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Explore freshly harvested fruits, vegetables, grains, and spices directly from verified growers.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all"
          >
            <Store className="w-4 h-4" />
            Browse Farm Produce Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cart Items List (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="divide-y divide-slate-100">
              {cartItems.map((item) => {
                const product = item.productId || {};
                const prodId = product._id || product.id || item.productId;
                const unitPrice = product.expectedPrice || product.minBidPrice || 0;
                const itemTotal = unitPrice * (item.quantity || 1);

                return (
                  <div
                    key={prodId}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={
                          product.images?.[0] ||
                          'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80'
                        }
                        alt={product.title}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mb-1">
                          {product.category || 'Fresh Harvest'} • {product.qualityGrade || 'Grade A'}
                        </span>
                        <h4 className="font-extrabold text-sm text-slate-900">{product.title || 'Farm Lot'}</h4>
                        <p className="text-xs text-slate-500">
                          Farmer: <strong>{product.farmerId?.name || 'Local Verified Grower'}</strong>
                        </p>
                        <span className="text-xs font-black text-slate-900 block mt-0.5">
                          ₹{unitPrice}
                          <span className="text-[11px] font-normal text-slate-500">/{product.unit || 'KG'}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                        <button
                          onClick={() => updateCartQty(prodId, (item.quantity || 1) - 1)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 shadow-sm"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-900">
                          {item.quantity || 1}
                        </span>
                        <button
                          onClick={() => updateCartQty(prodId, (item.quantity || 1) + 1)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Total & Delete */}
                      <div className="text-right min-w-[70px]">
                        <span className="font-black text-base text-slate-900 block">
                          ₹{itemTotal.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        onClick={() => removeFromCart(prodId)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Summary Box (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Produce Subtotal</span>
                <span className="font-bold text-slate-900">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-slate-600 font-medium">
                <span>Direct Delivery & Transit</span>
                <span className="font-bold text-slate-900">
                  {estimatedDelivery === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE (Orders &gt; ₹1,500)</span>
                  ) : (
                    `₹${estimatedDelivery}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-slate-600 font-medium">
                <span>Platform Assurance (1.5%)</span>
                <span className="font-bold text-slate-900">₹{platformFee.toLocaleString('en-IN')}</span>
              </div>

              <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-emerald-700">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-emerald-50 rounded-2xl p-3 text-[11px] text-emerald-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                100% Escrow Protection
              </p>
              <p className="text-slate-600">
                Payment is safely locked in KrushiSetu escrow and released to the farmer only upon OTP delivery confirmation.
              </p>
            </div>

            <button
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login?redirect=/customer/checkout');
                } else {
                  navigate('/customer/checkout');
                }
              }}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerCartPage;
