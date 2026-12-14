import React from 'react';
import { Product, Category } from '../types';
import { ProductCard } from '../components/ProductCard';
import { useSettings } from '../context/SettingsContext';
import { DiyaIcon } from '../components/DiyaIcon';
import {
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MessageCircle,
  Flame,
  ArrowRight,
  PackageCheck,
  Star,
} from 'lucide-react';

interface HomePageProps {
  products: Product[];
  categories: Category[];
  onNavigate: (view: string, param?: string) => void;
  onOpenDetails: (product: Product) => void;
  onBuyNow: (product: Product, quantity?: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  categories,
  onNavigate,
  onOpenDetails,
  onBuyNow,
}) => {
  const { settings } = useSettings();

  const featuredProducts = products.filter((p) => p.isFeatured && p.isActive).slice(0, 8);
  const bestSellers = products.filter((p) => p.isBestSeller && p.isActive).slice(0, 8);

  return (
    <div className="space-y-16 pb-12">
      {/* 1. Festive Diwali Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1C1829] via-[#14121D] to-[#0F0D18] border-b border-[#F59E0B]/20 pt-16 pb-20 md:pt-24 md:pb-28">
        {/* Subtle Decorative Golden Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-radial from-[#F59E0B]/10 via-[#EA580C]/5 to-transparent pointer-events-none blur-2xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Top Festive Diya Ornament */}
          <div className="inline-flex items-center gap-2.5 bg-[#1C1829]/90 border border-[#F59E0B]/40 px-4 py-1.5 rounded-full shadow-lg mb-6 backdrop-blur-sm animate-pulse">
            <DiyaIcon size={22} />
            <span className="text-xs font-bold text-[#FBBF24] tracking-wider uppercase">
              Shubh Deepavali 2026 Celebration Store
            </span>
            <DiyaIcon size={22} />
          </div>

          {/* Strong Diwali Headline */}
          <h1 className="font-serif-diwali text-3xl sm:text-5xl md:text-6xl font-extrabold text-[#FFFDF7] tracking-tight max-w-4xl mx-auto leading-tight md:leading-tight">
            Celebrate Diwali with <br />
            <span className="bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#EA580C] bg-clip-text text-transparent drop-shadow-sm">
              Light, Joy & Fireworks
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-sm sm:text-base md:text-lg text-[#D8C3AD] max-w-2xl mx-auto leading-relaxed">
            {settings.heroSubtitle ||
              'Experience authentic festive celebration. Vibrant colour sparklers, ground chakkars, majestic flower pots, and grand aerial shots delivered directly to your home.'}
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('shop')}
              className="py-3.5 px-8 rounded-xl text-sm font-extrabold flex items-center gap-2.5 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] shadow-xl hover:shadow-[#F59E0B]/30 hover:scale-105 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 fill-current" />
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('categories')}
              className="py-3.5 px-6 rounded-xl text-sm font-bold flex items-center gap-2 bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/40 text-[#FBBF24] hover:text-[#FFFDF7] transition-all"
            >
              <span>Explore Categories</span>
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="mt-12 pt-8 border-t border-[#F59E0B]/15 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
            <div className="flex items-center gap-2 text-xs text-[#FFFDF7]">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Premium Quality Fireworks</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#FFFDF7]">
              <Truck className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span>Safe Express Delivery</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#FFFDF7]">
              <PackageCheck className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span>Cash on Delivery</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#FFFDF7]">
              <Star className="w-4 h-4 text-amber-400 shrink-0 fill-current" />
              <span>Direct Wholesale Rates</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Categories Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#F59E0B] tracking-wider uppercase">
              <Flame className="w-4 h-4" />
              <span>Curated Collections</span>
            </div>
            <h2 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7] mt-1">
              Shop by Category
            </h2>
          </div>
          <button
            onClick={() => onNavigate('categories')}
            className="text-xs font-bold text-[#FBBF24] hover:text-[#FFFDF7] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id && p.isActive).length;
            return (
              <div
                key={cat.id}
                onClick={() => onNavigate('shop', cat.id)}
                className="group bg-[#13111C] hover:bg-[#1C1829] border border-[#F59E0B]/20 hover:border-[#F59E0B]/60 rounded-xl p-4 text-center cursor-pointer transition-all duration-300 shadow-md hover:-translate-y-1"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-[#1C1829] group-hover:bg-[#F59E0B]/20 border border-[#F59E0B]/30 flex items-center justify-center transition-colors">
                  <DiyaIcon size={24} />
                </div>
                <h3 className="font-sans-diwali text-sm font-bold text-[#FFFDF7] group-hover:text-[#FBBF24] mt-3">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-[#857F9B] mt-1 block">
                  {count > 0 ? `${count} Varieties` : 'Explore'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Diwali Crackers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#F59E0B] tracking-wider uppercase">
              <Sparkles className="w-4 h-4" />
              <span>Handpicked Highlights</span>
            </div>
            <h2 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7] mt-1">
              Featured Diwali Fireworks
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold text-[#FBBF24] hover:text-[#FFFDF7] flex items-center gap-1"
          >
            <span>See All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetails={onOpenDetails}
              onBuyNow={(prod) => onBuyNow(prod, 1)}
            />
          ))}
        </div>
      </section>

      {/* 4. Special Diwali Offers & Family Hamper Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#2A1700] via-[#451A03] to-[#1F162B] border border-[#F59E0B]/40 p-8 md:p-12 shadow-2xl">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FBBF24] text-xs font-extrabold px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auspicious Diwali Special Privilege</span>
            </div>
            <h3 className="font-serif-diwali text-2xl md:text-4xl font-extrabold text-[#FFFDF7] leading-tight">
              FREE DELIVERY ON ALL ORDERS
            </h3>
            <p className="mt-3 text-xs md:text-sm text-[#D8C3AD] leading-relaxed">
              Order your complete family fireworks box with peace of mind. All packages include free safety goggles, slow-burning sparkler punk sticks, and tamper-evident packaging.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigate('shop')}
                className="py-3 px-6 rounded-xl text-xs md:text-sm font-bold bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] text-[#0B0A10] shadow-lg transition-all"
              >
                Claim Festive Offer
              </button>
              <span className="text-xs text-[#D8C3AD]">
                * Cash on Delivery available at checkout
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#F59E0B] tracking-wider uppercase">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Customer Favorites</span>
            </div>
            <h2 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7] mt-1">
              Top Diwali Best Sellers
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold text-[#FBBF24] hover:text-[#FFFDF7] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetails={onOpenDetails}
              onBuyNow={(prod) => onBuyNow(prod, 1)}
            />
          ))}
        </div>
      </section>

      {/* 6. Why Shop With Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-[#F59E0B] uppercase tracking-wider">
            Quality & Authenticity
          </span>
          <h2 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7] mt-1">
            Why Celebrate With Our Crackers?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-xl p-6 text-center hover:border-[#F59E0B]/40 transition-colors">
            <div className="w-14 h-14 mx-auto rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mb-4">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-[#FFFDF7]">Safe Festive Pyrotechnics</h3>
            <p className="mt-2 text-xs text-[#C9C4D8] leading-relaxed">
              Crafted for family enjoyment with reliable fuse calibration, brilliant bursts, and high quality manufacturing standards.
            </p>
          </div>

          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-xl p-6 text-center hover:border-[#F59E0B]/40 transition-colors">
            <div className="w-14 h-14 mx-auto rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center mb-4">
              <Truck className="w-7 h-7 text-[#FBBF24]" />
            </div>
            <h3 className="text-base font-bold text-[#FFFDF7]">Heavy Duty Explosive Safe Logistics</h3>
            <p className="mt-2 text-xs text-[#C9C4D8] leading-relaxed">
              Dispatched with specialised hazardous cargo protocols, moisture barrier wrapping, and direct doorstep tracking for damage-free delivery.
            </p>
          </div>

          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-xl p-6 text-center hover:border-[#F59E0B]/40 transition-colors">
            <div className="w-14 h-14 mx-auto rounded-xl bg-orange-950/60 border border-orange-500/40 flex items-center justify-center mb-4">
              <DiyaIcon size={30} />
            </div>
            <h3 className="text-base font-bold text-[#FFFDF7]">Experienced Master Craftsmanship</h3>
            <p className="mt-2 text-xs text-[#C9C4D8] leading-relaxed">
              Sourced straight from trusted manufacturing houses with genuine batch numbers, proper testing, and unbeatable festival wholesale pricing.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Quick Inquiry & Assistance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14121D] border border-emerald-500/30 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4 text-left">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center shrink-0">
              <MessageCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#FFFDF7]">Need Help Choosing or Custom Order?</h3>
              <p className="text-xs text-[#D8C3AD]">
                Send us an inquiry for family hampers, custom cracker selections, and bulk festive bookings.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('contact')}
              className="py-3 px-6 rounded-xl text-xs font-bold bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] flex items-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
