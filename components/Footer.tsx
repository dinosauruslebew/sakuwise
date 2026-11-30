"use client";

import React from "react";
import Logo from "./Logo";

interface FooterProps {
  onOpenHowItWorks?: () => void;
}

export default function Footer({ onOpenHowItWorks }: FooterProps) {
  return (
    <footer className="bg-gradient-to-b from-[#2A7C43] via-[#1F6B36] to-[#165429] text-white pt-14 pb-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Dark Green CTA Card */}
        <div className="bg-[#23432F] border border-[#345C43] rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Know what you can spend today.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-emerald-100/80 leading-relaxed">
              Join thousands of Indonesian students taking control of their
              monthly allowance without the spreadsheet headache.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
            <a
              href="/signup"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-[#1E3A2B] bg-[#E5A93B] hover:bg-[#D99B2B] transition-colors shadow-sm"
            >
              Get Started Free
            </a>
            {onOpenHowItWorks ? (
              <button
                type="button"
                onClick={onOpenHowItWorks}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors cursor-pointer"
              >
                See How It Works
              </button>
            ) : (
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                See How It Works
              </a>
            )}
          </div>
        </div>

        {/* Middle Row: Logo Pill + Links */}
        <div className="mt-14 pb-8 border-b border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Cream Logo Pill matching logo background */}
          <div className="bg-[#f7f5e9] rounded-2xl px-4 py-2 shadow-xs inline-flex">
            <Logo size="md" />
          </div>

          {/* Footer Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-emerald-100/85"
          >
            <a href="#methodology" className="hover:text-white transition-colors">
              Methodology
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#testimonials" className="hover:text-white transition-colors">
              Student Proof
            </a>
            <a href="/login" className="hover:text-white transition-colors">
              Log In
            </a>
          </nav>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-emerald-100/75">
          <p>
            &copy; 2026 SakuWise. Designed for students who value their peace of
            mind.
          </p>
          <p>Built for Indonesian students • Always free to start</p>
        </div>
      </div>
    </footer>
  );
}
