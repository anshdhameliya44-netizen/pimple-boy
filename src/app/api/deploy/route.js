import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const RESERVED_SLUGS = new Set([
  "api",
  "login",
  "dashboard",
  "admin",
  "s",
  "pimple-boy",
  "settings",
]);

function normalizeSlug(input) {
  return (input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to deploy websites." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const siteId = body?.siteId;
    const cleanSlug = normalizeSlug(body?.slug);

    if (!siteId) {
      return NextResponse.json(
        { error: "Generate or select a site first before deploying." },
        { status: 400 }
      );
    }

    if (!cleanSlug || cleanSlug.length < 3 || cleanSlug.length > 40) {
      return NextResponse.json(
        {
          error:
            "Site link name must be 3 to 40 characters (letters, numbers, and hyphens only).",
        },
        { status: 400 }
      );
    }

    if (RESERVED_SLUGS.has(cleanSlug)) {
      return NextResponse.json(
        { error: "That link name is reserved. Please pick another one." },
        { status: 400 }
      );
    }

    // Check if another site already owns this slug
    const { data: existing } = await supabase
      .from("sites")
      .select("id")
      .eq("slug", cleanSlug)
      .neq("id", siteId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "That URL name is already taken. Try a different one." },
        { status: 409 }
      );
    }

    const { data: deployedSite, error: updateError } = await supabase
      .from("sites")
      .update({
        slug: cleanSlug,
        is_published: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", siteId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (updateError || !deployedSite) {
      return NextResponse.json(
        { error: "Could not deploy this site. Make sure you own it." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      site: deployedSite,
      livePath: `/s/${cleanSlug}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Deployment failed." },
      { status: 500 }
    );
  }
}