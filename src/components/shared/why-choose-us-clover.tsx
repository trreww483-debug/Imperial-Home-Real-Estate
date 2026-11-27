import { Shield, Users, TrendingUp, HeartHandshake } from "lucide-react";

export function WhyChooseUsClover() {
  return (
    <div className="bg-[#F4F4F5] rounded-[32px] sm:rounded-[36px] overflow-hidden shadow-[0_12px_40px_-12px_rgba(0,0,0,0.07)] border border-primary-100/70 grid grid-cols-2">
      {/* ── Quadrant 1: Trusted & Verified (Top-Left) ────────────────── */}
      <div className="p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center bg-[#F4F4F5] transition-colors duration-300">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm border border-black/[0.04] flex items-center justify-center mb-4 sm:mb-6">
          <Shield className="w-6 h-6 text-primary-900 stroke-[1.75]" />
        </div>
        <h3 className="text-base sm:text-xl lg:text-[22px] font-bold text-primary-900 mb-2 sm:mb-3 tracking-tight">
          Trusted &amp; Verified
        </h3>
        <p className="text-xs sm:text-sm lg:text-base text-primary-600 leading-relaxed max-w-[260px]">
          Every property listing is verified by our expert team. We ensure complete transparency.
        </p>
      </div>

      {/* ── Quadrant 2: Expert Team (Top-Right) ───────────────────────── */}
      <div className="p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center bg-white rounded-bl-[40px] sm:rounded-bl-[56px] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative z-10 transition-colors duration-300">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#F4F4F5] shadow-inner border border-black/[0.04] flex items-center justify-center mb-4 sm:mb-6">
          <Users className="w-6 h-6 text-primary-900 stroke-[1.75]" />
        </div>
        <h3 className="text-base sm:text-xl lg:text-[22px] font-bold text-primary-900 mb-2 sm:mb-3 tracking-tight">
          Expert Team
        </h3>
        <p className="text-xs sm:text-sm lg:text-base text-primary-600 leading-relaxed max-w-[260px]">
          Our experienced professionals provide personalized guidance for your investments.
        </p>
      </div>

      {/* ── Quadrant 3: Market Insights (Bottom-Left) ─────────────────── */}
      <div className="p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center bg-white rounded-tr-[40px] sm:rounded-tr-[56px] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative z-10 transition-colors duration-300">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#F4F4F5] shadow-inner border border-black/[0.04] flex items-center justify-center mb-4 sm:mb-6">
          <TrendingUp className="w-6 h-6 text-primary-900 stroke-[1.75]" />
        </div>
        <h3 className="text-base sm:text-xl lg:text-[22px] font-bold text-primary-900 mb-2 sm:mb-3 tracking-tight">
          Market Insights
        </h3>
        <p className="text-xs sm:text-sm lg:text-base text-primary-600 leading-relaxed max-w-[260px]">
          Get access to real-time market data to make informed decisions with confidence.
        </p>
      </div>

      {/* ── Quadrant 4: Client Satisfaction (Bottom-Right) ────────────── */}
      <div className="p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center bg-[#F4F4F5] transition-colors duration-300">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm border border-black/[0.04] flex items-center justify-center mb-4 sm:mb-6">
          <HeartHandshake className="w-6 h-6 text-primary-900 stroke-[1.75]" />
        </div>
        <h3 className="text-base sm:text-xl lg:text-[22px] font-bold text-primary-900 mb-2 sm:mb-3 tracking-tight">
          Client Satisfaction
        </h3>
        <p className="text-xs sm:text-sm lg:text-base text-primary-600 leading-relaxed max-w-[260px]">
          Commitment to quality, timeliness, and exceeding our clients&apos; expectations.
        </p>
      </div>
    </div>
  );
}
