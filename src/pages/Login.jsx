
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://apnabazzar-ecommerce.onrender.com';

const MASTER_SELLER_CODE = 'APNA-7788-PRO';

const Login = () => {
  const [role, setRole] = useState('buyer');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    sellerCode: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success',
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!toast.show) return;

    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));

      if (toast.type === 'success') {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        navigate(user?.role === 'seller' ? '/seller-dashboard' : '/');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [toast.show, toast.type, navigate]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError('');

    if (newRole === 'buyer') {
      setFormData((prev) => ({ ...prev, sellerCode: '' }));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (role === 'seller') {
      const enteredCode = formData.sellerCode.trim().toUpperCase();

      if (enteredCode !== MASTER_SELLER_CODE) {
        const msg = 'Invalid Seller Code! Access denied.';
        setError(msg);
        setToast({ show: true, message: msg, type: 'error' });
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        role,
        ...(role === 'seller' && {
          sellerCode: formData.sellerCode.trim().toUpperCase(),
        }),
      };

      const res = await axios.post(
        `${API_URL}/api/auth/login`,
        payload
      );

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      setToast({
        show: true,
        message:
          role === 'seller'
            ? 'Seller verified! Redirecting to dashboard...'
            : 'Welcome back! Login successful.',
        type: 'success',
      });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Login failed. Please check your credentials.';

      setError(msg);
      setToast({ show: true, message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const isSeller = role === 'seller';

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div
        className={`absolute -top-32 -left-32 w-80 h-80 rounded-full blur-3xl opacity-25 transition-colors duration-500 ${
          isSeller ? 'bg-amber-500' : 'bg-indigo-600'
        }`}
      />

      <div
        className={`absolute -bottom-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-25 transition-colors duration-500 ${
          isSeller ? 'bg-orange-600' : 'bg-cyan-500'
        }`}
      />

      <div
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border ${
          toast.show
            ? 'translate-y-0 opacity-100'
            : '-translate-y-10 opacity-0 pointer-events-none'
        } ${
          toast.type === 'success'
            ? 'bg-emerald-900 text-emerald-100 border-emerald-500/40'
            : 'bg-rose-900 text-rose-100 border-rose-500/40'
        }`}
      >
        <span className="font-bold text-xs">
          {toast.type === 'success' ? '✓' : '✕'}
        </span>
        <p className="text-xs font-semibold">{toast.message}</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-7 z-10">
        <div className="text-center mb-5">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600 mb-2">
            {isSeller ? 'SELLER PORTAL' : 'BUYER PORTAL'}
          </span>

          <h1
            className={`text-3xl font-extrabold ${
              isSeller ? 'text-amber-600' : 'text-indigo-600'
            }`}
          >
            Apnabazaar
          </h1>

          <p className="text-slate-500 text-xs mt-1">
            {isSeller
              ? 'Sign in with your unique seller key to manage your store'
              : 'Sign in to your account to continue shopping'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => handleRoleChange('buyer')}
            className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              !isSeller
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Buyer Login
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('seller')}
            className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              isSeller
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Seller Login
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl p-3 mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Email Address
            </label>

            <input
              type="email"
              required
              value={formData.email}
              placeholder="example@gmail.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600"
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-600">
                Password
              </label>

              <Link
                to="/forgot-password"
                className={`text-xs font-semibold hover:underline ${
                  isSeller ? 'text-amber-600' : 'text-indigo-600'
                }`}
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={formData.password}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 pr-14 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600"
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />

              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {isSeller && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
              <label className="block text-xs font-extrabold text-amber-800">
                Unique Seller Code
              </label>

              <input
                type="text"
                required={isSeller}
                maxLength={16}
                value={formData.sellerCode}
                placeholder="Enter secret seller key"
                className="w-full px-3.5 py-2 bg-white border border-amber-300 rounded-lg outline-none text-sm text-slate-900 placeholder:text-slate-400 font-mono font-bold uppercase tracking-widest focus:border-amber-500"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    sellerCode: e.target.value.toUpperCase(),
                  })
                }
              />

              <p className="text-[11px] text-amber-700">
                Only authorized sellers with the valid master code can sign in.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-3 rounded-xl font-bold text-sm transition shadow-md cursor-pointer disabled:opacity-60 ${
              isSeller
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {loading
              ? 'Verifying...'
              : isSeller
              ? 'Verify & Login as Seller'
              : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-slate-100 mt-5 pt-4 text-center">
          <p className="text-xs font-medium text-slate-500">
            New to Apnabazaar?{' '}
            <Link
              to="/register"
              className={`font-bold hover:underline ${
                isSeller ? 'text-amber-600' : 'text-indigo-600'
              }`}
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
