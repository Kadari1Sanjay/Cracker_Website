import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { DiyaIcon } from '../components/DiyaIcon';
import {
  MessageCircle,
  Clock,
  Send,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 bg-[#1C1829] border border-[#F59E0B]/30 px-3.5 py-1 rounded-full text-xs font-bold text-[#FBBF24]">
          <DiyaIcon size={18} />
          <span>We're Here to Help Your Celebrations</span>
        </div>
        <h1 className="font-serif-diwali text-3xl md:text-4xl font-bold text-[#FFFDF7]">
          Contact Our Fireworks Specialists
        </h1>
        <p className="text-xs md:text-sm text-[#D8C3AD]">
          Reach out for family box recommendations, bulk festive bookings, or order inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Support Information */}
        <div className="space-y-6">
          <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-6 shadow-xl">
            <h3 className="text-base font-bold text-[#FFFDF7] pb-3 border-b border-white/10">
              Customer Support & Store Hours
            </h3>

            <div className="space-y-5 text-xs text-[#D8C3AD]">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Online Inquiry Support</h4>
                  <p className="text-[#C9C4D8] mt-0.5 leading-relaxed">
                    Use the inquiry form on this page for family box recommendations, bulk festive bookings, or help with your order.
                  </p>
                </div>
              </div>

              {settings.businessHours && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-950/70 border border-blue-500/40 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-blue-300" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Working Hours</h4>
                    <p className="text-[#C9C4D8] mt-0.5">
                      {settings.businessHours}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-950/70 border border-amber-500/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#FBBF24]" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Order Tracking</h4>
                  <p className="text-[#C9C4D8] mt-0.5 leading-relaxed">
                    Already placed an order? Sign in to check live status updates anytime in the My Orders section.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-[#FFFDF7] pb-2 border-b border-white/10">
            Send an Inquiry
          </h3>

          {submitted ? (
            <div className="bg-emerald-950/70 border border-emerald-500/50 rounded-2xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">Inquiry Received with Joy!</h4>
              <p className="text-xs text-[#D8C3AD]">
                Thank you, {name}! Our festival sales coordinator will connect with you shortly on {phone}.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="py-1.5 px-4 rounded-lg bg-[#1C1829] text-xs font-semibold text-[#FBBF24]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Rahul Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">Mobile / WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="Enter your mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">Your Inquiry / Cracker Requirements *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell us what crackers or questions you have..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
