import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { CustomerAddress, Order, PaymentMethod } from '../types';
import { createOrder, generateOrderNumber, saveUserProfile } from '../services/storeService';
import { processCodPayment, processRazorpayPayment } from '../services/paymentService';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Lock,
  ArrowRight,
  AlertCircle,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

interface CheckoutPageProps {
  onOrderSuccess: (order: Order) => void;
  onNavigate: (view: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onOrderSuccess,
  onNavigate,
}) => {
  const { cart, subtotal, deliveryCharge, grandTotal, clearCart, isMinOrderMet } = useCart();
  const { settings } = useSettings();
  const { currentUser, userProfile, refreshProfile } = useAuth();

  // Form states
  const [customerName, setCustomerName] = useState(userProfile?.name || currentUser?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [email, setEmail] = useState(userProfile?.email || currentUser?.email || '');

  // Address states
  const defaultAddr = userProfile?.savedAddresses?.[0];
  const [houseNumber, setHouseNumber] = useState(defaultAddr?.houseNumber || '');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [state, setState] = useState(defaultAddr?.state || 'Telangana');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '');
  const [landmark, setLandmark] = useState(defaultAddr?.landmark || '');
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Validate fields
  const validateForm = (): boolean => {
    if (!customerName.trim()) {
      setErrorMessage('Please enter your full name.');
      return false;
    }
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return false;
    }
    if (!houseNumber.trim()) {
      setErrorMessage('Please enter House/Flat Number.');
      return false;
    }
    if (!street.trim()) {
      setErrorMessage('Please enter Street or Area name.');
      return false;
    }
    if (!city.trim()) {
      setErrorMessage('Please enter City.');
      return false;
    }
    const cleanPin = pincode.replace(/[^0-9]/g, '');
    if (cleanPin.length !== 6) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
      return false;
    }
    setErrorMessage('');
    return true;
  };

  const handleSelectSavedAddress = (addr: CustomerAddress) => {
    setHouseNumber(addr.houseNumber);
    setStreet(addr.street);
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
    setLandmark(addr.landmark || '');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cart.length === 0) {
      setErrorMessage('Your cart is empty.');
      return;
    }
    setLoading(true);
    setErrorMessage('');

    try {
      const orderNumber = generateOrderNumber();
      const address: CustomerAddress = {
        houseNumber,
        street,
        city,
        state,
        pincode,
        landmark,
      };

      // Process payment gateway / COD verification (delivery is always ₹0)
      let paymentStatus: 'pending' | 'paid' = 'pending';
      if (paymentMethod === 'COD') {
        const codResult = await processCodPayment({
          amount: subtotal,
          orderNumber,
          customerName,
          customerPhone: phone,
          customerEmail: email,
        });
        if (!codResult.success) {
          throw new Error(codResult.message);
        }
      } else {
        const payResult = await processRazorpayPayment({
          amount: subtotal,
          orderNumber,
          customerName,
          customerPhone: phone,
          customerEmail: email,
        });
        if (!payResult.success) {
          throw new Error(payResult.message);
        }
        paymentStatus = 'paid';
      }

      // Prepare order items
      const items = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        price: item.product.price,
        unit: item.product.unit,
        quantity: item.quantity,
        total: item.product.price * item.quantity,
        imageUrl: item.product.imageUrl,
      }));

      // Create order document in Firestore (deliveryCharge is always 0)
      const newOrder = await createOrder({
        orderNumber,
        customerId: currentUser ? currentUser.uid : 'guest',
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : '',
        address: {
          houseNumber: houseNumber.trim(),
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          landmark: landmark ? landmark.trim() : '',
        },
        items,
        subtotal,
        deliveryCharge: 0,
        total: subtotal,
        paymentMethod,
        paymentStatus,
        orderStatus: 'Pending',
        statusNotes: 'Order placed by customer via web storefront with 100% Free Delivery.',
      });

      // Save address to user profile if requested
      if (currentUser && saveAddressToProfile) {
        try {
          const currentSaved = userProfile?.savedAddresses || [];
          const exists = currentSaved.some(
            (a) => a.pincode === pincode && a.houseNumber === houseNumber
          );
          if (!exists) {
            await saveUserProfile({
              userId: currentUser.uid,
              name: customerName.trim(),
              email: currentUser.email || (email ? email.trim() : ''),
              phone: phone.trim(),
              savedAddresses: [
                ...currentSaved,
                {
                  houseNumber: houseNumber.trim(),
                  street: street.trim(),
                  city: city.trim(),
                  state: state.trim(),
                  pincode: pincode.trim(),
                  landmark: landmark ? landmark.trim() : '',
                },
              ],
            });
            await refreshProfile();
          }
        } catch (profileErr) {
          console.warn('Address saving skipped:', profileErr);
        }
      }

      // Clear cart
      clearCart();

      // Navigate to order confirmation
      onOrderSuccess(newOrder);
    } catch (err: any) {
      console.error('Order submission error:', err);
      setErrorMessage(
        err.message || 'Could not place order. Please review your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const indianStates = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Delhi (NCR)',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7]">
          Secure Checkout
        </h1>
        <p className="text-xs text-[#D8C3AD] mt-1">
          Provide your delivery coordinates and select payment to complete your Diwali cracker booking.
        </p>
      </div>

      {errorMessage && (
        <div className="bg-rose-950/70 border border-rose-500/50 rounded-xl p-4 flex items-center gap-3 text-xs text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Customer Details + Address */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Customer Information */}
          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#0B0A10] text-xs flex items-center justify-center font-extrabold">
                1
              </span>
              <span>Customer Contact Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Kumar"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Mobile Number (for delivery SMS & OTP) *
                </label>
                <div className="flex">
                  <span className="bg-[#27223B] border border-r-0 border-white/10 rounded-l-lg px-3 py-2.5 text-[#D8C3AD] font-bold">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-r-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Email Address (Optional, for invoice)
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* 2. Delivery Address */}
          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#0B0A10] text-xs flex items-center justify-center font-extrabold">
                  2
                </span>
                <span>Complete Doorstep Delivery Address</span>
              </h3>
            </div>

            {/* Saved Addresses quick select if user has any */}
            {userProfile?.savedAddresses && userProfile.savedAddresses.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#F59E0B] uppercase tracking-wider block">
                  Select Saved Address:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {userProfile.savedAddresses.map((addr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSavedAddress(addr)}
                      className="text-left bg-[#1C1829] hover:bg-[#27223B] border border-white/10 p-2.5 rounded-lg text-xs transition-colors flex items-start gap-2"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div className="line-clamp-2 text-[#D8C3AD]">
                        {addr.houseNumber}, {addr.street}, {addr.city} ({addr.pincode})
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  House / Flat / Building No. *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 302, ABC Apartments"
                  value={houseNumber}
                  onChange={(e) => setHouseNumber(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Street / Colony / Area *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Road, Banjara Hills"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  City / Town *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hyderabad / Chennai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  State *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] focus:border-[#F59E0B] focus:outline-hidden cursor-pointer"
                >
                  {indianStates.map((st) => (
                    <option key={st} value={st} className="bg-[#1C1829] text-white">
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  PIN Code (6 digits) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="e.g. 500001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Nearby Landmark (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Opposite Water Tank"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2.5 text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>
            </div>

            {currentUser && (
              <label className="flex items-center gap-2 text-xs text-[#D8C3AD] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={saveAddressToProfile}
                  onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                  className="accent-[#F59E0B] rounded"
                />
                <span>Save this address to my profile for future orders</span>
              </label>
            )}
          </div>

          {/* 3. Payment Mode */}
          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#0B0A10] text-xs flex items-center justify-center font-extrabold">
                3
              </span>
              <span>Select Payment Method</span>
            </h3>

            <div className="space-y-3">
              {/* Cash on Delivery option */}
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'bg-[#1C1829] border-[#F59E0B] shadow-md shadow-[#F59E0B]/10'
                    : 'bg-[#0F0D18] border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-[#F59E0B] mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#FFFDF7] text-sm flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-emerald-400" />
                      <span>Cash on Delivery (COD)</span>
                    </span>
                    <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                      Available
                    </span>
                  </div>
                  <p className="text-xs text-[#C9C4D8] mt-1">
                    Pay with cash or UPI directly to our delivery courier partner when the parcel arrives at your doorstep.
                  </p>
                </div>
              </label>

              {/* Online Payment / Razorpay option */}
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'ONLINE'
                    ? 'bg-[#1C1829] border-[#F59E0B] shadow-md shadow-[#F59E0B]/10'
                    : 'bg-[#0F0D18] border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'ONLINE'}
                  onChange={() => setPaymentMethod('ONLINE')}
                  className="accent-[#F59E0B] mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#FFFDF7] text-sm flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#FBBF24]" />
                      <span>Online Payment (UPI, Cards, NetBanking via Razorpay)</span>
                    </span>
                    <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                      Instant Confirmation
                    </span>
                  </div>
                  <p className="text-xs text-[#C9C4D8] mt-1">
                    Supports Google Pay, PhonePe, Paytm, Visa, Mastercard, and NetBanking via 256-bit encrypted gateway.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Order Review & Confirmation CTA */}
        <div className="space-y-6">
          <div className="bg-[#13111C] border border-[#F59E0B]/30 rounded-2xl p-6 space-y-4 shadow-xl sticky top-24">
            <h3 className="font-serif-diwali text-lg font-bold text-[#FFFDF7] pb-3 border-b border-[#F59E0B]/20">
              Items in Your Order ({cart.length})
            </h3>

            {/* Compact items list */}
            <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between text-xs py-1 border-b border-white/5"
                >
                  <div className="line-clamp-1 pr-2">
                    <span className="text-[#FFFDF7] font-semibold">{item.product.name}</span>
                    <span className="text-[#857F9B] ml-1">× {item.quantity}</span>
                  </div>
                  <span className="text-[#FBBF24] font-bold shrink-0">
                    ₹{item.product.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
              <div className="flex justify-between text-[#D8C3AD]">
                <span>Items Subtotal:</span>
                <span className="font-bold text-[#FFFDF7]">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#D8C3AD]">
                <span>Delivery:</span>
                <strong className="text-emerald-400 font-bold">FREE (₹0)</strong>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#FFFDF7] pt-2 border-t border-white/10 items-baseline">
                <span>Final Payable Amount:</span>
                <span className="text-2xl font-extrabold text-[#FBBF24]">
                  ₹{subtotal}
                </span>
              </div>
            </div>

            {/* Place Order CTA Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-[#F59E0B]/25 transition-all cursor-pointer"
            >
              {loading ? (
                <span>Securing Your Booking...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {paymentMethod === 'COD' ? 'Place Order (Cash on Delivery)' : 'Proceed to Online Payment'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Guarantees */}
            <div className="text-[11px] text-[#857F9B] space-y-1 text-center pt-2">
              <p className="flex items-center justify-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero Risk • Doorstep Verification</span>
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
