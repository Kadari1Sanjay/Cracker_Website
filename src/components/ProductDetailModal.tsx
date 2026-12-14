import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Volume2,
  AlertTriangle,
  Share2,
  Check,
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onBuyNow,
}) => {
  const { addToCart, cart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);

  if (!product) return null;

  const cartItem = cart.find((i) => i.product.id === product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;
  const availableStock = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;

  const handleIncrement = () => {
    if (quantity < availableStock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock || availableStock <= 0) return;
    addToCart(product, quantity);
    onClose();
  };

  const handleDirectBuy = () => {
    if (isOutOfStock) return;
    onBuyNow(product, quantity);
    onClose();
  };

  const handleShare = () => {
    const text = `Check out ${product.name} at ₹${product.price} / ${product.unit} on Diwali Crackers Store!`;
    navigator.clipboard.writeText(`${text} ${window.location.origin}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0A10]/85 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-2xl bg-[#14121D] border border-[#F59E0B]/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-[#FFFDF7] p-1.5 rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Visual Column */}
        <div className="md:w-1/2 bg-[#0F0D18] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#F59E0B]/15 relative">
          <div className="w-full aspect-square flex items-center justify-center">
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="max-h-64 object-contain"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {product.soundLevel && (
              <span className="bg-amber-950/70 border border-amber-500/40 text-amber-300 text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" />
                Sound: {product.soundLevel}
              </span>
            )}
          </div>
        </div>

        {/* Product Details Column */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F59E0B] tracking-wider uppercase">
                {product.categoryName}
              </span>
              <button
                onClick={handleShare}
                className="text-xs text-[#D8C3AD] hover:text-[#FFFDF7] flex items-center gap-1 bg-[#1C1829] px-2 py-1 rounded-md border border-white/5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Share'}</span>
              </button>
            </div>

            <h2 className="text-xl md:text-2xl font-bold font-serif-diwali text-[#FFFDF7] mt-1">
              {product.name}
            </h2>

            {/* Price section */}
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#FBBF24]">
                ₹{product.price}
              </span>
              <span className="text-sm text-[#D8C3AD] font-medium">
                per {product.unit}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-[#857F9B] line-through ml-2">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>

            {/* Stock status indicator */}
            <div className="mt-3">
              {isOutOfStock ? (
                <span className="text-xs font-bold text-rose-400 bg-rose-950/50 border border-rose-500/40 px-2.5 py-1 rounded-full">
                  Currently Out of Stock
                </span>
              ) : availableStock <= 5 ? (
                <span className="text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2.5 py-1 rounded-full">
                  Hurry! Only {product.stock} left in stock
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                  ✓ In Stock ({product.stock} available)
                </span>
              )}
            </div>

            {/* Description */}
            <p className="mt-4 text-xs md:text-sm text-[#C9C4D8] leading-relaxed">
              {product.description}
            </p>

            {/* Safety advisory */}
            <div className="mt-4 bg-[#1C1829]/70 border border-[#F59E0B]/20 rounded-lg p-2.5 flex items-start gap-2 text-xs text-[#D8C3AD]">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#FFFDF7]">Safety Notice:</p>
                <p>
                  Outdoor use only. Maintain recommended safe distance of{' '}
                  <strong className="text-[#FBBF24]">{product.safetyDistance || '5-10 meters'}</strong>.
                  Keep water or sand handy.
                </p>
              </div>
            </div>
          </div>

          {/* Quantity and Actions */}
          <div className="mt-6 pt-4 border-t border-[#F59E0B]/15">
            {!isOutOfStock && (
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-[#D8C3AD]">Quantity:</span>
                <div className="flex items-center bg-[#1C1829] border border-[#F59E0B]/30 rounded-lg p-1">
                  <button
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="p-1 text-[#FFFDF7] hover:text-[#FBBF24] disabled:text-gray-600 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-[#FFFDF7]">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={quantity >= availableStock}
                    className="p-1 text-[#FFFDF7] hover:text-[#FBBF24] disabled:text-gray-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || availableStock <= 0}
                className="py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/40 text-[#FBBF24] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
              </button>
              <button
                onClick={handleDirectBuy}
                disabled={isOutOfStock}
                className="py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg hover:shadow-[#F59E0B]/25 transition-all"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
