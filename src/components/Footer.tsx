import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { DiyaIcon } from './DiyaIcon';
import {
  ShieldCheck,
  Truck,
  Clock,
  Sparkles,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings } = useSettings();

  return (
    <footer className="relative bg-[#0F0D18] border-t border-[#F59E0B]/20 text-[#C9C4D8] pt-14 pb-8 overflow-hidden z-10">
      {/* Golden Diya Trust Top Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#14121D] border border-[#F59E0B]/25 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#FFFDF7]">Festive Family Fireworks</h4>
              <p className="text-xs text-[#D8C3AD]">Safe family crackers with vibrant illumination</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#FFFDF7]">Safe Explosive Packaging</h4>
              <p className="text-xs text-[#D8C3AD]">Triple-layered moisture resistant boxes with express tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#FFFDF7]">Direct Wholesale Pricing</h4>
              <p className="text-xs text-[#D8C3AD]">Authentic direct wholesale festive discounts</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Diya Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName || 'Store Logo'}
                  className="h-9 w-9 object-contain rounded-lg"
                />
              ) : (
                <DiyaIcon size={34} />
              )}
              <span className="font-serif-diwali text-xl font-bold text-[#FFFDF7]">
                {settings.storeName}
              </span>
            </div>
            <p className="text-xs text-[#C9C4D8] leading-relaxed">
              Illuminating Diwali festivities across Indian homes with authentic, premium quality fireworks crafted by master artisans.
            </p>
            <div className="pt-2">
              <PWAInstallButton variant="footer" />
            </div>
          </div>

          {/* Quick Shop Links */}
          <div>
            <h4 className="text-sm font-bold text-[#FFFDF7] uppercase tracking-wider mb-4 border-b border-[#F59E0B]/20 pb-2">
              Explore Collections
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  All 55 Cracker Varieties
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Ground Chakkars & Spinners
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Majestic Flower Pots
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Sky Rockets & Aerial Shots
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  100W to 2000W Garland Walas
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Colour Sparklers (Phuljhadi)
                </button>
              </li>
            </ul>
          </div>

          {/* Customer & Policy Pages */}
          <div>
            <h4 className="text-sm font-bold text-[#FFFDF7] uppercase tracking-wider mb-4 border-b border-[#F59E0B]/20 pb-2">
              Information & Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('shipping-info')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Shipping & Delivery Zones
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Terms & Conditions (18+ Age Policy)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Privacy Policy & Data Security
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  About Our Heritage
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('my-orders')}
                  className="hover:text-[#FBBF24] transition-colors"
                >
                  Track Existing Order
                </button>
              </li>
            </ul>
          </div>

          {/* Store Hours & Support */}
          <div>
            <h4 className="text-sm font-bold text-[#FFFDF7] uppercase tracking-wider mb-4 border-b border-[#F59E0B]/20 pb-2">
              Store Hours & Support
            </h4>
            <div className="space-y-3 text-xs">
              {settings.businessHours && (
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <span>{settings.businessHours}</span>
                </div>
              )}
              <p className="text-[#D8C3AD] leading-relaxed">
                Need help with cracker selections, bulk festive bookings, or existing orders? Send us a message anytime.
              </p>
              <button
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/40 text-[#FBBF24] font-semibold px-3.5 py-2 rounded-lg transition-all cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send an Inquiry</span>
              </button>
            </div>
          </div>
        </div>

        {/* Regulatory & Safety Notice Box */}
        <div className="mt-12 bg-[#14121D]/80 border border-amber-900/40 rounded-xl p-4 text-xs text-[#D8C3AD] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-[#FFFDF7]">Statutory Notice & Safety Compliance:</span>
            <p className="leading-relaxed">
              {settings.legalNotice}
            </p>
            <p className="text-[11px] text-[#A08E7A]">
              Always ignite crackers outdoors in open areas under adult supervision. Keep water buckets, first aid, and sand at disposal. Do not ignite near dry foliage, hospitals, or vehicles.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#857F9B] gap-4">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved. Built for auspicious celebrations.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[#D8C3AD]">Cash on Delivery Available</span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">FREE Delivery on All Orders</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
