"use client";

import React from "react";
import NextImage from "next/image";

interface HeroSectionProps {
  onOpenHowItWorks?: () => void;
}

export default function HeroSection({ onOpenHowItWorks }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#EFEFEF] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
      {/* Background Hero Desk Photo */}
      <div
        className="absolute inset-0 pointer-events-none select-none"
        aria-hidden="true"
      >
        <NextImage
          src="/hero-desk.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-right opacity-35 sm:opacity-65 lg:opacity-100"
        />
        {/* Subtle left gradient overlay for crisp text contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#F3F4F3]/95 via-[#F3F4F3]/70 to-transparent lg:from-[#F3F4F3]/80 lg:via-[#F3F4F3]/25 lg:to-transparent" />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E2E6E2] text-[10px] sm:text-[11px] font-medium text-[#244833] shadow-2xs mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FFA800] flex-shrink-0" />
            <span>7 of 12 surveyed students ran out of allowance before month-end</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12]">
            <span className="text-[#1E3A2B] block">Your allowance,</span>
            <span className="text-[#9E6E24] block">split into days.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-sm sm:text-base text-[#55695C] leading-relaxed max-w-lg">
            Stop going broke on the 20th of the month. SakuWise turns your monthly
            budget into a dynamic, real-time daily spending limit—so every rupiah
            counts.
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <a
              href="/signup"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#244833] hover:bg-[#193424] transition-all duration-200 shadow-sm hover:shadow active:scale-[0.98]"
            >
              Start Managing Free
            </a>
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold text-[#1E3A2B] bg-white hover:bg-[#F9FAF8] border border-[#DCE5DE] transition-all duration-200 shadow-2xs cursor-pointer"
            >
              See How It Works
            </button>
          </div>

          {/* Metrics Row */}
          <div className="mt-10 pt-6 border-t border-[#DCE1DC] grid grid-cols-3 gap-4 sm:gap-8 max-w-md">
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#1E3A2B]">
                100%
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7F73] mt-0.5">
                Student Focus
              </p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#B47B22]">
                30-Day
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7F73] mt-0.5">
                Projection Engine
              </p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#1E3A2B]">
                0%
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7F73] mt-0.5">
                Financial Anxiety
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
