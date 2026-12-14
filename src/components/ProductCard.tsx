import React from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Zap, ShieldCheck, Volume2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetails,
  onBuyNow,
}) => {
  const { addToCart, cart } = useCart();
  const cartItem = cart.find((i) => i.product.id === product.id);
  const currentInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isMaxInCart = currentInCart >= product.stock;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock || isMaxInCart) return;
    addToCart(product, 1);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onBuyNow(product);
  };

  return (
    <div
      onClick={() => onOpenDetails(product)}
      className="group relative bg-[#13111C] hover:bg-[#1C1829] border border-[#F59E0B]/20 hover:border-[#F59E0B]/50 rounded-xl overflow-hidden transition-all duration-300 shadow-md hover:shadow-2xl hover:shadow-[#F59E0B]/10 flex flex-col cursor-pointer"
    >
      {/* Visual Header / Image Container */}
      <div className="relative aspect-4/3 w-full bg-[#0F0D18] overflow-hidden flex items-center justify-center p-2">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
        />

        {/* Ambient Warm Glow behind product */}
        <div className="absolute inset-0 bg-radial from-[#F59E0B]/10 via-transparent to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10">
          {product.isFeatured && (
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-[#0B0A10] text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-sm">
              ★ Featured
            </span>
          )}
        </div>

        {/* Sound Level Badge */}
        {product.soundLevel && (
          <div className="absolute top-2.5 right-2.5 z-10">
            <span
              className={`text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-sm border flex items-center gap-1 ${
                product.soundLevel === 'High'
                  ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                  : product.soundLevel === 'Medium'
                  ? 'bg-orange-950/80 border-orange-500/40 text-orange-300'
                  : 'bg-amber-950/80 border-amber-500/40 text-amber-300'
              }`}
            >
              <Volume2 className="w-2.5 h-2.5" />
              {product.soundLevel}
            </span>
          </div>
        )}

        {/* Stock Alert Overlay */}
        {isOutOfStock ? (
          <div className="absolute inset-0 bg-[#0B0A10]/80 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-rose-900/90 text-rose-200 border border-rose-500 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        ) : isLowStock ? (
          <div className="absolute bottom-2 left-2 z-10">
            <span className="bg-amber-950/90 border border-amber-500/60 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
              Only {product.stock} left!
            </span>
          </div>
        ) : null}
      </div>

      {/* Product Information Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-medium text-[#D8C3AD]/80 uppercase tracking-wider">
            {product.categoryName}
          </span>
          <h3 className="font-sans-diwali text-base font-bold text-[#FFFDF7] group-hover:text-[#FBBF24] transition-colors mt-0.5 line-clamp-1">
            {product.name}
          </h3>
          <p className="text-xs text-[#C9C4D8] line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing and Unit */}
        <div className="mt-4 pt-3 border-t border-[#F59E0B]/10">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold text-[#FBBF24] font-sans-diwali">
                  ₹{product.price}
                </span>
                <span className="text-xs text-[#D8C3AD] font-medium">
                  / {product.unit}
                </span>
              </div>
              {product.originalPrice && product.originalPrice > product.price && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#857F9B] line-through">
                    ₹{product.originalPrice}
                  </span>
                  <span className="text-emerald-400 font-semibold text-[11px]">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                  </span>
                </div>
              )}
            </div>

            {/* Quick in-cart indicator */}
            {currentInCart > 0 && (
              <span className="text-[11px] bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40 px-2 py-0.5 rounded-full font-bold">
                {currentInCart} in Cart
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || isMaxInCart}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                isOutOfStock || isMaxInCart
                  ? 'bg-[#27223B]/60 text-gray-500 cursor-not-allowed border border-white/5'
                  : 'bg-[#27223B] hover:bg-[#36333F] text-[#FBBF24] border border-[#F59E0B]/30 hover:border-[#F59E0B]/70'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{isMaxInCart ? 'Max Added' : 'Add to Cart'}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md ${
                isOutOfStock
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] hover:shadow-[#F59E0B]/25'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
