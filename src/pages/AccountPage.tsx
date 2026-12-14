import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CustomerAddress } from '../types';
import { saveUserProfile } from '../services/storeService';
import {
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Plus,
  Trash2,
  Shield,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface AccountPageProps {
  onNavigate: (view: string) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ onNavigate }) => {
  const {
    currentUser,
    userProfile,
    isAdmin,
    canClaimAdmin,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    resetPassword,
    refreshProfile,
    claimAdminAccess,
  } = useAuth();

  // Mode: 'login' | 'register' | 'forgot'
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || '');

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSuccessMsg('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        // Normal user cancellation or retry
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Pop-up was blocked by your browser. Please allow pop-ups for this site or sign in using your email and password below.'
        );
        return;
      }
      setAuthError(
        err?.message || 'Google sign-in could not be completed. Please try again or use email sign in.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  // Address modal / addition
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newHouse, setNewHouse] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Telangana');
  const [newPincode, setNewPincode] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (authMode === 'login') {
        await loginWithEmail(email, password);
      } else if (authMode === 'register') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        await registerWithEmail(email, password, name);
      } else if (authMode === 'forgot') {
        await resetPassword(email);
        setSuccessMsg('Password reset email sent! Please check your inbox.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePhone = async () => {
    if (!currentUser) return;
    try {
      await saveUserProfile({
        userId: currentUser.uid,
        name: userProfile?.name || currentUser.displayName || 'Customer',
        email: currentUser.email || '',
        phone,
        savedAddresses: userProfile?.savedAddresses || [],
      });
      await refreshProfile();
      setSuccessMsg('Phone number updated successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e: any) {
      setAuthError(e.message || 'Could not update phone number.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const newAddr: CustomerAddress = {
        houseNumber: newHouse,
        street: newStreet,
        city: newCity,
        state: newState,
        pincode: newPincode,
      };

      const updated = [...(userProfile?.savedAddresses || []), newAddr];
      await saveUserProfile({
        userId: currentUser.uid,
        name: userProfile?.name || currentUser.displayName || 'Customer',
        email: currentUser.email || '',
        phone: userProfile?.phone || phone,
        savedAddresses: updated,
      });
      await refreshProfile();
      setShowAddressForm(false);
      setNewHouse('');
      setNewStreet('');
      setNewCity('');
      setNewPincode('');
    } catch (e: any) {
      setAuthError(e.message || 'Could not save address.');
    }
  };

  const handleDeleteAddress = async (index: number) => {
    if (!currentUser || !userProfile?.savedAddresses) return;
    try {
      const updated = userProfile.savedAddresses.filter((_, i) => i !== index);
      await saveUserProfile({
        userId: currentUser.uid,
        name: userProfile.name,
        email: userProfile.email,
        phone: userProfile.phone,
        savedAddresses: updated,
      });
      await refreshProfile();
    } catch (e: any) {
      console.warn('Error deleting address:', e);
    }
  };

  // If user is NOT logged in: Show Login / Register card
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-serif-diwali text-2xl font-bold text-[#FFFDF7]">
              {authMode === 'login'
                ? 'Welcome Back'
                : authMode === 'register'
                ? 'Create Customer Account'
                : 'Reset Password'}
            </h2>
            <p className="text-xs text-[#D8C3AD]">
              {authMode === 'login'
                ? 'Access your saved addresses and track Diwali cracker orders'
                : authMode === 'register'
                ? 'Join to save addresses and enjoy festive discounts'
                : 'Enter your registered email to receive a reset link'}
            </p>
          </div>

          {authError && (
            <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl p-3 flex items-center gap-2 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 flex items-center gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
            {authMode === 'register' && (
              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2.5 text-[#FFFDF7] pl-9 focus:border-[#F59E0B] focus:outline-hidden"
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2.5 text-[#FFFDF7] pl-9 focus:border-[#F59E0B] focus:outline-hidden"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>

            {authMode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[#D8C3AD] font-semibold">Password</label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setAuthMode('forgot')}
                      className="text-[11px] text-[#FBBF24] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2.5 text-[#FFFDF7] pl-9 focus:border-[#F59E0B] focus:outline-hidden"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] font-extrabold text-xs shadow-lg transition-all cursor-pointer"
            >
              {loading
                ? 'Processing...'
                : authMode === 'login'
                ? 'Sign In to Account'
                : authMode === 'register'
                ? 'Create New Account'
                : 'Send Password Reset Link'}
            </button>
          </form>

          {/* Social Sign In */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <button
              type="button"
              disabled={loading || googleLoading}
              onClick={handleGoogleSignIn}
              className={`w-full py-2.5 px-3 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#FFFDF7] flex items-center justify-center gap-2 transition-all ${
                loading || googleLoading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {googleLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin" />
                  <span>Signing in with Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </div>

          {/* Toggle Modes */}
          <div className="text-center text-xs text-[#857F9B]">
            {authMode === 'login' ? (
              <p>
                Don't have an account yet?{' '}
                <button
                  onClick={() => setAuthMode('register')}
                  className="text-[#FBBF24] font-bold hover:underline"
                >
                  Register here
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => setAuthMode('login')}
                  className="text-[#FBBF24] font-bold hover:underline"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // If user IS logged in: Profile Dashboard & Addresses
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header */}
      <div className="bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1C1829] border border-[#F59E0B]/40 flex items-center justify-center text-2xl font-bold text-[#FBBF24]">
            {userProfile?.name?.charAt(0) || currentUser.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-serif-diwali text-xl sm:text-2xl font-bold text-[#FFFDF7]">
              {userProfile?.name || currentUser.displayName || 'Festive Shopper'}
            </h1>
            <p className="text-xs text-[#D8C3AD] flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{currentUser.email}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              onClick={() => onNavigate('admin')}
              className="py-2 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md border border-amber-400/40"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Open Admin Dashboard</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('my-orders')}
            className="py-2 px-4 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/30 text-[#FBBF24] text-xs font-bold transition-colors"
          >
            My Orders
          </button>

          <button
            onClick={logout}
            className="py-2 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Admin claim option for authorized administrators if needed */}
      {!isAdmin && canClaimAdmin && (
        <div className="bg-amber-950/60 border border-amber-500/40 rounded-2xl p-4 flex items-center justify-between">
          <div className="text-xs text-amber-200">
            <span className="font-bold block">Administrator Authorization Detected:</span>
            <span>Click below to activate administrator privileges for {currentUser.email}.</span>
          </div>
          <button
            onClick={claimAdminAccess}
            className="py-2 px-4 rounded-xl bg-amber-500 text-black font-bold text-xs"
          >
            Activate Admin Role
          </button>
        </div>
      )}

      {/* Contact info & Saved Addresses grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Details Card */}
        <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#FFFDF7] border-b border-white/10 pb-3">
            Primary Contact Number
          </h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[#857F9B] block mb-1">Mobile for OTP & Delivery</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1 bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2 text-[#FFFDF7] text-xs focus:border-[#F59E0B] focus:outline-hidden"
                />
                <button
                  onClick={handleSavePhone}
                  className="py-2 px-3 rounded-lg bg-[#F59E0B] text-black font-bold text-xs"
                >
                  Save
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#857F9B]">
              Courier partners will contact this number during delivery dispatch.
            </p>
          </div>
        </div>

        {/* Saved Addresses Card */}
        <div className="md:col-span-2 bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F59E0B]" />
              <span>Saved Delivery Addresses</span>
            </h3>
            <button
              onClick={() => setShowAddressForm(!showAddressForm)}
              className="py-1.5 px-3 rounded-lg bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/30 text-[#FBBF24] text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Address</span>
            </button>
          </div>

          {/* New address form */}
          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="bg-[#0F0D18] p-4 rounded-xl border border-[#F59E0B]/30 space-y-3 text-xs">
              <h4 className="font-bold text-white">Add Delivery Address</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="House / Flat No."
                  value={newHouse}
                  onChange={(e) => setNewHouse(e.target.value)}
                  className="bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Colony / Area"
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  className="bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="PIN Code"
                  value={newPincode}
                  onChange={(e) => setNewPincode(e.target.value)}
                  className="bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="py-1.5 px-3 rounded-lg bg-gray-800 text-gray-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-4 rounded-lg bg-[#F59E0B] text-black font-bold text-xs"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          {/* List of saved addresses */}
          {(!userProfile?.savedAddresses || userProfile.savedAddresses.length === 0) ? (
            <p className="text-xs text-[#857F9B] py-4 text-center">
              No saved addresses yet. Add one for rapid 1-click checkout during the Diwali rush!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {userProfile.savedAddresses.map((addr, idx) => (
                <div
                  key={idx}
                  className="bg-[#1C1829] border border-white/10 rounded-xl p-3 text-xs flex justify-between items-start"
                >
                  <div>
                    <span className="font-bold text-[#FFFDF7] block">Address #{idx + 1}</span>
                    <p className="text-[#C9C4D8] mt-1 leading-relaxed">
                      {addr.houseNumber}, {addr.street}<br />
                      {addr.city}, {addr.state} — <strong>{addr.pincode}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(idx)}
                    className="text-gray-500 hover:text-rose-400 p-1"
                    title="Delete address"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
