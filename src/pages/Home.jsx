
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://apnabazzar-ecommerce.onrender.com';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchGlobalCatalog = async () => {
      try {
        const res = await axios.get(
          `${API_URL}/api/products/all`
        );

        const arrayData = res.data?.products || res.data || [];

        setProducts(Array.isArray(arrayData) ? arrayData : []);
      } catch (error) {
        console.error("Home screen catalog pull error:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGlobalCatalog();
  }, []);

  const handleAddToCart = (product) => {
    if (product.stock <= 0) {
      alert("⚠️ This item is currently out of stock!");
      return;
    }

    const currentCart =
      JSON.parse(localStorage.getItem('cart')) || [];

    const existingItemIndex = currentCart.findIndex(
      (item) => item._id === product._id
    );

    if (existingItemIndex > -1) {
      currentCart[existingItemIndex].qty =
        (currentCart[existingItemIndex].qty || 1) + 1;
    } else {
      currentCart.push({
        ...product,
        qty: 1
      });
    }

    localStorage.setItem(
      'cart',
      JSON.stringify(currentCart)
    );

    window.dispatchEvent(new Event('storage'));

    alert(
      `🛒 "${product.name}" added to your marketplace cart successfully!`
    );
  };

  const safeProductsArray = Array.isArray(products)
    ? products
    : [];

  const filteredProducts = safeProductsArray.filter((product) => {
    if (!product) return false;

    const matchesSearch = String(product.name || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      String(product.category || '').toLowerCase() ===
        selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = [
    'All',
    ...new Set(
      safeProductsArray
        .map((p) => p?.category)
        .filter((c) => c && typeof c === 'string')
    )
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0f14]">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-white min-h-screen font-sans">

      {/* Header & Search */}
      <div className="flex flex-col md:flex-wrap md:flex-row justify-between items-center gap-4 border-b border-slate-800/80 pb-6 mb-8">

        <div>
          <h2 className="text-3xl font-black text-yellow-400 tracking-tight">
            Marketplace Catalog
          </h2>

          <p className="text-xs text-slate-400 mt-1 font-mono uppercase tracking-widest">
            // Discover Active Listed Products Inventory
          </p>
        </div>

        <div className="w-full md:w-80 relative">
          <input
            type="text"
            placeholder="Search items..."
            className="w-full p-3 bg-[#111827] border border-slate-700 focus:border-yellow-400 rounded-xl text-sm outline-none text-white transition-all font-mono"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      {uniqueCategories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-lg shadow-yellow-500/10'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Products */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-[#111827] border border-slate-800 rounded-3xl p-6">
          <p className="text-slate-400 text-sm font-medium font-mono uppercase tracking-wide">
            // No match parameters found in our records logs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

          {filteredProducts.map((product) => (
            <div
              key={product._id}
              className="bg-[#111827] border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 shadow-xl hover:shadow-black/40 transition-all duration-300 group flex flex-col justify-between"
            >

              <div>

                {/* Product Image */}
                <div className="w-full h-48 bg-white rounded-xl p-3 flex items-center justify-center border border-slate-800/40 overflow-hidden relative mb-4">

                  <img
                    src={product.image || "https://placehold.co"}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-all duration-300"
                  />

                  {product.stock <= 0 && (
                    <span className="absolute top-2 right-2 bg-rose-600 border border-rose-400 text-white font-mono text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-md shadow-rose-950/20">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Product Category */}
                <span className="text-[10px] text-yellow-400/80 font-mono font-bold uppercase tracking-wider block mb-1">
                  {product.category || "General"}
                </span>

                {/* Product Name */}
                <h4 className="font-bold text-slate-100 group-hover:text-yellow-400 transition text-md line-clamp-1 mb-2">
                  {product.name}
                </h4>

                {/* Product Description */}
                <p className="text-xs text-slate-400 line-clamp-2 mb-4 font-normal leading-relaxed">
                  {product.description || "No specific features overview details compiled for this listing."}
                </p>

              </div>

              {/* Price & Cart */}
              <div className="border-t border-slate-800/60 pt-3 mt-4 space-y-3">

                <div className="flex items-center justify-between">

                  <div className="font-mono">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-widest">
                      Pricing
                    </span>

                    <span className="text-lg font-black text-green-400">
                      ₹{product.price?.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase bg-slate-950/40 px-2.5 py-1 rounded-lg border border-slate-800/60">
                    Vol: {product.stock || 0} left
                  </span>

                </div>

                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock <= 0}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer active:scale-95 flex items-center justify-center gap-2 ${
                    product.stock > 0
                      ? 'bg-yellow-400 hover:bg-yellow-500 text-slate-950 shadow-lg shadow-yellow-500/5 font-black'
                      : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {product.stock > 0
                    ? 'Add to Cart 🛒'
                    : 'Unavailable ✕'}
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default Home;
