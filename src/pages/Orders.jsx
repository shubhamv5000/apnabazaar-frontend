import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Orders = () => {
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrdersHistory = async () => {
      try {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        if (!loggedInUser) {
          setLoading(false);
          return;
        }

        const targetUserId = loggedInUser.id || loggedInUser._id;
        const res = await axios.get(`http://localhost:5000/api/orders/user/${targetUserId}`);
        
        const derivedOrders = res.data.orders || res.data || [];
        setOrdersList(derivedOrders);
      } catch (error) {
        console.error("Error drawing database order entries:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrdersHistory();
  }, []);

  const getLiveTrackingStatus = (order) => {
    
    const isOnlinePending = order.paymentMode === 'UPI' && order.orderStatus === 'Cancelled' && (order.adminReviewed === false || order.adminReviewed === undefined);
    const isRealDeclined = order.paymentMode === 'UPI' && order.orderStatus === 'Cancelled' && order.adminReviewed === true;

    if (isOnlinePending) {
      return { current: 'Payment Pending (Awaiting Admin Approval) ⏳', step: 1, isPendingRed: true };
    }
    if (isRealDeclined) {
      return { current: 'Order Declined / Cancelled ✕', step: 0, isDeclinedRed: true };
    }
    if (order.orderStatus === 'Cancelled') {
      return { current: 'Order Cancelled ✕', step: 0, isDeclinedRed: true };
    }

    const orderDate = new Date(order.createdAt || order.date);
    const currentDate = new Date();
    const timeDifference = currentDate.getTime() - orderDate.getTime();
    const daysPassed = Math.floor(timeDifference / (1000 * 3600 * 24));

    if (daysPassed === 0) return { current: 'Ordered', step: 1 };
    if (daysPassed === 1) return { current: 'Shipped', step: 2 };
    if (daysPassed === 2) return { current: 'Out for Delivery', step: 3 };
    return { current: 'Delivered', step: 4 };
  };

  const getExpectedDeliveryDate = (createdAtDate) => {
    const orderDate = new Date(createdAtDate);
    orderDate.setDate(orderDate.getDate() + 4); 
    return orderDate.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0f14]">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-white min-h-screen">
      <h2 className="text-2xl font-black text-green-400 mb-6 tracking-tight">Your Order History</h2>

      {ordersList.length === 0 ? (
        <div className="bg-[#111827] p-8 rounded-2xl border border-slate-800 text-center">
          <p className="text-sm text-slate-400 font-medium">No orders found in your history catalog.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {ordersList.map((order) => {
            const tracking = getLiveTrackingStatus(order);
            const deliveryDate = getExpectedDeliveryDate(order.createdAt || order.date);
            const steps = ['Ordered', 'Shipped', 'Out for Delivery', 'Delivered'];

            return (
              <div key={order._id} className="bg-[#111827] p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800/60 pb-3 font-mono text-xs text-slate-400">
                  <div>
                    <p>Order ID: <span className="text-green-400 font-bold">{order._id}</span></p>
                    <p className="mt-1">Placed On: {new Date(order.createdAt || order.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 border text-[10px] font-sans font-black uppercase tracking-wider rounded-full shadow-md ${
                    tracking.isPendingRed ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 shadow-rose-950/20' :
                    tracking.isDeclinedRed ? 'bg-red-600/20 border-red-600/40 text-red-500 font-black' :
                    'bg-green-500/10 border-green-500/20 text-green-400 shadow-green-950/10'
                  }`}>
                    {tracking.current}
                  </span>
                </div>

                {!tracking.isDeclinedRed && (
                  <div className="py-4 px-2">
                    <div className="relative flex justify-between items-center w-full">
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-slate-800 w-full z-0 rounded-full" />
                      
                      <div 
                        className={`absolute left-0 top-1/2 -translate-y-1/2 h-[3px] z-0 transition-all duration-500 rounded-full ${
                          tracking.isPendingRed 
                            ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e]' 
                            : 'bg-green-500 shadow-[0_0_15px_#22c55e]'
                        }`} 
                        style={{ width: tracking.isPendingRed ? '0%' : `${((tracking.step - 1) / (steps.length - 1)) * 100}%` }}
                      />

                      {steps.map((label, stepIdx) => {
                        const isStepActive = !tracking.isPendingRed && tracking.step >= stepIdx + 1;
                        return (
                          <div key={label} className="relative z-10 flex flex-col items-center">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              tracking.isPendingRed && stepIdx === 0
                                ? 'bg-rose-500 border-rose-400 shadow-[0_0_12px_#f43f5e]'
                                : isStepActive
                                ? 'bg-green-500 border-green-400 shadow-[0_0_12px_#22c55e]' 
                                : 'bg-slate-950 border-slate-800 text-slate-600'
                            }`}>
                              {(isStepActive || (tracking.isPendingRed && stepIdx === 0)) && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-wider mt-2 transition-all ${
                              tracking.isPendingRed && stepIdx === 0 ? 'text-rose-400 font-black' :
                              isStepActive ? 'text-green-400 font-black' : 'text-slate-500'
                            }`}>
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl px-4 py-3 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Estimated Delivery:</span>
                  <span className={`font-bold bg-slate-900 px-2.5 py-1 rounded border ${
                    tracking.isPendingRed ? 'text-rose-400 border-rose-500/10' :
                    tracking.isDeclinedRed ? 'text-red-500 border-red-500/10' : 'text-green-400 border-green-500/10'
                  }`}>
                    {tracking.isPendingRed ? 'Awaiting verification status lock...' : 
                     tracking.isDeclinedRed ? 'Transaction Rejected by Admin' :
                     order.orderStatus === 'Delivered' || tracking.current === 'Delivered' ? 'Delivered successfully ✓' : deliveryDate}
                  </span>
                </div>

                <div className="divide-y divide-slate-800/40 border-t border-slate-800/40 pt-2">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-xl p-1 flex items-center justify-center flex-shrink-0 border border-slate-800 shadow-sm overflow-hidden">
                          <img src={item.product?.image || item.image || "https://placehold.co"} alt={item.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-slate-200 line-clamp-1">{item.product?.name || item.name || "Marketplace Product"}</p>
                          <p className="text-xs text-slate-400 mt-1">Quantity: {item.qty} × ₹{item.product?.price || item.price}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-100 font-mono">₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-800/60 pt-3 flex justify-between items-baseline font-medium text-xs text-slate-400">
                  <p>Payment Mode: <span className="text-slate-300 font-semibold">{order.paymentMode || 'COD'}</span></p>
                  <p className="text-sm text-white font-sans">Total Paid: <span className="text-lg font-black text-green-400 font-mono">₹{order.totalAmount?.toLocaleString('en-IN')}</span></p>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
