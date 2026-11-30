"use client";

import React, { useMemo, useState } from "react";
import NextImage from "next/image";
import {
  Plus,
  Check,
  Trash2,
  Undo2,
  ArrowUpDown,
  Shield,
  Lightbulb,
  History,
  ChevronLeft,
  ChevronRight,
  Wallet,
  CheckCircle2,
  Receipt,
} from "lucide-react";
import {
  useFinance,
  formatRupiah,
  formatShortDate,
  parseISODate,
  addDays,
  type BillStatus,
} from "@/context/FinanceContext";

const MONTH_ABBR = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

type BillFilter = "all" | "due_soon" | "upcoming" | "paid";

function dueLabel(b: BillStatus): string {
  if (b.paid) return `Paid ${b.paidDate ? formatShortDate(b.paidDate) : ""}`.trim();
  const date = formatShortDate(b.dueDate);
  if (b.daysUntil < 0)
    return `Overdue by ${-b.daysUntil} ${b.daysUntil === -1 ? "day" : "days"} (${date})`;
  if (b.daysUntil === 0) return `Due ${date} - Today`;
  if (b.daysUntil === 1) return `Due ${date} - Tomorrow`;
  return `Due ${date} - In ${b.daysUntil} days`;
}

export default function BillsView() {
  const {
    categories,
    addBill,
    setBillPaid,
    deleteBill,
    addTransaction,
    summary,
    income,
  } = useFinance();
  const { today, bills, periodStart, nextAllowanceDate } = summary;

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [dueDate, setDueDate] = useState(() => addDays(today, 7));
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<BillFilter>("all");
  const [tipDismissed, setTipDismissed] = useState(false);
  const [calOffset, setCalOffset] = useState(0);

  const activeCategory = categories.some((c) => c.name === category)
    ? category
    : categories[0]?.name ?? "";

  const paidBills = bills.filter((b) => b.paid);
  const unpaidBills = bills.filter((b) => !b.paid);
  const dueSoonBills = unpaidBills.filter((b) => b.overdue || b.daysUntil <= 5);
  const upcomingBills = unpaidBills.filter((b) => !b.overdue && b.daysUntil > 5);

  const totalDue = bills.reduce((acc, b) => acc + b.amount, 0);
  const paidTotal = paidBills.reduce((acc, b) => acc + b.amount, 0);
  const unpaidTotal = unpaidBills.reduce((acc, b) => acc + b.amount, 0);

  const settledPercent =
    totalDue > 0 ? Math.round((paidTotal / totalDue) * 1000) / 10 : 100;
  const settledRounded = Math.round(settledPercent);
  const bufferPercent =
    income > 0
      ? Math.max(0, Math.min(100, Math.round(((income - unpaidTotal) / income) * 1000) / 10))
      : 100;

  const cycleMonthLabel = parseISODate(periodStart).toLocaleDateString("en-US", {
    month: "long",
  });
  const nextUnlockLabel = parseISODate(nextAllowanceDate).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const filteredBills = useMemo(() => {
    const list =
      filter === "paid"
        ? paidBills
        : filter === "due_soon"
        ? dueSoonBills
        : filter === "upcoming"
        ? upcomingBills
        : bills;
    return [...list].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [filter, bills, paidBills, dueSoonBills, upcomingBills]);

  // Mini Calendar Days (14-day window centered around today + offset)
  const todayObj = parseISODate(today);
  const calendarStart = addDays(today, -3 + calOffset * 7);
  const calendarDays = useMemo(() => {
    const billDateMap = new Map<string, "paid" | "due_soon" | "upcoming">();
    for (const b of bills) {
      const state: "paid" | "due_soon" | "upcoming" = b.paid
        ? "paid"
        : b.overdue || b.daysUntil <= 5
        ? "due_soon"
        : "upcoming";
      const existing = billDateMap.get(b.dueDate);
      if (!existing || state === "due_soon") {
        billDateMap.set(b.dueDate, state);
      }
    }

    return Array.from({ length: 14 }, (_, i) => {
      const iso = addDays(calendarStart, i);
      const d = parseISODate(iso);
      return {
        iso,
        day: d.getDate(),
        isToday: iso === today,
        status: billDateMap.get(iso) || null,
      };
    });
  }, [bills, calendarStart, today]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(amountStr.replace(/[^0-9]/g, ""), 10);
    const result = addBill({ name, amount, dueDate, category: activeCategory });
    if (!result.ok) {
      setError(result.error || "Could not add this bill.");
      return;
    }
    setName("");
    setAmountStr("");
    setDueDate(addDays(today, 7));
    setError("");
    setShowAdd(false);
  };

  const handleMarkPaid = (b: BillStatus) => {
    setBillPaid(b.id, true);
    const record = window.confirm(
      `Marked "${b.name}" as paid.\n\nAlso record ${formatRupiah(
        b.amount
      )} as an expense in ${b.category}? Choose Cancel if you already logged it.`
    );
    if (record) {
      addTransaction({
        name: b.name,
        amount: b.amount,
        category: b.category,
        date: today,
        note: "Bill payment",
      });
    }
  };

  const handleDelete = (b: BillStatus) => {
    if (window.confirm(`Delete "${b.name}"? This cannot be undone.`)) {
      deleteBill(b.id);
    }
  };

  // SVG Ring calculation
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, settledRounded)) / 100) * circumference;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102E1C] tracking-tight">
              Bills &amp; Commitments
            </h1>
            <span className="px-3 py-1 rounded-full bg-white border border-[#DFDBD0] text-[11px] font-semibold text-[#4B6153]">
              {cycleMonthLabel} Cycle
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5C6E62] mt-1 max-w-xl leading-relaxed">
            Quarantine fixed costs so you never accidentally spend rent, WiFi, or tuition money on impulsive weekend spending.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-[#102E1C] hover:bg-[#0B2214] shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{showAdd ? "Close" : "Add Bill"}</span>
          </button>
        </div>
      </div>

      {/* Add Bill Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-[24px] p-6 border border-[#E5E2D9] shadow-sm space-y-4 animate-in fade-in duration-150"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label className="text-[11px] font-semibold text-[#667A6C] block mb-1">
                Bill name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Wi-Fi subscription"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F5] text-xs font-medium text-[#1E3A2B] focus:outline-none focus:border-[#102E1C]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-[11px] font-semibold text-[#667A6C] block mb-1">
                Amount *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#1E3A2B]">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="0"
                  value={amountStr}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, "");
                    setAmountStr(raw ? parseInt(raw, 10).toLocaleString("id-ID") : "");
                  }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F5] text-xs font-bold text-[#1E3A2B] focus:outline-none focus:border-[#102E1C]"
                />
              </div>
            </div>
            <div className="sm:col-span-3">
              <label className="text-[11px] font-semibold text-[#667A6C] block mb-1">
                Due date *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F5] text-xs font-medium text-[#1E3A2B] focus:outline-none focus:border-[#102E1C]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-[#667A6C] block mb-1">
                Category
              </label>
              <select
                value={activeCategory}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F5] text-xs font-medium text-[#1E3A2B] focus:outline-none cursor-pointer"
              >
                {categories.length === 0 && <option value="">No categories</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#B4491F] bg-[#FBE9E2] rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#102E1C] hover:bg-[#0B2214] cursor-pointer"
            >
              Save Bill
            </button>
          </div>
        </form>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Hero Brown/Amber Isolation Card */}
          <div className="bg-gradient-to-br from-[#54290C] via-[#713811] to-[#8C4A17] text-white rounded-[24px] p-6 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold tracking-wider uppercase text-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                RINGFENCE ISOLATION ACTIVE
              </span>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                  {settledPercent}% of {cycleMonthLabel} obligations settled
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/80 mt-2 leading-relaxed max-w-md">
                  {unpaidTotal === 0
                    ? "All scheduled obligations for this cycle are settled."
                    : `Your living essentials are tracked. ${formatRupiah(
                        unpaidTotal
                      )} remains scheduled before cycle closure.`}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-white/15">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-amber-200/70">
                    SETTLED
                  </p>
                  <p className="text-sm sm:text-base font-extrabold mt-0.5 tabular-nums">
                    {formatRupiah(paidTotal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-amber-200/70">
                    REMAINING
                  </p>
                  <p className="text-sm sm:text-base font-extrabold mt-0.5 tabular-nums">
                    {formatRupiah(unpaidTotal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-amber-200/70">
                    BUFFER LEVEL
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-emerald-300 mt-0.5 tabular-nums">
                    {bufferPercent}%
                  </p>
                </div>
              </div>
            </div>

            {/* Circular Shielded Progress Ring */}
            <div className="relative w-28 h-28 flex-shrink-0 self-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#EB8B2D"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-extrabold leading-none">
                  {settledRounded}%
                </span>
                <span className="text-[9px] font-bold tracking-wider uppercase text-amber-200/80 mt-1">
                  SHIELDED
                </span>
              </div>
            </div>
          </div>

          {/* 3 Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E2D9] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#738579]">
                  TOTAL DUE THIS CYCLE
                </span>
                <span className="w-7 h-7 rounded-full bg-[#F5F4EE] text-[#102E1C] flex items-center justify-center">
                  <Receipt className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#102E1C] mt-2 tabular-nums">
                {formatRupiah(totalDue)}
              </p>
              <p className="text-[11px] text-[#6B7F71] mt-1">
                {bills.length} fixed {bills.length === 1 ? "obligation" : "obligations"}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E2D9] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#738579]">
                  PAID SO FAR
                </span>
                <span className="w-7 h-7 rounded-full bg-[#E6F2EA] text-[#1D6B39] flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#102E1C] mt-2 tabular-nums">
                {formatRupiah(paidTotal)}
              </p>
              <p className="text-[11px] text-[#1D6B39] mt-1 font-medium">
                ● {paidBills.length} settled
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E2D9] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#738579]">
                  REMAINING UNPAID
                </span>
                <span className="w-7 h-7 rounded-full bg-[#FDF2E6] text-[#9B5614] flex items-center justify-center">
                  <Wallet className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#9B5614] mt-2 tabular-nums">
                {formatRupiah(unpaidTotal)}
              </p>
              <p className="text-[11px] text-[#9B5614] mt-1 font-medium">
                ● {unpaidBills.length} pending
              </p>
            </div>
          </div>

          {/* Filter Pills + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all" as const, label: `All (${bills.length})` },
                { key: "due_soon" as const, label: `Due Soon (${dueSoonBills.length})` },
                { key: "upcoming" as const, label: `Upcoming (${upcomingBills.length})` },
                { key: "paid" as const, label: `Paid (${paidBills.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filter === tab.key
                      ? "bg-[#102E1C] text-white"
                      : "bg-white text-[#5C6E62] border border-[#E5E2D9] hover:bg-[#F5F4EE]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C6E62]">
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sorted by Due Date
            </span>
          </div>

          {/* Bills List (Image 2 Card Layout with Date Box instead of Icon) */}
          {filteredBills.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-[#E5E2D9] text-center text-xs text-[#6B7F71]">
              No bills in this filter. Click &quot;+ Add Bill&quot; to schedule a recurring commitment.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBills.map((b) => {
                const dueDateObj = parseISODate(b.dueDate);
                const dayNum = dueDateObj.getDate();
                const monthAbbr = MONTH_ABBR[dueDateObj.getMonth()] || "JAN";
                const isDueSoon = !b.paid && (b.overdue || b.daysUntil <= 5);

                const statusBadge = b.paid
                  ? { label: "Paid", cls: "bg-[#E7F6EC] text-[#1D6B39]" }
                  : b.overdue
                  ? { label: "Overdue", cls: "bg-[#FBE9E2] text-[#B4491F]" }
                  : isDueSoon
                  ? { label: "Due Soon", cls: "bg-[#FDF2E6] text-[#9B5614]" }
                  : { label: "Upcoming", cls: "bg-[#F5F4EE] text-[#5C6E62] border border-[#E5E2D9]" };

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl px-4 sm:px-5 py-4 border border-[#E5E2D9] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                  >
                    {/* Left: Date Box + Title/Status/Due */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-[#E9EFEA] flex flex-col items-center justify-center flex-shrink-0">
                        <span className="text-sm font-extrabold text-[#102E1C] leading-none">
                          {dayNum}
                        </span>
                        <span className="text-[9px] font-bold tracking-wider uppercase text-[#5C6E62] mt-0.5">
                          {monthAbbr}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm sm:text-base font-bold text-[#102E1C] truncate">
                            {b.name}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge.cls}`}
                          >
                            {b.paid && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            {statusBadge.label}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B7F71] mt-0.5 truncate">
                          {b.category ? `${b.category} • ` : ""}
                          {dueLabel(b)}
                        </p>
                      </div>
                    </div>

                    {/* Right: Amount + Action Pill + Delete */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F0EFE9]">
                      <div className="sm:text-right">
                        <p className="text-sm sm:text-base font-extrabold text-[#102E1C] tabular-nums leading-tight">
                          {formatRupiah(b.amount)}
                        </p>
                        <p className="text-[10px] font-medium text-[#738579]">
                          {b.paid ? "Isolated in vault" : "Ringfenced"}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {b.paid ? (
                          <button
                            type="button"
                            onClick={() => setBillPaid(b.id, false)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4F2EC] hover:bg-[#EAE6DC] text-[11px] font-semibold text-[#102E1C] transition-colors cursor-pointer"
                          >
                            <Undo2 className="w-3 h-3" />
                            <span>Undo</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(b)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F5F4EE] hover:bg-[#102E1C] hover:text-white border border-[#DFDBD0] text-[11px] font-semibold text-[#102E1C] transition-colors cursor-pointer"
                          >
                            <span>Mark as Paid</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
                          className="p-1.5 rounded-full text-gray-400 hover:text-[#B4491F] hover:bg-[#FBE9E2] transition-colors cursor-pointer"
                          aria-label={`Delete ${b.name}`}
                          title="Delete bill"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Mini Calendar Card */}
          <div className="bg-white rounded-[24px] p-5 border border-[#E5E2D9] shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F5F4EE] border border-[#E5E2D9] flex items-center justify-center text-sm font-extrabold text-[#102E1C]">
                  {todayObj.getDate()}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#102E1C]">
                    {todayObj.toLocaleDateString("en-US", { weekday: "long" })}
                  </p>
                  <p className="text-[11px] text-[#6B7F71]">
                    {todayObj.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    • {unpaidBills.length} pending
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCalOffset((c) => c - 1)}
                  className="p-1.5 rounded-full hover:bg-[#F5F4EE] text-[#5C6E62] cursor-pointer"
                  aria-label="Previous week"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalOffset((c) => c + 1)}
                  className="p-1.5 rounded-full hover:bg-[#F5F4EE] text-[#5C6E62] cursor-pointer"
                  aria-label="Next week"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i} className="text-[10px] font-bold text-[#8A988E] py-1">
                  {d}
                </span>
              ))}
              {calendarDays.map((cell) => (
                <div
                  key={cell.iso}
                  className="flex flex-col items-center justify-center py-1"
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                      cell.isToday
                        ? "bg-[#102E1C] text-white font-bold"
                        : cell.status === "due_soon"
                        ? "bg-[#FDF2E6] text-[#9B5614] font-bold"
                        : cell.status === "paid"
                        ? "bg-[#E6F2EA] text-[#1D6B39] font-bold"
                        : "text-[#102E1C]"
                    }`}
                  >
                    {cell.day}
                  </span>
                  <span
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      cell.status === "paid"
                        ? "bg-[#1D6B39]"
                        : cell.status === "due_soon"
                        ? "bg-[#D97706]"
                        : cell.status === "upcoming"
                        ? "bg-[#6B7F71]"
                        : "bg-transparent"
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#F0EFE9] flex items-center justify-between text-[10px] font-medium text-[#6B7F71]">
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D6B39]" /> Paid
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" /> Due Soon
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6B7F71]" /> Upcoming
              </span>
            </div>
          </div>

          {/* Dark Green Anti-Starvation Vault Card */}
          <div className="bg-[#102E1C] text-white rounded-[24px] p-5 shadow-sm space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-emerald-300">
              <Shield className="w-3.5 h-3.5" />
              ANTI-STARVATION VAULT
            </span>

            <div>
              <h3 className="text-lg font-extrabold">Obligation Ringfence Active</h3>
              <p className="text-xs text-emerald-100/80 mt-1.5 leading-relaxed">
                <strong>{formatRupiah(unpaidTotal)}</strong> in pending bills is
                reserved from your daily safe-to-spend allowance automatically.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-emerald-100/80">
                  Daily Safe-to-Spend Balance
                </span>
                <span className="text-sm font-extrabold tabular-nums">
                  {formatRupiah(summary.dailyLimit)}/day
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#EB8B2D]"
                  style={{ width: `${Math.min(100, settledRounded)}%` }}
                />
              </div>
              <p className="text-[10px] text-emerald-200/75">
                Excludes {formatRupiah(unpaidTotal)} pending commitments
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-emerald-200/80">
                Next cycle: {nextUnlockLabel}
              </span>
              <span className="font-semibold text-white">Vault Active</span>
            </div>
          </div>

          {/* SakuBot Habit Pacing Tip Card */}
          {!tipDismissed && (
            <div className="bg-white rounded-[24px] p-5 border border-[#E5E2D9] shadow-2xs space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FAF8F5] border border-[#E5E2D9] overflow-hidden flex-shrink-0">
                  <NextImage
                    src="/mascot-squirrel.png"
                    alt="SakuBot"
                    width={44}
                    height={44}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase text-[#9B5614]">
                    <Lightbulb className="w-3 h-3" />
                    CAMPUS HABIT PACING
                  </span>
                  <p className="text-xs text-[#4B6153] mt-1 leading-relaxed">
                    {unpaidBills.length > 0
                      ? `Settling "${unpaidBills[0].name}" before its due date keeps your daily safe-to-spend pace steady.`
                      : "All your bills are settled for this cycle. Your daily allowance is completely clear!"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#F0EFE9] text-[11px]">
                <span className="text-[#738579]">Prompt frequency: Mild</span>
                <button
                  type="button"
                  onClick={() => setTipDismissed(true)}
                  className="font-bold text-[#9B5614] hover:underline cursor-pointer"
                >
                  Got it, thanks!
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
