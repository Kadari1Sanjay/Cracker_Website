import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X, Share2, PlusSquare } from 'lucide-react';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'navbar' | 'mobile' | 'footer' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'navbar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already installed and running standalone, do not show button
  if (isInstalled) {
    return null;
  }

  // If not installable and not iOS, don't show unless testing/supported
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  // Mobile menu style
  if (variant === 'mobile') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-[#B45309]/30 to-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FFFDF7] text-sm font-semibold hover:border-[#F59E0B] transition-all shadow-sm ${className}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 flex items-center justify-center text-[#FBBF24]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-[#FBBF24]">Install Friends App</div>
              <div className="text-[10px] text-[#D1D5DB]">Fast access on home screen</div>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#F59E0B] text-[#0B0A10]">
            Install
          </span>
        </button>

        {showIOSGuide && (
          <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  // Footer style
  if (variant === 'footer') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1B1726] border border-[#F59E0B]/30 hover:border-[#F59E0B] text-[#FFFDF7] text-xs font-medium hover:text-[#FBBF24] transition-all ${className}`}
        >
          <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>Install Friends App</span>
        </button>

        {showIOSGuide && (
          <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  // Default navbar style
  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#D97706] to-[#F59E0B] text-[#0B0A10] hover:from-[#B45309] hover:to-[#D97706] hover:text-[#FFFDF7] transition-all duration-200 shadow-md shadow-[#F59E0B]/20 group ${className}`}
        title="Install Friends Crackers on your home screen"
      >
        <Smartphone className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
      )}
    </>
  );
};

const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-2xl bg-[#171424] border border-[#F59E0B]/40 p-5 shadow-2xl text-[#FFFDF7] relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center text-[#FBBF24]">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#FFFDF7]">Install Friends Crackers</h3>
            <p className="text-xs text-[#9CA3AF]">Add to your iPhone / iPad home screen</p>
          </div>
        </div>

        <div className="space-y-3 my-4 text-xs text-[#E5E7EB] bg-[#0E0C17] p-3.5 rounded-xl border border-white/5">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#272138] text-[#FBBF24] shrink-0 mt-0.5">
              <Share2 className="w-4 h-4" />
            </div>
            <p>
              1. Tap the <strong className="text-white">Share</strong> button in Safari toolbar at the bottom of the screen.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#272138] text-[#FBBF24] shrink-0 mt-0.5">
              <PlusSquare className="w-4 h-4" />
            </div>
            <p>
              2. Scroll down in the menu and tap <strong className="text-white">Add to Home Screen</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#F59E0B] text-[#0B0A10] font-bold text-xs hover:opacity-95 transition"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
