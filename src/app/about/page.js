import Link from "next/link";

const SKILLS = [
  {
    category: "Web Design",
    items: ["Responsive UI", "Tailwind CSS", "Glassmorphism", "Landing Pages"],
  },
  {
    category: "Frontend Development",
    items: ["HTML5 and CSS3", "JavaScript (ES6+)", "React", "Next.js App Router"],
  },
  {
    category: "Backend and Cloud",
    items: ["Google Gemini API", "Supabase Auth and SQL", "REST APIs", "Vercel Hosting"],
  },
];

export default function AboutFounderPage() {
  return (
    <div className="min-h-screen bg-[#f6f8f7] text-zinc-900 flex flex-col relative overflow-x-hidden">
      {/* Ambient Light Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[420px] w-[420px] rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="absolute bottom-[-120px] left-[-10%] h-[380px] w-[380px] rounded-full bg-teal-200/30 blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/75 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]" />
            <span className="text-base font-black tracking-tight text-zinc-950">
              PIMPLE BOY
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 transition"
            >
              Home
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 transition"
            >
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-zinc-950 text-white hover:bg-emerald-600 px-4 py-2 rounded-xl transition shadow-sm"
            >
              Open Builder
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        {/* About the Platform */}
        <section className="rounded-3xl border border-white bg-white/85 backdrop-blur-xl p-7 sm:p-10 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.08)] space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/30">
            About PIMPLE BOY
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950">
            Making web creation free from any device.
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-3xl">
            PIMPLE BOY was built around one simple idea: you should not need an
            expensive laptop, coding setup, or paid hosting plan just to put a
            clean website online. Write what you need, preview it live, and
            publish to a shareable link in seconds.
          </p>
        </section>

        {/* Founder Section */}
        <section className="rounded-3xl border border-zinc-200 bg-white p-7 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-zinc-950 text-white">
              Founder
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
              Age 16
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
              Hobby Project
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-950 mb-3">
            Ansh Dhameliya
          </h2>

          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-3xl mb-7">
            I am a 16-year-old web designer and builder creating{" "}
            <strong className="text-zinc-950">PIMPLE BOY</strong> as a hobby
            project. I enjoy building practical AI web apps, learning full-stack
            architecture, and shipping real tools that people can actually use on
            their phones.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <a
              href="mailto:anshdhameliya44@gmail.com"
              className="group flex flex-col justify-between p-4 rounded-2xl bg-[#f8faf9] border border-zinc-200 hover:border-emerald-500 transition"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
                Email
              </span>
              <span className="text-sm sm:text-base font-semibold text-zinc-900 group-hover:text-emerald-700 transition break-all">
                anshdhameliya44@gmail.com
              </span>
            </a>

            <a
              href="https://github.com/anshdhameliya44-netizen"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between p-4 rounded-2xl bg-[#f8faf9] border border-zinc-200 hover:border-emerald-500 transition"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
                GitHub
              </span>
              <span className="text-sm sm:text-base font-semibold text-zinc-900 group-hover:text-emerald-700 transition break-all">
                github.com/anshdhameliya44-netizen
              </span>
            </a>
          </div>

          {/* Skills Used */}
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 mb-4">
            Skills Used to Build This Project
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SKILLS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-zinc-200/80 bg-[#f8faf9] p-5"
              >
                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">
                  {group.category}
                </h4>
                <ul className="space-y-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="text-sm text-zinc-700 flex items-center gap-2 font-medium"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-200 py-6 px-4 text-center text-xs text-zinc-500 bg-white/60">
        PIMPLE BOY — Hobby project by{" "}
        <span className="text-zinc-900 font-semibold">Ansh Dhameliya</span> (Age
        16) |{" "}
        <a
          href="mailto:anshdhameliya44@gmail.com"
          className="hover:text-zinc-900 underline"
        >
          anshdhameliya44@gmail.com
        </a>
      </footer>
    </div>
  );
}