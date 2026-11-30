"use client";

import React from "react";
import NextImage from "next/image";
import {
  Wallet,
  Layers,
  Zap,
  BarChart3,
  Activity,
  TrendingUp,
  BellRing,
} from "lucide-react";

interface FeaturesSectionProps {
  onSelectFeature?: () => void;
}

export default function FeaturesSection({
  onSelectFeature,
}: FeaturesSectionProps) {
  return (
    <section id="features" className="bg-[#FAF8F5] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E7F73]">
            Designed for Daily Campus Life
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#1E3A2B] tracking-tight leading-snug">
            Built for student life, not corporate treasuries.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#55695C] leading-relaxed">
            Simple tools crafted specifically for Indonesian students managing
            monthly allowances, kos bills, and weekend hangouts.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Monthly Income & Allowance */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#E8F3EC] text-[#244833] flex items-center justify-center mb-4">
                <Wallet className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                1. Monthly Income &amp; Allowance
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Track allowance, freelance gigs, and scholarships in one place
                so you always know your true starting balance.
              </p>
            </div>
            <div className="mt-5 bg-[#F4F6F3] rounded-2xl px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#6E7F73]">
                Monthly Allowance
              </p>
              <p className="text-sm font-extrabold text-[#1E3A2B] mt-0.5">
                Rp 2.500.000
              </p>
            </div>
          </div>

          {/* Card 2: All-Student Pockets */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#FDF3E3] text-[#B47B22] flex items-center justify-center mb-4">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                2. All-Student Pockets
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Organize your money into Food, Daily Needs, Campus Supplies,
                Bills &amp; Rent, and Emergency Savings.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5">
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F6F3] text-[#244833]">
                Food &amp; Kos
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F6F3] text-[#244833]">
                Transport
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F6F3] text-[#244833]">
                Academic
              </span>
            </div>
          </div>

          {/* Card 3: Real-Time Tracking */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#E8F3EC] text-[#244833] flex items-center justify-center mb-4">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                3. Real-Time Tracking
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Log daily spending in seconds. Know immediately if a coffee run
                puts you over today&apos;s limit.
              </p>
            </div>
            <div className="mt-5 bg-[#F4F6F3] rounded-full px-3.5 py-2 flex items-center justify-between text-[11px]">
              <span className="text-[#55695C] font-medium">Remaining today:</span>
              <span className="font-bold text-[#D94F3D]">Rp 42.500</span>
            </div>
          </div>

          {/* Card 4: Past-Pace Review */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#FDF3E3] text-[#B47B22] flex items-center justify-center mb-4">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                4. Past-Pace Review
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Visualizes daily vs. target spending so you can spot weekend
                overspending habits early.
              </p>
            </div>
            <div className="mt-5">
              <div className="w-full h-2 rounded-full bg-[#ECEFE9] overflow-hidden">
                <div className="h-full w-[68%] bg-[#244833] rounded-full" />
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-[#6E7F73]">
                <span>Monthly pace</span>
                <span className="text-[#244833]">68% used</span>
              </div>
            </div>
          </div>

          {/* Card 5: Continuous Monitoring */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#E8F3EC] text-[#244833] flex items-center justify-center mb-4">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                5. Continuous Monitoring
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Smart alerts when your daily pace drifts above your monthly
                budget target, keeping your balance safe.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold text-[#244833]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Pace Status: Optimal</span>
            </div>
          </div>

          {/* Card 6: Dynamic Daily Limit */}
          <div
            onClick={onSelectFeature}
            className="bg-white rounded-3xl border border-[#E7EDE7] p-6 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#FDF3E3] text-[#B47B22] flex items-center justify-center mb-4">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1E3A2B]">
                6. Dynamic Daily Limit
              </h3>
              <p className="mt-2 text-xs text-[#55695C] leading-relaxed">
                Underspent today? Your surplus automatically boosts
                tomorrow&apos;s daily limit without extra math.
              </p>
            </div>
            <div className="mt-5 bg-[#F4F6F3] rounded-2xl px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#6E7F73]">
                Tomorrow&apos;s Limit Boost
              </p>
              <p className="text-xs font-extrabold text-[#244833] mt-0.5">
                +Rp 25.000 Bonus
              </p>
            </div>
          </div>

          {/* Card 7 (Wide 2-col): SakuBot Mascot Card */}
          <div
            onClick={onSelectFeature}
            className="sm:col-span-2 bg-[#F1F0EA] rounded-3xl border border-[#E3E1D8] p-6 sm:p-7 shadow-2xs hover:shadow-md transition-shadow flex flex-col sm:flex-row items-center gap-6 cursor-pointer"
          >
            <div className="flex-shrink-0">
              <NextImage
                src="/mascot-squirrel.png"
                alt="SakuBot AI Mascot"
                width={130}
                height={130}
                className="w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-sm"
              />
            </div>
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B47B22]">
                  SakuBot
                </span>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#244833] text-white">
                  Powered by AI
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E3A2B]">
                Clarity That Chats Back.
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#55695C] leading-relaxed">
                Meet SakuBot, your friendly financial companion. Ask &ldquo;Can
                I afford a concert ticket?&rdquo; or &ldquo;Where did my food
                budget go?&rdquo; and get instant, personalized answers.
              </p>
            </div>
          </div>

          {/* Card 8 (Full-width Dark Banner): Never Miss A Bill Payment */}
          <div className="col-span-full bg-[#0F1813] text-white rounded-3xl p-6 sm:p-8 shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B47B22]">
                  Smart Bills &amp; Reminders
                </p>
                <h3 className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight">
                  Never Miss A Bill Payment.
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
                  Keep track of kos rent, Wi-Fi, electricity tokens, and
                  subscriptions. SakuWise sets aside bill amounts before
                  calculating your daily spending limit.
                </p>
              </div>
              <div className="hidden sm:flex w-10 h-10 rounded-xl bg-[#1C2B22] border border-[#2B4033] items-center justify-center text-[#E5A93B] flex-shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
            </div>

            {/* Bottom Safe-Allocated Bar */}
            <div className="mt-6 bg-[#17261D] border border-[#273D30] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-gray-300 font-medium">
                Next due: Kosan Rent (3 days left)
              </span>
              <span className="font-bold text-emerald-400">
                Rp 850.000 Safe-Allocated
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
