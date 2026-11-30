"use client";

import React, { useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import { Menu, Plus, Bell, GraduationCap, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useFinance, formatRupiah, parseISODate } from "@/context/FinanceContext";
import { loadPrefs, PREFS_EVENT, type Preferences } from "@/lib/preferences";

interface HeaderProps {
  activeTab: string;
  onSelectTab?: (tab: string) => void;
  onOpenAddExpense: () => void;
  onOpenMobileSidebar: () => void;
  simulationMode?: boolean;
  onToggleSimulation?: () => void;
}

function dueText(daysUntil: number): string {
  if (daysUntil < 0) return `Overdue by ${-daysUntil} ${daysUntil === -1 ? "day" : "days"}`;
  if (daysUntil === 0) return "Due today";
  if (daysUntil === 1) return "Due tomorrow";
  return `Due in ${daysUntil} days`;
}

export default function Header({
  activeTab,
  onSelectTab,
  onOpenAddExpense,
  onOpenMobileSidebar,
}: HeaderProps) {
  const { user } = useAuth();
  const { summary } = useFinance();
  const { today, dueSoonBills } = summary;
  const userName = user?.name || "Najwa";
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  // Close the notification dropdown on outside click or Escape
  useEffect(() => {
    if (!bellOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBellOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [bellOpen]);

  // Notification preferences from Settings; refreshed whenever they are saved
  const [prefs, setPrefs] = useState<Preferences>(() => loadPrefs(user?.email));
  useEffect(() => {
    const refresh = () => setPrefs(loadPrefs(user?.email));
    window.addEventListener(PREFS_EVENT, refresh);
    return () => window.removeEventListener(PREFS_EVENT, refresh);
  }, [user?.email]);

  const budgetWarnings = prefs.budgetAlerts
    ? summary.categoryStats.filter((c) => c.budget > 0 && c.percent >= 85)
    : [];
  const showDailyReminder = prefs.dailyReminder && summary.spentToday === 0;
  const notificationCount =
    dueSoonBills.length + budgetWarnings.length + (showDailyReminder ? 1 : 0);

  const getBreadcrumb = () => {
    switch (activeTab) {
      case "budget":
        return "MY WORKSPACE / MONTHLY BUDGET";
      case "expenses":
        return "MY WORKSPACE / TRANSACTIONS";
      case "ai":
        return "MY WORKSPACE / AI ASSISTANT";
      case "bills":
        return "MY WORKSPACE / BILLS & REMINDERS";
      case "savings":
        return "MY WORKSPACE / SAVINGS GOALS";
      case "settings":
        return "MY WORKSPACE / SETTINGS";
      case "help":
        return "MY WORKSPACE / HELP";
      default:
        return "MY WORKSPACE / OVERVIEW";
    }
  };

  const getTitleAndSubtitle = () => {
    switch (activeTab) {
      case "budget":
        return {
          title: "Give every rupiah a purpose.",
          subtitle: "Plan your essentials first. Leave room for the things you love.",
        };
      case "expenses":
        return {
          title: "Small entries. Clearer picture.",
          subtitle: "Keep track of your daily expenses and income, one transaction at a time.",
        };
      case "ai":
        return {
          title: "Sakuwise AI Companion.",
          subtitle: `Smart financial insights tailored for ${userName}.`,
        };
      case "bills":
        return {
          title: "Never miss a due date.",
          subtitle: "Keep recurring expenses under control and on schedule.",
        };
      case "savings":
        return {
          title: "Small steps, big dreams.",
          subtitle: "Track your funds and turn ambitions into reality.",
        };
      case "settings":
        return {
          title: "Make it yours.",
          subtitle: "Manage your account and preferences.",
        };
      case "help":
        return {
          title: "We're here to help.",
          subtitle: "Answers to common questions about SakuWise.",
        };
      default:
        return {
          title: "A little planning. A lot more peace.",
          subtitle: `Here's where your money stands this month, ${userName}.`,
        };
    }
  };

  const { title, subtitle } = getTitleAndSubtitle();

  const todayDateObj = parseISODate(today);
  const academicYear = todayDateObj.getFullYear();
  const semesterLabel = todayDateObj.getMonth() >= 6 ? "Odd" : "Even";

  const renderAiButton = (compactMobile = false) => (
    <button
      type="button"
      onClick={() => onSelectTab?.("ai")}
      aria-current={activeTab === "ai" ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all cursor-pointer flex-shrink-0 ${
        activeTab === "ai"
          ? "bg-[#E8EFEA] border-[#163020] text-[#163020] shadow-2xs"
          : "bg-white hover:bg-[#FAF8F5] border-[#DCE3DC] text-[#163020] shadow-2xs"
      } ${compactMobile ? "px-2 py-1" : "px-2.5 sm:px-3 py-1.5"}`}
      title="Open SakuWise AI Assistant"
    >
      <div className="w-5 h-5 rounded-full border border-[#DCE3DC] bg-[#FAF8F5] overflow-hidden flex-shrink-0">
        <NextImage
          src="/mascot-squirrel.png"
          alt="SakuWise AI"
          width={20}
          height={20}
          className="w-full h-full object-cover"
        />
      </div>
      <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap">
        <span className="sm:hidden">AI</span>
        <span className="hidden sm:inline">SakuWise AI</span>
      </span>
      <span className="w-3.5 h-3.5 rounded-full bg-[#163020] text-white inline-flex items-center justify-center flex-shrink-0">
        <Check className="w-2 h-2 stroke-[3]" />
      </span>
    </button>
  );

  const renderBellButton = () => (
    <div className="relative flex-shrink-0" ref={bellRef}>
      <button
        type="button"
        onClick={() => setBellOpen((v) => !v)}
        className="relative w-9 h-9 rounded-full bg-white border border-[#E2E6E2] flex items-center justify-center text-[#55695B] hover:text-[#1E3A2B] hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={bellOpen}
      >
        <Bell className="w-4 h-4" />
        {notificationCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#E08C38] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
            {notificationCount}
          </span>
        )}
      </button>

      {bellOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-[#E1E9E2] shadow-xl p-4 z-40">
          <p className="text-xs font-bold text-[#1E3A2B] mb-2">Reminders</p>
          {notificationCount === 0 ? (
            <p className="text-xs text-[#718576]">No reminders right now.</p>
          ) : (
            <ul className="space-y-2">
              {showDailyReminder && (
                <li className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E9EFEA]">
                  <p className="text-xs font-bold text-[#1E3A2B]">Log today&apos;s spending</p>
                  <p className="text-[11px] text-[#718576]">No expenses recorded yet today.</p>
                </li>
              )}
              {budgetWarnings.map((c) => (
                <li key={c.id} className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E9EFEA]">
                  <p className="text-xs font-bold text-[#1E3A2B]">{c.name} budget</p>
                  <p className={`text-[11px] ${c.over ? "text-[#B4491F] font-semibold" : "text-[#718576]"}`}>
                    {c.over ? "Over budget" : `${c.percent}% used`} · {formatRupiah(c.spent)} of {formatRupiah(c.budget)}
                  </p>
                </li>
              ))}
              {dueSoonBills.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-3 p-2 rounded-xl bg-[#FAF8F5] border border-[#E9EFEA]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#1E3A2B]">{b.name}</p>
                    <p className={`text-[11px] ${b.overdue ? "text-[#B4491F] font-semibold" : "text-[#718576]"}`}>
                      {dueText(b.daysUntil)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1E3A2B]">{formatRupiah(b.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );

  if (
    activeTab === "overview" ||
    activeTab === "expenses" ||
    activeTab === "ai" ||
    activeTab === "savings" ||
    activeTab === "bills"
  ) {
    return (
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8ECE8] px-4 sm:px-6 lg:px-7 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + (AI Branding on mobile AI tab OR Academic Cycle Pill) */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="md:hidden p-2 rounded-xl text-[#1E3A2B] hover:bg-black/5 flex-shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {activeTab === "ai" && (
              <div className="flex md:hidden items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full border border-[#E2E8E2] bg-white overflow-hidden flex-shrink-0">
                  <NextImage
                    src="/mascot-squirrel.png"
                    alt="SakuWise Assistant"
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-sm font-bold text-black truncate">
                  SakuWise Assistant
                </span>
                <span
                  className="w-4 h-4 rounded-full bg-[#163020] text-white inline-flex items-center justify-center flex-shrink-0"
                  title="Verified Fiscal Advisor"
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              </div>
            )}

            <div
              className={`${
                activeTab === "ai" ? "hidden md:inline-flex" : "inline-flex"
              } items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white border border-[#E2E6E2] text-[10px] sm:text-[11px] font-semibold text-[#1E3A2B] shadow-2xs min-w-0`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#244833] flex-shrink-0" />
              <span className="truncate">
                {academicYear}/{academicYear + 1} {semesterLabel}
              </span>
            </div>
          </div>

          {/* Right: SakuWise AI -> Bell -> Add transaction */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {activeTab !== "ai" && renderAiButton(true)}
            {renderBellButton()}
            <button
              type="button"
              onClick={onOpenAddExpense}
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 rounded-full text-xs font-semibold text-white bg-[#163020] hover:bg-[#0F2317] shadow-xs transition-all cursor-pointer whitespace-nowrap"
              aria-label="Add transaction"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Add transaction</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8ECE8] px-4 sm:px-8 py-4 sm:py-5">
      {/* Mobile Top Bar */}
      <div className="flex md:hidden items-center justify-between gap-2 pb-3 mb-3 border-b border-gray-200/60">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-[#1E3A2B] hover:bg-black/5 flex-shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {renderAiButton(true)}
          {renderBellButton()}
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="w-9 h-9 rounded-full bg-[#163020] text-white flex items-center justify-center shadow-xs"
            aria-label="Add transaction"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Main Header Container (Single horizontal row on desktop) */}
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Breadcrumb & Title */}
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-widest uppercase text-[#738777]">
            {getBreadcrumb()}
          </p>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1E3A2B] tracking-tight mt-0.5 md:whitespace-nowrap">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C7063] mt-0.5 truncate">{subtitle}</p>
        </div>

        {/* Right: SakuWise AI -> Notification Bell -> Add transaction */}
        <div className="hidden md:flex items-center gap-2.5 flex-shrink-0">
          {renderAiButton()}
          {renderBellButton()}
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#163020] hover:bg-[#0F2317] shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add transaction</span>
          </button>
        </div>
      </div>
    </header>
  );
}
