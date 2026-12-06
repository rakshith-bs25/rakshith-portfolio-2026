import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
// Fonts are bundled with the site (no request to Google, which German courts have ruled against).
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./site.css";
import "./themes.css";
import "./extras.css";

export const metadata: Metadata = {
  title: "Rakshith Shivananjegowda | Full-Stack Engineer",
  description:
    "Full-stack engineer building web, mobile and AI-powered products. Ask my AI, explore projects, or play the arcade.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* apply the saved colour theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=localStorage.getItem('rs-scheme');if(s)document.documentElement.dataset.scheme=s}catch(e){}",
          }}
        />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless, counts page views, country, device and referrer.
            Only on Vercel, where its script exists (VERCEL is set during Vercel builds). */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
