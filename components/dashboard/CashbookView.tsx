// components/dashboard/CashbookView.tsx
"use client";

import React, { useState, useMemo } from "react";
import {
  Calendar,
  BookOpen,
  Download,
  RotateCcw,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useFinance,
  formatRupiah,
  formatShortDate,
  parseISODate,
  addDays,
} from "@/context/FinanceContext";

// Reuse badge styles from ExpensesView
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
    return { Icon: BookOpen, bg: "bg-[#DFF3E6]", text: "text-[#1D6B3A]" };
  }
  const c = category.toLowerCase();
  if (c.includes("food") || c.includes("drink") || c.includes("makan")) {
    return { Icon: BookOpen, bg: "bg-[#FBEAE5]", text: "text-[#C84332]" };
  }
  // fallback
  return { Icon: BookOpen, bg: "bg-[#FAF8F5]", text: "text-[#495B4E]" };
}

export default function CashbookView({ onOpenAddExpense }: { onOpenAddExpense?: () => void }) {
  const { transactions, summary } = useFinance();
  const { periodStart, nextAllowanceDate, today } = summary;

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [flowFilter, setFlowFilter] = useState<"all" | "expense" | "income">("all"));
  const [period, setPeriod] = useState<"period" | "week" | "all">("period"));
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // period boundaries
  const weekStart = addDays(today, -6);

  // Filter transactions for the selected period
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (t.note || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.trim().toLowerCase());
      const matchesCat = selectedCategory === "all" || t.category === selectedCategory;
      const txFlow = t.type === "income" ? "income" : "expense";
      const matchesFlow = flowFilter === "all" || txFlow === flowFilter;
      const matchesPeriod =
        period === "all" ||
        (period === "week" && t.date >= weekStart && t.date <= today) ||
        (period === "period" && t.date >= periodStart && t.date < nextAllowanceDate);
      return matchesSearch && matchesCat && matchesFlow && matchesPeriod;
    });
  }, [transactions, searchTerm, selectedCategory, flowFilter, period, weekStart, today, periodStart, nextAllowanceDate]);

  // Opening balance: all transactions before periodStart
  const openingBalance = useMemo(() => {
    return transactions
      .filter((t) => t.date < periodStart)
      .reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);
  }, [transactions, periodStart]);

  const cashIn = useMemo(() => filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [filtered]);
  const cashOut = useMemo(() => filtered.filter(t => t.type !== "income").reduce((s, t) => s + t.amount, 0), [filtered]);
  const closingBalance = openingBalance + cashIn - cashOut;

  // Compute running balances (oldest -> newest)
  const rowsWithBalance = useMemo(() => {
    const sorted = [...filtered].sort((a, b) => (a.date < b.date ? -1 : 1));
    let running = openingBalance;
    return sorted.map((t) => {
      const isIncome = t.type === "income";
      running += isIncome ? t.amount : -t.amount;
      return { ...t, runningBalance: running };
    });
  }, [filtered, openingBalance]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visible = rowsWithBalance.slice(startIdx, startIdx + PAGE_SIZE);

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ["Date", "Description", "Category", "Cash In", "Cash Out", "Running Balance"];
    const rows = rowsWithBalance.map((t) => {
      const inAmt = t.type === "income" ? formatRupiah(t.amount) : "";
      const outAmt = t.type !== "income" ? formatRupiah(t.amount) : "";
      return [
        formatShortDate(t.date),
        t.name,
        t.category,
        inAmt,
        outAmt,
        formatRupiah(t.runningBalance),
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cashbook_${formatShortDate(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      // Assuming useFinance provides deleteTransaction; call via context
      // We cannot import deleteTransaction here because ExpensesView does it via destructuring.
      // We'll fetch it from context.
      const { deleteTransaction } = useFinance();
      deleteTransaction(id);
    }
  };

  const monthLabel = parseISODate(periodStart).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-5 animate-in fade-in duration-200">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#6B766E]">
            <BookOpen className="w-3.5 h-3.5 text-[#244833]" />
            <span>Cash Book</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E3A2B] tracking-tight">
            Cash Book
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5C7063]">
            Chronological record of cash in/out with running balance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E2E6E2] rounded-full px-3 py-1.5 text-xs font-semibold text-[#1E3A2B] shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#5C7063]" />
            <select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value as any);
                setPage(1);
              }}
              className="bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              <option value="period">This period</option>
              <option value="week">Last 7 days</option>
              <option value="all">All time</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
              setFlowFilter("all");
              setPeriod("period");
              setPage(1);
            }}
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
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7063]">Opening Balance</span>
          </div>
          <p className="mt-4 text-2xl font-extrabold text-[#1E3A2B]">{formatRupiah(openingBalance)}</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7063]">Cash In</span>
          </div>
          <p className="mt-4 text-2xl font-extrabold text-[#1E3A2B]">{formatRupiah(cashIn)}</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7063]">Cash Out</span>
          </div>
          <p className="mt-4 text-2xl font-extrabold text-[#1E3A2B]">{formatRupiah(cashOut)}</p>
        </div>
        <div className="bg-[#1D3B2A] text-white rounded-3xl p-5 border border-[#2C543D] shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Closing Balance</span>
          </div>
          <p className="mt-4 text-2xl font-extrabold">{formatRupiah(closingBalance)}</p>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#E7EDE7] shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F0F4F0]">
          <h2 className="text-base font-extrabold text-[#1E3A2B]">Cash Book</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F5F7F5] border border-[#E7EDE7] text-[10px] font-semibold text-[#5C7063]">
            {monthLabel}
          </span>
          <p className="text-[11px] font-medium text-[#718576]">Showing {visible.length} of {filtered.length} entries</p>
        </div>
        {visible.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#718576]">
            {transactions.length === 0 ? "No transactions yet. Click Add transaction to record your first entry." : "No transactions match your current filters."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F4F0] text-[10px] font-bold uppercase tracking-wider text-[#7A8E80]">
                  <th className="py-3 pr-3">Date</th>
                  <th className="py-3 pr-3">Description</th>
                  <th className="py-3 pr-3">Category</th>
                  <th className="py-3 pr-3">Cash In</th>
                  <th className="py-3 pr-3">Cash Out</th>
                  <th className="py-3 pr-3">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F8F5]">
                {visible.map((t) => {
                  const isIncome = t.type === "income";
                  const { Icon: RowIcon, bg: iconBg, text: iconText } = getCategoryIcon(t.category, isIncome);
                  return (
                    <tr key={t.id} className="group hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <p className="font-semibold text-[#1E3A2B]">{formatShortDate(t.date)} {parseISODate(t.date).getFullYear()}</p>
                      </td>
                      <td className="py-3.5 pr-3 min-w-[200px]">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-xl ${iconBg} ${iconText} flex items-center justify-center`}>
                            <RowIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-[#1E3A2B] truncate">{t.name}</p>
                            {t.note && (
                              <p className="text-[11px] text-[#7E9184] truncate">{t.note}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${categoryBadges[t.category]?.bg || "bg-[#F3EFE6]"} ${categoryBadges[t.category]?.text || "text-[#5C4A28]"}`}> 
                          <span className={`w-1.5 h-1.5 rounded-full ${categoryBadges[t.category]?.dot || "bg-[#8C6226]"}`} />
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap text-right font-extrabold text-sm ${isIncome ? "text-emerald-600" : "text-red-600"}">
                        {isIncome ? `+${formatRupiah(t.amount)}` : "-"}
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap text-right font-extrabold text-sm ${!isIncome ? "text-red-600" : "text-emerald-600"}">
                        {!isIncome ? `-${formatRupiah(t.amount)}` : "-"}
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap text-right font-medium text-[#1E3A2B]">
                        {formatRupiah(t.runningBalance)}
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <button type="button" onClick={() => handleDelete(t.id, t.name)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer" aria-label={`Delete ${t.name}`}>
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
        {/* Pagination */}
        <div className="pt-4 mt-2 border-t border-[#F0F4F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#718576]">
          <p>Page {safePage} of {totalPages} • {filtered.length} entries recorded</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="w-7 h-7 rounded-full border border-[#E2E6E2] flex items-center justify-center text-[#1E3A2B] hover:bg-gray-50 disabled:opacity-40 cursor-pointer" aria-label="Previous page">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button key={pNum} type="button" onClick={() => setPage(pNum)} className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors cursor-pointer ${pNum === safePage ? "bg-[#1D3B2A] text-white" : "border border-[#E2E6E2] text-[#495B4E] hover:bg-gray-50"}`}>
                {pNum}
              </button>
            ))}
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="w-7 h-7 rounded-full border border-[#E2E6E2] flex items-center justify-center text-[#1E3A2B] hover:bg-gray-50 disabled:opacity-40 cursor-pointer" aria-label="Next page">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add button */}
      {onOpenAddExpense && (
        <button type="button" onClick={onOpenAddExpense} className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#1D3B2A] hover:bg-[#14291D] transition-colors shadow-xs cursor-pointer flex-shrink-0">
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Log Transaction</span>
        </button>
      )}
    </div>
  );
}
