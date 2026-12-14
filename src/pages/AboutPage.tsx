import React from 'react';
import { DiyaIcon } from '../components/DiyaIcon';
import { ShieldCheck, Award, Flame, HeartHandshake, CheckCircle } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-[#1C1829] border border-[#F59E0B]/30 px-4 py-1.5 rounded-full text-xs font-bold text-[#FBBF24]">
          <DiyaIcon size={20} />
          <span>Our Festive Heritage</span>
        </div>
        <h1 className="font-serif-diwali text-3xl sm:text-4xl font-extrabold text-[#FFFDF7]">
          Lighting India’s Celebrations Since Decades
        </h1>
        <p className="text-xs sm:text-sm text-[#D8C3AD] max-w-2xl mx-auto leading-relaxed">
          Rooted in traditional fireworks craftsmanship, we craft joyful memories through pyrotechnic brilliance and festive celebration innovation.
        </p>
      </div>

      <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-3xl p-6 sm:p-10 space-y-8 shadow-xl">
        <div className="space-y-4 text-xs md:text-sm text-[#C9C4D8] leading-relaxed">
          <h2 className="font-serif-diwali text-xl font-bold text-[#FFFDF7]">
            The Promise of Festive Authenticity
          </h2>
          <p>
            For generations, traditional craftsmanship has stood as the vibrant heart of India's festive illumination industry. Every cracker in our catalog is hand-checked for safe fuse calibration, uniform composition, and strict moisture protection.
          </p>
          <p>
            By bridging master artisans directly to families and businesses across India, we eliminate multi-tier distributor markups, ensuring that you receive the freshest stock, deepest wholesale rates, and maximum safety.
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFFDF7]">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Carefully Tested Formulations</span>
            </div>
            <p className="text-xs text-[#D8C3AD]">
              Carefully formulated for joyous celebrations with vibrant sparkles, safe fuse calibration, and quality ingredients.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFFDF7]">
              <Award className="w-5 h-5 text-[#FBBF24]" />
              <span>Strict Batch Quality Testing</span>
            </div>
            <p className="text-xs text-[#D8C3AD]">
              Every manufactured lot undergoes thorough quality inspections and safety calibration checks.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFFDF7]">
              <Flame className="w-5 h-5 text-orange-400" />
              <span>Tested Fuse Precision</span>
            </div>
            <p className="text-xs text-[#D8C3AD]">
              Uniform 5-to-8 second ignition fuses allow ample retreat time, preventing premature detonation.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFFDF7]">
              <HeartHandshake className="w-5 h-5 text-pink-400" />
              <span>Fair Artisan Compensation</span>
            </div>
            <p className="text-xs text-[#D8C3AD]">
              We proudly partner with ethical factories maintaining strict safety environments and zero child labor policies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
