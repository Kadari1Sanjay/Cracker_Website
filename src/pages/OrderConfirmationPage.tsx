import React, { useEffect } from 'react';
import { Order } from '../types';
import { DiyaIcon } from '../components/DiyaIcon';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Package,
  MapPin,
  Calendar,
  CreditCard,
  MessageCircle,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface OrderConfirmationPageProps {
  order: Order | null;
  onNavigate: (view: string) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  order,
  onNavigate,
}) => {
  useEffect(() => {
    // Launch celebratory confetti burst
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#FBBF24', '#EA580C', '#EC4899', '#10B981'],
      });
    } catch {
      // Ignored if confetti fails
    }
  }, []);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">No Order Found</h2>
        <button
          onClick={() => onNavigate('shop')}
          className="py-2.5 px-6 rounded-xl bg-[#F59E0B] text-black font-bold text-xs"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const shareWhatsApp = () => {
    const text = `🎉 Order Placed! My Diwali Crackers order #${order.orderNumber} for ₹${order.total} has been confirmed. Happy Diwali!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fadeIn">
      {/* Top Banner / Celebration */}
      <div className="bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-8 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-radial from-[#F59E0B]/20 via-transparent to-transparent pointer-events-none" />

        <div className="w-18 h-18 mx-auto rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold text-[#F59E0B] uppercase tracking-widest flex items-center justify-center gap-2">
            <DiyaIcon size={18} />
            <span>Auspicious Booking Confirmed</span>
            <DiyaIcon size={18} />
          </span>
          <h1 className="font-serif-diwali text-2xl sm:text-3xl font-extrabold text-[#FFFDF7]">
            Thank You for Celebrating with Us!
          </h1>
          <p className="text-xs sm:text-sm text-[#D8C3AD]">
            Your Diwali cracker order has been successfully registered and sent to our fulfillment team.
          </p>
        </div>

        {/* Order Number Pill */}
        <div className="inline-block bg-[#1C1829] border border-[#F59E0B]/40 px-5 py-2 rounded-full shadow-inner">
          <span className="text-xs text-[#857F9B] mr-2">Booking ID:</span>
          <strong className="text-sm sm:text-base font-extrabold text-[#FBBF24] tracking-wider">
            {order.orderNumber}
          </strong>
        </div>
      </div>

      {/* Order Status & Key Coordinates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#13111C] border border-[#F59E0B]/15 rounded-xl p-4 text-xs space-y-1">
          <span className="text-[#857F9B] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
            Order Date:
          </span>
          <strong className="text-[#FFFDF7] block">
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </strong>
        </div>

        <div className="bg-[#13111C] border border-[#F59E0B]/15 rounded-xl p-4 text-xs space-y-1">
          <span className="text-[#857F9B] flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5 text-[#F59E0B]" />
            Payment Mode:
          </span>
          <strong className="text-[#FFFDF7] block">
            {order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Online Payment'}
          </strong>
          <span className="text-[10px] text-emerald-400 font-semibold uppercase">
            Status: {order.paymentStatus}
          </span>
        </div>

        <div className="bg-[#13111C] border border-[#F59E0B]/15 rounded-xl p-4 text-xs space-y-1">
          <span className="text-[#857F9B] flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-[#F59E0B]" />
            Order Status:
          </span>
          <span className="inline-block bg-amber-950/80 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold text-[11px]">
            {order.orderStatus}
          </span>
        </div>
      </div>

      {/* Ordered Products Itemized */}
      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
        <h3 className="font-serif-diwali text-base font-bold text-[#FFFDF7] pb-3 border-b border-white/10">
          Crackers Booked in this Shipment
        </h3>

        <div className="divide-y divide-white/5 space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="pt-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#0F0D18] rounded-md border border-white/10 p-1 flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div>
                  <h4 className="text-[#FFFDF7] font-semibold">{item.productName}</h4>
                  <span className="text-[#857F9B]">
                    ₹{item.price} / {item.unit} × {item.quantity}
                  </span>
                </div>
              </div>
              <span className="font-bold text-[#FBBF24]">₹{item.total}</span>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-white/10 space-y-1.5 text-xs">
          <div className="flex justify-between text-[#D8C3AD]">
            <span>Items Subtotal:</span>
            <span>₹{order.subtotal}</span>
          </div>
          <div className="flex justify-between text-[#D8C3AD]">
            <span>Delivery:</span>
            <span className="text-emerald-400 font-bold">FREE (₹0)</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-[#FFFDF7] pt-2 border-t border-white/10">
            <span>Total Payable Amount:</span>
            <span className="text-xl font-extrabold text-[#FBBF24]">₹{order.total}</span>
          </div>
        </div>
      </div>

      {/* Delivery Address Breakdown */}
      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-2 text-xs">
        <h3 className="font-serif-diwali text-base font-bold text-[#FFFDF7] pb-2 border-b border-white/10 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#F59E0B]" />
          <span>Delivery Address</span>
        </h3>
        <p className="font-bold text-[#FFFDF7] pt-1">{order.customerName}</p>
        <p className="text-[#D8C3AD]">Phone: +91 {order.phone}</p>
        <p className="text-[#C9C4D8] leading-relaxed">
          {order.address.houseNumber}, {order.address.street},<br />
          {order.address.landmark ? `Near ${order.address.landmark}, ` : ''}
          {order.address.city}, {order.address.state} — <strong>{order.address.pincode}</strong>
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <button
          onClick={() => onNavigate('my-orders')}
          className="py-3 px-5 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/40 text-xs font-bold text-[#FBBF24] flex items-center gap-2 transition-all"
        >
          <Package className="w-4 h-4" />
          <span>View All My Orders</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={shareWhatsApp}
            className="py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-xs font-bold text-white flex items-center gap-2 transition-all shadow-md"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share Booking on WhatsApp</span>
          </button>

          <button
            onClick={() => onNavigate('shop')}
            className="py-3 px-5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] text-xs font-extrabold flex items-center gap-2 transition-all shadow-md"
          >
            <ShoppingBag className="w-4 h-4 fill-current" />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    </div>
  );
};
