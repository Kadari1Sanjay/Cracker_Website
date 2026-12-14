import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { StoreSettings } from '../../types';
import { DEFAULT_STORE_SETTINGS } from '../../data/initialCatalog';
import {
  Save,
  Check,
  RotateCcw,
  Store,
  Phone,
  PhoneCall,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Truck,
  Megaphone,
  ShieldCheck,
  Eye,
  ChevronRight,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { uploadStoreSettingsImage } from '../../services/storeService';
import { validateImageFile } from '../../utils/imageOptimizer';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const { isAdmin, currentUser } = useAuth();

  const getCleanFormData = (s: Partial<StoreSettings>): StoreSettings => ({
    ...DEFAULT_STORE_SETTINGS,
    ...s,
    storeName: s?.storeName ?? DEFAULT_STORE_SETTINGS.storeName ?? '',
    phone: s?.phone ?? DEFAULT_STORE_SETTINGS.phone ?? '',
    alternativePhone: s?.alternativePhone ?? DEFAULT_STORE_SETTINGS.alternativePhone ?? '',
    whatsapp: s?.whatsapp ?? DEFAULT_STORE_SETTINGS.whatsapp ?? '',
    alternativeWhatsapp: s?.alternativeWhatsapp ?? DEFAULT_STORE_SETTINGS.alternativeWhatsapp ?? '',
    email: s?.email ?? DEFAULT_STORE_SETTINGS.email ?? '',
    address: s?.address ?? DEFAULT_STORE_SETTINGS.address ?? '',
    city: s?.city ?? DEFAULT_STORE_SETTINGS.city ?? '',
    state: s?.state ?? DEFAULT_STORE_SETTINGS.state ?? '',
    pincode: s?.pincode ?? DEFAULT_STORE_SETTINGS.pincode ?? '',
    businessHours: s?.businessHours ?? DEFAULT_STORE_SETTINGS.businessHours ?? '',
    logoUrl: s?.logoUrl ?? '',
  });

  const [formData, setFormData] = useState<StoreSettings>(() => getCleanFormData(settings));
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoProgress, setLogoProgress] = useState<string | null>(null);

  // Sync whenever settings update or load from Firestore
  useEffect(() => {
    setFormData(getCleanFormData(settings));
  }, [settings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select a valid image file.');
      return;
    }

    setUploadingLogo(true);
    setLogoProgress('Optimizing logo image...');
    setErrorMessage(null);

    try {
      const uploadedUrl = await uploadStoreSettingsImage('store-logo', file, (prog) => {
        setLogoProgress(prog.stage);
      });
      setFormData((prev) => ({ ...prev, logoUrl: uploadedUrl }));
      setLogoProgress('Logo processed & attached! Click Save Changes to commit.');
      setTimeout(() => setLogoProgress(null), 4000);
    } catch (err: any) {
      console.error('Failed to upload store logo:', err);
      setErrorMessage(err.message || 'Failed to upload logo.');
      setLogoProgress(null);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setErrorMessage('Permission denied: Only authorized store administrators can update settings.');
      return;
    }

    setSaving(true);
    setSuccess(false);
    setErrorMessage(null);

    try {
      // Ensure all fields are sanitized clean strings/numbers
      const cleanPayload: Partial<StoreSettings> = {
        ...formData,
        storeName: formData.storeName.trim(),
        phone: formData.phone.trim(),
        alternativePhone: formData.alternativePhone ? formData.alternativePhone.trim() : '',
        whatsapp: formData.whatsapp ? formData.whatsapp.trim() : '',
        alternativeWhatsapp: formData.alternativeWhatsapp ? formData.alternativeWhatsapp.trim() : '',
        email: formData.email ? formData.email.trim() : '',
        address: formData.address.trim(),
        city: formData.city ? formData.city.trim() : '',
        state: formData.state ? formData.state.trim() : '',
        pincode: formData.pincode ? formData.pincode.trim() : '',
        businessHours: formData.businessHours ? formData.businessHours.trim() : '',
        deliveryCharge: 0, // Free delivery policy guaranteed
        freeDeliveryThreshold: 0,
        minOrderAmount: 0,
      };

      await updateSettings(cleanPayload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      console.error('Settings update error:', err);
      setErrorMessage(err.message || 'Failed to persist settings to Cloud Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form back to current persisted settings in Firestore
    setFormData(getCleanFormData(settings));
    setSuccess(false);
    setErrorMessage(null);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Explicit Breadcrumbs: Admin Dashboard → Store Settings → Business Information */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[#D8C3AD] bg-[#14121D] px-4 py-2.5 rounded-xl border border-white/10">
        <span className="text-[#857F9B]">Admin Dashboard</span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
        <span className="text-[#FBBF24]">Store Settings</span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
        <span className="text-white font-bold bg-[#F59E0B]/20 text-[#FBBF24] px-2 py-0.5 rounded-md border border-[#F59E0B]/30">
          Business Information
        </span>
      </div>

      {/* Success Notification Banner */}
      {success && (
        <div className="bg-emerald-950/90 border border-emerald-500/60 rounded-xl p-4 text-xs text-emerald-200 flex items-start gap-3 shadow-xl animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-extrabold text-sm block text-emerald-300">
              ✓ Business Information Saved Successfully!
            </span>
            <p className="text-emerald-100/90 text-xs leading-relaxed">
              Your updated store settings have been written to Cloud Firestore (<code className="text-emerald-300 font-mono">settings/store</code>).
            </p>
          </div>
        </div>
      )}

      {/* Error Notification Banner */}
      {errorMessage && (
        <div className="bg-rose-950/90 border border-rose-500/60 rounded-xl p-4 text-xs text-rose-200 flex items-start gap-3 shadow-xl animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold text-sm block text-rose-300">
              Error Saving Settings
            </span>
            <p className="text-rose-100/90 text-xs">{errorMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ========================================================================= */}
        {/* SECTION 1: BUSINESS INFORMATION & STORE CONTACT (Primary Requested Section) */}
        {/* ========================================================================= */}
        <div className="bg-[#14121D] border border-[#F59E0B]/40 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-32 bg-radial from-[#F59E0B]/10 to-transparent pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F59E0B]/30 to-[#EA580C]/20 border border-[#F59E0B]/50 flex items-center justify-center text-[#FBBF24] shadow-md">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-diwali text-lg font-bold text-white flex items-center gap-2">
                  <span>Store Contact & Business Information</span>
                  <span className="text-[10px] font-mono uppercase bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40">
                    Live Sync
                  </span>
                </h3>
                <p className="text-xs text-[#D8C3AD]">
                  Manage store branding and internal business details. Public display of address, phone numbers, WhatsApp, and email is currently hidden on the storefront.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#A08E7A] bg-[#1C1829] px-3 py-1 rounded-lg border border-white/5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Admin: {currentUser?.email}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* 1. Store Name */}
            <div className="sm:col-span-2">
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Store Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Diwali Crackers Store"
                  value={formData.storeName || ''}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all font-medium"
                />
                <Store className="w-4 h-4 text-[#F59E0B] absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Shown in the top header logo, footer branding, browser title, and invoice orders.
              </span>
            </div>

            {/* Store Brand Logo */}
            <div className="sm:col-span-2 bg-[#0F0D18] p-3.5 rounded-2xl border border-white/10 space-y-2.5">
              <label className="block text-[#D8C3AD] font-semibold">
                Store Brand Logo / Emblem
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="w-14 h-14 bg-[#1C1829] rounded-xl border border-white/10 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                  {formData.logoUrl ? (
                    <img
                      src={formData.logoUrl}
                      alt="Store Logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-gray-500" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#EA580C] hover:to-[#D97706] text-[#0B0A10] font-bold text-xs transition-colors shadow-sm disabled:opacity-50">
                      {uploadingLogo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Logo from Computer</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                    </label>

                    {formData.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, logoUrl: '' }))}
                        className="text-xs text-gray-400 hover:text-red-400 px-2 py-1 rounded-lg border border-white/10 hover:border-red-500/30 transition-colors"
                      >
                        Remove Logo
                      </button>
                    )}
                  </div>
                  {logoProgress && (
                    <span className="text-[11px] text-amber-300 block">{logoProgress}</span>
                  )}
                  <span className="text-[10px] text-gray-400 block">
                    Optional. Replaces the default Diya emblem in the navigation header and footer.
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Phone Number (Primary) */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Primary Contact Number (Optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Optional (hidden on storefront)"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <Phone className="w-4 h-4 text-[#FBBF24] absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Currently hidden from the customer-facing website.
              </span>
            </div>

            {/* Alternative Contact Number */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Alternative Contact Number (Optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Optional (hidden on storefront)"
                  value={formData.alternativePhone || ''}
                  onChange={(e) => setFormData({ ...formData, alternativePhone: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <PhoneCall className="w-4 h-4 text-[#F59E0B] absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Currently hidden from the customer-facing website.
              </span>
            </div>

            {/* 3. WhatsApp Number (Primary) */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                WhatsApp Number (Optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Optional (hidden on storefront)"
                  value={formData.whatsapp || ''}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <MessageCircle className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Currently hidden from the customer-facing website.
              </span>
            </div>

            {/* Alternative WhatsApp Number */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Alternative WhatsApp Number (Optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Optional (hidden on storefront)"
                  value={formData.alternativeWhatsapp || ''}
                  onChange={(e) => setFormData({ ...formData, alternativeWhatsapp: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <MessageCircle className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Currently hidden from the customer-facing website.
              </span>
            </div>

            {/* 4. Email Address */}
            <div className="sm:col-span-2">
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Email Address (Optional)
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Optional (hidden on storefront)"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <Mail className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
              </div>
              <span className="text-[11px] text-[#857F9B] mt-1 block">
                Currently hidden from the customer-facing website.
              </span>
            </div>

            {/* 5. Complete Store Address */}
            <div className="sm:col-span-2">
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Complete Store Address (Optional)
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  placeholder="Optional (hidden on storefront)"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <MapPin className="w-4 h-4 text-rose-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* 6. City */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                City / Town (Optional)
              </label>
              <input
                type="text"
                placeholder="Optional (hidden on storefront)"
                value={formData.city || ''}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
              />
            </div>

            {/* 7. State */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                State (Optional)
              </label>
              <input
                type="text"
                placeholder="Optional (hidden on storefront)"
                value={formData.state || ''}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
              />
            </div>

            {/* 8. Pincode */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Postal PIN Code (Optional)
              </label>
              <input
                type="text"
                maxLength={10}
                placeholder="Optional (hidden on storefront)"
                value={formData.pincode || ''}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
              />
            </div>

            {/* 9. Business Hours */}
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Business Hours
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Monday to Sunday: 9:00 AM – 10:00 PM IST"
                  value={formData.businessHours || ''}
                  onChange={(e) => setFormData({ ...formData, businessHours: e.target.value })}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 pl-9 text-white focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-hidden transition-all"
                />
                <Clock className="w-4 h-4 text-blue-400 absolute left-3 top-3" />
              </div>
            </div>
          </div>

          {/* Live Storefront Visibility Summary */}
          <div className="mt-4 pt-4 border-t border-white/10 bg-[#0B0A10]/60 rounded-xl p-4 border border-white/5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
              <Eye className="w-4 h-4" />
              <span>Storefront Visibility Summary:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-[#C9C4D8]">
              <div className="bg-[#14121D] p-3 rounded-lg border border-white/5 space-y-1">
                <span className="font-semibold text-white block">Visible on Website:</span>
                <p className="text-emerald-300 font-bold">{formData.storeName || 'Diwali Crackers Store'}</p>
                <p className="text-blue-300 text-[10px]">{formData.businessHours || 'Hours not configured'}</p>
              </div>
              <div className="bg-[#14121D] p-3 rounded-lg border border-white/5 space-y-1">
                <span className="font-semibold text-white block">Hidden from Website:</span>
                <p className="text-[#857F9B] text-[10px]">
                  Store address, phone numbers, alternative numbers, WhatsApp numbers, and email address are hidden across all public pages.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 2: DELIVERY POLICY & PAYMENT GATEWAYS */}
        {/* ========================================================================= */}
        <div className="bg-[#14121D] border border-white/10 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Truck className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h3 className="font-serif-diwali text-base sm:text-lg font-bold text-white">
                Delivery Fees & Payment Mode Settings
              </h3>
              <p className="text-xs text-[#857F9B]">
                Free delivery on all orders policy (delivery charge = ₹0).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Standard Delivery Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formData.deliveryCharge ?? 0}
                onChange={(e) =>
                  setFormData({ ...formData, deliveryCharge: Number(e.target.value) })
                }
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
              <span className="text-[11px] text-emerald-400 block mt-1 font-semibold">
                ✓ Currently ₹0 (Free Delivery on all orders)
              </span>
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formData.freeDeliveryThreshold ?? 0}
                onChange={(e) =>
                  setFormData({ ...formData, freeDeliveryThreshold: Number(e.target.value) })
                }
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Minimum Order Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formData.minOrderAmount ?? 0}
                onChange={(e) =>
                  setFormData({ ...formData, minOrderAmount: Number(e.target.value) })
                }
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.codEnabled}
                onChange={(e) => setFormData({ ...formData, codEnabled: e.target.checked })}
                className="accent-[#F59E0B]"
              />
              <span className="text-[#FFFDF7] font-semibold">Enable Cash on Delivery (COD)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.onlinePaymentEnabled}
                onChange={(e) =>
                  setFormData({ ...formData, onlinePaymentEnabled: e.target.checked })
                }
                className="accent-[#F59E0B]"
              />
              <span className="text-[#FFFDF7] font-semibold">Enable Online Payment (Razorpay)</span>
            </label>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: ANNOUNCEMENT BAR & STATUTORY NOTICES */}
        {/* ========================================================================= */}
        <div className="bg-[#14121D] border border-white/10 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Megaphone className="w-5 h-5 text-[#F59E0B]" />
            <h3 className="font-serif-diwali text-base sm:text-lg font-bold text-white">
              Announcements & Customer Notices
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Top Announcement Bar
              </label>
              <input
                type="text"
                value={formData.announcement || ''}
                onChange={(e) => setFormData({ ...formData, announcement: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Homepage Hero Headline
              </label>
              <input
                type="text"
                value={formData.heroTitle || ''}
                onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Homepage Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={formData.heroSubtitle || ''}
                onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Safety Advisory Notice
              </label>
              <textarea
                rows={3}
                value={formData.safetyAdvisory || ''}
                onChange={(e) => setFormData({ ...formData, safetyAdvisory: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[#D8C3AD] font-semibold mb-1">
                Statutory / Legal Notice (Explosives Rules & 18+ Age Notice)
              </label>
              <textarea
                rows={3}
                value={formData.legalNotice || ''}
                onChange={(e) => setFormData({ ...formData, legalNotice: e.target.value })}
                className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ACTION BUTTONS: SAVE CHANGES & CANCEL */}
        {/* ========================================================================= */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="py-3 px-6 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#D8C3AD] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="py-3 px-8 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] font-extrabold text-xs flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving to Firestore...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
