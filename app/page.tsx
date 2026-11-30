"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DailyEquationSection from "@/components/DailyEquationSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import HowItWorksModal from "@/components/HowItWorksModal";

export default function Home() {
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF8F5] text-[#1E3A2B] overflow-x-clip">
      {/* Top Navbar */}
      <Navbar onOpenHowItWorks={() => setHowItWorksOpen(true)} />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <HeroSection onOpenHowItWorks={() => setHowItWorksOpen(true)} />

        {/* 2. The Daily Spending Equation */}
        <DailyEquationSection />

        {/* 3. Built for Student Life (Bento Grid + SakuBot + Bills Banner) */}
        <FeaturesSection onSelectFeature={() => setHowItWorksOpen(true)} />

        {/* 4. Master Your Allowance in Three Deliberate Steps */}
        <HowItWorksSection />

        {/* 5. Student Community Testimonials */}
        <TestimonialsSection />
      </main>

      {/* Bottom CTA + Footer */}
      <Footer onOpenHowItWorks={() => setHowItWorksOpen(true)} />

      {/* Interactive Walkthrough Modal */}
      <HowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />
    </div>
  );
}
