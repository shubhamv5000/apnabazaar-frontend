
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://apnabazzar-ecommerce.onrender.com';

const AdminOrders = () => {
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, text: '', isError: false });

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(
        () => setToast({ show: false, text: '', isError: false }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const fetchAllOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders/all`);
      const derived = res.data.orders || res.data || [];
      setAllOrders(derived);
    } catch (error) {
      console.error("Error drawing admin master grid logs:", error);
      setAllOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const handleApproveOrder = async (orderId) => {
    try {
      await axios.put(`${API_URL}/api/orders/admin/approve/${orderId}`);
      setToast({
        show: true,
        text: "Payment verified! Order promoted to Ordered state. 🎉",
        isError: false
      });
      fetchAllOrders();
    } catch (error) {
      console.error("Approve error:", error);
      alert("Verification update failed.");
    }
  };

  const handleRejectOrder = async (orderId) => {
    try {
      await axios.put(`${API_URL}/api/orders/admin/reject/${orderId}`);
      setToast({
        show: true,
        text: "Payment declined! Order permanently Cancelled. ✕",
        isError: true
      });
      fetchAllOrders();
    } catch (error) {
      console.error("Reject error:", error);
      alert("Failed to decline order.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0f14]">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 text-slate-200 min-h-screen relative font-sans">

      {toast.show && (
        <div className={`fixed top-6 right-6 z-50 border text-white text-xs font-bold px-5 py-3 rounded-xl shadow-xl tracking-wide ${
          toast.isError
            ? 'bg-rose-600 border-rose-400 shadow-rose-950/30'
            : 'bg-emerald-600 border-emerald-400 shadow-emerald-950/30'
        }`}>
          {toast.text}
        </div>
      )}

      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-yellow-400 tracking-tight">
            Admin Master Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono uppercase tracking-widest">
            // Verification Hub & Order Settlements Logistics
          </p>
        </div>

        <span className="text-xs font-mono font-bold bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl">
          Total: {allOrders.length} entries
        </span>
      </div>

      {allOrders.length === 0 ? (
        <div className="text-center py-20 bg-[#111827] border border-slate-800 rounded-3xl p-6">
          <p className="text-slate-400 text-sm font-medium">
            No order registries found in system databases.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {allOrders.map((order) => {
            const isPending =
              order.paymentMode === 'UPI' &&
              order.orderStatus === 'Cancelled' &&
              order.adminReviewed === false;

            const isDeclined =
              order.paymentMode === 'UPI' &&
              order.orderStatus === 'Cancelled' &&
              order.adminReviewed === true;

            return (
              <div
                key={order._id}
                className={`bg-[#111827] border rounded-2xl p-6 shadow-xl transition-all duration-300 relative ${
                  isPending
                    ? 'border-rose-500/40 shadow-rose-950/5'
                    : isDeclined
                    ? 'border-red-600/30 opacity-70'
                    : 'border-slate-800/80 shadow-black/20'
                }`}
              >
                <div
                  className="absolute left-0 top-6 bottom-6 w-[3px] rounded-r transition-all"
                  style={{
                    backgroundColor: isPending
                      ? '#f43f5e'
                      : isDeclined
                      ? '#dc2626'
                      : order.orderStatus === 'Ordered'
                      ? '#10b981'
                      : '#475569'
                  }}
                />

                <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-800/60 pb-4 ml-1">
                  <div className="font-mono text-xs text-slate-400 space-y-1">
                    <p>
                      Order ID Registry:{' '}
                      <span className="text-indigo-400 font-bold">{order._id}</span>
                    </p>
                    <p>
                      User Reference Link:{' '}
                      <span className="text-slate-200">
                        {order.user?.name || "Customer"} ({order.user?._id || order.user || "Guest"})
                      </span>
                    </p>
                    <p>
                      Transaction Date: {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isPending
                        ? 'bg-rose-500/10 border border-rose-500/20 text-rose-500 animate-pulse'
                        : isDeclined
                        ? 'bg-red-600/10 border border-red-600/20 text-red-500 font-black'
                        : order.orderStatus === 'Ordered'
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : 'bg-slate-800 border border-slate-700 text-slate-400'
                    }`}>
                      {isPending
                        ? 'Payment Pending (Hold)'
                        : isDeclined
                        ? 'Declined / Cancelled ✕'
                        : (order.orderStatus || 'Ordered')}
                    </span>

                    {isPending && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApproveOrder(order._id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 px-4 py-1.5 rounded-xl text-xs font-black tracking-wide cursor-pointer transition active:scale-95 shadow-lg"
                        >
                          Approve Payment ✓
                        </button>

                        <button
                          onClick={() => handleRejectOrder(order._id)}
                          className="bg-rose-600/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide cursor-pointer transition active:scale-95"
                        >
                          Decline Order ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs text-slate-300 ml-1">
                  <div className="space-y-1 bg-slate-950/40 p-3 rounded-xl border border-slate-800/40 font-mono">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      📍 Destination Protocol
                    </p>
                    <p>
                      <span className="text-slate-500">Receiver:</span>{' '}
                      {order.shippingAddress?.name}
                    </p>
                    <p>
                      <span className="text-slate-500">Contact Node:</span>{' '}
                      {order.shippingAddress?.phone}
                    </p>
                    <p className="line-clamp-1">
                      <span className="text-slate-500">Full Address:</span>{' '}
                      {order.shippingAddress?.street}, {order.shippingAddress?.city}
                    </p>
                  </div>

                  <div className="space-y-1 bg-slate-950/40 p-3 rounded-xl border border-slate-800/40 font-mono flex flex-col justify-center">
                    <p>
                      <span className="text-slate-500">Settlement Gateway Mode:</span>{' '}
                      <span className="text-yellow-400 font-bold">
                        {order.paymentMode || 'COD'}
                      </span>
                    </p>
                    <p className="text-sm mt-1 text-white">
                      Net Bill Collection:{' '}
                      <span className="text-base font-black text-green-400 font-mono">
                        ₹{order.totalAmount?.toLocaleString('en-IN')}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-800/40 border-t border-slate-800/40 mt-4 pt-2 ml-1">
                  {order.items?.map((item, index) => (
                    <div
                      key={index}
                      className="py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-white rounded-lg p-0.5 flex items-center justify-center flex-shrink-0 border border-slate-800/40">
                          <img
                            src={item.image || "https://placehold.co"}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-slate-200 line-clamp-1">
                            {item.name}
                          </p>
                          <p className="text-slate-500 font-mono text-[11px]">
                            Vol: {item.qty} units × ₹{item.price}
                          </p>
                        </div>
                      </div>

                      <span className="font-bold font-mono text-slate-300">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
