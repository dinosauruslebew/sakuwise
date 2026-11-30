"use client";

import React from "react";
import { Sparkles } from "lucide-react";

export default function DailyEquationSection() {
  return (
    <section
      id="methodology"
      className="bg-[#F4F7F4] py-16 sm:py-20 border-y border-[#E9EFEA]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Eyebrow */}
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E7F73]">
          Sakuwise Core Formula
        </p>

        {/* Heading */}
        <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E3A2B] tracking-tight">
          The Daily Spending Equation
        </h2>

        {/* Subtitle */}
        <p className="mt-3 text-sm sm:text-base text-[#55695C] max-w-2xl mx-auto leading-relaxed">
          No more mental math at the warteg or coffee shop. SakuWise breaks your
          remaining allowance down into an intuitive, real-time daily spending
          formula.
        </p>

        {/* Equation Card */}
        <div className="mt-10 bg-white rounded-3xl shadow-[0_14px_40px_rgba(30,58,43,0.06)] border border-[#E7EDE7] p-5 sm:p-8 max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
            {/* Box 1: Remaining Allowance */}
            <div className="flex-1 bg-[#F7F8F6] border border-[#ECEFE9] rounded-2xl p-5 text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7F73]">
                Remaining Allowance
              </p>
              <p className="mt-1.5 text-2xl sm:text-[26px] font-extrabold text-[#1E3A2B] tracking-tight">
                Rp 1.200.000
              </p>
              <p className="mt-1 text-xs text-[#6E7F73]">
                Across all active pockets
              </p>
            </div>

            {/* Divide Operator */}
            <div className="flex items-center justify-center flex-shrink-0 py-1 md:py-0">
              <span className="w-8 h-8 rounded-full bg-[#F1F4F1] border border-[#E2E8E2] text-[#1E3A2B] font-bold text-base flex items-center justify-center">
                ÷
              </span>
            </div>

            {/* Box 2: Days Until Next Allowance */}
            <div className="flex-1 bg-[#F7F8F6] border border-[#ECEFE9] rounded-2xl p-5 text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7F73]">
                Days Until Next Allowance
              </p>
              <p className="mt-1.5 text-2xl sm:text-[26px] font-extrabold text-[#1E3A2B] tracking-tight">
                18 Days
              </p>
              <p className="mt-1 text-xs text-[#6E7F73]">
                Until next allowance cycle
              </p>
            </div>

            {/* Equals Operator */}
            <div className="flex items-center justify-center flex-shrink-0 py-1 md:py-0">
              <span className="w-8 h-8 rounded-full bg-[#F1F4F1] border border-[#E2E8E2] text-[#1E3A2B] font-bold text-base flex items-center justify-center">
                =
              </span>
            </div>

            {/* Box 3: Today's Spending Limit (Highlighted Dark Green) */}
            <div className="flex-1 bg-[#244833] rounded-2xl p-5 text-left text-white shadow-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/90">
                Today&apos;s Spending Limit
              </p>
              <p className="mt-1.5 text-2xl sm:text-[26px] font-extrabold tracking-tight">
                Rp 66.666
                <span className="text-sm font-medium text-emerald-200/80 ml-1">
                  / day
                </span>
              </p>
              <p className="mt-1 text-xs text-emerald-100/80">
                Safe to spend today
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Info Pill */}
        <div className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#E2E8E2] text-xs font-medium text-[#495B4E] shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#E08C38] flex-shrink-0" />
          <span>
            Auto-adjusts every time you log an expense. Spend less today, get
            more tomorrow!
          </span>
        </div>
      </div>
    </section>
  );
}
