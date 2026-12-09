import { GoogleGenAI } from "@google/genai";

let cachedAi = null;

function getAiClient() {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }
  return cachedAi;
}

const SYSTEM_INSTRUCTION = `
You are an expert senior web designer and front-end developer.
Generate a complete, modern, mobile-responsive single-file HTML5 website based on the user's request.

Rules:
1. Return ONLY valid raw HTML starting with <!DOCTYPE html> and ending with </html>.
2. Do NOT wrap output in markdown fences (\`\`\`html) or add any explanation text.
3. Include Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script> in <head>. Rely on Tailwind utility classes so the HTML stays concise, fast, and clean.
4. Make the layout 100% responsive on phones, tablets, and desktops, with a working mobile nav toggle if there is a navbar.
5. MULTI-PAGE NAVIGATION:
   - Every navbar link (Home, About, Services, Pricing, Menu, Contact, etc.) and footer link MUST work inside this single HTML file.
   - NEVER use relative paths like href="/about" or href="pricing.html". Use hash links (href="#about") or data-page sections with smooth JS switching/scrolling.
   - Every form must handle submit in-page via JS and show a clean confirmation message without reloading.
6. Use crisp typography, realistic copy (no Lorem Ipsum), and clean CSS gradients or small inline SVGs instead of huge SVG illustrations or external broken images.
7. Include a clean <title> tag matching the website name.
`;

const NAVIGATION_SAFETY_SCRIPT = `
<script data-pimpleboy-nav="true">
(function () {
  function showToast(msg) {
    var old = document.getElementById("pb-runtime-toast");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "pb-runtime-toast";
    box.textContent = msg;
    box.style.cssText =
      "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#09090b;color:#f8fafc;border:1px solid #27272a;padding:10px 18px;border-radius:10px;font-family:system-ui,sans-serif;font-size:13px;font-weight:600;z-index:99999;box-shadow:0 10px 25px rgba(0,0,0,0.4);max-width:90vw;text-align:center;";
    document.body.appendChild(box);
    setTimeout(function () {
      if (box && box.parentNode) box.parentNode.removeChild(box);
    }, 3200);
  }

  function activateTarget(keyword) {
    if (!keyword || keyword === "home" || keyword === "index") {
      var pages = document.querySelectorAll("[data-page]");
      if (pages.length > 0) {
        pages.forEach(function (el, idx) {
          el.style.display = idx === 0 ? "" : "none";
        });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    var pageTarget = document.querySelector('[data-page="' + keyword + '"]');
    if (pageTarget) {
      document.querySelectorAll("[data-page]").forEach(function (el) {
        el.style.display = el === pageTarget ? "" : "none";
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    var byId = document.getElementById(keyword);
    if (byId) {
      byId.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }

    var sections = document.querySelectorAll("section, main > div, footer");
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      var secId = (sec.id || "").toLowerCase();
      var heading = sec.querySelector("h1, h2, h3");
      var headingText = heading ? heading.textContent.toLowerCase() : "";
      if (secId.indexOf(keyword) !== -1 || headingText.indexOf(keyword) !== -1) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
    }

    return false;
  }

  document.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!link) return;

    var rawHref = (link.getAttribute("href") || "").trim();
    if (!rawHref) return;

    if (/^(https?:|mailto:|tel:)/i.test(rawHref)) {
      if (/^https?:/i.test(rawHref) && !link.getAttribute("target")) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
      return;
    }

    if (e.defaultPrevented) return;

    if (rawHref === "#") {
      e.preventDefault();
      var labelKey = (link.textContent || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      if (labelKey) activateTarget(labelKey);
      return;
    }

    if (rawHref.charAt(0) === "#") {
      var hashKey = rawHref.slice(1).toLowerCase();
      if (document.querySelector('[data-page="' + hashKey + '"]')) {
        e.preventDefault();
        activateTarget(hashKey);
      }
      return;
    }

    e.preventDefault();
    var cleanKey = rawHref
      .replace(/^(\.\/|\/)+/, "")
      .replace(/\.html?$/i, "")
      .split(/[?#]/)[0]
      .replace(/[^a-z0-9-]/gi, "")
      .toLowerCase();

    if (!activateTarget(cleanKey)) {
      var labelFallback = (link.textContent || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      if (!activateTarget(labelFallback)) {
        showToast("Navigated to: " + (link.textContent || cleanKey || "Section").trim());
      }
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    showToast("Submitted successfully.");
    if (e.target && typeof e.target.reset === "function") {
      e.target.reset();
    }
  });
})();
</script>
`;

export function injectNavigationSafety(html) {
  if (!html || html.includes('data-pimpleboy-nav="true"')) {
    return html;
  }

  const lower = html.toLowerCase();
  const bodyCloseIdx = lower.lastIndexOf("</body>");
  if (bodyCloseIdx !== -1) {
    return (
      html.slice(0, bodyCloseIdx) +
      "\n" +
      NAVIGATION_SAFETY_SCRIPT +
      "\n" +
      html.slice(bodyCloseIdx)
    );
  }

  return html + "\n" + NAVIGATION_SAFETY_SCRIPT;
}

function cleanHtmlOutput(rawText) {
  let cleaned = (rawText || "").trim();
  cleaned = cleaned.replace(/^```html\s*/i, "").replace(/^```\s*/i, "");
  cleaned = cleaned.replace(/```\s*$/i, "").trim();

  const doctypeIdx = cleaned.toLowerCase().indexOf("<!doctype html");
  const htmlIdx = cleaned.toLowerCase().indexOf("<html");
  const startIdx = doctypeIdx !== -1 ? doctypeIdx : htmlIdx;

  if (startIdx > 0) {
    cleaned = cleaned.slice(startIdx);
  }

  return injectNavigationSafety(cleaned);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWebsiteHtml({ prompt, currentHtml }) {
  const ai = getAiClient();

  const candidates = [
    { id: "gemini-3.5-flash-lite", thinkingLevel: "minimal", timeoutMs: 18000 },
    { id: "gemini-3.6-flash", thinkingLevel: "minimal", timeoutMs: 20000 },
    { id: "gemini-3-flash-preview", thinkingLevel: "minimal", timeoutMs: 20000 },
    { id: "gemini-3.8-flash", thinkingLevel: "low", timeoutMs: 22000 },
  ];

  const userContent = currentHtml
    ? `Here is the existing HTML of the website:\n\n${currentHtml}\n\nApply these edits cleanly while keeping the rest of the site intact and responsive:\n${prompt}`
    : `Create a clean, fast-loading, multi-section website for:\n${prompt}`;

  let lastError = null;

  for (const candidate of candidates) {
    try {
      const response = await ai.models.generateContent({
        model: candidate.id,
        contents: userContent,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          maxOutputTokens: 8192,
          thinkingConfig: {
            thinkingLevel: candidate.thinkingLevel,
          },
          abortSignal: AbortSignal.timeout(candidate.timeoutMs),
        },
      });

      const html = cleanHtmlOutput(response.text);
      if (html && html.toLowerCase().includes("<html")) {
        return html;
      }
    } catch (err) {
      lastError = err;
      await sleep(300);
    }
  }

  const msg = String(lastError?.message || "");
  if (msg.includes("503") || msg.includes("UNAVAILABLE")) {
    throw new Error(
      "Google AI servers are temporarily busy right now. Wait 10 seconds and click Generate again (no credit was used)."
    );
  }

  throw new Error(msg || "Failed to generate website HTML from Gemini.");
}