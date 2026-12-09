"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const PREVIEW_SAMPLES = [
  {
    id: "portfolio",
    label: "Portfolio",
    slug: "dev-kiran",
    title: "Kiran Verma — Motion & UI Designer",
    prompt:
      "Build a minimal light-mode designer portfolio with case study grid, About page, and client booking form.",
    badge: "Generated in 12s",
    accent: "from-emerald-500 to-teal-500",
    headline: "Visual systems crafted for high-growth tech teams.",
    cta: "Book Discovery Call",
  },
  {
    id: "cafe",
    label: "Local Cafe",
    slug: "brew-house",
    title: "Roast & Crumb — Specialty Coffee",
    prompt:
      "Create an artisan coffee shop website with signature menu items, store hours, and instant table inquiry.",
    badge: "Generated in 14s",
    accent: "from-teal-500 to-emerald-600",
    headline: "Single-origin pour overs roasted fresh every morning.",
    cta: "Explore Daily Menu",
  },
  {
    id: "saas",
    label: "SaaS Launch",
    slug: "pulse-metrics",
    title: "PulseHQ — Realtime Revenue Analytics",
    prompt:
      "Design a sleek B2B SaaS landing page with pricing tiers, FAQ accordion, and waitlist signup.",
    badge: "Generated in 15s",
    accent: "from-emerald-600 to-lime-500",
    headline: "Every metric your product team needs in one fast view.",
    cta: "Start 14-Day Trial",
  },
];

const PLATFORM_PERKS = [
  {
    title: "10 Free AI Generations",
    detail: "Start building immediately with zero credit card or trial traps.",
  },
  {
    title: "Multi-Page Navigation",
    detail: "Every navbar link and contact form works smoothly inside your live site.",
  },
  {
    title: "Instant /s/ Live Links",
    detail: "Deploy from your phone or PC to a real public URL in one click.",
  },
  {
    title: "Export Clean HTML",
    detail: "Own your code—download the complete standalone HTML file anytime.",
  },
];

function getPasswordStrength(pw) {
  if (!pw) {
    return { score: 0, label: "", color: "bg-zinc-200", width: "w-0" };
  }
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) {
    return { score, label: "Weak", color: "bg-amber-500", width: "w-1/4" };
  }
  if (score === 2) {
    return { score, label: "Fair", color: "bg-teal-500", width: "w-2/4" };
  }
  if (score === 3) {
    return { score, label: "Good", color: "bg-emerald-500", width: "w-3/4" };
  }
  return { score, label: "Strong", color: "bg-emerald-600", width: "w-full" };
}

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  // Auth mode: "login" | "signup" | "forgot"
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const activeSample = PREVIEW_SAMPLES[activeSampleIdx];
  const strength = getPasswordStrength(password);

  useEffect(() => {
    let mounted = true;
    async function checkSession() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (mounted && user) {
          router.replace("/dashboard");
          return;
        }
      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    }
    checkSession();
    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "forgot") {
        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/login`
            : undefined;

        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          redirectTo ? { redirectTo } : undefined
        );

        if (resetError) {
          setError(resetError.message);
        } else {
          setMessage(
            "Password reset instructions sent. Check your inbox (and spam folder)."
          );
        }
        return;
      }

      if (mode === "signup") {
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim() || undefined,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
        } else if (data?.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage(
            "Account created. Check your email to verify, or disable 'Confirm email' in Supabase Auth settings for instant login."
          );
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError) {
        setError(signInError.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Unexpected network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-zinc-900 flex flex-col relative overflow-x-hidden">
      {/* Liquid Radium & Frosted Ambient Canvas */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Subtle Architectural Grid */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(16, 185, 129, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.08) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />

        {/* Flowing Liquid Blobs */}
        <div className="animate-liquid-a absolute -top-28 -left-24 h-[460px] w-[460px] rounded-[42%_58%_62%_38%/45%_39%_61%_55%] bg-gradient-to-br from-emerald-300/45 via-teal-200/35 to-lime-200/40 blur-3xl" />
        <div className="animate-liquid-b absolute top-1/3 -right-28 h-[500px] w-[500px] rounded-[58%_42%_37%_63%/52%_60%_40%_48%] bg-gradient-to-tl from-emerald-400/30 via-cyan-200/30 to-emerald-200/35 blur-3xl" />
        <div className="animate-liquid-c absolute -bottom-32 left-1/3 h-[380px] w-[480px] rounded-full bg-gradient-to-r from-lime-200/35 via-emerald-300/25 to-teal-200/35 blur-3xl" />
      </div>

      {/* Synced Frosted Glass Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]" />
            <span className="text-lg font-black tracking-tight text-zinc-950">
              PIMPLE BOY
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-5 text-sm font-medium text-zinc-600">
            <Link href="/" className="hover:text-zinc-950 px-2 py-1.5 transition">
              Home
            </Link>
            <Link href="/about" className="hover:text-zinc-950 px-2 py-1.5 transition">
              Founder
            </Link>
            <button
              type="button"
              onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
              className="text-xs sm:text-sm font-bold bg-zinc-950 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl transition cursor-pointer shadow-sm"
            >
              {mode === "signup" ? "Log In" : "Free Sign Up"}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Split Studio */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Synced Brand Showcase & Live Preview Card */}
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-emerald-500/30 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {mode === "signup"
                    ? "Start With 10 Free Credits"
                    : "AI Website Studio"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950 leading-[1.08]">
                {mode === "signup" ? (
                  <>
                    Build your site.
                    <br />
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
                      Publish in one click.
                    </span>
                  </>
                ) : (
                  <>
                    Welcome back
                    <br />
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
                      to your studio.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
                Access your saved AI websites, refine designs with live edits,
                and manage your deployed{" "}
                <span className="font-semibold text-zinc-900">/s/</span> links
                from any phone or laptop.
              </p>
            </div>

            {/* Frosted Liquid Preview Widget */}
            <div className="rounded-3xl border border-white/90 bg-white/60 backdrop-blur-2xl p-4 sm:p-5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-zinc-200/70">
                <div className="flex items-center gap-1.5">
                  {PREVIEW_SAMPLES.map((sample, idx) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setActiveSampleIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                        activeSampleIdx === idx
                          ? "bg-zinc-950 text-white shadow-sm"
                          : "bg-white/80 text-zinc-600 hover:text-zinc-950 border border-zinc-200/70"
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                  {activeSample.badge}
                </span>
              </div>

              <div className="rounded-2xl bg-zinc-950 text-white p-5 relative overflow-hidden">
                <div
                  className={`absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br ${activeSample.accent} opacity-30 blur-2xl`}
                />
                <div className="relative z-10 flex items-center justify-between text-[11px] text-zinc-400 mb-4">
                  <span className="font-mono text-emerald-400">
                    /s/{activeSample.slug}
                  </span>
                  <span>Mobile + Desktop Ready</span>
                </div>
                <div className="relative z-10 text-lg sm:text-xl font-bold tracking-tight mb-2">
                  {activeSample.headline}
                </div>
                <p className="relative z-10 text-xs text-zinc-400 leading-relaxed mb-4">
                  Prompt: &ldquo;{activeSample.prompt}&rdquo;
                </p>
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-block px-3.5 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-bold">
                    {activeSample.cta}
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    {activeSample.title}
                  </span>
                </div>
              </div>
            </div>

            {/* Platform Perks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLATFORM_PERKS.map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-2xl border border-white/90 bg-white/60 backdrop-blur-xl p-4 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                      {perk.title}
                    </h2>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {perk.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Liquid Glass Auth Card */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative rounded-[2rem] p-[1.5px] bg-gradient-to-b from-white via-white/70 to-emerald-200/70 shadow-[0_32px_80px_-20px_rgba(16,185,129,0.28),0_20px_50px_-15px_rgba(9,9,11,0.12)]">
              <div className="rounded-[calc(2rem-1.5px)] bg-white/70 backdrop-blur-2xl p-6 sm:p-9 relative overflow-hidden">
                {/* Specular Top Liquid Sheen */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/70 to-transparent" />

                <div className="relative z-10">
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                        PIMPLE BOY Account
                      </span>
                      <h2 className="text-2xl font-black tracking-tight text-zinc-950 mt-0.5">
                        {mode === "login"
                          ? "Sign in to build"
                          : mode === "signup"
                          ? "Create free account"
                          : "Reset your password"}
                      </h2>
                    </div>

                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-[0_8px_20px_rgba(16,185,129,0.35)]">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                  </div>

                  {/* Liquid Segmented Switcher */}
                  {mode !== "forgot" ? (
                    <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-zinc-900/5 border border-white/80 backdrop-blur mb-6">
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className={`py-2.5 text-sm font-bold rounded-xl transition cursor-pointer ${
                          mode === "login"
                            ? "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200/80"
                            : "text-zinc-500 hover:text-zinc-900"
                        }`}
                      >
                        Log In
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className={`py-2.5 text-sm font-bold rounded-xl transition cursor-pointer ${
                          mode === "signup"
                            ? "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200/80"
                            : "text-zinc-500 hover:text-zinc-900"
                        }`}
                      >
                        Sign Up Free
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 mb-6 cursor-pointer"
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M19 12H5" />
                        <path d="M12 19l-7-7 7-7" />
                      </svg>
                      Back to Log In
                    </button>
                  )}

                  {checkingSession ? (
                    <div className="py-12 text-center text-sm text-zinc-500">
                      Checking your session...
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {mode === "signup" && (
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                            Your Name (Optional)
                          </label>
                          <div className="relative">
                            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
                              <svg
                                className="w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                              </svg>
                            </span>
                            <input
                              type="text"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Enter your name"
                              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/85 border border-zinc-200/90 text-zinc-950 text-sm placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                          Email Address
                        </label>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
                            <svg
                              className="w-4 h-4"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                              <polyline points="22,6 12,13 2,6" />
                            </svg>
                          </span>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/85 border border-zinc-200/90 text-zinc-950 text-sm placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                          />
                        </div>
                      </div>

                      {mode !== "forgot" && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">
                              Password
                            </label>
                            {mode === "login" && (
                              <button
                                type="button"
                                onClick={() => switchMode("forgot")}
                                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                              >
                                Forgot password?
                              </button>
                            )}
                          </div>

                          <div className="relative">
                            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
                              <svg
                                className="w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            </span>
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              className="w-full pl-10 pr-16 py-3 rounded-xl bg-white/85 border border-zinc-200/90 text-zinc-950 text-sm placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 hover:text-zinc-900 px-2 py-1 rounded-md cursor-pointer"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>

                          {/* Live Password Strength Meter on Sign Up */}
                          {mode === "signup" && password.length > 0 && (
                            <div className="mt-2.5 space-y-1.5">
                              <div className="h-1.5 w-full rounded-full bg-zinc-200/80 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                                <span>
                                  Strength:{" "}
                                  <strong className="text-zinc-800">
                                    {strength.label}
                                  </strong>
                                </span>
                                <span>Use letters + numbers</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {error && (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium leading-relaxed">
                          {error}
                        </div>
                      )}

                      {message && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium leading-relaxed">
                          {message}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold text-sm transition shadow-[0_12px_28px_-10px_rgba(0,0,0,0.35)] hover:shadow-[0_14px_30px_-8px_rgba(16,185,129,0.45)] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {loading && (
                          <svg
                            className="w-4 h-4 animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            />
                          </svg>
                        )}
                        <span>
                          {loading
                            ? "Processing..."
                            : mode === "login"
                            ? "Log In to Studio"
                            : mode === "signup"
                            ? "Create Free Account (10 Credits)"
                            : "Send Reset Link"}
                        </span>
                      </button>
                    </form>
                  )}

                  {/* Card Footer Note */}
                  <div className="mt-6 pt-5 border-t border-zinc-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>
                      {mode === "login"
                        ? "New to PIMPLE BOY?"
                        : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() =>
                          switchMode(mode === "login" ? "signup" : "login")
                        }
                        className="font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        {mode === "login" ? "Create a free account" : "Log in"}
                      </button>
                    </span>

                    <Link
                      href="/about"
                      className="text-zinc-500 hover:text-zinc-900 font-medium"
                    >
                      About Founder
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Synced Footer */}
      <footer className="relative z-10 border-t border-white/70 bg-white/60 backdrop-blur-md py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <div>
            <span className="font-bold text-zinc-900">PIMPLE BOY</span> — Hobby
            project by{" "}
            <span className="font-semibold text-zinc-900">Ansh Dhameliya</span>{" "}
            (Age 16)
          </div>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-zinc-900 transition">
              About Founder
            </Link>
            <a
              href="mailto:anshdhameliya44@gmail.com"
              className="hover:text-zinc-900 transition"
            >
              anshdhameliya44@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

