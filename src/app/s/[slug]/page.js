import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

async function PublishedSiteContent({ paramsPromise }) {
  const { slug } = await paramsPromise;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: site } = await supabase
    .from("sites")
    .select("title, html")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!site) {
    notFound();
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-white">
      <iframe
        title={site.title}
        srcDoc={site.html}
        sandbox="allow-scripts allow-forms allow-popups allow-modals"
        className="w-full h-full border-0 block"
      />
      <Link
        href="/"
        target="_blank"
        className="fixed bottom-3 right-3 z-50 px-3 py-1.5 rounded-full bg-slate-950/90 text-slate-200 border border-slate-700 text-xs font-semibold shadow-lg hover:bg-rose-600 hover:border-rose-500 hover:text-white transition"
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
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
          Loading deployed website...
        </div>
      }
    >
      <PublishedSiteContent paramsPromise={params} />
    </Suspense>
  );
}