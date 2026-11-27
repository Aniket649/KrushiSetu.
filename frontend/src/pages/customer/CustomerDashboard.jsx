import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Store,
  Heart,
  Truck,
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  Star,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SandboxPaymentModal from '../../components/SandboxPaymentModal';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import RatingModal from '../../components/RatingModal';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaymentOrder, setSelectedPaymentOrder] = useState(null);
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
  const [selectedDeliveryData, setSelectedDeliveryData] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders');
      if (res.success) {
        setOrders(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenDelivery = async (ord) => {
    setSelectedDeliveryOrder(ord);
    try {
      const res = await api.get(`/deliveries/order/${ord._id}`);
      if (res.success) {
        setSelectedDeliveryData(res.data.delivery);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalSpent = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + o.finalAmount, 0);

  const activeDeliveries = orders.filter(
    (o) => o.paymentStatus === 'PAID' && o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'COMPLETED'
  );

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider bg-emerald-700/80 px-2.5 py-0.5 rounded-full text-emerald-200">
            Consumer Gate
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">Welcome, {user?.name}! 🛒</h1>
          <p className="text-xs text-emerald-100">
            Fresh, organic produce sourced directly from verified farm gates without middleman markups.
          </p>
        </div>

        <Link
          to="/marketplace"
          className="px-5 py-3 rounded-2xl bg-white text-emerald-900 font-bold text-xs shadow hover:bg-emerald-50 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Store className="w-4 h-4" />
          <span>Shop Fresh Farm Produce</span>
        </Link>
      </div>

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Purchases</span>
          <div className="text-2xl font-black text-emerald-700">₹{totalSpent.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">{orders.length} orders placed</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Active In-Transit Deliveries</span>
          <div className="text-2xl font-black text-slate-900">{activeDeliveries.length}</div>
          <span className="text-[10px] text-teal-600 font-semibold">Farm-to-Door Logistics</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Verified Escrow Protection</span>
          <div className="text-2xl font-black text-emerald-600 flex items-center gap-1.5">
            <ShieldCheck className="w-6 h-6" />
            <span>100% Safe</span>
          </div>
          <span className="text-[10px] text-slate-400">Locked until OTP handover</span>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-emerald-600" />
          My Farm Fresh Orders ({orders.length})
        </h3>

        {loading ? (
          <p className="text-xs text-slate-400 text-center py-8">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400 space-y-3">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <p>You haven't placed any retail farm orders yet.</p>
            <Link to="/marketplace" className="text-emerald-600 font-bold underline inline-block">
              Browse Marketplace & Buy Direct
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const isPaid = ord.paymentStatus === 'PAID';
              const isDelivered = ord.orderStatus === 'DELIVERED' || ord.orderStatus === 'COMPLETED';

              return (
                <div
                  key={ord._id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-md">
                        #{ord.orderNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                        {ord.orderStatus}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 mt-1">
                      {ord.productId?.title || 'Farm Produce'}
                    </h4>
                    <p className="text-slate-500">
                      Farmer: <strong>{ord.farmerId?.name}</strong> • Quantity: {ord.quantity} {ord.unit} • ₹{ord.unitPrice}/{ord.unit}
                    </p>
                    <span className="text-[10px] text-slate-400 block">
                      Ordered on: {new Date(ord.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 justify-between md:justify-end flex-wrap">
                    <div className="text-left md:text-right">
                      <span className="text-lg font-black text-slate-900 block">
                        ₹{ord.finalAmount?.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-medium">Direct Farm Gate</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {!isPaid && (
                        <button
                          onClick={() => setSelectedPaymentOrder(ord)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Now</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenDelivery(ord)}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Track</span>
                      </button>

                      {isDelivered && (
                        <button
                          onClick={() => setRatingOrder(ord)}
                          className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Rate</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {selectedPaymentOrder && (
        <SandboxPaymentModal
          order={selectedPaymentOrder}
          isOpen={!!selectedPaymentOrder}
          onClose={() => setSelectedPaymentOrder(null)}
          onSuccess={() => {
            fetchOrders();
          }}
        />
      )}

      {/* Delivery Tracking Modal */}
      {selectedDeliveryOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-4 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Delivery Tracking: Order #{selectedDeliveryOrder.orderNumber}
              </h3>
              <button
                onClick={() => {
                  setSelectedDeliveryOrder(null);
                  setSelectedDeliveryData(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <DeliveryTimeline
              delivery={selectedDeliveryData}
              order={selectedDeliveryOrder}
              onRefresh={() => {
                fetchOrders();
                handleOpenDelivery(selectedDeliveryOrder);
              }}
            />
          </div>
        </div>
      )}

      {/* Rating & Review Modal */}
      {ratingOrder && (
        <RatingModal
          order={ratingOrder}
          isOpen={!!ratingOrder}
          onClose={() => setRatingOrder(null)}
          onSuccess={() => {
            fetchOrders();
          }}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
