"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import Logo from "./Logo";
import { Menu, X, ArrowRight } from "lucide-react";

interface NavbarProps {
  onOpenHowItWorks?: () => void;
}

const navLinks = [
  { name: "The Equation", href: "#methodology", sectionId: "methodology" },
  { name: "Campus Features", href: "#features", sectionId: "features" },
  { name: "How It Works", href: "#how-it-works", sectionId: "how-it-works" },
  { name: "Student Proof", href: "#testimonials", sectionId: "testimonials" },
];

export default function Navbar({ onOpenHowItWorks }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("The Equation");

  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const manualLockUntilRef = useRef<number>(0);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const updateIndicator = useCallback((name: string) => {
    const el = linkRefs.current[name];
    if (el) {
      setIndicator({
        left: el.offsetLeft,
        width: el.offsetWidth,
      });
    }
  }, []);

  useLayoutEffect(() => {
    updateIndicator(activeNav);
  }, [activeNav, updateIndicator]);

  useEffect(() => {
    // Re-measure after fonts/images settle on initial mount
    const raf = requestAnimationFrame(() => updateIndicator(activeNav));
    const handleResize = () => updateIndicator(activeNav);
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
    };
  }, [activeNav, updateIndicator]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 15);

      // Skip scroll-spy while a click-triggered smooth scroll is in flight
      if (Date.now() < manualLockUntilRef.current) return;

      const offset = 150;
      let current = navLinks[0].name;
      for (const link of navLinks) {
        const section = document.getElementById(link.sectionId);
        if (section) {
          const top = section.offsetTop - offset;
          if (scrollY >= top) {
            current = link.name;
          }
        }
      }
      setActiveNav((prev) => (prev === current ? prev : current));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    name: string,
    sectionId: string
  ) => {
    e.preventDefault();
    manualLockUntilRef.current = Date.now() + 850;
    setActiveNav(name);
    setMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      const headerOffset = 92;
      const elementPosition = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - headerOffset,
        behavior: "smooth",
      });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-[#0E4322]/95 backdrop-blur-md py-2.5 sm:py-3 px-3 sm:px-6 transition-shadow duration-300 ${
        isScrolled ? "shadow-[0_8px_28px_rgba(14,67,34,0.28)]" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Floating Cream Pill Bar */}
        <div className="bg-[#f7f5e9] rounded-full px-4 sm:px-6 py-2 flex items-center justify-between gap-4 shadow-xs">
          {/* Brand Logo (Left) */}
          <div className="flex-shrink-0">
            <a href="#" className="flex items-center group">
              <Logo size="sm" />
            </a>
          </div>

          {/* Desktop Navigation Links (Center Amber Pill with GPU-Accelerated Sliding Indicator) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex relative items-center bg-[#FFA800] p-1.5 rounded-full gap-1"
          >
            {/* Sliding Active Pill */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 bottom-1.5 bg-white rounded-full shadow-2xs pointer-events-none will-change-[transform,width] transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
                opacity: indicator.width > 0 ? 1 : 0,
              }}
            />

            {navLinks.map((link) => {
              const isActive = activeNav === link.name;
              return (
                <a
                  key={link.name}
                  ref={(el) => {
                    linkRefs.current[link.name] = el;
                  }}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.name, link.sectionId)}
                  className={`relative z-10 px-4 xl:px-5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-colors duration-300 whitespace-nowrap ${
                    isActive
                      ? "text-[#1E3A2B]"
                      : "text-[#1E3A2B]/80 hover:text-[#1E3A2B]"
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Desktop Right Actions: Log in & Get started (Amber Pill) */}
          <div className="hidden md:flex items-center bg-[#FFA800] p-1.5 rounded-full gap-1">
            <a
              href="/login"
              className="text-xs sm:text-[13px] font-semibold text-[#1E3A2B] hover:text-[#0F2218] transition-colors px-4 py-1.5 whitespace-nowrap"
            >
              Log in
            </a>
            <a
              href="/signup"
              className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white bg-[#224230] hover:bg-[#173123] px-4 sm:px-5 py-1.5 rounded-full transition-all duration-200 shadow-2xs active:scale-[0.98] whitespace-nowrap"
            >
              <span>Get started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-full text-[#1E3A2B] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#224431]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden mt-2.5 mx-1 bg-[#f7f5e9] rounded-3xl border border-[#E5E3DC] px-5 pt-4 pb-6 shadow-xl animate-in slide-in-from-top-3 duration-200"
        >
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.name, link.sectionId)}
                className={`text-sm font-semibold px-3 py-2.5 rounded-xl transition-colors duration-200 ${
                  activeNav === link.name
                    ? "bg-white text-[#1E3A2B] shadow-2xs"
                    : "text-[#1E3A2B] hover:bg-white/70"
                }`}
              >
                {link.name}
              </a>
            ))}

            {onOpenHowItWorks && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenHowItWorks();
                }}
                className="text-left text-sm font-semibold text-[#1E3A2B] hover:bg-white px-3 py-2.5 rounded-xl transition-colors"
              >
                Interactive Walkthrough
              </button>
            )}

            <div className="pt-3 flex flex-col space-y-2.5 border-t border-[#E5E3DC]">
              <a
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 text-sm font-semibold text-[#1E3A2B] rounded-full border border-[#D8E2D9] bg-white hover:bg-gray-50"
              >
                Log in
              </a>
              <a
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-[#224230] rounded-full shadow"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
