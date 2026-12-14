import React from 'react';
import { AlertTriangle, ShieldCheck, Truck, Lock } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-serif-diwali text-3xl font-bold text-[#FFFDF7]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#D8C3AD]">
          Last Updated: October 2026 | Dedicated to customer data sovereignty and address protection
        </p>
      </div>

      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 sm:p-8 space-y-6 text-xs text-[#C9C4D8] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#F59E0B]" />
            <span>1. Information We Collect</span>
          </h2>
          <p>
            When placing a Diwali fireworks booking or creating an account, we collect minimal personal coordinates necessary to fulfill safe delivery: your full name, 10-digit mobile phone number, delivery address (house/street/city/state/PIN code), and optional email address for dispatch invoices.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">2. How Your Information Is Handled</h2>
          <p>
            Your delivery address is shared solely with certified logistics partners tasked with doorstep hazardous parcel transit. We strictly do not sell, rent, or trade customer directories, phone numbers, or order histories to third-party telemarketers or advertisers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">3. Payment & Authentication Security</h2>
          <p>
            Credit card numbers, UPI PINs, and bank authentication credentials are never processed or stored on our servers. Online payments are tokenized directly through encrypted payment gateway interfaces (such as Razorpay).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">4. Customer Address Rights</h2>
          <p>
            Registered customers can add, update, or remove their saved addresses at any time directly through their Account Profile dashboard.
          </p>
        </section>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-serif-diwali text-3xl font-bold text-[#FFFDF7]">
          Terms & Conditions
        </h1>
        <p className="text-xs text-[#D8C3AD]">
          Important legal advisory regarding age restrictions and regional fireworks compliance
        </p>
      </div>

      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 sm:p-8 space-y-6 text-xs text-[#C9C4D8] leading-relaxed">
        <div className="bg-amber-950/60 border border-amber-500/40 p-4 rounded-xl flex items-start gap-3 text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-white">Age Restriction (18+ Requirement):</span>
            <p>
              By accessing this store and submitting an order, you explicitly affirm that you are at least 18 years of age. Fireworks must never be purchased, unpacked, or ignited by minors without immediate adult supervision.
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">1. Regional Regulatory Compliance</h2>
          <p>
            Due to varying municipal and state regulations regarding fireworks across India, customers must ensure that the purchase, possession, and lighting of fireworks are permitted in their specific locality or municipal ward. Our store dispenses quality festive fireworks compliant with applicable guidelines.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">2. Cash on Delivery (COD) Obligations</h2>
          <p>
            When selecting Cash on Delivery, customers agree to maintain the exact payable rupee balance ready upon courier arrival. Refusal of delivery without valid cause causes substantial logistics hardship and may restrict future COD access.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">3. Safety Protocol Acknowledgment</h2>
          <p>
            Crackers must be handled exclusively in open, outdoor grounds away from dry grass, overhead powerlines, vehicles, hospitals, and educational institutions. Keep a bucket of water and sand within reach during illumination.
          </p>
        </section>
      </div>
    </div>
  );
};

export const ShippingInfoPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-serif-diwali text-3xl font-bold text-[#FFFDF7]">
          Shipping & Delivery Information
        </h1>
        <p className="text-xs text-[#D8C3AD]">
          Explosive-grade logistics, packaging standards, and estimated transit times across India
        </p>
      </div>

      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-6 sm:p-8 space-y-6 text-xs text-[#C9C4D8] leading-relaxed">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#1C1829] p-4 rounded-xl border border-white/10 space-y-1">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#F59E0B]" />
              <span>Standard Express Transit</span>
            </span>
            <p className="text-[#D8C3AD]">
              3 to 5 business days for major metropolitan hubs (Hyderabad, Bengaluru, Chennai, Mumbai, Pune, Delhi NCR).
            </p>
          </div>

          <div className="bg-[#1C1829] p-4 rounded-xl border border-white/10 space-y-1">
            <span className="font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Triple-Barrier Packaging</span>
            </span>
            <p className="text-[#D8C3AD]">
              Heavy gauge corrugation, moisture barrier shrink wrap, and impact cushioning ensure crackers arrive crisp and dry.
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">Delivery Charges: 100% Free on All Orders</h2>
          <p>
            Enjoy <strong>100% FREE Doorstep Express Delivery (₹0)</strong> on every single order across India, with zero minimum order amount required.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-[#FFFDF7]">Festival Lead Time Advisory</h2>
          <p>
            During the peak 7 days preceding Diwali, courier volumes across India experience elevated demand. We strongly recommend booking your crackers early to ensure delivery well ahead of Dhanteras and Diwali night.
          </p>
        </section>
      </div>
    </div>
  );
};
