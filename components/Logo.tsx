"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  isDark?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function Logo({
  className = "",
  size = "md",
}: LogoProps) {
  const sizeClasses = {
    sm: "h-11 sm:h-12",
    md: "h-14 sm:h-16",
    lg: "h-16 sm:h-20",
    xl: "h-24 sm:h-28",
  };

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <Image
        src="/logo-sakuwise.jpg"
        alt="Sakuwise - Manage your money, wisely"
        width={1200}
        height={430}
        priority
        className={`${sizeClasses[size]} w-auto object-contain transition-transform duration-200 hover:scale-[1.02]`}
      />
    </div>
  );
}
