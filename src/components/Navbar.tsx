import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { DiyaIcon } from './DiyaIcon';
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  Shield,
  Sparkles,
  LogOut,
  Package,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, param?: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  const { settings } = useSettings();
  const { totalItems, subtotal } = useCart();
  const { currentUser, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  const handleNavClick = (view: string, param?: string) => {
    onNavigate(view, param);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0F0D18]/95 backdrop-blur-md border-b border-[#F59E0B]/20">
      {/* Top Announcement Bar */}
      {settings.announcement && (
        <div className="bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#78350F] text-[#FFFDF7] text-[11px] md:text-xs py-1 px-4 text-center font-medium flex items-center justify-center gap-2 tracking-wide">
          <Sparkles className="w-3 h-3 text-[#FDE68A] animate-spin" style={{ animationDuration: '4s' }} />
          <span>{settings.announcement}</span>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Logo & Name */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName || 'Store Logo'}
                className="h-9 w-9 object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <DiyaIcon size={34} className="group-hover:scale-110 transition-transform duration-300" />
            )}
            <div>
              <span className="font-serif-diwali text-lg md:text-xl font-bold tracking-tight text-[#FFFDF7] group-hover:text-[#FBBF24] transition-colors block leading-tight">
                {settings.storeName || 'Diwali Crackers Store'}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#F59E0B] font-semibold block">
                Premium Festive Fireworks
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6">
            <button
              onClick={() => handleNavClick('home')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'home'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('shop')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'shop'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              Shop Crackers
            </button>
            <button
              onClick={() => handleNavClick('categories')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'categories'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              Categories
            </button>
            <button
              onClick={() => handleNavClick('my-orders')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'my-orders'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              My Orders
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'about'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              About
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`text-sm font-semibold transition-colors ${
                currentView === 'contact'
                  ? 'text-[#FBBF24] border-b-2 border-[#F59E0B] pb-1'
                  : 'text-[#E6E0F0] hover:text-[#FBBF24]'
              }`}
            >
              Contact Us
            </button>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Search Input / Trigger */}
            <div className="relative">
              <div
                className={`flex items-center bg-[#1C1829] border border-[#F59E0B]/30 rounded-full px-3 py-1.5 transition-all ${
                  showSearchInput ? 'w-48 sm:w-64' : 'w-9 sm:w-56'
                }`}
              >
                <Search
                  className="w-4 h-4 text-[#F59E0B] shrink-0 cursor-pointer"
                  onClick={() => {
                    setShowSearchInput(!showSearchInput);
                    if (currentView !== 'shop') onNavigate('shop');
                  }}
                />
                <input
                  type="text"
                  placeholder="Search crackers..."
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    if (currentView !== 'shop') onNavigate('shop');
                  }}
                  className={`bg-transparent text-xs text-[#FFFDF7] placeholder-[#857F9B] focus:outline-hidden ml-2 w-full ${
                    showSearchInput ? 'block' : 'hidden sm:block'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={() => handleNavClick('cart')}
              className="relative bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/30 hover:border-[#F59E0B]/60 text-[#FFFDF7] p-2 sm:px-3 sm:py-2 rounded-xl flex items-center gap-2 transition-all group"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-[#F59E0B] group-hover:scale-110 transition-transform" />
                {totalItems > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-gradient-to-r from-[#EA580C] to-[#DC2626] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-bounce">
                    {totalItems}
                  </span>
                )}
              </div>
              <div className="hidden md:flex flex-col text-left leading-none">
                <span className="text-[10px] text-[#D8C3AD]">Cart</span>
                <span className="text-xs font-bold text-[#FBBF24]">₹{subtotal}</span>
              </div>
            </button>

            {/* Install App PWA Button */}
            <PWAInstallButton variant="navbar" className="hidden sm:inline-flex" />

            {/* Account / Login Button */}
            <button
              onClick={() => handleNavClick('account')}
              className="bg-[#1C1829] hover:bg-[#27223B] border border-white/10 hover:border-[#F59E0B]/40 text-[#FFFDF7] p-2 sm:px-3 sm:py-2 rounded-xl flex items-center gap-1.5 transition-all text-xs font-semibold"
              title={currentUser ? currentUser.email || 'My Account' : 'Sign In'}
            >
              <User className="w-4 h-4 text-[#FBBF24]" />
              <span className="hidden sm:inline">
                {currentUser ? (currentUser.displayName || 'Account') : 'Login'}
              </span>
            </button>

            {/* Admin Dashboard shortcut button if admin */}
            {isAdmin && (
              <button
                onClick={() => handleNavClick('admin')}
                className="bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-500 hover:to-orange-600 text-[#FFFDF7] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md border border-amber-400/40"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden bg-[#1C1829] border border-white/10 text-[#FFFDF7] p-2 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#14121D] border-b border-[#F59E0B]/20 px-4 pt-3 pb-6 space-y-3">
          <button
            onClick={() => handleNavClick('home')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24]"
          >
            Home
          </button>
          <button
            onClick={() => handleNavClick('shop')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24]"
          >
            Shop Crackers (Catalog)
          </button>
          <button
            onClick={() => handleNavClick('categories')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24]"
          >
            All Categories
          </button>
          <button
            onClick={() => handleNavClick('my-orders')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24] flex items-center gap-2"
          >
            <Package className="w-4 h-4 text-[#F59E0B]" />
            <span>My Orders</span>
          </button>
          <button
            onClick={() => handleNavClick('account')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24] flex items-center gap-2"
          >
            <User className="w-4 h-4 text-[#F59E0B]" />
            <span>Customer Profile & Addresses</span>
          </button>
          <button
            onClick={() => handleNavClick('about')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24]"
          >
            About Us & Our Heritage
          </button>
          <button
            onClick={() => handleNavClick('contact')}
            className="w-full text-left py-2 text-sm font-semibold text-[#E6E0F0] hover:text-[#FBBF24]"
          >
            Contact Us
          </button>

          {/* Mobile Install App Button */}
          <div className="pt-2">
            <PWAInstallButton variant="mobile" />
          </div>

          {isAdmin && (
            <div className="pt-2 border-t border-white/10">
              <button
                onClick={() => handleNavClick('admin')}
                className="w-full py-2 px-3 rounded-lg bg-amber-600/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                <span>Go to Admin Dashboard</span>
              </button>
            </div>
          )}

          {currentUser && (
            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2 text-xs text-rose-400 hover:text-rose-300 flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
