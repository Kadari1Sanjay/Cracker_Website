import React from 'react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

interface CartPageProps {
  onNavigate: (view: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryCharge,
    grandTotal,
    amountNeededForFreeDelivery,
    isMinOrderMet,
    minOrderShortfall,
  } = useCart();
  const { settings } = useSettings();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#1C1829] border border-[#F59E0B]/30 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-[#F59E0B]" />
        </div>
        <h1 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7]">
          Your Festive Cart is Empty
        </h1>
        <p className="text-xs md:text-sm text-[#D8C3AD] max-w-md mx-auto">
          Explore our collection of genuine Diwali crackers, ground chakkars, sparklers, and sky fireworks to light up your celebrations.
        </p>
        <button
          onClick={() => onNavigate('shop')}
          className="py-3 px-8 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] font-bold text-sm shadow-xl hover:scale-105 transition-all"
        >
          Browse Diwali Crackers
        </button>
      </div>
    );
  }

  const freeThreshold = settings.freeDeliveryThreshold || 2500;
  const progressPercent = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#F59E0B]/20">
        <div>
          <h1 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7]">
            Festive Shopping Cart
          </h1>
          <p className="text-xs text-[#D8C3AD] mt-0.5">
            {cart.length} cracker {cart.length === 1 ? 'item' : 'items'} in your celebratory box
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Empty Cart</span>
        </button>
      </div>

      {/* Free Delivery Bar */}
      <div className="bg-[#1C1829] border border-[#F59E0B]/30 rounded-xl p-4 flex items-center justify-between text-xs">
        <span className="font-bold text-[#FFFDF7] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#FBBF24]" />
          <span className="text-emerald-400 font-bold">
            🎉 Festive Privilege: FREE DELIVERY ON ALL ORDERS (₹0)
          </span>
        </span>
        <span className="text-xs font-extrabold text-[#FBBF24] bg-[#F59E0B]/20 border border-[#F59E0B]/40 px-2.5 py-0.5 rounded-full">
          100% FREE
        </span>
      </div>

      {/* Main Cart Items + Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const isOutOfStock = item.product.stock <= 0;
            const isMaxQty = item.quantity >= item.product.stock;

            return (
              <div
                key={item.product.id}
                className="bg-[#13111C] border border-[#F59E0B]/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
              >
                {/* Product Thumbnail & Details */}
                <div className="flex items-center gap-4">
                  <div className="w-18 h-18 bg-[#0F0D18] rounded-lg p-1.5 border border-[#F59E0B]/15 shrink-0 flex items-center justify-center">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#F59E0B] tracking-wider">
                      {item.product.categoryName}
                    </span>
                    <h3 className="font-sans-diwali text-sm md:text-base font-bold text-[#FFFDF7]">
                      {item.product.name}
                    </h3>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-sm font-bold text-[#FBBF24]">
                        ₹{item.product.price}
                      </span>
                      <span className="text-xs text-[#857F9B]">
                        / {item.product.unit}
                      </span>
                    </div>
                    {isOutOfStock && (
                      <span className="text-[10px] text-rose-400 font-bold block mt-1">
                        Out of stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls & Line Total */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <div className="flex items-center bg-[#1C1829] border border-[#F59E0B]/30 rounded-lg p-1">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-1 text-[#FFFDF7] hover:text-[#FBBF24] transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-[#FFFDF7]">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={isMaxQty}
                      className="p-1 text-[#FFFDF7] hover:text-[#FBBF24] disabled:text-gray-600 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right min-w-[70px]">
                    <span className="text-xs text-[#857F9B] block">Total</span>
                    <span className="text-sm font-extrabold text-[#FBBF24]">
                      ₹{item.product.price * item.quantity}
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-400 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => onNavigate('shop')}
              className="text-xs font-bold text-[#FBBF24] hover:text-[#FFFDF7] flex items-center gap-1.5"
            >
              <span>← Continue Shopping for Crackers</span>
            </button>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-6">
          <div className="bg-[#13111C] border border-[#F59E0B]/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="font-serif-diwali text-lg font-bold text-[#FFFDF7] pb-3 border-b border-[#F59E0B]/20">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-[#D8C3AD]">
                <span>Items Subtotal:</span>
                <span className="font-bold text-[#FFFDF7]">₹{subtotal}</span>
              </div>

              <div className="flex justify-between text-[#D8C3AD]">
                <span>Delivery:</span>
                <strong className="text-emerald-400 font-bold">FREE (₹0)</strong>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-sm font-bold text-[#FFFDF7]">Grand Total:</span>
                <span className="text-2xl font-extrabold text-[#FBBF24]">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            {/* Minimum Order Warning */}
            {!isMinOrderMet && (
              <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Minimum Order Required:</span>
                  <p>
                    Please add ₹{minOrderShortfall} more items to meet our minimum order requirement of ₹{settings.minOrderAmount}.
                  </p>
                </div>
              </div>
            )}

            {/* Checkout Button */}
            <button
              onClick={() => onNavigate('checkout')}
              disabled={!isMinOrderMet}
              className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-xl ${
                isMinOrderMet
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] hover:scale-[1.02]'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Security Guarantee */}
            <div className="pt-2 text-[11px] text-[#857F9B] space-y-1 text-center">
              <p className="flex items-center justify-center gap-1 text-[#D8C3AD]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Secure Checkout & Cash on Delivery</span>
              </p>
              <p>Direct from Licensed Warehouses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
