
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ globalSearch, setGlobalSearch }) => {
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const updateNavbarState = () => {
      try {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        setUser(loggedInUser);

        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartCount(savedCart.length);
      } catch (error) {
        console.error('Navbar update error:', error);
        setUser(null);
        setCartCount(0);
      }
    };

    updateNavbarState();

    const interval = setInterval(updateNavbarState, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');

    alert('Signed out successfully from Apnabazaar!');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="bg-[#0e1322]/90 border-b border-slate-800 text-slate-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md shadow-lg shadow-[#060912]/50">

      {/* Premium Logo */}
      <div className="text-2xl font-black tracking-tighter">
        <Link
          to="/"
          className="bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent transform hover:scale-105 transition duration-200 block"
        >
          Apnabazaar<span className="text-indigo-500 font-normal">.</span>
        </Link>
      </div>

      {/* Connected Real-time Searching Field */}
      <div className="hidden md:flex flex-1 mx-8 max-w-2xl group">
        <input
          type="text"
          placeholder="Search items by name or category across Apnabazaar..."
          value={globalSearch}
          onChange={(e) => {
            setGlobalSearch(e.target.value);
            navigate('/');
          }}
          className="w-full bg-[#161d30] text-slate-100 placeholder-slate-500 px-4 py-2 rounded-l-xl border border-slate-700/80 focus:border-indigo-500 focus:outline-none text-sm transition"
        />

        <button
          type="button"
          onClick={() => navigate('/')}
          className="bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 px-6 font-bold rounded-r-xl text-sm transition cursor-pointer"
        >
          Search
        </button>
      </div>

      {/* Control Nodes Block */}
      <div className="flex items-center space-x-5 text-sm">
        {user ? (
          <div className="flex items-center space-x-4">

            {/* Account Dashboard */}
            <Link
              to="/profile"
              className="flex items-center space-x-2 bg-[#161d30] hover:bg-[#1f293d] border border-slate-700 px-3 py-1.5 rounded-xl transition group"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-black text-xs flex items-center justify-center uppercase shadow-md shadow-indigo-600/20 group-hover:scale-105 transition">
                {(user.name || user.email || 'U').charAt(0)}
              </div>

              <div className="text-left hidden sm:block">
                <p className="text-slate-400 text-[9px] uppercase tracking-wider font-extrabold leading-none">
                  Account
                </p>

                <p className="text-slate-200 font-bold text-xs truncate max-w-[80px] mt-0.5">
                  {user.name || 'User'}
                </p>
              </div>
            </Link>

            <button
              onClick={handleSignOut}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="bg-[#161d30] border border-slate-700 hover:border-slate-500 px-4 py-1.5 rounded-xl font-medium text-slate-300 transition duration-200 text-xs"
          >
            Sign In
          </Link>
        )}

        {user && user.role === 'seller' && (
          <Link
            to="/seller-dashboard"
            className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            Seller Panel
          </Link>
        )}

        <Link
          to="/cart"
          className="relative flex items-center space-x-2 bg-[#161d30] border border-slate-700 hover:border-indigo-500/50 p-2 rounded-xl transition group"
        >
          <span>🛒</span>

          <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-md text-[10px] font-black px-1.5 py-0.5 shadow-md shadow-indigo-500/30">
            {cartCount}
          </span>

          <span className="font-bold text-slate-300 group-hover:text-white transition hidden sm:inline text-xs">
            Cart
          </span>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
