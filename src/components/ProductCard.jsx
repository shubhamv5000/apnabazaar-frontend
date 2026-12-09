
import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    let loggedInUser = null;
    let currentCart = [];

    try {
      loggedInUser = JSON.parse(localStorage.getItem('user'));
      currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    } catch (error) {
      console.error('Cart data error:', error);
      currentCart = [];
    }

    if (loggedInUser && loggedInUser.role === 'seller') {
      alert(
        'Sellers cannot purchase products. Please log in with a customer account to buy items.'
      );
      return;
    }

    const currentStock = product.stock !== undefined
      ? Number(product.stock)
      : product.quantity !== undefined
        ? Number(product.quantity)
        : product.countInStock !== undefined
          ? Number(product.countInStock)
          : 0;

    if (currentStock <= 0) {
      alert('Sorry! This product is currently out of stock.');
      return;
    }

    const existingItem = currentCart.find(
      (item) => item._id === product._id
    );

    if (existingItem) {
      const existingQty = Number(existingItem.qty) || 0;

      if (existingQty + 1 > currentStock) {
        alert(`Cannot add more. Only ${currentStock} units available.`);
        return;
      }

      existingItem.qty = existingQty + 1;
    } else {
      currentCart.push({
        ...product,
        qty: 1
      });
    }

    localStorage.setItem('cart', JSON.stringify(currentCart));

    alert('Product added to cart successfully! 🎉');

    // Notify other components about cart update
    window.dispatchEvent(new Event('cartUpdated'));
  };

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch (error) {
    console.error('User data error:', error);
  }

  const userRole = user?.role;

  const currentStock = product.stock !== undefined
    ? Number(product.stock)
    : product.quantity !== undefined
      ? Number(product.quantity)
      : product.countInStock !== undefined
        ? Number(product.countInStock)
        : 0;

  const price = Number(product.price) || 0;

  return (
    <Link
      to={`/product/${product._id}`}
      className="bg-white rounded-2xl border border-slate-200/60 p-4 flex flex-col justify-between group transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50 relative mt-3"
    >
      <div>

        {/* Product Image Frame */}
        <div className="h-48 w-full bg-slate-50/50 rounded-xl border border-slate-100 p-4 flex items-center justify-center overflow-visible shadow-inner relative">

          <img
            src={product.image}
            alt={product.name || 'Product'}
            className="max-h-full max-w-full object-contain brightness-95 group-hover:scale-105 transition-transform duration-300 mix-blend-multiply"
          />

          {/* Stock Labels */}
          {currentStock <= 0 ? (
            <span className="absolute -top-2.5 right-2 text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 px-2 py-0.5 rounded border border-rose-100 shadow-sm z-10">
              Out Of Stock
            </span>
          ) : currentStock <= 5 ? (
            <span className="absolute -top-2.5 right-2 text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 px-2 py-0.5 rounded border border-amber-200 shadow-sm animate-pulse z-10">
              ⚠️ Only {currentStock} Left!
            </span>
          ) : (
            <span className="absolute -top-2.5 right-2 text-[10px] font-bold tracking-wide bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200/40 font-mono z-10">
              Stock: {currentStock}
            </span>
          )}
        </div>

        {/* Product Information */}
        <div className="mt-4 space-y-1">

          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            {product.category || 'General'}
          </span>

          <h4 className="font-bold text-sm text-slate-900 tracking-wide line-clamp-1 pt-1 leading-snug group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h4>

          <p className="text-xs text-slate-500 line-clamp-2 pt-1 font-medium leading-relaxed">
            {product.description || 'Standard item listed inside active catalog index.'}
          </p>
        </div>
      </div>

      {/* Pricing Matrix & Call to Actions */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">

        <div>
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Price
          </span>

          <span className="text-base font-black text-slate-950 tracking-tight">
            ₹{price.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Action Button */}
        {userRole === 'seller' ? (
          <span className="bg-amber-50 text-amber-800 text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-xl border border-amber-200 text-center">
            Seller Central
          </span>
        ) : currentStock > 0 ? (
          <button
            type="button"
            onClick={handleAddToCart}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            Add ＋
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="bg-slate-100 text-slate-400 px-4 py-2 rounded-xl text-xs font-bold cursor-not-allowed border border-slate-200/30"
          >
            Sold Out
          </button>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
