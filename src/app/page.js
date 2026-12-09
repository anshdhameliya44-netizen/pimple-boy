import Link from "next/link";

const USE_CASES = [
  {
    tag: "Local Business",
    title: "Cafes, Gyms, and Shops",
    desc: "Generate a clean storefront with menu or pricing cards, hours, and a direct WhatsApp or contact section.",
  },
  {
    tag: "Startups",
    title: "Product Launches and Waitlists",
    desc: "Spin up a high-converting landing page with feature grids, pricing tiers, and working inquiry forms in seconds.",
  },
  {
    tag: "Creators",
    title: "Link Hubs and Event Pages",
    desc: "Build custom microsites for workshops, communities, or launches directly from your phone without a laptop.",
  },
  {
    tag: "Developers",
    title: "Rapid UI Prototypes",
    desc: "Skip boilerplate setup—generate responsive Tailwind layouts, iterate via prompts, and export clean HTML anytime.",
  },
];

const FEATURES = [
  {
    step: "01",
    title: "Built for Any Device",
    desc: "Prompt, preview, edit, and publish entire websites straight from a mobile browser or desktop.",
  },
  {
    step: "02",
    title: "Working Multi-Page Links",
    desc: "Every navbar link, section jump, and form inside your generated website works seamlessly without 404 errors.",
  },
  {
    step: "03",
    title: "One-Click /s/ Hosting",
    desc: "Claim a custom URL slug and go live instantly. Share your site immediately with zero server setup.",
  },
  {
    step: "04",
    title: "Iterative AI Editing",
    desc: "Ask AI to refine colors, rewrite sections, or add new pages on top of your existing design.",
  },
];

const FAQS = [
  {
    q: "Do I need any coding or hosting skills?",
    a: "No. Describe what you want in plain English, preview it on Phone or Desktop mode, and click Deploy Live.",
  },
  {
    q: "Can I use PIMPLE BOY on my phone?",
    a: "Yes. Both the AI builder workspace and the live deployed websites are designed to work smoothly on mobile screens.",
  },
  {
    q: "What happens when someone clicks links inside my deployed site?",
    a: "All navigation links, sections, and forms inside your site are wired to work cleanly in-page so visitors never hit dead pages.",
  },
  {
    q: "Can I download the website code?",
    a: "Yes. You can inspect the full HTML code inside the dashboard and download it as a standalone file at any time.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8f7] text-zinc-900 relative overflow-x-hidden">
      {/* Ambient Light Radium Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-liquid-a absolute -top-32 left-1/2 -translate-x-1/2 h-[540px] w-[760px] rounded-full bg-gradient-to-tr from-emerald-300/30 via-teal-200/25 to-lime-200/25 blur-3xl" />
        <div className="animate-liquid-b absolute top-[42%] -right-32 h-[420px] w-[420px] rounded-full bg-emerald-200/25 blur-3xl" />
      </div>

      {/* Frosted Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]" />
            <span className="text-lg font-black tracking-tight text-zinc-950">
              PIMPLE BOY
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            <a href="#preview" className="hover:text-zinc-950 transition">
              Preview
            </a>
            <a href="#features" className="hover:text-zinc-950 transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-zinc-950 transition">
              Pricing
            </a>
            <a href="#faq" className="hover:text-zinc-950 transition">
              FAQ
            </a>
            <Link href="/about" className="hover:text-zinc-950 transition">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/about"
              className="md:hidden text-xs font-medium text-zinc-600 hover:text-zinc-950 px-2 py-1.5"
            >
              About
            </Link>
            <Link
              href="/login"
              className="text-xs sm:text-sm font-semibold text-zinc-700 hover:text-zinc-950 px-3 py-2 transition"
            >
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="text-xs sm:text-sm font-bold bg-zinc-950 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-emerald-500/30 shadow-sm mb-7">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              AI Website Builder and Instant Hosting
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-zinc-950 leading-[1.06] mb-6">
            Prompt a website.
            <br />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
              Ship it live in seconds.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-zinc-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            PIMPLE BOY turns plain English into complete, responsive websites.
            Preview on phone or desktop, edit with AI, and deploy instantly to a
            live URL from any device.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-zinc-950 hover:bg-emerald-600 text-white font-bold text-base transition shadow-[0_14px_30px_-10px_rgba(0,0,0,0.3)]"
            >
              Launch AI Builder
            </Link>
            <a
              href="#preview"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-900 font-semibold text-base transition shadow-sm"
            >
              See How It Works
            </a>
          </div>

          <p className="mt-5 text-xs font-medium text-zinc-500">
            10 free AI website generations included — no credit card required.
          </p>
        </section>

        {/* Product Showcase Mockup */}
        <section id="preview" className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
          <div className="rounded-3xl border border-zinc-200/90 bg-white/85 backdrop-blur-xl p-3 sm:p-5 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-100 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="px-4 py-1 rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-600 truncate max-w-[230px] sm:max-w-sm">
                pimple-boy.vercel.app/s/verdant-pay
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                Live
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div className="md:col-span-5 rounded-2xl bg-[#f8faf9] border border-zinc-200/80 p-5 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Input Prompt
                  </span>
                  <p className="mt-2 text-sm text-zinc-800 font-medium leading-relaxed bg-white p-3.5 rounded-xl border border-zinc-200">
                    &ldquo;Create a fintech SaaS landing page for Verdant Pay
                    with Features, Pricing tiers, About section, and a demo
                    request form.&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
                  <span>Multi-page navigation enabled</span>
                  <span className="font-bold text-emerald-700">Ready in ~14s</span>
                </div>
              </div>

              <div className="md:col-span-7 rounded-2xl bg-zinc-950 text-white p-6 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/25 blur-2xl" />
                <div className="relative z-10 flex items-center justify-between text-xs text-zinc-400 mb-6">
                  <span className="font-bold text-white tracking-wider">
                    VERDANT PAY
                  </span>
                  <div className="flex gap-4">
                    <span className="text-emerald-400">Home</span>
                    <span>Features</span>
                    <span>Pricing</span>
                    <span>Contact</span>
                  </div>
                </div>
                <div className="relative z-10 space-y-2 mb-6">
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    Global payouts built for fast-moving teams.
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Automate vendor invoices, track cash flow, and settle in 40+
                    currencies with zero hidden fees.
                  </p>
                </div>
                <div className="relative z-10 flex items-center gap-3">
                  <span className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-bold">
                    Request Access
                  </span>
                  <span className="px-4 py-2 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-300">
                    View Pricing
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 mt-2">
              Everything required to go live fast
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm hover:shadow-md hover:border-emerald-400/60 transition"
              >
                <div className="inline-block text-xs font-black text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-zinc-950 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Use Cases */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Use Cases
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 mt-2">
              What people build on PIMPLE BOY
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {USE_CASES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm"
              >
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-500/10 px-2.5 py-0.5 rounded-full mb-3">
                  {item.tag}
                </span>
                <h3 className="text-xl font-bold text-zinc-950 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="max-w-4xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 mt-2">
              Start building at zero cost
            </h2>
          </div>

          <div className="rounded-3xl border border-emerald-500/30 bg-white p-8 sm:p-10 shadow-[0_24px_60px_-20px_rgba(16,185,129,0.18)] flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-500/10 px-3 py-1 rounded-full">
                Free Tier
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black text-zinc-950">
                  $0
                </span>
                <span className="text-sm text-zinc-500 font-medium">
                  no credit card needed
                </span>
              </div>
              <ul className="space-y-2 text-sm text-zinc-700">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  10 AI website generations and edits
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Instant public deployment under /s/your-name
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Phone and Desktop responsive previews + HTML export
                </li>
              </ul>
            </div>

            <Link
              href="/login"
              className="w-full md:w-auto text-center px-8 py-4 rounded-2xl bg-zinc-950 hover:bg-emerald-600 text-white font-bold text-sm transition shrink-0 shadow-lg"
            >
              Claim 10 Free Credits
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 mt-2">
              Common questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-base font-bold text-zinc-950 mb-2">
                  {item.q}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-200 bg-white/80 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            <span className="font-bold text-zinc-900">PIMPLE BOY</span> — AI
            Website Builder by{" "}
            <span className="font-semibold text-zinc-900">Ansh Dhameliya</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-zinc-900 transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-zinc-900 transition">
              Pricing
            </a>
            <Link href="/about" className="hover:text-zinc-900 transition">
              Founder and About
            </Link>
            <a
              href="mailto:anshdhameliya44@gmail.com"
              className="hover:text-zinc-900 transition"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}