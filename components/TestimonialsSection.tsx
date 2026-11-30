"use client";

import React from "react";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote:
      "I used to run out of my Rp 2.000.000 allowance by the 18th every month. Since using SakuWise, I always know my exact daily budget and even saved enough for a new keyboard.",
    name: "Rafi Pratama",
    role: "Computer Science, UI Depok",
    initials: "RP",
    cardBg: "bg-gradient-to-br from-[#D7F7DC] to-[#EFFDF2] border-[#C5ECCB]",
    avatarBg: "bg-[#244833]",
  },
  {
    quote:
      "Living in a kos means bills sneak up on you. Putting my rent and Wi-Fi into bill pockets first gave me total peace of mind when hanging out with friends on weekends.",
    name: "Nadia Putri",
    role: "Economics, UGM Yogyakarta",
    initials: "NP",
    cardBg: "bg-gradient-to-br from-[#F7E6C4] to-[#FDF7EC] border-[#EED9B0]",
    avatarBg: "bg-[#8C5E14]",
  },
  {
    quote:
      "SakuBot is super helpful when I want to check if I can afford an impulse buy. Knowing my daily limit updates automatically makes budgeting feel effortless.",
    name: "Bagas Saputra",
    role: "Engineering, ITB Bandung",
    initials: "BS",
    cardBg: "bg-gradient-to-br from-[#EFE2DA] to-[#FAF4F0] border-[#E4D1C5]",
    avatarBg: "bg-[#5C3022]",
  },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="bg-[#FAF8F5] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E7F73]">
            Student Community
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E3A2B] tracking-tight">
            Endorsed by students from Depok to Yogyakarta.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#55695C] leading-relaxed">
            From surviving mid-month dry spells to saving up for laptops, see
            how SakuWise helps students thrive.
          </p>
        </div>

        {/* 3 Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className={`rounded-3xl border p-7 flex flex-col justify-between shadow-2xs ${t.cardBg}`}
            >
              <div>
                {/* 5 Stars */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 text-[#E5A93B] fill-[#E5A93B]"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-xs sm:text-sm text-[#1E3A2B]/90 leading-relaxed font-medium">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              {/* Author */}
              <div className="mt-6 flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full ${t.avatarBg} text-white flex items-center justify-center text-xs font-bold flex-shrink-0`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1E3A2B]">{t.name}</p>
                  <p className="text-[11px] text-[#55695C]">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
