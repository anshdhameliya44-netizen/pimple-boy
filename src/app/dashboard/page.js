"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const STARTER_TEMPLATES = [
  {
    label: "Local Cafe",
    prompt:
      "A modern specialty cafe website with featured menu items, opening hours, story section, and a table booking or WhatsApp order form.",
  },
  {
    label: "Fitness Gym",
    prompt:
      "A sleek gym and training studio website with membership pricing plans, trainer profiles, class schedule, and free trial signup.",
  },
  {
    label: "SaaS Product",
    prompt:
      "A clean B2B SaaS landing page with product features, pricing comparison cards, FAQ section, and demo request form.",
  },
  {
    label: "Digital Agency",
    prompt:
      "A modern creative agency website with services breakdown, client process steps, testimonials, and project inquiry page.",
  },
  {
    label: "Event Launch",
    prompt:
      "A tech workshop and community event website with speaker lineup, schedule timeline, venue details, and seat registration form.",
  },
];

const BUILD_STAGES = [
  { minSec: 0, label: "Planning layout and multi-page sections" },
  { minSec: 4, label: "Designing mobile and desktop responsive UI" },
  { minSec: 9, label: "Wiring navigation links and interactive forms" },
  { minSec: 14, label: "Polishing typography and packaging final HTML" },
];

const ESTIMATED_TOTAL_SECONDS = 18;

export default function DashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [credits, setCredits] = useState(0);
  const [sites, setSites] = useState([]);

  const [currentSite, setCurrentSite] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  // Build timing states
  const buildStartRef = useRef(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [lastBuildSec, setLastBuildSec] = useState(null);

  // Timepass mini-game states
  const [gameEnabled, setGameEnabled] = useState(true);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [gameScore, setGameScore] = useState(0);
  const [gameStreak, setGameStreak] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const missTimerRef = useRef(null);

  // Workspace view states
  const [viewMode, setViewMode] = useState("preview"); // preview | code
  const [deviceMode, setDeviceMode] = useState("desktop"); // desktop | mobile
  const [showSitesDrawer, setShowSitesDrawer] = useState(false);

  // Deploy states
  const [slugInput, setSlugInput] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [liveUrl, setLiveUrl] = useState("");

  // Friendly status messages
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    async function init() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.replace("/login");
        return;
      }

      if (!mounted) return;
      setUser(authUser);

      const metaName = authUser.user_metadata?.full_name;
      const emailPrefix = authUser.email ? authUser.email.split("@")[0] : "Creator";
      setDisplayName(metaName || emailPrefix);

      try {
        const savedBest = Number(localStorage.getItem("pb_timepass_best") || "0");
        if (!Number.isNaN(savedBest)) setBestScore(savedBest);
      } catch {
        // Ignore storage errors
      }

      const [{ data: profile }, { data: userSites }] = await Promise.all([
        supabase
          .from("profiles")
          .select("credits")
          .eq("id", authUser.id)
          .maybeSingle(),
        supabase
          .from("sites")
          .select("*")
          .eq("user_id", authUser.id)
          .order("updated_at", { ascending: false }),
      ]);

      if (!mounted) return;
      setCredits(profile?.credits ?? 0);
      setSites(userSites || []);
      setCheckingAuth(false);
    }

    init();
    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  // Live build timer while AI is generating
  useEffect(() => {
    if (!generating) return;

    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - buildStartRef.current) / 1000);
      setElapsedSec(diff);
    }, 250);

    return () => clearInterval(interval);
  }, [generating]);

  // Timepass target mover while generating
  function scheduleNextOrb(prevX, prevY) {
    if (missTimerRef.current) {
      clearTimeout(missTimerRef.current);
    }

    let nextX = 16 + Math.random() * 68;
    let nextY = 22 + Math.random() * 56;
    if (Math.abs(nextX - prevX) < 16 && Math.abs(nextY - prevY) < 16) {
      nextX = prevX > 50 ? 22 : 78;
      nextY = prevY > 50 ? 28 : 72;
    }

    setTargetPos({ x: nextX, y: nextY });

    missTimerRef.current = setTimeout(() => {
      setGameStreak(0);
      scheduleNextOrb(nextX, nextY);
    }, 1700);
  }

  useEffect(() => {
    if (generating && gameEnabled) {
      scheduleNextOrb(50, 50);
    } else if (missTimerRef.current) {
      clearTimeout(missTimerRef.current);
      missTimerRef.current = null;
    }

    return () => {
      if (missTimerRef.current) {
        clearTimeout(missTimerRef.current);
        missTimerRef.current = null;
      }
    };
  }, [generating, gameEnabled]);

  function handleOrbHit() {
    if (!generating) return;
    const nextScore = gameScore + 1;
    setGameScore(nextScore);
    setGameStreak((prev) => prev + 1);

    if (nextScore > bestScore) {
      setBestScore(nextScore);
      try {
        localStorage.setItem("pb_timepass_best", String(nextScore));
      } catch {
        // Ignore storage errors
      }
    }

    scheduleNextOrb(targetPos.x, targetPos.y);
  }

  function clearAlerts() {
    setStatusError("");
    setStatusSuccess("");
  }

  function startNewSite() {
    clearAlerts();
    setCurrentSite(null);
    setPrompt("");
    setSlugInput("");
    setLiveUrl("");
    setLastBuildSec(null);
    setShowSitesDrawer(false);
  }

  function selectSite(site) {
    clearAlerts();
    setCurrentSite(site);
    setPrompt("");
    setSlugInput(site.slug || "");
    setLastBuildSec(null);
    if (site.is_published && site.slug && typeof window !== "undefined") {
      setLiveUrl(`${window.location.origin}/s/${site.slug}`);
    } else {
      setLiveUrl("");
    }
    setShowSitesDrawer(false);
  }

  function suggestSlugFromTitle(titleText) {
    return (titleText || "my-site")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 28);
  }

  async function handleGenerate(e) {
    e.preventDefault();
    clearAlerts();

    if (!prompt.trim()) {
      setStatusError("Tell the AI what kind of website you want to create first.");
      return;
    }

    const wasEditing = Boolean(currentSite);
    buildStartRef.current = Date.now();
    setElapsedSec(0);
    setLastBuildSec(null);
    setGameScore(0);
    setGameStreak(0);
    setGenerating(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          currentHtml: currentSite?.html || "",
          siteId: currentSite?.id || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusError(data.error || "Failed to generate website.");
        return;
      }

      const finalSeconds = ((Date.now() - buildStartRef.current) / 1000).toFixed(1);
      setLastBuildSec(finalSeconds);

      const saved = data.site;
      setCurrentSite(saved);
      setCredits(data.credits);
      setPrompt("");
      setViewMode("preview");

      if (!saved.slug) {
        setSlugInput(suggestSlugFromTitle(saved.title));
      } else {
        setSlugInput(saved.slug);
      }

      const gameNote =
        gameEnabled && gameScore > 0
          ? ` Timepass score: ${gameScore} hits.`
          : "";

      setStatusSuccess(
        wasEditing
          ? `Website updated in ${finalSeconds}s.${gameNote}`
          : `Website created in ${finalSeconds}s. Preview it below or click Deploy Live Free.${gameNote}`
      );

      setSites((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id);
        return [saved, ...filtered];
      });
    } catch {
      setStatusError("Network error while generating. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleDeploy(e) {
    e.preventDefault();
    clearAlerts();

    if (!currentSite?.id) {
      setStatusError("Generate a website before deploying.");
      return;
    }

    setDeploying(true);

    try {
      const res = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: currentSite.id,
          slug: slugInput,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusError(data.error || "Deployment failed.");
        return;
      }

      const deployed = data.site;
      setCurrentSite(deployed);
      setSlugInput(deployed.slug);
      const fullUrl = `${window.location.origin}${data.livePath}`;
      setLiveUrl(fullUrl);
      setStatusSuccess("Your website is now live and ready to share.");

      setSites((prev) =>
        prev.map((item) => (item.id === deployed.id ? deployed : item))
      );
    } catch {
      setStatusError("Network error while deploying.");
    } finally {
      setDeploying(false);
    }
  }

  async function handleDeleteSite(siteId) {
    clearAlerts();
    const { error } = await supabase
      .from("sites")
      .delete()
      .eq("id", siteId)
      .eq("user_id", user.id);

    if (error) {
      setStatusError("Could not delete site.");
      return;
    }

    setSites((prev) => prev.filter((item) => item.id !== siteId));
    if (currentSite?.id === siteId) {
      startNewSite();
    }
  }

  function handleDownloadHtml() {
    if (!currentSite?.html) return;
    const blob = new Blob([currentSite.html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentSite.slug || "pimple-boy-site"}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function handleCopyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      setStatusSuccess(`${label} copied to clipboard.`);
    } catch {
      setStatusError("Copy failed. You can copy it manually.");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  // Compute current build stage and progress percentage
  let activeStageIdx = 0;
  for (let i = 0; i < BUILD_STAGES.length; i++) {
    if (elapsedSec >= BUILD_STAGES[i].minSec) {
      activeStageIdx = i;
    }
  }
  const progressPercent = Math.min(
    94,
    Math.max(8, Math.round((elapsedSec / ESTIMATED_TOTAL_SECONDS) * 100))
  );
  const remainingEst = Math.max(1, ESTIMATED_TOTAL_SECONDS - elapsedSec);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center text-zinc-500 text-sm font-medium">
        Opening your PIMPLE BOY studio...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-zinc-900 flex flex-col relative overflow-x-hidden">
      {/* Subtle Ambient Light Radium Wash */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[420px] w-[420px] rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="absolute bottom-[-120px] left-[-10%] h-[360px] w-[360px] rounded-full bg-teal-200/25 blur-3xl" />
      </div>

      {/* Synced Frosted Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.85)]" />
              <span className="text-base sm:text-lg font-black tracking-tight text-zinc-950">
                PIMPLE BOY
              </span>
            </Link>

            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-500/30 shrink-0">
              Credits: {credits}
            </span>

            <span className="hidden md:inline-block text-xs text-zinc-500 truncate">
              Hi, <strong className="text-zinc-800">{displayName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/about"
              className="hidden sm:inline-block text-xs font-semibold text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 transition"
            >
              About
            </Link>

            <button
              type="button"
              onClick={() => setShowSitesDrawer((prev) => !prev)}
              className="lg:hidden text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-800 shadow-sm cursor-pointer"
            >
              My Sites ({sites.length})
            </button>

            <button
              type="button"
              onClick={startNewSite}
              className="text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl bg-zinc-950 hover:bg-emerald-600 text-white transition shadow-sm cursor-pointer"
            >
              New Site
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 transition cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Container */}
      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row gap-5 p-3 sm:p-6">
        {/* Saved Sites Sidebar */}
        <aside
          className={`${
            showSitesDrawer ? "block" : "hidden"
          } lg:block w-full lg:w-72 shrink-0 bg-white/90 backdrop-blur-xl border border-zinc-200/90 rounded-2xl p-4 h-fit max-h-[78vh] overflow-y-auto shadow-sm`}
        >
          <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-zinc-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Saved Websites ({sites.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowSitesDrawer(false)}
              className="lg:hidden text-xs font-semibold text-zinc-500 hover:text-zinc-900"
            >
              Close
            </button>
          </div>

          {sites.length === 0 ? (
            <div className="py-6 text-center space-y-1.5">
              <p className="text-xs font-semibold text-zinc-700">
                No websites created yet
              </p>
              <p className="text-xs text-zinc-500">
                Pick a starter idea or write a prompt on the right to build your first site.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sites.map((site) => {
                const isSelected = currentSite?.id === site.id;
                return (
                  <div
                    key={site.id}
                    className={`p-3 rounded-xl border transition ${
                      isSelected
                        ? "bg-emerald-50/70 border-emerald-500/60 shadow-sm"
                        : "bg-[#f8faf9] border-zinc-200/80 hover:border-zinc-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectSite(site)}
                      className="w-full text-left cursor-pointer"
                    >
                      <div className="text-sm font-bold text-zinc-950 truncate">
                        {site.title}
                      </div>
                      <div className="text-xs text-zinc-500 mt-1 truncate">
                        {site.is_published && site.slug
                          ? `Live: /s/${site.slug}`
                          : "Draft (Not deployed yet)"}
                      </div>
                    </button>

                    <div className="mt-2.5 pt-2 border-t border-zinc-200/70 flex items-center justify-between text-xs">
                      {site.is_published && site.slug ? (
                        <Link
                          href={`/s/${site.slug}`}
                          target="_blank"
                          className="text-emerald-700 hover:underline font-bold"
                        >
                          Open Live
                        </Link>
                      ) : (
                        <span className="text-zinc-400 font-medium">Private Draft</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSite(site.id)}
                        className="text-zinc-400 hover:text-red-600 font-medium transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Main Builder Workspace */}
        <section className="flex-1 flex flex-col gap-5 min-w-0">
          {/* Quick Friendly 3-Step Strip */}
          {!currentSite && !generating && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/85 border border-zinc-200/80 px-4 py-3 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Step 1 — Describe
                </span>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Write what website you want or tap a template below.
                </p>
              </div>
              <div className="rounded-2xl bg-white/85 border border-zinc-200/80 px-4 py-3 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Step 2 — Preview and Edit
                </span>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Test on Phone or Desktop view and ask AI for changes.
                </p>
              </div>
              <div className="rounded-2xl bg-white/85 border border-zinc-200/80 px-4 py-3 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Step 3 — Deploy Free
                </span>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Pick a link name and publish your live /s/ URL in 1 click.
                </p>
              </div>
            </div>
          )}

          {/* Prompt Input Card */}
          <div className="bg-white/90 backdrop-blur-xl border border-zinc-200/90 rounded-2xl p-4 sm:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {currentSite
                    ? `Editing: ${currentSite.title}`
                    : "Create a New Website"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {lastBuildSec && !generating && (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                    Last build: {lastBuildSec}s
                  </span>
                )}
                {currentSite && (
                  <button
                    type="button"
                    onClick={startNewSite}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 underline cursor-pointer"
                  >
                    Start Fresh Website
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3.5">
              <textarea
                rows={3}
                disabled={generating}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  currentSite
                    ? "Tell AI what to change (example: Switch colors to dark emerald, add a pricing comparison table, or add a FAQ section)"
                    : "Describe your website in plain English (example: A modern restaurant site with food menu, chef story, and table booking form)"
                }
                className="w-full px-4 py-3 rounded-xl bg-[#f8faf9] border border-zinc-200 text-zinc-950 text-sm placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 resize-y disabled:opacity-60 transition"
              />

              {/* Friendly Quick Templates */}
              {!currentSite && !generating && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    One-Tap Ideas
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {STARTER_TEMPLATES.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setPrompt(item.prompt)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#f8faf9] hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-400 text-zinc-700 hover:text-emerald-800 transition cursor-pointer"
                      >
                        + {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-semibold text-zinc-700">
                    Estimated build time: ~12 to 20 seconds
                  </span>
                  <span>|</span>
                  <span>Uses 1 credit only if build succeeds</span>
                </div>

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-950 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-sm transition shadow-sm cursor-pointer shrink-0"
                >
                  {generating
                    ? `Building (${elapsedSec}s)...`
                    : currentSite
                    ? "Apply AI Edit"
                    : "Generate Website"}
                </button>
              </div>
            </form>

            {statusError && (
              <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {statusError}
              </div>
            )}

            {statusSuccess && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {statusSuccess}
              </div>
            )}
          </div>

          {/* Live Build Timer + Stages + Timepass Mini-Game while Generating */}
          {generating && (
            <div className="rounded-3xl border border-emerald-500/30 bg-white p-5 sm:p-7 shadow-[0_24px_60px_-20px_rgba(16,185,129,0.2)] space-y-5">
              {/* Top Timing Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Building Your Website
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-zinc-950 mt-0.5">
                    {BUILD_STAGES[activeStageIdx].label}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-800">
                    Elapsed: {elapsedSec}s
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-500/30">
                    {elapsedSec < ESTIMATED_TOTAL_SECONDS
                      ? `Est. left: ~${remainingEst}s`
                      : "Finalizing output..."}
                  </span>
                </div>
              </div>

              {/* Smooth Progress Bar */}
              <div className="space-y-2">
                <div className="h-2.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {BUILD_STAGES.map((stage, idx) => (
                    <div
                      key={stage.label}
                      className={`px-2.5 py-1.5 rounded-lg border font-medium truncate ${
                        idx < activeStageIdx
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : idx === activeStageIdx
                          ? "bg-zinc-950 border-zinc-950 text-white"
                          : "bg-zinc-50 border-zinc-200 text-zinc-400"
                      }`}
                    >
                      0{idx + 1}. {stage.label.split(" ")[0]} {stage.label.split(" ")[1]}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timepass Mini-Game Section */}
              <div className="pt-4 border-t border-zinc-200/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                      Timepass While Waiting: Radium Reflex
                    </span>
                    <p className="text-xs text-zinc-500">
                      Tap the glowing emerald target before it jumps.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-800">
                      Score: {gameScore}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700">
                      Streak: {gameStreak}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-zinc-950 text-white">
                      Best: {bestScore}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGameEnabled((prev) => !prev)}
                      className="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                    >
                      {gameEnabled ? "Hide Game" : "Play Game"}
                    </button>
                  </div>
                </div>

                {gameEnabled && (
                  <div className="relative w-full h-48 sm:h-52 rounded-2xl bg-zinc-950 border border-zinc-800 overflow-hidden select-none touch-manipulation">
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, #10b981 1px, transparent 1px), linear-gradient(to bottom, #10b981 1px, transparent 1px)",
                        backgroundSize: "36px 36px",
                      }}
                    />

                    <button
                      type="button"
                      onPointerDown={handleOrbHit}
                      aria-label="Hit target"
                      style={{
                        left: `${targetPos.x}%`,
                        top: `${targetPos.y}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-emerald-400 hover:bg-emerald-300 active:scale-90 border-4 border-white shadow-[0_0_28px_rgba(16,185,129,0.95)] transition-all duration-150 cursor-pointer flex items-center justify-center"
                    >
                      <span className="h-3 w-3 rounded-full bg-zinc-950" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Live Preview, Code Viewer & One-Click Deploy */}
          {currentSite && !generating && (
            <div className="bg-white/90 backdrop-blur-xl border border-zinc-200/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
              {/* Preview / Code / Device Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode("preview")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      viewMode === "preview"
                        ? "bg-zinc-950 text-white"
                        : "bg-[#f8faf9] text-zinc-600 border border-zinc-200 hover:text-zinc-950"
                    }`}
                  >
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("code")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      viewMode === "code"
                        ? "bg-zinc-950 text-white"
                        : "bg-[#f8faf9] text-zinc-600 border border-zinc-200 hover:text-zinc-950"
                    }`}
                  >
                    HTML Code
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {viewMode === "preview" && (
                    <div className="flex items-center bg-[#f8faf9] border border-zinc-200 rounded-xl p-0.5">
                      <button
                        type="button"
                        onClick={() => setDeviceMode("desktop")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          deviceMode === "desktop"
                            ? "bg-white text-zinc-950 shadow-sm"
                            : "text-zinc-500"
                        }`}
                      >
                        Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeviceMode("mobile")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          deviceMode === "mobile"
                            ? "bg-white text-zinc-950 shadow-sm"
                            : "text-zinc-500"
                        }`}
                      >
                        Phone
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="px-3.5 py-2 rounded-xl bg-[#f8faf9] hover:bg-zinc-100 border border-zinc-200 text-xs font-bold text-zinc-800 transition cursor-pointer"
                  >
                    Download HTML
                  </button>
                </div>
              </div>

              {/* Instant Deploy Form */}
              <form
                onSubmit={handleDeploy}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-zinc-200/80"
              >
                <div className="flex-1 flex items-center bg-[#f8faf9] border border-zinc-200 focus-within:border-emerald-500 rounded-xl px-3.5 overflow-hidden">
                  <span className="text-xs font-semibold text-zinc-400 select-none shrink-0">
                    /s/
                  </span>
                  <input
                    type="text"
                    required
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    placeholder="pick-your-site-link"
                    className="w-full py-2.5 px-1.5 bg-transparent text-zinc-950 text-sm font-medium focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={deploying}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm transition shadow-sm cursor-pointer shrink-0"
                >
                  {deploying
                    ? "Publishing..."
                    : currentSite.is_published
                    ? "Update Live Site"
                    : "Deploy Live Free"}
                </button>
              </form>

              {liveUrl && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs text-emerald-900 truncate">
                    Live Link:{" "}
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-emerald-700"
                    >
                      {liveUrl}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                    >
                      Open Site
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyText(liveUrl, "Live URL")}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              )}

              {/* Preview Window or Code Viewer */}
              {viewMode === "preview" ? (
                <div className="bg-zinc-100 border border-zinc-200 rounded-2xl p-2 sm:p-4 flex justify-center overflow-x-auto">
                  <iframe
                    title={currentSite.title}
                    srcDoc={currentSite.html}
                    sandbox="allow-scripts allow-forms allow-popups allow-modals"
                    className={`bg-white rounded-xl border border-zinc-300 shadow-md h-[560px] transition-all ${
                      deviceMode === "mobile" ? "w-[390px]" : "w-full"
                    }`}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopyText(currentSite.html, "HTML code")}
                      className="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-emerald-600 text-white transition cursor-pointer"
                    >
                      Copy HTML Code
                    </button>
                  </div>
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-200 overflow-x-auto max-h-[540px] whitespace-pre-wrap break-words">
                    {currentSite.html}
                  </pre>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-200 bg-white/75 py-4 px-4 text-center text-xs text-zinc-500">
        PIMPLE BOY — Created and maintained by{" "}
        <span className="text-zinc-900 font-semibold">Ansh Dhameliya</span> |{" "}
        <Link href="/about" className="hover:text-zinc-900 underline">
          Founder and About
        </Link>
      </footer>
    </div>
  );
}