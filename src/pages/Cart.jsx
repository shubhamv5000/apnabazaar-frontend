
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartItems(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error('Cart loading error:', error);
      setCartItems([]);
    }
  }, []);

  const saveCart = (updatedCart) => {
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('storage'));
  };

  const handleRemove = (id) => {
    const updatedCart = cartItems.filter(item => item._id !== id);
    saveCart(updatedCart);
  };

  const handleIncrease = (id) => {
    const updatedCart = cartItems.map(item => {
      if (item._id === id) {
        const currentQty = item.qty || 1;
        const stock = Number(item.stock) || 0;

        if (currentQty >= stock) {
          alert(`Sorry, you cannot purchase more than ${stock} units of this item.`);
          return item;
        }

        return { ...item, qty: currentQty + 1 };
      }
      return item;
    });

    saveCart(updatedCart);
  };

  const handleDecrease = (id) => {
    const updatedCart = cartItems.map(item => {
      if (item._id === id && (item.qty || 1) > 1) {
        return { ...item, qty: (item.qty || 1) - 1 };
      }
      return item;
    });

    saveCart(updatedCart);
  };

  const handleCheckoutRedirect = () => {
    const loggedInUser = JSON.parse(localStorage.getItem('user') || 'null');

    if (!loggedInUser) {
      alert('Please login before checkout.');
      navigate('/login');
      return;
    }

    if (loggedInUser.role === 'seller') {
      alert("Access Denied: Sellers are not permitted to checkout orders. Please use a Customer account to purchase items.");
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    navigate('/checkout');
  };

  const totalAmount = cartItems.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty) || 1),
    0
  );

  return (
    <div className="min-h-screen bg-[#0d0f14] text-slate-100 antialiased selection:bg-violet-500 selection:text-white pb-24 relative overflow-hidden">

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">

        <div className="mb-16 flex items-baseline justify-between border-b border-slate-800/60 pb-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full">
              Checkout Stage 01
            </span>
            <h2 className="text-4xl font-black tracking-tight text-white mt-3">
              Selected Items
            </h2>
          </div>

          <div className="font-mono text-sm text-slate-400">
            [ <span className="text-violet-400 font-bold">{cartItems.length}</span> ] entries loaded
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center max-w-md mx-auto text-center">
            <div className="w-20 h-20 bg-slate-900/60 rounded-3xl border border-slate-800 flex items-center justify-center text-3xl shadow-xl shadow-black/40 mb-8">
              🛸
            </div>

            <h3 className="text-xl font-bold text-white mb-2">
              Your cosmic bag is empty
            </h3>

            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              No digital goods found in your session cache.
            </p>

            <Link
              to="/"
              className="w-full bg-white hover:bg-slate-100 text-slate-950 font-bold py-4 rounded-xl text-sm transition-all tracking-wider text-center uppercase"
            >
              Discover Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

            <div className="lg:col-span-7 space-y-6">
              {cartItems.map((item) => (
                <div
                  key={item._id}
                  className="relative bg-slate-900/40 backdrop-blur-md rounded-3xl border border-slate-800/80 p-6 flex flex-col sm:flex-row items-center gap-6 justify-between group transition-all duration-300 hover:border-violet-500/40 hover:bg-slate-900/60"
                >
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-[2px] bg-violet-500 rounded-r opacity-0 group-hover:opacity-100 transition-all duration-300" />

                  <div className="flex items-center gap-6 flex-1 w-full">
                    <div className="h-24 w-24 bg-slate-950 rounded-2xl p-3 flex items-center justify-center flex-shrink-0 border border-slate-800 overflow-hidden">
                      <img
                        src={item.image || 'https://placehold.co/200'}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain brightness-90 contrast-125 mix-blend-screen group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-base text-slate-100 leading-snug line-clamp-1 tracking-wide">
                        {item.name}
                      </h4>

                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 font-medium leading-relaxed">
                        {item.description || 'No description available for this item.'}
                      </p>

                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 shadow-inner">
                          <button
                            onClick={() => handleDecrease(item._id)}
                            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg text-sm transition cursor-pointer font-bold"
                          >
                            −
                          </button>

                          <span className="text-xs font-mono font-bold text-violet-400 px-3 min-w-[32px] text-center bg-slate-900/40 rounded py-1 border border-slate-800/50">
                            {item.qty || 1}
                          </span>

                          <button
                            onClick={() => handleIncrease(item._id)}
                            disabled={(item.qty || 1) >= (Number(item.stock) || 0)}
                            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg text-sm transition cursor-pointer font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemove(item._id)}
                          className="text-xs font-mono tracking-widest text-slate-500 hover:text-rose-400 transition cursor-pointer uppercase"
                        >
                          [ delete ]
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right w-full sm:w-auto border-t sm:border-t-0 border-slate-800/60 pt-4 sm:pt-0 flex sm:flex-col justify-between items-center sm:items-end">
                    <span className="sm:hidden text-xs font-mono text-slate-500 uppercase">
                      Price
                    </span>

                    <div>
                      <p className="text-lg font-black text-white tracking-tight">
                        ₹{(Number(item.price) || 0).toLocaleString('en-IN')}
                      </p>

                      {item.qty > 1 && (
                        <p className="text-xs font-mono text-slate-400 mt-1">
                          Total: ₹{((Number(item.price) || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950/40 p-8 rounded-3xl border border-slate-800 lg:sticky lg:top-12 shadow-2xl">

              <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
                <h3 className="text-md font-mono uppercase tracking-widest text-slate-400">
                  Bill Declaration
                </h3>
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>

              <div className="space-y-4 mb-8 text-sm font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Cart Subtotal</span>
                  <span className="text-slate-200">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>Logistic Protocol</span>
                  <span className="text-emerald-400 font-bold uppercase tracking-wider text-xs">
                    Free / Secured
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-800 my-4 pt-4" />

                <div className="flex justify-between items-end pt-2">
                  <div className="font-sans">
                    <span className="block text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Net Payable
                    </span>
                    <span className="text-2xl font-black text-white tracking-tight">
                      Total Amount
                    </span>
                  </div>

                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 tracking-tighter">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCheckoutRedirect}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-xl shadow-violet-600/20 cursor-pointer text-center uppercase tracking-widest"
              >
                Authorize & Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
