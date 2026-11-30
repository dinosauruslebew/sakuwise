"use client";

import React from "react";
import { Lock, CheckCircle2 } from "lucide-react";

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-gradient-to-b from-[#DF9F2D] via-[#E8B758] to-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3A280A]/80">
            Simple 3-Step Flow
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E3A2B] tracking-tight">
            Master your allowance in three deliberate steps
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#2D2A24]/85 leading-relaxed">
            No complicated double-entry bookkeeping. Just 30 seconds a day to
            stay stress-free.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Step 01 */}
          <div className="bg-white rounded-3xl p-7 shadow-[0_14px_35px_rgba(30,58,43,0.08)] border border-white/80 flex flex-col justify-between">
            <div>
              <span className="text-3xl font-extrabold text-[#E5A93B]">01</span>
              <h3 className="mt-3 text-lg font-bold text-[#1E3A2B]">
                Input Monthly Allowance
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#55695C] leading-relaxed">
                Enter your monthly allowance, date of next payday, and fixed kos
                or utility bills you want protected.
              </p>
            </div>
            <div className="mt-6 bg-[#F4F6F3] border border-[#E7EDE7] rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#495B4E]">
              <Lock className="w-3.5 h-3.5 text-[#6E7F73] flex-shrink-0" />
              <span>Setup takes under 1 min</span>
            </div>
          </div>

          {/* Step 02 */}
          <div className="bg-white rounded-3xl p-7 shadow-[0_14px_35px_rgba(30,58,43,0.08)] border border-white/80 flex flex-col justify-between">
            <div>
              <span className="text-3xl font-extrabold text-[#E5A93B]">02</span>
              <h3 className="mt-3 text-lg font-bold text-[#1E3A2B]">
                Unlock Your Dynamic Daily Limit
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#55695C] leading-relaxed">
                SakuWise automatically divides your remaining funds across the
                days left until your next allowance arrives.
              </p>
            </div>
            <div className="mt-6 bg-[#244833] text-white rounded-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-100/90">Today&apos;s Limit</span>
              <span className="font-bold">Rp 66.666</span>
            </div>
          </div>

          {/* Step 03 */}
          <div className="bg-white rounded-3xl p-7 shadow-[0_14px_35px_rgba(30,58,43,0.08)] border border-white/80 flex flex-col justify-between">
            <div>
              <span className="text-3xl font-extrabold text-[#E5A93B]">03</span>
              <h3 className="mt-3 text-lg font-bold text-[#1E3A2B]">
                Log &amp; Stay Stress-Free
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#55695C] leading-relaxed">
                Record expenses in seconds. Watch your daily limit adapt in real
                time—no guilt, no guesswork.
              </p>
            </div>
            <div className="mt-6 bg-[#F4F6F3] border border-[#E7EDE7] rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#495B4E]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#244833] flex-shrink-0" />
              <span>Always stay on track</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
