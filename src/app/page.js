import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg font-black tracking-tight text-white">
              PIMPLE BOY
            </span>
            <span className="hidden sm:inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
              Free Beta
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition"
            >
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg transition"
            >
              Start Building
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
          <p className="inline-block text-xs font-semibold uppercase tracking-widest text-rose-400 bg-rose-500/10 border border-rose-500/25 px-3.5 py-1.5 rounded-full mb-6">
            Build and Deploy From Phone or Laptop
          </p>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight mb-6">
            Describe any website.
            <br />
            <span className="text-rose-500">Deploy it live in seconds.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            PIMPLE BOY turns plain English into complete, responsive websites.
            Preview on mobile or desktop, ask AI to edit anything, download the
            code, or publish instantly to a live shareable link for free.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-base transition shadow-lg shadow-rose-600/20"
            >
              Create Your Free Website
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-base transition"
            >
              Sign Up Free (10 Credits)
            </Link>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">
                Step 01
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                Prompt From Any Device
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Open PIMPLE BOY on your phone, tablet, or laptop. Type what kind
                of business, portfolio, or landing page you want.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">
                Step 02
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                Live Preview and Edit
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Inspect your site in Phone or Desktop mode. Want darker colors,
                new pricing cards, or a contact section? Just ask AI to update it.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">
                Step 03
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                One-Click Live Deploy
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Pick a custom link name and publish immediately. Share your live
                website URL with clients or friends—no external hosting required.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-400 px-4">
        <span className="font-semibold text-slate-200">PIMPLE BOY</span> — Built
        and owned by <span className="font-semibold text-white">Ansh Dhameliya</span>
      </footer>
    </div>
  );
}