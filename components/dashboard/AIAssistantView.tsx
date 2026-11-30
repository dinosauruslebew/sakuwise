"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  FormEvent,
  KeyboardEvent,
} from "react";
import NextImage from "next/image";
import {
  ArrowUp,
  BarChart2,
  CalendarDays,
  Check,
  CheckCheck,
  MessageSquare,
  Mic,
  Scale,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useFinance } from "@/context/FinanceContext";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  time: string;
  isError?: boolean;
}

/* Helper – current time in HH:mm (Indonesia locale) */
const nowTime = () =>
  new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

const CHAT_STORAGE_KEY = "sakuwise_ai_chat";
const MAX_SAVED_MESSAGES = 50;

interface AIAssistantViewProps {
  onOpenMobileSidebar?: () => void;
}

export default function AIAssistantView({}: AIAssistantViewProps) {
  const { user } = useAuth();
  const { summary, income, transactions, goals } = useFinance();

  const storageKey = user?.email ? `${CHAT_STORAGE_KEY}:${user.email}` : null;

  /* ---- Finance context kept unchanged ---- */
  const financeContext = useMemo(
    () => ({
      today: summary.today,
      monthlyAllowance: income,
      nextAllowanceDate: summary.nextAllowanceDate,
      daysLeftUntilNextAllowance: summary.daysLeft,
      totalSpentThisPeriod: summary.totalSpent,
      remainingBalance: summary.remaining,
      dailySpendingLimit: summary.dailyLimit,
      spentToday: summary.spentToday,
      leftToday: summary.leftToday,
      totalBudgetAllocated: summary.totalBudget,
      unallocatedAllowance: summary.unallocated,
      categories: summary.categoryStats.map((c) => ({
        name: c.name,
        budget: c.budget,
        spent: c.spent,
        remaining: c.remaining,
        overBudget: c.over,
      })),
      last7DaysSpending: summary.last7Days.map((d) => ({
        date: d.date,
        total: d.total,
      })),
      recentTransactions: transactions.slice(0, 20).map((t) => ({
        name: t.name,
        category: t.category,
        amount: t.amount,
        date: t.date,
      })),
      unpaidBills: summary.bills
        .filter((b) => !b.paid)
        .map((b) => ({
          name: b.name,
          amount: b.amount,
          dueDate: b.dueDate,
          daysUntilDue: b.daysUntil,
          overdue: b.overdue,
        })),
      savingsGoals: goals.map((g) => ({
        title: g.title,
        current: g.current,
        target: g.target,
        deadline: g.deadline,
      })),
    }),
    [summary, income, transactions, goals]
  );

  /* ---- Chat state ------------------------------------------------ */
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  /* ---- Auto-scroll ----------------------------------------------- */
  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  /* ---- Load persisted chat history ------------------------------- */
  useEffect(() => {
    if (!storageKey) return;
    const timer = setTimeout(() => {
      let saved: ChatMessage[] = [];
      try {
        const raw = localStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) saved = parsed.filter((m) => isChatMessage(m));
      } catch {
        saved = [];
      }
      setMessages(saved);
      setLoadedKey(storageKey);
    }, 0);
    return () => clearTimeout(timer);
  }, [storageKey]);

  /* ---- Persist chat ---------------------------------------------- */
  useEffect(() => {
    if (!storageKey || loadedKey !== storageKey) return;
    try {
      const toSave = messages
        .filter((m) => m.id !== "welcome" && !m.isError)
        .slice(-MAX_SAVED_MESSAGES);
      localStorage.setItem(storageKey, JSON.stringify(toSave));
    } catch {
      // ignore storage errors
    }
  }, [messages, storageKey, loadedKey]);

  /* ---- Helpers --------------------------------------------------- */
  function isChatMessage(v: unknown): v is ChatMessage {
    if (!v || typeof v !== "object") return false;
    const m = v as Record<string, unknown>;
    return (
      typeof m.id === "string" &&
      (m.sender === "ai" || m.sender === "user") &&
      typeof m.text === "string" &&
      typeof m.time === "string"
    );
  }

  const clearHistory = () => {
    if (messages.length === 0) return;
    if (!window.confirm("Are you sure you want to clear your AI chat history?"))
      return;
    setMessages([]);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      time: nowTime(),
    };
    const history = [...messages, userMsg];
    setMessages(history);
    setInputMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history
            .filter((m) => !m.isError)
            .map((m) => ({
              role: m.sender === "user" ? "user" : "model",
              text: m.text,
            })),
          context: financeContext,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Failed to receive a response from AI.");
      }

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: "ai", text: data.reply!, time: nowTime() },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "ai",
          text: e instanceof Error ? e.message : "An error occurred.",
          time: nowTime(),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputMessage);
  };

  const suggestedInquiries = [
    {
      label: "Analyze my spending",
      prompt: "Analyze my spending this cycle and highlight where I can optimize.",
      icon: BarChart2,
    },
    {
      label: "How can I save more?",
      prompt: "Based on my current balance and categories, how can I save more this month?",
      icon: Wallet,
    },
    {
      label: "Plan my week",
      prompt: "Help me plan my weekly spending budget based on my daily safe pace.",
      icon: CalendarDays,
    },
  ];

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center min-h-full py-6 sm:py-10 text-center space-y-5">
      <div className="w-20 h-20 rounded-full border border-[#E2E8E2] bg-white md:bg-[#FAF8F5] p-1 shadow-xs overflow-hidden">
        <video
          src="/mascot-ai.mp4"
          aria-label="SakuWise Assistant"
          autoPlay
          loop
          muted
          playsInline
          width={80}
          height={80}
          className="w-full h-full rounded-full object-cover"
        />
      </div>

      <div className="space-y-1.5 max-w-md px-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F6F2] border border-[#EAE8E1] text-[11px] font-semibold text-[#8C6D46]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>PERSONAL FISCAL ADVISOR</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A2E22] tracking-tight pt-1">
          Ready to review your cycle pace.
        </h2>
        <p className="text-xs sm:text-sm text-[#6B7F71] leading-relaxed">
          Ask about a purchase, daily spending limit, or savings target using your live ledger data.
        </p>
      </div>

      {/* Compact Suggested Question Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1 max-w-xl">
        {suggestedInquiries.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(item.prompt)}
              className="inline-flex items-center gap-1.5 bg-white md:bg-[#F7F6F2] hover:bg-[#EFECE4] border border-[#E5E3DC] text-[#1A2E22] text-xs font-medium px-3.5 py-2 rounded-full shadow-2xs md:shadow-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-[#5A7061]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderLoading = () => (
    <div className="flex items-start gap-2.5 sm:gap-3 justify-start animate-pulse">
      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E2E8E2] bg-[#FAF8F5] overflow-hidden flex-shrink-0">
        <NextImage
          src="/mascot-squirrel.png"
          alt="SakuWise Assistant"
          width={36}
          height={36}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="bg-[#F7F6F2] rounded-2xl rounded-tl-sm border border-[#EAE8E1] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#5A7061]">
        <span className="w-2 h-2 rounded-full bg-[#1B432C] animate-ping" />
        <span>Thinking...</span>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-[#FAF8F5] md:bg-white md:rounded-[28px] md:border md:border-[#E5EAE5] md:shadow-sm overflow-hidden min-h-[calc(100dvh-3.75rem)] md:min-h-[calc(100dvh-7rem)] animate-in fade-in duration-200">
      {/* ----- DESKTOP CARD TOP HEADER ----- */}
      <div className="hidden md:flex px-6 py-4 border-b border-[#EEF2EE] items-center justify-between gap-3 bg-white flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full border border-[#E5EAE5] bg-[#FAF8F5] overflow-hidden flex-shrink-0">
            <NextImage
              src="/mascot-squirrel.png"
              alt="SakuWise Assistant"
              width={44}
              height={44}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-bold text-black truncate">
                SakuWise Assistant
              </h2>
              <span
                className="w-4 h-4 rounded-full bg-[#103824] text-white inline-flex items-center justify-center flex-shrink-0"
                title="Verified Fiscal Advisor"
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            </div>
            <p className="text-xs text-[#6B7F71] truncate">
              Personal ledger &amp; cash flow advisor • Cycle Active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F6F4] border border-[#E2E8E2] text-[11px] font-medium text-[#2C4235]">
            <Scale className="w-3.5 h-3.5 text-[#5A7061]" />
            <span>Balanced Model</span>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#596D5F] hover:text-[#1E3A2B] hover:bg-[#F4F6F4] px-2.5 py-1.5 rounded-full border border-transparent hover:border-[#E2E8E2] transition-colors cursor-pointer"
              title="Clear chat history"
              aria-label="Clear chat history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* ----- SCROLLABLE CHAT AREA ----- */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          messages.map((m) => {
            const isAi = m.sender === "ai";

            if (!isAi) {
              return (
                <div key={m.id} className="flex justify-end">
                  <div className="bg-[#1B432C] text-white rounded-2xl rounded-br-sm px-4 sm:px-5 py-3 max-w-[88%] sm:max-w-lg shadow-xs">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {m.text}
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-emerald-200/75">
                      <span>{m.time}</span>
                      <CheckCheck className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              );
            }

            if (m.isError) {
              return (
                <div key={m.id} className="flex items-start gap-2.5 sm:gap-3 justify-start">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-red-200 bg-red-50 overflow-hidden flex-shrink-0">
                    <NextImage
                      src="/mascot-squirrel.png"
                      alt="SakuWise Assistant"
                      width={36}
                      height={36}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="max-w-[85%] sm:max-w-lg bg-red-50 border border-red-200 text-red-700 rounded-2xl rounded-tl-sm px-4 py-3 text-sm">
                    <p>{m.text}</p>
                    <span className="block mt-1 text-[10px] text-red-400">
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div key={m.id} className="flex items-start gap-2.5 sm:gap-3 justify-start">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E2E8E2] bg-[#FAF8F5] overflow-hidden flex-shrink-0">
                  <NextImage
                    src="/mascot-squirrel.png"
                    alt="SakuWise Assistant"
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="max-w-[85%] sm:max-w-lg bg-[#F7F6F2] text-[#1A2E22] border border-[#EAE8E1] rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-2xs">
                  <div className="prose prose-sm max-w-none text-[#1A2E22] leading-relaxed prose-headings:text-[#1A2E22] prose-headings:font-bold prose-p:my-1.5 prose-ul:my-1.5 prose-ul:list-disc prose-ul:pl-4 prose-li:my-1 prose-strong:text-[#1A2E22] prose-em:text-[#4A5E50] prose-li:marker:text-[#1B432C] text-sm">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
                      {m.text}
                    </ReactMarkdown>
                  </div>
                  <span className="block mt-2 text-[10px] text-[#7D8F82]">
                    {m.time}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {loading && renderLoading()}
        <div ref={messagesEndRef} />
      </div>

      {/* ----- BOTTOM SUGGESTED INQUIRIES & INPUT BAR ----- */}
      <div className="px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-5 pt-2 md:pt-3 md:border-t md:border-[#EEF2EE] bg-[#FAF8F5] md:bg-white space-y-3 flex-shrink-0">
        {messages.length > 0 && (
          <div>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#7D8F82] mb-2">
              SUGGESTED INQUIRIES
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {suggestedInquiries.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(item.prompt)}
                    className="inline-flex items-center gap-1.5 bg-white md:bg-[#F7F6F2] hover:bg-[#EFECE4] border border-[#E5E3DC] text-[#1A2E22] text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#5A7061]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="bg-white md:bg-[#F7F6F2] border border-[#E5E3DC] rounded-full md:rounded-2xl px-3.5 py-1.5 md:py-2 flex items-center gap-2.5 shadow-xs md:shadow-none focus-within:border-[#1B432C] transition-colors"
        >
          <MessageSquare className="w-4 h-4 text-[#7D8F82] flex-shrink-0" />
          <input
            type="text"
            placeholder="Ask about a purchase, budget limit, or savings goal..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loading}
            className="flex-1 min-w-0 bg-transparent text-sm text-[#1A2E22] placeholder:text-[#8C9B90] focus:outline-none disabled:opacity-60"
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(inputMessage);
              }
            }}
          />
          <button
            type="button"
            disabled
            className="p-1.5 text-[#8C9B90] opacity-60 cursor-not-allowed hidden sm:inline-flex"
            aria-label="Voice input unavailable"
            title="Voice input coming soon"
          >
            <Mic className="w-4 h-4" />
          </button>
          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            className="w-9 h-9 rounded-full bg-[#103824] text-white flex items-center justify-center hover:bg-[#0B2618] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 cursor-pointer"
            aria-label="Send message"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
