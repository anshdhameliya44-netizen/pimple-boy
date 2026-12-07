import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const SYSTEM_INSTRUCTION = `
You are an expert senior web designer and front-end developer.
Your job is to generate a complete, modern, mobile-responsive single-file HTML5 website based on the user's request.

Rules:
1. Return ONLY valid raw HTML starting with <!DOCTYPE html> and ending with </html>.
2. Do NOT wrap the output in markdown code blocks like \`\`\`html or \`\`\`. Do NOT add any explanation before or after the HTML.
3. Include Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script> inside the <head>, plus clean custom CSS if needed.
4. Make the layout 100% responsive on phones, tablets, and desktops. Include a working mobile navigation menu if there is a navbar.
5. Add real, polished, realistic copy (never use Lorem Ipsum) and clean interactive JavaScript (smooth scrolling, working tabs/forms/buttons/accordions where appropriate).
6. Use crisp typography, strong visual hierarchy, and cohesive colors. Do not rely on broken external image files—use clean SVG graphics, CSS gradients, or high-contrast cards/icons instead.
7. Include a clean <title> tag matching the website name.
`;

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

  return cleaned;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWebsiteHtml({ prompt, currentHtml }) {
  const models = [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3-flash-preview",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-4-hydrogen",
  ];

  const userContent = currentHtml
    ? `Here is the existing HTML of the website:\n\n${currentHtml}\n\nApply the following user changes while keeping the rest of the site intact and responsive:\n${prompt}`
    : `Create a complete website for this request:\n${prompt}`;

  let lastError = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userContent,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      const html = cleanHtmlOutput(response.text);
      if (html && html.toLowerCase().includes("<html")) {
        return html;
      }
    } catch (err) {
      lastError = err;
      await sleep(800);
    }
  }

  const msg = String(lastError?.message || "");
  if (msg.includes("503") || msg.includes("UNAVAILABLE")) {
    throw new Error(
      "Google AI servers are temporarily overloaded right now. Wait 15 seconds and click Generate again (no credit was used)."
    );
  }

  throw new Error(msg || "Failed to generate website HTML from Gemini.");
}