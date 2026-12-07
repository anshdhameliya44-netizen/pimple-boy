"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const STARTER_PROMPTS = [
  "A sleek modern gym landing page with membership pricing and trainer cards",
  "A freelance video editor portfolio with dark theme, showreel section, and contact form",
  "A local cafe website with featured menu items, opening hours, and WhatsApp order button",
];

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState(null);
  const [credits, setCredits] = useState(0);
  const [sites, setSites] = useState([]);

  const [currentSite, setCurrentSite] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  const [viewMode, setViewMode] = useState("preview"); // preview | code
  const [deviceMode, setDeviceMode] = useState("desktop"); // desktop | mobile
  const [showSitesPanel, setShowSitesPanel] = useState(false);

  const [slugInput, setSlugInput] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [liveUrl, setLiveUrl] = useState("");

  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  useEffect(() => {
    async function init() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.replace("/login");
        return;
      }

      setUser(authUser);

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

      setCredits(profile?.credits ?? 0);
      setSites(userSites || []);
      setCheckingAuth(false);
    }

    init();
  }, [router, supabase]);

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
    setShowSitesPanel(false);
  }

  function selectSite(site) {
    clearAlerts();
    setCurrentSite(site);
    setPrompt("");
    setSlugInput(site.slug || "");
    if (site.is_published && site.slug && typeof window !== "undefined") {
      setLiveUrl(`${window.location.origin}/s/${site.slug}`);
    } else {
      setLiveUrl("");
    }
    setShowSitesPanel(false);
  }

  async function handleGenerate(e) {
    e.preventDefault();
    clearAlerts();

    if (!prompt.trim()) {
      setStatusError("Describe what you want to build or change first.");
      return;
    }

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

      const saved = data.site;
      setCurrentSite(saved);
      setCredits(data.credits);
      setPrompt("");
      setViewMode("preview");
      setStatusSuccess(
        currentSite
          ? "Website updated successfully."
          : "Website generated. Preview it below or deploy it live."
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
      setStatusSuccess("Your website is now live.");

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

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Loading PIMPLE BOY workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/" className="text-base sm:text-lg font-black tracking-tight text-white">
              PIMPLE BOY
            </Link>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
              Credits: {credits}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSitesPanel((prev) => !prev)}
              className="lg:hidden text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200"
            >
              My Sites ({sites.length})
            </button>

            <button
              type="button"
              onClick={startNewSite}
              className="text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition"
            >
              New Site
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row gap-6 p-3 sm:p-6">
        {/* Saved Sites Sidebar */}
        <aside
          className={`${
            showSitesPanel ? "block" : "hidden"
          } lg:block w-full lg:w-72 shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-4 h-fit max-h-[75vh] overflow-y-auto`}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Your Saved Sites ({sites.length})
            </h2>
          </div>

          {sites.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No sites generated yet. Type a prompt to create your first website.
            </p>
          ) : (
            <div className="space-y-2">
              {sites.map((site) => {
                const isSelected = currentSite?.id === site.id;
                return (
                  <div
                    key={site.id}
                    className={`p-3 rounded-xl border transition ${
                      isSelected
                        ? "bg-slate-800 border-rose-500/60"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectSite(site)}
                      className="w-full text-left"
                    >
                      <div className="text-sm font-semibold text-white truncate">
                        {site.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center justify-between gap-2">
                        <span className="truncate">
                          {site.is_published && site.slug
                            ? `Live: /s/${site.slug}`
                            : "Draft (Not deployed)"}
                        </span>
                      </div>
                    </button>

                    <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      {site.is_published && site.slug ? (
                        <Link
                          href={`/s/${site.slug}`}
                          target="_blank"
                          className="text-emerald-400 hover:underline font-medium"
                        >
                          Open Live
                        </Link>
                      ) : (
                        <span className="text-slate-500">Private</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSite(site.id)}
                        className="text-slate-500 hover:text-red-400 transition"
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

        {/* Builder Column */}
        <section className="flex-1 flex flex-col gap-4 min-w-0">
          {/* Prompt Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                {currentSite
                  ? `Editing: ${currentSite.title}`
                  : "Creating a New Website"}
              </span>
              {currentSite && (
                <button
                  type="button"
                  onClick={startNewSite}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  Switch to New Website
                </button>
              )}
            </div>

            <form onSubmit={handleGenerate} className="space-y-3">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  currentSite
                    ? "Describe what to change (example: Change theme to dark green and add a pricing table)"
                    : "Describe the website you want (example: A personal portfolio for a photographer with gallery and contact button)"
                }
                className="w-full px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-rose-500 resize-y"
              />

              {!currentSite && (
                <div className="flex flex-wrap gap-2">
                  {STARTER_PROMPTS.map((sample, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setPrompt(sample)}
                      className="text-xs text-left px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
                    >
                      Try: {sample.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Each generation or edit uses 1 credit.
                </span>
                <button
                  type="submit"
                  disabled={generating}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-sm transition cursor-pointer"
                >
                  {generating
                    ? "Generating Website..."
                    : currentSite
                    ? "Apply AI Edit"
                    : "Generate Website"}
                </button>
              </div>
            </form>

            {statusError && (
              <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {statusError}
              </div>
            )}

            {statusSuccess && (
              <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                {statusSuccess}
              </div>
            )}
          </div>

          {/* Deploy Bar + Preview Controls */}
          {currentSite && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              {/* Top Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode("preview")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      viewMode === "preview"
                        ? "bg-rose-600 text-white"
                        : "bg-slate-950 text-slate-400 border border-slate-800"
                    }`}
                  >
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("code")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      viewMode === "code"
                        ? "bg-rose-600 text-white"
                        : "bg-slate-950 text-slate-400 border border-slate-800"
                    }`}
                  >
                    HTML Code
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {viewMode === "preview" && (
                    <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => setDeviceMode("desktop")}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                          deviceMode === "desktop"
                            ? "bg-slate-800 text-white"
                            : "text-slate-400"
                        }`}
                      >
                        Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeviceMode("mobile")}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                          deviceMode === "mobile"
                            ? "bg-slate-800 text-white"
                            : "text-slate-400"
                        }`}
                      >
                        Phone
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
                  >
                    Download HTML
                  </button>
                </div>
              </div>

              {/* Instant Deploy Form */}
              <form
                onSubmit={handleDeploy}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-slate-800"
              >
                <div className="flex-1 flex items-center bg-slate-950 border border-slate-700 rounded-lg px-3 overflow-hidden">
                  <span className="text-xs text-slate-500 select-none shrink-0">
                    /s/
                  </span>
                  <input
                    type="text"
                    required
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    placeholder="your-site-name"
                    className="w-full py-2 px-1 bg-transparent text-white text-sm focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={deploying}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm transition cursor-pointer"
                >
                  {deploying
                    ? "Deploying..."
                    : currentSite.is_published
                    ? "Update Live Site"
                    : "Deploy Live Free"}
                </button>
              </form>

              {liveUrl && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-xs text-emerald-300 truncate">
                    Live URL:{" "}
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-emerald-200"
                    >
                      {liveUrl}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(liveUrl, "Live URL")}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shrink-0"
                  >
                    Copy Link
                  </button>
                </div>
              )}

              {/* Preview Iframe OR Code Viewer */}
              {viewMode === "preview" ? (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2 sm:p-4 flex justify-center overflow-x-auto">
                  <iframe
                    title={currentSite.title}
                    srcDoc={currentSite.html}
                    sandbox="allow-scripts allow-forms allow-popups allow-modals"
                    className={`bg-white rounded-lg border border-slate-700 h-[560px] transition-all ${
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
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                    >
                      Copy Code
                    </button>
                  </div>
                  <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 overflow-x-auto max-h-[540px] whitespace-pre-wrap break-words">
                    {currentSite.html}
                  </pre>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500 px-4">
        PIMPLE BOY — Created and maintained by{" "}
        <span className="text-slate-300 font-semibold">Ansh Dhameliya</span>
      </footer>
    </div>
  );
}