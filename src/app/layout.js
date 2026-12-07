import "./globals.css";

export const metadata = {
  title: "PIMPLE BOY — AI Website Builder by Ansh Dhameliya",
  description:
    "Create and deploy live websites for free from any device using AI. Built by Ansh Dhameliya.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}