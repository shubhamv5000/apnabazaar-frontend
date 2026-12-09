
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://apnabazzar-ecommerce.onrender.com';

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [listedProducts, setListedProducts] = useState([]);
  const [allOrdersQueue, setAllOrdersQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    text: '',
    isError: false,
  });

  const [salesAnalytics, setSalesAnalytics] = useState({
    totalEarnings: 0,
    unitsSold: 0,
    totalOrders: 0,
  });

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    stock: '',
    category: '',
    description: '',
    image: '',
  });

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(
        () => setToast({ show: false, text: '', isError: false }),
        3000
      );

      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const fetchSellerWorkspaceData = async () => {
    try {
      const loggedInUser = JSON.parse(localStorage.getItem('user'));
      const sellerId = loggedInUser?._id || loggedInUser?.id;

      if (!sellerId) {
        alert('Session expired! Please re-login to access panel screens.');
        return;
      }

      // Fetch seller products
      const prodRes = await axios.get(
        `${API_URL}/api/products/seller/${sellerId}`
      );

      setListedProducts(prodRes.data.products || prodRes.data || []);

      // Fetch seller analytics
      const analyticsRes = await axios.get(
        `${API_URL}/api/orders/seller/analytics/${sellerId}`
      );

      if (analyticsRes.data) {
        setSalesAnalytics({
          totalEarnings: Number(analyticsRes.data.totalEarnings || 0),
          unitsSold: Number(analyticsRes.data.unitsSold || 0),
          totalOrders: Number(analyticsRes.data.totalOrders || 0),
        });
      }

      // Fetch all orders
      const ordersRes = await axios.get(`${API_URL}/api/orders/all`);

      setAllOrdersQueue(ordersRes.data.orders || ordersRes.data || []);
    } catch (error) {
      console.error('Workspace matrix loader failure log:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellerWorkspaceData();
  }, []);

  const handleAddNewProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const loggedInUser = JSON.parse(localStorage.getItem('user'));
      const sellerId = loggedInUser?._id || loggedInUser?.id;

      const payload = {
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
        seller: sellerId,
      };

      await axios.post(`${API_URL}/api/products/new`, payload);

      alert('➕ Fresh inventory product item listed successfully!');

      setNewProduct({
        name: '',
        price: '',
        stock: '',
        category: '',
        description: '',
        image: '',
      });

      setActiveTab('products');
      fetchSellerWorkspaceData();
    } catch (error) {
      console.error('Add product error:', error.response?.data || error);
      alert('Failed to submit inventory product. Check schema configurations.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveOrder = async (orderId) => {
    try {
      await axios.put(
        `${API_URL}/api/orders/admin/approve/${orderId}`
      );

      setToast({
        show: true,
        text: 'Payment verified! Order promoted to Ordered state. 🎉',
        isError: false,
      });

      fetchSellerWorkspaceData();
    } catch (error) {
      console.error('Approve order error:', error.response?.data || error);
      alert('Verification update failed.');
    }
  };

  const handleRejectOrder = async (orderId) => {
    try {
      await axios.put(
        `${API_URL}/api/orders/admin/reject/${orderId}`
      );

      setToast({
        show: true,
        text: 'Payment declined! Order permanently Cancelled. ✕',
        isError: true,
      });

      fetchSellerWorkspaceData();
    } catch (error) {
      console.error('Reject order error:', error.response?.data || error);
      alert('Failed to decline order execution routines.');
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
    <div className="max-w-7xl mx-auto px-4 py-10 text-white min-h-screen font-sans relative">

      {toast.show && (
        <div
          className={`fixed top-6 right-6 z-50 border text-white text-xs font-bold px-5 py-3 rounded-xl shadow-xl tracking-wide ${
            toast.isError
              ? 'bg-rose-600 border-rose-400 shadow-rose-950/30'
              : 'bg-emerald-600 border-emerald-400 shadow-emerald-950/30'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="border-b border-slate-800 pb-5 mb-8">
        <h2 className="text-2xl font-black text-indigo-400 tracking-tight">
          Seller Management Hub
        </h2>

        <p className="text-xs text-slate-400 mt-1 font-mono uppercase tracking-widest">
          Vendor Console Control Platform Portal Metrics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

        <div className="lg:col-span-1 space-y-2">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full text-left px-5 py-3.5 rounded-xl text-sm font-bold tracking-wide transition border ${
              activeTab === 'analytics'
                ? 'bg-indigo-600 border-indigo-400 shadow-lg font-black'
                : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            📊 Sales Analytics Overview
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full text-left px-5 py-3.5 rounded-xl text-sm font-bold tracking-wide transition border ${
              activeTab === 'products'
                ? 'bg-indigo-600 border-indigo-400 shadow-lg font-black'
                : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            📦 My Listed Products
          </button>

          <button
            onClick={() => setActiveTab('add')}
            className={`w-full text-left px-5 py-3.5 rounded-xl text-sm font-bold tracking-wide transition border ${
              activeTab === 'add'
                ? 'bg-indigo-600 border-indigo-400 shadow-lg font-black'
                : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            ➕ Add Fresh Inventory
          </button>

          <button
            onClick={() => setActiveTab('approvals')}
            className={`w-full text-left px-5 py-3.5 rounded-xl text-sm font-bold tracking-wide transition border ${
              activeTab === 'approvals'
                ? 'bg-rose-600 border-rose-400 shadow-lg font-black animate-pulse'
                : 'bg-[#111827] border-slate-800 text-rose-400 hover:text-rose-300'
            }`}
          >
            📥 Pending Approvals Queue
          </button>
        </div>

        <div className="lg:col-span-3 bg-[#111827] border border-slate-800 rounded-2xl p-6 shadow-xl">

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b border-slate-800/80 pb-2 text-indigo-400">
                Live Sales Analytics
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800/60 font-mono">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                    Total Verified Revenue
                  </span>
                  <span className="text-2xl font-black text-emerald-400">
                    ₹{salesAnalytics.totalEarnings.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800/60 font-mono">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                    Total Volumes Distributed
                  </span>
                  <span className="text-2xl font-black text-yellow-400">
                    {salesAnalytics.unitsSold} units
                  </span>
                </div>

                <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800/60 font-mono">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                    Total Inbound Order Count
                  </span>
                  <span className="text-2xl font-black text-indigo-400">
                    {salesAnalytics.totalOrders} entries
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold border-b border-slate-800/80 pb-2 text-indigo-400">
                Active Inventory Records
              </h3>

              {listedProducts.length === 0 ? (
                <p className="text-slate-400 text-xs py-8 text-center font-medium">
                  No items registered under your profile.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                        <th className="py-3 px-2">Image</th>
                        <th className="py-3 px-2">Product Details</th>
                        <th className="py-3 px-2">Pricing</th>
                        <th className="py-3 px-2">Stock</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800/50 font-medium">
                      {listedProducts.map((p) => (
                        <tr key={p._id} className="hover:bg-slate-950/30 transition">
                          <td className="py-3 px-2">
                            <div className="w-10 h-10 bg-white rounded-lg p-0.5 border border-slate-800 overflow-hidden flex items-center justify-center">
                              <img
                                src={p.image || 'https://placehold.co'}
                                alt={p.name}
                                className="max-h-full max-w-full object-contain mix-blend-multiply"
                              />
                            </div>
                          </td>

                          <td className="py-3 px-2">
                            <p className="font-bold text-slate-200 line-clamp-1 text-sm">
                              {p.name}
                            </p>
                            <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                              {p.category || 'General'}
                            </span>
                          </td>

                          <td className="py-3 px-2 font-mono text-slate-300 font-bold text-sm">
                            ₹{p.price}
                          </td>

                          <td className="py-3 px-2">
                            <span
                              className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                                p.stock > 0
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                              }`}
                            >
                              {p.stock > 0 ? `${p.stock} Left` : 'Out of Stock'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleAddNewProduct} className="space-y-4">
              <h3 className="text-lg font-bold border-b border-slate-800/80 pb-2 text-indigo-400">
                List New Market Inventory Product
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Product Title"
                    className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Electronics"
                    className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white"
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, category: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Listing Price (INR)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Price"
                    className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white font-mono"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Stock Volume Quantity
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Units"
                    className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white font-mono"
                    value={newProduct.stock}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, stock: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Visual Cover Image Resource Link (URL)
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://example.com"
                  className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white font-mono"
                  value={newProduct.image}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, image: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Product Features Description
                </label>
                <textarea
                  rows="4"
                  required
                  placeholder="Detail the structural benefits..."
                  className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none text-white resize-none"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-xs font-mono uppercase tracking-wider mt-2 transition shadow-lg cursor-pointer"
              >
                {isSubmitting
                  ? 'Registering Inventory...'
                  : 'Confirm Submission Registry ✓'}
              </button>
            </form>
          )}

          {activeTab === 'approvals' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold border-b border-slate-800/80 pb-2 text-rose-400">
                Inbound Payment Verification Queue
              </h3>

              {allOrdersQueue.filter(
                (o) =>
                  o.paymentMode === 'UPI' &&
                  o.orderStatus === 'Cancelled' &&
                  !o.adminReviewed
              ).length === 0 ? (
                <p className="text-slate-400 text-xs py-8 text-center font-medium">
                  No pending online payment holds currently tracking in queue logs.
                </p>
              ) : (
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                  {allOrdersQueue
                    .filter(
                      (o) =>
                        o.paymentMode === 'UPI' &&
                        o.orderStatus === 'Cancelled' &&
                        !o.adminReviewed
                    )
                    .map((order) => (
                      <div
                        key={order._id}
                        className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-3 font-mono text-[11px]"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800/50 pb-2">
                          <div>
                            <p className="text-slate-400">
                              Order Reference:{' '}
                              <span className="text-indigo-400 font-bold">
                                {order._id}
                              </span>
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              Date Placed:{' '}
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleApproveOrder(order._id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black font-sans px-3 py-1 rounded-lg transition text-[10px] cursor-pointer"
                            >
                              Approve ✓
                            </button>

                            <button
                              onClick={() => handleRejectOrder(order._id)}
                              className="bg-rose-600/20 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white font-sans px-3 py-1 rounded-lg transition text-[10px] cursor-pointer"
                            >
                              Decline ✕
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-slate-400">
                          <p>
                            Receiver:{' '}
                            <span className="text-slate-200">
                              {order.shippingAddress?.name || 'Customer'}
                            </span>
                          </p>

                          <p className="text-right text-white font-bold">
                            Total Collection:{' '}
                            <span className="text-yellow-400">
                              ₹{order.totalAmount}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
