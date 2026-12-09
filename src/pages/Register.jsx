
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://apnabazzar-ecommerce.onrender.com';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer'
  });

  const [message, setMessage] = useState('');
  const [toast, setToast] = useState({
    show: false,
    text: '',
    type: 'success'
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));

        if (toast.type === 'success') {
          navigate('/login');
        }
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [toast.show, toast.type, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/register`,
        formData
      );

      let displayMessage =
        response.data.message ||
        "Your account has been successfully created!";

      if (
        displayMessage.toLowerCase().includes("account created") ||
        displayMessage.toLowerCase().includes("apna bazzar")
      ) {
        displayMessage =
          "Your account has been successfully created at Apnabazaar!";
      }

      setMessage(displayMessage);

      setToast({
        show: true,
        text: displayMessage,
        type: 'success'
      });

    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        "Registration failed. Please try again.";

      setMessage(errorMsg);

      setToast({
        show: true,
        text: errorMsg,
        type: 'error'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/50 flex items-center justify-center p-4 relative overflow-hidden">

      {/* Toast Notification */}
      <div
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transform transition-all duration-500 ease-out flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl backdrop-blur-md border ${
          toast.show
            ? 'translate-y-0 opacity-100 scale-100'
            : '-translate-y-12 opacity-0 scale-95 pointer-events-none'
        } ${
          toast.type === 'success'
            ? 'bg-emerald-900/90 text-emerald-100 border-emerald-500/30 shadow-emerald-950/20'
            : 'bg-rose-900/90 text-rose-100 border-rose-500/30 shadow-rose-950/20'
        }`}
      >
        {toast.type === 'success' ? (
          <div className="w-5 h-5 bg-emerald-500 text-slate-900 rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
            ✓
          </div>
        ) : (
          <div className="w-5 h-5 bg-rose-50 text-slate-900 rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
            ✕
          </div>
        )}

        <p className="text-sm font-semibold tracking-wide">
          {toast.text}
        </p>
      </div>

      {/* Register Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/40 p-8 border border-gray-100 transition-all duration-300 hover:shadow-2xl z-10 my-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-indigo-600 tracking-tight">
            Apnabazaar
          </h1>

          <p className="text-gray-500 text-sm mt-2 font-medium">
            Create an account to start your journey
          </p>
        </div>

        {message && (
          <div
            className={`text-xs font-semibold rounded-xl p-3.5 mb-5 text-center border ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                : 'bg-rose-50 border-rose-100 text-rose-700'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>

            <input
              type="text"
              required
              placeholder="John Doe"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-slate-800 placeholder:text-slate-400 text-sm font-medium transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/5"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value
                })
              }
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>

            <input
              type="email"
              required
              placeholder="example@gmail.com"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-slate-800 placeholder:text-slate-400 text-sm font-medium transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/5"
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value
                })
              }
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Password
            </label>

            <input
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-slate-800 placeholder:text-slate-400 text-sm font-medium transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/5"
              value={formData.password}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value
                })
              }
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Join As
            </label>

            <div className="relative">
              <select
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-slate-800 text-sm font-medium transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/5 bg-white cursor-pointer appearance-none"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role: e.target.value
                  })
                }
                value={formData.role}
              >
                <option value="customer">
                  Customer (Buy Products)
                </option>

                <option value="seller">
                  Seller / Vendor (Sell Products)
                </option>
              </select>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19.5 8.25-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-indigo-200 hover:shadow-lg active:scale-[0.99] cursor-pointer text-center tracking-wide mt-2"
          >
            Create Account
          </button>

        </form>

        {/* Login Link */}
        <div className="border-t border-slate-100 mt-6 pt-5 text-center">
          <p className="text-sm font-medium text-slate-500">
            Already have an account?{' '}

            <Link
              to="/login"
              className="text-indigo-600 font-bold hover:underline ml-1"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
