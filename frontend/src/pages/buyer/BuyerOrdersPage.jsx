import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  CreditCard,
  Truck,
  CheckCircle2,
  FileText,
  Star,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';
import SandboxPaymentModal from '../../components/SandboxPaymentModal';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import RatingModal from '../../components/RatingModal';

const BuyerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaymentOrder, setSelectedPaymentOrder] = useState(null);
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
  const [selectedDeliveryData, setSelectedDeliveryData] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);

  const fetchOrders = async () => {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-amber-600" />
            Won Produce Lots & Orders ({orders.length})
          </h1>
          <p className="text-xs text-slate-500">
            Secure digital escrow payments, live transport tracking, and delivery OTP handovers.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading buyer orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-800">No Orders Placed Yet</h3>
          <p className="text-xs text-slate-500">
            Win auctions or place orders on the marketplace to generate shipments.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map((ord) => {
            const isPaid = ord.paymentStatus === 'PAID';
            const isDelivered = ord.orderStatus === 'DELIVERED' || ord.orderStatus === 'COMPLETED';

            return (
              <div
                key={ord._id}
                className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-amber-300 shadow-sm transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                      #{ord.orderNumber}
                    </span>
                    <span className="text-xs text-slate-500">
                      Date: {new Date(ord.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isPaid ? '✓ Paid (Escrow Secured)' : '⚠️ Escrow Payment Required'}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-800">
                      Status: {ord.orderStatus?.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Produce Info */}
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        ord.productId?.images?.[0] ||
                        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80'
                      }
                      alt={ord.productId?.title}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <h4 className="font-bold text-base text-slate-900">{ord.productId?.title}</h4>
                      <p className="text-xs text-slate-500">
                        Farmer Seller: <strong>{ord.farmerId?.name}</strong> • Location: <strong>{ord.deliveryAddress?.city || 'Pune'}</strong>
                      </p>
                      <p className="text-xs text-slate-600">
                        Quantity: <strong>{ord.quantity} {ord.unit}</strong> @ ₹{ord.unitPrice}/{ord.unit}
                      </p>
                    </div>
                  </div>

                  {/* Pricing & Actions */}
                  <div className="flex items-center justify-between lg:justify-end gap-5 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    <div className="text-left lg:text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Amount</span>
                      <span className="text-2xl font-black text-slate-900">
                        ₹{ord.finalAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {!isPaid ? (
                        <button
                          onClick={() => setSelectedPaymentOrder(ord)}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-1.5"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Make Escrow Payment</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleOpenDelivery(ord)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5"
                          >
                            <Truck className="w-4 h-4 text-slate-500" />
                            <span>Track Logistics (OTP)</span>
                          </button>

                          <button
                            onClick={() => window.print()}
                            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                            title="Print Invoice"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {isDelivered && !ord.buyerRated && (
                            <button
                              onClick={() => setRatingOrder(ord)}
                              className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm"
                            >
                              <Star className="w-3.5 h-3.5 fill-white" />
                              <span>Rate Farmer</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Modal */}
      {selectedPaymentOrder && (
        <SandboxPaymentModal
          order={selectedPaymentOrder}
          isOpen={!!selectedPaymentOrder}
          onClose={() => setSelectedPaymentOrder(null)}
          onSuccess={() => {
            fetchOrders();
            setSelectedPaymentOrder(null);
          }}
        />
      )}

      {/* Delivery Tracking Modal */}
      {selectedDeliveryOrder && selectedDeliveryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                Logistics Handover - Order #{selectedDeliveryOrder.orderNumber}
              </h3>
              <button
                onClick={() => {
                  setSelectedDeliveryOrder(null);
                  setSelectedDeliveryData(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1"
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

      {/* Rating Modal */}
      {ratingOrder && (
        <RatingModal
          order={ratingOrder}
          isOpen={!!ratingOrder}
          onClose={() => setRatingOrder(null)}
          onSuccess={() => {
            fetchOrders();
            setRatingOrder(null);
          }}
        />
      )}
    </div>
  );
};

export default BuyerOrdersPage;
