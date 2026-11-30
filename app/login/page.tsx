"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import GoogleIcon from "@/components/GoogleIcon";
import { useAuth } from "@/context/AuthContext";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { AlertCircle, ArrowLeft, X, Check, Loader2 } from "lucide-react";

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => { requestAccessToken: (opts?: { prompt?: string }) => void };
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

const SAVED_GOOGLE_ACCOUNTS_KEY = "sakuwise_google_accounts_history";

interface SavedGoogleAccount {
  name: string;
  email: string;
}

export default function LoginPage() {
  const { loginWithEmail, signUpWithEmail, loginWithGoogle, isLoading } = useAuth();
  const pathname = usePathname();

  const [mode, setMode] = useState<"login" | "signup">(() =>
    pathname === "/signup" ? "signup" : "login"
  );
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Google Account Picker fallback modal (when no OAuth Client ID / Supabase env is configured)
  const [googlePickerOpen, setGooglePickerOpen] = useState(false);
  const [googleCustomEmail, setGoogleCustomEmail] = useState("");
  const [googleCustomName, setGoogleCustomName] = useState("");
  const [savedGoogleAccounts, setSavedGoogleAccounts] = useState<SavedGoogleAccount[]>([
    { name: "Najwa", email: "najwa.finance@gmail.com" },
  ]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_GOOGLE_ACCOUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedGoogleAccounts(parsed);
        }
      }
    } catch {
      // ignore storage read errors
    }
  }, []);

  // Preload Google Identity Services script if Client ID is configured
  useEffect(() => {
    // Check for OAuth error params in URL (e.g. from redirect)
    try {
      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get("error_description") || params.get("error");
      if (oauthError) {
        setErrorMessage(`Google sign-in failed: ${oauthError}`);
      }
    } catch {
      // ignore URL parse errors
    }

    if (!GOOGLE_CLIENT_ID) return;
    if (document.getElementById("google-gsi-client")) return;
    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    const emailValue = identifier.includes("@")
      ? identifier.trim()
      : `${identifier.trim().toLowerCase()}@sakuwise.id`;

    if (mode === "login") {
      const res = await loginWithEmail(emailValue, password);
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    } else {
      const res = await signUpWithEmail(
        name || identifier.split("@")[0],
        emailValue,
        password
      );
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);

    // 1. Real Google OAuth via Google Identity Services if NEXT_PUBLIC_GOOGLE_CLIENT_ID is set
    if (GOOGLE_CLIENT_ID) {
      if (!window.google?.accounts?.oauth2) {
        setErrorMessage(
          "Google Sign-In service is still loading. Please try again in a moment."
        );
        return;
      }
      setGoogleLoading(true);
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "openid email profile",
          error_callback: (err) => {
            setGoogleLoading(false);
            if (err?.type === "popup_closed") {
              setErrorMessage(
                "Google sign-in popup was closed before completing login. Please try again."
              );
            } else if (err?.type === "popup_failed_to_open") {
              setErrorMessage(
                "Popup was blocked by your browser. Please allow popups and try again."
              );
            } else {
              setErrorMessage("Google sign-in failed. Please try again.");
            }
          },
          callback: async (tokenResponse) => {
            if (tokenResponse.error || !tokenResponse.access_token) {
              setGoogleLoading(false);
              setErrorMessage("Google sign-in was cancelled or failed.");
              return;
            }
            try {
              const userInfoRes = await fetch(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                {
                  headers: {
                    Authorization: `Bearer ${tokenResponse.access_token}`,
                  },
                }
              );
              const profile = (await userInfoRes.json()) as {
                sub?: string;
                name?: string;
                email?: string;
                picture?: string;
              };
              if (!profile.email) {
                throw new Error("Could not retrieve Google email address.");
              }
              await loginWithGoogle({
                id: profile.sub,
                name: profile.name || profile.email.split("@")[0],
                email: profile.email,
                avatar: profile.picture,
              });
            } catch (err: unknown) {
              setErrorMessage(
                err instanceof Error
                  ? err.message
                  : "Failed to fetch Google account info."
              );
            } finally {
              setGoogleLoading(false);
            }
          },
        });
        tokenClient.requestAccessToken({ prompt: "select_account" });
        return;
      } catch {
        setGoogleLoading(false);
      }
    }

    // 2. Supabase OAuth redirect if Supabase is configured
    if (isSupabaseConfigured) {
      try {
        await loginWithGoogle();
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to sign in with Google. Please try again."
        );
      }
      return;
    }

    // 3. Interactive Google Account Picker fallback for local/preview mode
    setGooglePickerOpen(true);
  };

  const handleSelectGoogleAccount = async (account: SavedGoogleAccount) => {
    setGooglePickerOpen(false);
    await loginWithGoogle({
      name: account.name,
      email: account.email,
    });
  };

  const handleCustomGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = googleCustomEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) return;
    const displayName =
      googleCustomName.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    try {
      const updated = [
        { name: displayName, email },
        ...savedGoogleAccounts.filter((a) => a.email !== email),
      ].slice(0, 4);
      setSavedGoogleAccounts(updated);
      localStorage.setItem(SAVED_GOOGLE_ACCOUNTS_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    setGooglePickerOpen(false);
    await loginWithGoogle({ name: displayName, email });
  };

  // Generate 24 radial amber rays for the static top-left sunburst
  const rays = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <div className="h-screen max-h-screen overflow-hidden w-full flex text-[#1E3A2B] bg-[#f7f5e9]">
      {/* ================= LEFT COLUMN: GREEN BRAND PANEL ================= */}
      <div className="hidden lg:flex lg:w-1/2 h-full relative overflow-hidden bg-gradient-to-br from-[#238142] via-[#1B6735] to-[#114524] text-white flex-col justify-end p-12 xl:p-14">
        {/* Top-left Static Radial Amber Sunburst */}
        <svg
          viewBox="0 0 420 420"
          className="absolute -top-70 left-35 w-[700px] h-[700px] pointer-events-none select-none opacity-90"
          aria-hidden="true"
        >
          <g transform="translate(210, 210)">
            {rays.map((angle) => (
              <rect
                key={angle}
                x="-7"
                y="-195"
                width="10"
                height="52"
                rx="7"
                fill="#C59B43"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
        </svg>

        {/* Bottom-left Copy */}
        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl xl:text-[42px] font-extrabold tracking-tight leading-[1.12] text-white">
            Know what you can
            <br />
            spend today.
          </h2>
          <p className="mt-4 text-sm xl:text-base text-emerald-100/85 leading-relaxed">
            Your allowance, split into days. Set it once
            <br />
            and SakuWise keeps count.
          </p>
        </div>
      </div>

      {/* ================= RIGHT COLUMN: LOGIN / SIGNUP FORM ================= */}
      <div className="w-full lg:w-1/2 h-full flex flex-col justify-between bg-[#f7f5e9] p-6 sm:p-8 overflow-y-auto">
        {/* Top Header: Logo */}
        <div className="flex items-center justify-between flex-shrink-0">
          <Link
            href="/"
            className="inline-block transition-transform duration-200 hover:scale-[1.01]"
          >
            <Logo size="md" />
          </Link>
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6D60] hover:text-[#1E3A2B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </div>

        {/* Center Form Container */}
        <div className="my-auto py-4 max-w-[400px] w-full mx-auto">
          {/* Mobile-only Mascot above Welcome back */}
          <div className="lg:hidden flex justify-center mb-4">
            <div className="w-40 h-30 overflow-hidden">
              <video
                src="/mascot-login.mp4"
                poster="/mascot-squirrel.png"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-5">
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#1E2A22] tracking-tight">
              {mode === "login" ? "Welcome back" : "Create an account"}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#6B766E]">
              {mode === "login"
                ? "Log in to see what is safe to spend today."
                : "Start splitting your monthly allowance into days."}
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed">
                {errorMessage}
              </div>
            </div>
          )}

          {/* Continue with Google Pill Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading || googleLoading}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#1E2A22] bg-white border border-[#E2E4DF] hover:bg-[#F7F6F2] hover:border-[#CFD4CD] shadow-2xs transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#334E3C]" />
            ) : (
              <GoogleIcon className="w-4 h-4" />
            )}
            <span>
              {googleLoading ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </button>

          {/* Divider */}
          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E3DC]" />
            </div>
            <span className="relative bg-[#f7f5e9] px-3 text-[11px] font-medium text-[#8B9189]">
              or use email
            </span>
          </div>

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name (Signup only) */}
            {mode === "signup" && (
              <div>
                <label className="text-xs font-semibold text-[#1E2A22] block mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rafi Pratama"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2E4DF] bg-white text-xs sm:text-sm text-[#1E2A22] placeholder:text-[#A4AAA4] focus:outline-none focus:border-[#334E3C] focus:ring-1 focus:ring-[#334E3C] transition-all"
                />
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="text-xs font-semibold text-[#1E2A22] block mb-1">
                Email
              </label>
              <input
                type="text"
                required
                placeholder="you@student.ac.id"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2E4DF] bg-white text-xs sm:text-sm text-[#1E2A22] placeholder:text-[#A4AAA4] focus:outline-none focus:border-[#334E3C] focus:ring-1 focus:ring-[#334E3C] transition-all"
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="text-xs font-semibold text-[#1E2A22] block mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-14 py-2.5 rounded-xl border border-[#E2E4DF] bg-white text-xs sm:text-sm text-[#1E2A22] placeholder:text-[#A4AAA4] focus:outline-none focus:border-[#334E3C] focus:ring-1 focus:ring-[#334E3C] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#6B766E] hover:text-[#1E2A22] focus:outline-none cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {mode === "login" && (
                <div className="mt-1 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        "Please create a new account or continue with Google."
                      )
                    }
                    className="text-[11px] font-semibold text-[#1E2A22] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </div>

            {/* Submit Pill Button */}
            <button
              type="submit"
              disabled={isLoading || googleLoading}
              className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#334E3C] hover:bg-[#243B2C] transition-all duration-200 shadow-xs hover:shadow active:scale-[0.99] cursor-pointer disabled:opacity-70 mt-1"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
              ) : mode === "login" ? (
                "Log in"
              ) : (
                "Create account"
              )}
            </button>
          </form>

          {/* Bottom Mode Switcher */}
          <div className="mt-4 text-center">
            {mode === "login" ? (
              <p className="text-xs text-[#6B766E]">
                New here?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-[#1E2A22] underline underline-offset-2 hover:text-[#334E3C] cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p className="text-xs text-[#6B766E]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-[#1E2A22] underline underline-offset-2 hover:text-[#334E3C] cursor-pointer"
                >
                  Log in
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Bottom Spacer for vertical balance */}
        <div className="h-2 flex-shrink-0" />
      </div>

      {/* ================= GOOGLE ACCOUNT PICKER MODAL ================= */}
      {googlePickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-signin-title"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#E2E4DF] animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <GoogleIcon className="w-5 h-5" />
                <h3
                  id="google-signin-title"
                  className="text-base font-bold text-[#1E2A22]"
                >
                  Sign in with Google
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGooglePickerOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#6B766E] mb-4">
              Choose a Google account to continue to{" "}
              <span className="font-semibold text-[#1E3A2B]">SakuWise</span>
            </p>

            {/* Saved Google Accounts List */}
            <div className="space-y-2 mb-5">
              {savedGoogleAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => void handleSelectGoogleAccount(acc)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl border border-[#E7EDE7] hover:bg-[#F7F9F7] hover:border-[#244833]/40 transition-colors text-left cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-full bg-[#244833] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {acc.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1E2A22] truncate">
                      {acc.name}
                    </p>
                    <p className="text-[11px] text-[#6B766E] truncate">
                      {acc.email}
                    </p>
                  </div>
                  <Check className="w-4 h-4 text-[#244833] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>

            {/* Use Another Google Account Form */}
            <form
              onSubmit={handleCustomGoogleSubmit}
              className="pt-4 border-t border-[#ECEFE9] space-y-3"
            >
              <p className="text-[11px] font-semibold text-[#1E2A22]">
                Use another Google account
              </p>
              <input
                type="text"
                placeholder="Full name (optional)"
                value={googleCustomName}
                onChange={(e) => setGoogleCustomName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E4DF] text-xs text-[#1E2A22] focus:outline-none focus:border-[#334E3C]"
              />
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="yourname@gmail.com"
                  value={googleCustomEmail}
                  onChange={(e) => setGoogleCustomEmail(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#E2E4DF] text-xs text-[#1E2A22] focus:outline-none focus:border-[#334E3C]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#244833] hover:bg-[#193424] text-white text-xs font-semibold cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
