import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { injectNavigationSafety } from "@/lib/gemini";

async function PublishedSiteContent({ paramsPromise }) {
  const { slug } = await paramsPromise;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: site, error } = await supabase
    .from("sites")
    .select("title, html")
    .eq("slug", decodeURIComponent(slug).toLowerCase())
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-red-400 flex items-center justify-center p-6 text-sm">
        Database error: {error.message}
      </div>
    );
  }

  if (!site) {
    notFound();
  }

  const safeHtml = injectNavigationSafety(site.html);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-white">
      <iframe
        title={site.title}
        srcDoc={safeHtml}
        sandbox="allow-scripts allow-forms allow-popups allow-modals"
        className="w-full h-full border-0 block"
      />
      <Link
        href="/"
        target="_blank"
        className="fixed bottom-3 right-3 z-50 px-3 py-1.5 rounded-full bg-zinc-950/90 text-zinc-200 border border-zinc-700 text-xs font-semibold shadow-lg hover:bg-rose-600 hover:border-rose-500 hover:text-white transition"
      >
        Built with PIMPLE BOY
      </Link>
    </main>
  );
}

export default function DeployedSitePage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
          Loading deployed website...
        </div>
      }
    >
      <PublishedSiteContent paramsPromise={params} />
    </Suspense>
  );
}