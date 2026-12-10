import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: "PIMPLE BOY — AI Website Builder by Ansh Dhameliya",
  description:
    "Create and deploy live websites for free from any device using AI. Hobby project by Ansh Dhameliya.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#f6f8f7] text-zinc-900 antialiased min-h-screen selection:bg-emerald-200 selection:text-emerald-950">
        {children}
        <Analytics />
      </body>
    </html>
  );
}