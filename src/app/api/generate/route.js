import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWebsiteHtml } from "@/lib/gemini";
export const maxDuration = 60;
function extractTitle(html, fallbackPrompt) {
  const match = html.match(/<title>([^<]+)<\/title>/i);
  if (match && match[1]) {
    return match[1].trim().slice(0, 80);
  }
  return fallbackPrompt.trim().slice(0, 60) || "Untitled Site";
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
        { error: "Please log in to generate websites." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const prompt = (body?.prompt || "").trim();
    const currentHtml = body?.currentHtml || "";
    const siteId = body?.siteId || null;

    if (!prompt || prompt.length < 4) {
      return NextResponse.json(
        { error: "Please describe the website you want to build." },
        { status: 400 }
      );
    }

    if (prompt.length > 2000) {
      return NextResponse.json(
        { error: "Prompt is too long (maximum 2000 characters)." },
        { status: 400 }
      );
    }

    // Check credits first without deducting yet
    const { data: profile } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || profile.credits <= 0) {
      return NextResponse.json(
        { error: "You have used all your free credits." },
        { status: 403 }
      );
    }

    // Generate HTML before deducting credit
    const html = await generateWebsiteHtml({ prompt, currentHtml });

    // Now safely deduct 1 credit after generation succeeded
    const { data: remainingCredits, error: creditError } = await supabase.rpc(
      "use_credit"
    );

    if (creditError || remainingCredits === null || remainingCredits < 0) {
      return NextResponse.json(
        { error: "You have used all your free credits." },
        { status: 403 }
      );
    }

    const title = extractTitle(html, prompt);

    if (siteId) {
      const { data: updatedSite, error: updateError } = await supabase
        .from("sites")
        .update({
          title,
          prompt,
          html,
          updated_at: new Date().toISOString(),
        })
        .eq("id", siteId)
        .eq("user_id", user.id)
        .select()
        .single();

      if (updateError) {
        return NextResponse.json(
          { error: "Generated HTML, but failed to update saved site." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        site: updatedSite,
        credits: remainingCredits,
      });
    }

    const { data: newSite, error: insertError } = await supabase
      .from("sites")
      .insert({
        user_id: user.id,
        title,
        prompt,
        html,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: "Generated HTML, but failed to save site." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      site: newSite,
      credits: remainingCredits,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Something went wrong while generating." },
      { status: 500 }
    );
  }
}