
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://apnabazzar-ecommerce.onrender.com';

const Checkout = () => {
  const [cartItems, setCartItems] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [paymentMode, setPaymentMode] = useState('COD');
  const [showQR, setShowQR] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [timeLeft, setTimeLeft] = useState(300);
  const [successCountdown, setSuccessCountdown] = useState(5);
  const [isProcessing, setIsProcessing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    setCartItems(JSON.parse(localStorage.getItem('cart')) || []);

    const loggedInUser = JSON.parse(localStorage.getItem('user'));

    if (loggedInUser) {
      setSavedAddresses(
        JSON.parse(
          localStorage.getItem(`addresses_${loggedInUser.id}`)
        ) || []
      );
    }
  }, []);

  useEffect(() => {
    if (!showQR || paymentStatus !== 'pending') return;

    if (timeLeft === 0) {
      alert(
        "⏱️ Payment window expired! The transaction request has been automatically cancelled."
      );
      setShowQR(false);
      setTimeLeft(300);
      return;
    }

    const timer = setInterval(
      () => setTimeLeft((prev) => prev - 1),
      1000
    );

    return () => clearInterval(timer);
  }, [showQR, timeLeft, paymentStatus]);

  useEffect(() => {
    if (paymentStatus !== 'order_success') return;

    if (successCountdown === 0) {
      setPaymentStatus('success');
      return;
    }

    const redirectTimer = setInterval(
      () => setSuccessCountdown((prev) => prev - 1),
      1000
    );

    return () => clearInterval(redirectTimer);
  }, [paymentStatus, successCountdown]);

  const totalAmount = cartItems.reduce(
    (acc, item) => acc + item.price * (item.qty || 1),
    0
  );

  const upiID = "shubhamv52500-3@okaxis";
  const upiPayeeName = "Shubham Verma";

  const upiURL = `upi://pay?pa=${upiID}&pn=${encodeURIComponent(
    upiPayeeName
  )}&am=${totalAmount.toFixed(2)}&cu=INR`;

  const saveOrderToDatabase = async () => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));

    const verifiedUserId = loggedInUser?._id || loggedInUser?.id;

    if (!verifiedUserId) {
      alert("Session expired! Please log in again.");
      navigate('/login');
      return;
    }

    const fullAddress = `${address.street}, ${
      address.landmark ? address.landmark + ', ' : ''
    }${address.city}, ${address.state} - ${address.pincode}`;

    const orderPayload = {
      userId: verifiedUserId,

      items: cartItems.map((i) => ({
        product: i._id || i.id,
        name: i.name,
        price: Number(i.price),
        qty: Number(i.qty || 1),
        image: i.image || '',
        seller:
          i.seller?._id ||
          i.seller?.id ||
          i.seller ||
          verifiedUserId
      })),

      shippingAddress: {
        name: address.name,
        phone: address.phone,
        city: address.city,
        street: fullAddress
      },

      totalAmount: Number(totalAmount),

      paymentMode: paymentMode === 'Online' ? 'UPI' : 'COD'
    };

    try {
      await axios.post(
        `${API_URL}/api/orders/new`,
        orderPayload
      );

      localStorage.removeItem('cart');
      navigate('/orders');

    } catch (error) {
      console.error(
        "Mongoose Rejection Error Log:",
        error.response?.data || error.message
      );

      alert(
        `Database Rejection: ${
          error.response?.data?.error ||
          error.response?.data?.message ||
          "Database Insertion Failure."
        }`
      );

      setPaymentStatus('pending');
      setShowQR(false);
      setSuccessCountdown(5);
    }
  };

  useEffect(() => {
    if (paymentStatus === 'success') {
      saveOrderToDatabase();
    }
  }, [paymentStatus]);

  const triggerPaymentVerification = () => {
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setPaymentStatus('order_success');
    }, 1500);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      return alert("Your cart is empty!");
    }

    if (!localStorage.getItem('user')) {
      alert("Please Sign-In first!");
      navigate('/login');
      return;
    }

    if (paymentMode === 'Online') {
      setTimeLeft(300);
      setPaymentStatus('pending');
      setShowQR(true);
    } else {
      setPaymentStatus('order_success');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white">
      <h2 className="text-2xl font-black text-yellow-400 mb-6">
        Secure Marketplace Checkout
      </h2>

      {savedAddresses.length > 0 && !showQR && (
        <div className="bg-[#111827] p-5 rounded-2xl border border-slate-800 mb-6">
          <h3 className="text-sm font-extrabold uppercase text-indigo-400 mb-3">
            📍 Select a Saved Address
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                onClick={() =>
                  setAddress({
                    name: addr.fullName,
                    phone: addr.phone,
                    street: addr.street,
                    landmark: addr.landmark || '',
                    city: addr.city,
                    state: addr.state,
                    pincode: addr.pincode
                  })
                }
                className="bg-[#1f2937]/40 border border-slate-800 hover:border-yellow-500/50 p-4 rounded-xl cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <p className="font-bold text-sm text-slate-200">
                    {addr.fullName}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>

                <button
                  type="button"
                  className="mt-3 w-full bg-slate-800 text-slate-300 text-[11px] font-bold py-1.5 rounded-lg"
                >
                  Use This Address
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#111827] p-6 rounded-2xl border border-slate-800 h-fit relative">

          {paymentStatus === 'order_success' && (
            <div className="absolute inset-0 bg-[#111827] rounded-2xl flex flex-col items-center justify-center p-6 text-center z-30">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center text-3xl mb-4">
                ✓
              </div>

              <h3 className="text-2xl font-black text-white">
                Order Placed Successfully!
              </h3>

              <p className="text-sm text-slate-400 mt-2 max-w-sm">
                {paymentMode === 'Online'
                  ? "Your request is sent. Order will be tracked once checked against system validations."
                  : "Your Cash-on-Delivery order has been processed."}
              </p>

              <div className="mt-6 bg-[#1f2937] px-6 py-3 rounded-xl border border-slate-800 text-xs font-mono">
                Redirecting in{' '}
                <span className="text-yellow-400 font-bold text-sm">
                  0{successCountdown}s
                </span>
                ...
              </div>
            </div>
          )}

          {isProcessing && paymentStatus === 'pending' && (
            <div className="absolute inset-0 bg-[#111827]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mb-4" />
              <h4 className="text-md font-bold text-white">
                Routing Order Transaction Data...
              </h4>
            </div>
          )}

          {!showQR ? (
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <h3 className="text-lg font-bold border-b border-slate-800 pb-2">
                Shipping Information
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none"
                  value={address.name}
                  onChange={(e) =>
                    setAddress({ ...address, name: e.target.value })
                  }
                />

                <input
                  type="tel"
                  placeholder="Phone"
                  required
                  className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value })
                  }
                />
              </div>

              <input
                type="text"
                placeholder="Street Area"
                required
                className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none"
                value={address.street}
                onChange={(e) =>
                  setAddress({ ...address, street: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Landmark (Optional)"
                className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none"
                value={address.landmark}
                onChange={(e) =>
                  setAddress({ ...address, landmark: e.target.value })
                }
              />

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="City"
                  required
                  className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none"
                  value={address.city}
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                />

                <input
                  type="text"
                  placeholder="State"
                  required
                  className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none"
                  value={address.state}
                  onChange={(e) =>
                    setAddress({ ...address, state: e.target.value })
                  }
                />

                <input
                  type="number"
                  placeholder="Pincode"
                  required
                  className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-sm outline-none"
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({ ...address, pincode: e.target.value })
                  }
                />
              </div>

              <h3 className="text-lg font-bold border-b border-slate-800 pt-2 pb-2">
                Payment Gateway
              </h3>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 bg-[#1f2937] border border-slate-700 px-4 py-3 rounded-xl cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === 'COD'}
                    onChange={() => setPaymentMode('COD')}
                    className="accent-yellow-400"
                  />
                  <span className="text-sm font-semibold">COD</span>
                </label>

                <label className="flex items-center gap-2 bg-[#1f2937] border border-slate-700 px-4 py-3 rounded-xl cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === 'Online'}
                    onChange={() => setPaymentMode('Online')}
                    className="accent-yellow-400"
                  />
                  <span className="text-sm font-semibold">
                    UPI QR Code
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-950 py-3.5 rounded-xl text-sm font-bold uppercase mt-2"
              >
                Confirm Order
              </button>
            </form>
          ) : (
            <div className="text-center space-y-5 py-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-md font-bold">UPI Terminal Node</h3>

                <div className="font-mono text-xs font-bold text-rose-400 bg-rose-500/10 px-3 py-1 rounded-lg">
                  Expires In: {Math.floor(timeLeft / 60)}:
                  {(timeLeft % 60).toString().padStart(2, '0')}
                </div>
              </div>

              <div className="w-48 h-48 bg-white p-3 rounded-2xl mx-auto flex items-center justify-center border-4 border-slate-800">
                <QRCodeSVG
                  value={upiURL}
                  size={170}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <p className="text-sm text-slate-300">
                Scan QR to pay{' '}
                <span className="text-yellow-400 font-black">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </p>

              <button
                onClick={triggerPaymentVerification}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black py-3.5 rounded-xl text-sm uppercase"
              >
                I Have Completed The Payment
              </button>

              <button
                type="button"
                onClick={() => setShowQR(false)}
                className="text-xs text-slate-500 hover:text-white underline block mx-auto mt-2"
              >
                Cancel & Edit
              </button>
            </div>
          )}
        </div>

        <div className="bg-[#111827] p-6 rounded-2xl border border-slate-800 h-fit space-y-4">
          <h3 className="text-lg font-bold border-b border-slate-800 pb-2">
            Order Summary
          </h3>

          <div className="divide-y divide-slate-800/60 max-h-[40vh] overflow-y-auto">
            {cartItems.map((item) => (
              <div
                key={item._id || item.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 object-contain bg-white rounded-lg p-0.5"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-200 line-clamp-1">
                      {item.name}
                    </p>

                    <p className="text-xs text-slate-400 mt-0.5">
                      Qty: {item.qty || 1} × ₹{item.price}
                    </p>
                  </div>
                </div>

                <span className="text-sm font-bold text-slate-100">
                  ₹{item.price * (item.qty || 1)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2 text-sm text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-slate-200 font-semibold">
                ₹{totalAmount}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-emerald-400 font-bold uppercase text-xs">
                Free
              </span>
            </div>

            <div className="flex justify-between items-baseline border-t border-dashed border-slate-800 pt-3 text-white">
              <span className="font-bold">Net Total</span>
              <span className="text-xl font-black text-yellow-400">
                ₹{totalAmount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
