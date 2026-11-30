"use client";

import React, { useState } from "react";
import NextImage from "next/image";
import {
  Download,
  Search,
  Trash2,
  RotateCcw,
  BookOpen,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  Utensils,
  Train,
  Home,
  ShoppingBag,
  Landmark,
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
} from "lucide-react";
import {
  useFinance,
  formatRupiah,
  formatShortDate,
  parseISODate,
  addDays,
} from "@/context/FinanceContext";
import { exportTransactionsXlsx } from "@/lib/exportTransactions";

const PAGE_SIZE = 10;

interface ExpensesViewProps {
  onOpenAddExpense?: () => void;
}

const categoryBadges: Record<string, { bg: string; text: string; dot: string }> = {
  "Food & drinks": { bg: "bg-[#FEF3DF]", text: "text-[#9A5B15]", dot: "bg-[#D9822B]" },
  Transport: { bg: "bg-[#E4EFE8]", text: "text-[#245235]", dot: "bg-[#245235]" },
  "Academic needs": { bg: "bg-[#FBEAE5]", text: "text-[#9C3D2C]", dot: "bg-[#C84332]" },
  Personal: { bg: "bg-[#F5EFE6]", text: "text-[#71542B]", dot: "bg-[#B47B22]" },
  Accommodation: { bg: "bg-[#E2F3E8]", text: "text-[#1E5631]", dot: "bg-[#1E5631]" },
  "Emergency fund": { bg: "bg-[#E8EFEA]", text: "text-[#1E3A2B]", dot: "bg-[#1E3A2B]" },
};

function getCategoryIcon(category: string, isIncome: boolean) {
  if (isIncome) {
    return { Icon: Landmark, bg: "bg-[#DFF3E6]", text: "text-[#1D6B3A]" };
  }
  const c = category.toLowerCase();
  if (c.includes("food") || c.includes("drink") || c.includes("makan")) {
    return { Icon: Utensils, bg: "bg-[#F3EFE6]", text: "text-[#8C6226]" };
  }
  if (c.includes("transport") || c.includes("krl")) {
    return { Icon: Train, bg: "bg-[#E8EFEA]", text: "text-[#244833]" };
  }
  if (c.includes("acad") || c.includes("edu") || c.includes("print")) {
    return { Icon: BookOpen, bg: "bg-[#FBEAE5]", text: "text-[#B84A39]" };
  }
  if (c.includes("accom") || c.includes("kost") || c.includes("hous")) {
    return { Icon: Home, bg: "bg-[#E2F3E8]", text: "text-[#244833]" };
  }
  return { Icon: ShoppingBag, bg: "bg-[#F3EFE6]", text: "text-[#71542B]" };
}

export default function ExpensesView({ onOpenAddExpense }: ExpensesViewProps) {
  const { income, transactions, categories, deleteTransaction, summary } =
    useFinance();
  const {
    today,
    daysLeft,
    totalSpent,
    effectiveIncome,
    remaining,
    percentSpent,
    dailyLimit,
    periodStart,
    nextAllowanceDate,
  } = summary;

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [flowFilter, setFlowFilter] = useState<"all" | "expense" | "income">("all");
  const [period, setPeriod] = useState<"period" | "week" | "all">("period");
  const [page, setPage] = useState(1);

  const monthLabel = parseISODate(periodStart).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setFlowFilter("all");
    setPeriod("period");
    setPage(1);
  };

  // Apply filters
  const weekStart = addDays(today, -6);
  const filtered = transactions.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      (t.note || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchesCat =
      selectedCategory === "all" || t.category === selectedCategory;
    const txFlow = t.type === "income" ? "income" : "expense";
    const matchesFlow = flowFilter === "all" || txFlow === flowFilter;
    const matchesPeriod =
      period === "all" ||
      (period === "week" && t.date >= weekStart && t.date <= today) ||
      (period === "period" && t.date >= periodStart && t.date < nextAllowanceDate);
    return matchesSearch && matchesCat && matchesFlow && matchesPeriod;
  });

  const expenseCount = transactions.filter((t) => t.type !== "income").length;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const handleExport = async () => {
    if (filtered.length === 0) return;
    const year = parseISODate(nextAllowanceDate).getFullYear();
    const periodLabel =
      period === "all"
        ? "All time"
        : period === "week"
        ? "Last 7 days (until " + formatShortDate(today) + ")"
        : formatShortDate(periodStart) +
          " - " +
          formatShortDate(addDays(nextAllowanceDate, -1)) +
          " " +
          year;
    const notes: string[] = [];
    if (selectedCategory !== "all") notes.push("Category: " + selectedCategory);
    if (flowFilter !== "all") notes.push("Type: " + flowFilter);
    if (searchTerm.trim()) notes.push("Search: " + searchTerm.trim());
    await exportTransactionsXlsx({
      transactions: filtered,
      periodLabel,
      filterNote: notes.join(", ") || undefined,
      fileDate: today,
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      deleteTransaction(id);
    }
  };

  const totalInflow = effectiveIncome || income;

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-5 animate-in fade-in duration-200">
      {/* 1. HEADER & ACTION CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#6B766E]">
            <BookOpen className="w-3.5 h-3.5 text-[#244833]" />
            <span>Student Cashflow Ledger</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E3A2B] tracking-tight">
            Expenses &amp; Transactions
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5C7063]">
            Live audit of campus spending, subsidies, and daily micro-allowances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E2E6E2] rounded-full px-3 py-1.5 text-xs font-semibold text-[#1E3A2B] shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#5C7063]" />
            <select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value as "period" | "week" | "all");
                setPage(1);
              }}
              className="bg-transparent focus:outline-none cursor-pointer pr-1"
              aria-label="Select period"
            >
              <option value="period">This period</option>
              <option value="week">Last 7 days</option>
              <option value="all">All time</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E6E2] hover:bg-gray-50 text-xs font-semibold text-[#495B4E] shadow-2xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D3B2A] hover:bg-[#14291D] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* 2. SEARCH & FILTER PILL BAR */}
      <div className="bg-white rounded-2xl p-2.5 border border-[#E7EDE7] shadow-2xs flex flex-col lg:flex-row lg:items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-[#8C9E91] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search merchant, note, or category..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7EDE7] text-xs font-medium text-[#1E3A2B] placeholder:text-[#8C9E91] focus:outline-none focus:border-[#244833]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
          <button
            type="button"
            onClick={() => {
              setFlowFilter("all");
              setSelectedCategory("all");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              flowFilter === "all" && selectedCategory === "all"
                ? "bg-[#1D3B2A] text-white"
                : "bg-[#FAF8F5] text-[#495B4E] hover:bg-[#EFECE4]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => {
              setFlowFilter("expense");
              setSelectedCategory("all");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              flowFilter === "expense" && selectedCategory === "all"
                ? "bg-[#1D3B2A] text-white"
                : "bg-[#FAF8F5] text-[#495B4E] hover:bg-[#EFECE4]"
            }`}
          >
            Expenses
          </button>
          <button
            type="button"
            onClick={() => {
              setFlowFilter("income");
              setSelectedCategory("all");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              flowFilter === "income" && selectedCategory === "all"
                ? "bg-[#1D3B2A] text-white"
                : "bg-[#FAF8F5] text-[#495B4E] hover:bg-[#EFECE4]"
            }`}
          >
            Income
          </button>

          {categories.slice(0, 5).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCategory(c.name);
                setFlowFilter("all");
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === c.name
                  ? "bg-[#1D3B2A] text-white"
                  : "bg-[#FAF8F5] text-[#495B4E] hover:bg-[#EFECE4]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3. SUMMARY CARDS (3 COLUMNS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Total Outflow */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#FBEAE5] text-[#C84332] flex items-center justify-center">
                  <TrendingDown className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-semibold text-[#5C7063]">
                  Total Outflow
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F5F7F5] border border-[#E7EDE7] text-[10px] font-bold text-[#495B4E]">
                {expenseCount} items
              </span>
            </div>

            <p className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#1E3A2B] tracking-tight">
              {formatRupiah(totalSpent)}
            </p>
            <p className="mt-1.5 text-xs text-[#9A5B15] font-medium">
              {percentSpent}% of monthly budget used
            </p>
          </div>

          <div className="mt-4 w-full h-1.5 rounded-full bg-[#EFECE4] overflow-hidden">
            <div
              className="h-full bg-[#B47B22] rounded-full transition-all"
              style={{ width: `${Math.min(100, percentSpent)}%` }}
            />
          </div>
        </div>

        {/* Card 2: Total Inflow */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#E2F3E8] text-[#1D6B3A] flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-semibold text-[#5C7063]">
                  Total Inflow
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E2F3E8] text-[10px] font-bold text-[#1D6B3A]">
                Verified
              </span>
            </div>

            <p className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#1E3A2B] tracking-tight">
              {formatRupiah(totalInflow)}
            </p>
            <p className="mt-1.5 text-xs text-[#5C7063]">
              Monthly allowance &amp; extra income
            </p>
          </div>

          <div className="mt-4 w-full h-1.5 rounded-full bg-[#EFECE4] overflow-hidden">
            <div className="h-full w-3/4 bg-[#1D3B2A] rounded-full" />
          </div>
        </div>

        {/* Card 3: Net Position */}
        <div className="bg-[#1D3B2A] text-white rounded-3xl p-5 sm:p-6 border border-[#2C543D] shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#2A4D38] text-emerald-200 flex items-center justify-center">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-semibold text-emerald-100/80">
                  Net Position
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#C59B43] text-[#1E2A22] text-[10px] font-bold">
                {remaining >= 0 ? "Safe Buffer" : "Over Limit"}
              </span>
            </div>

            <p className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">
              {remaining >= 0
                ? `+${formatRupiah(remaining)}`
                : `-${formatRupiah(-remaining)}`}
            </p>
            <p className="mt-1.5 text-xs text-emerald-100/80">
              Estimated {daysLeft} {daysLeft === 1 ? "day" : "days"} runway
              remaining
            </p>
          </div>

          <div className="mt-4 pt-2.5 border-t border-[#2E583F] flex items-center justify-between text-[11px]">
            <span className="text-emerald-100/70">
              Daily Limit: {formatRupiah(dailyLimit)}
            </span>
            <span className="font-bold text-emerald-300">
              {Math.max(0, 100 - percentSpent)}% Left
            </span>
          </div>
        </div>
      </div>

      {/* 4. TRANSACTION HISTORY TABLE */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#E7EDE7] shadow-2xs min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F0F4F0]">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-extrabold text-[#1E3A2B]">
              Transaction History
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F5F7F5] border border-[#E7EDE7] text-[10px] font-semibold text-[#5C7063]">
              {monthLabel}
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#718576]">
            Showing {visible.length} of {filtered.length} entries
          </p>
        </div>

        {visible.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#718576]">
            {transactions.length === 0
              ? "No transactions yet. Click Add transaction to record your first entry."
              : "No transactions match your current filters."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F4F0] text-[10px] font-bold uppercase tracking-wider text-[#7A8E80]">
                  <th className="py-3 pr-3">Date</th>
                  <th className="py-3 pr-3">Description</th>
                  <th className="py-3 pr-3">Category</th>
                  <th className="py-3 pr-3">Flow</th>
                  <th className="py-3 text-right">Amount</th>
                  <th className="py-3 w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F8F5]">
                {visible.map((t) => {
                  const isIncome = t.type === "income";
                  const badgeStyle = isIncome
                    ? { bg: "bg-[#DFF3E6]", text: "text-[#1D6B3A]", dot: "bg-[#1D6B3A]" }
                    : categoryBadges[t.category] || {
                        bg: "bg-[#F3EFE6]",
                        text: "text-[#5C4A28]",
                        dot: "bg-[#8C6226]",
                      };
                  const { Icon: RowIcon, bg: iconBg, text: iconText } =
                    getCategoryIcon(t.category, isIncome);
                  return (
                    <tr
                      key={t.id}
                      className="group hover:bg-[#FAF8F5] transition-colors"
                    >
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <p className="font-semibold text-[#1E3A2B]">
                          {formatShortDate(t.date)}{" "}
                          {parseISODate(t.date).getFullYear()}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3 min-w-[200px]">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-8 h-8 rounded-xl ${iconBg} ${iconText} flex items-center justify-center flex-shrink-0`}
                          >
                            <RowIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-[#1E3A2B] truncate">
                              {t.name}
                            </p>
                            {t.note && (
                              <p className="text-[11px] text-[#7E9184] truncate">
                                {t.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${badgeStyle.bg} ${badgeStyle.text}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`}
                          />
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isIncome
                              ? "bg-[#DFF3E6] text-[#1D6B3A]"
                              : "bg-[#FBEAE5] text-[#C84332]"
                          }`}
                        >
                          {isIncome ? "Income" : "Expense"}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 text-right font-extrabold text-sm whitespace-nowrap ${
                          isIncome ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {isIncome
                          ? `+${formatRupiah(t.amount)}`
                          : `-${formatRupiah(t.amount)}`}
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id, t.name)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label={`Delete ${t.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="pt-4 mt-2 border-t border-[#F0F4F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#718576]">
          <p>
            Page {safePage} of {totalPages} • {filtered.length} entries recorded
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 rounded-full border border-[#E2E6E2] flex items-center justify-center text-[#1E3A2B] hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors cursor-pointer ${
                  pNum === safePage
                    ? "bg-[#1D3B2A] text-white"
                    : "border border-[#E2E6E2] text-[#495B4E] hover:bg-gray-50"
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 rounded-full border border-[#E2E6E2] flex items-center justify-center text-[#1E3A2B] hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM MASCOT CALLOUT BANNER */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EDE7] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF3E8] border border-[#EFE2CE] flex items-center justify-center flex-shrink-0 overflow-hidden">
            <NextImage
              src="/mascot-squirrel.png"
              alt="SakuBot"
              width={52}
              height={52}
              className="w-12 h-12 object-contain"
            />
          </div>
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3DF] text-[10px] font-bold text-[#9A5B15]">
              Category Ready
            </span>
            <h3 className="mt-1 text-sm sm:text-base font-extrabold text-[#1E3A2B]">
              Keep your academic budget accurate
            </h3>
            <p className="text-xs text-[#5C7063]">
              Track every photocopy, campus canteen meal, or commuter trip
              before you forget.
            </p>
          </div>
        </div>

        {onOpenAddExpense && (
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#1D3B2A] hover:bg-[#14291D] transition-colors shadow-xs cursor-pointer flex-shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Log Expense</span>
          </button>
        )}
      </div>
    </div>
  );
}
