"use client";

import { useEffect, useRef } from "react";
import { MARKUP } from "./markup";

/**
 * Step 1 of the redesign: the prototype runs inside Next.js.
 * The markup is inserted on the client only (no server HTML), so React never
 * hydrates or replaces it. Then /js/site.js and /js/arcade.js are loaded in order
 * and attach behaviour to it. Step 2 is converting each section into React components.
 */
/** `company` comes from /for/[company] links and shows a greeting for that company. */
export function SiteApp({ company }: { company?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.booted) return; // React dev mode runs effects twice
    el.dataset.booted = "1";
    el.innerHTML = MARKUP;
    if (company) (window as unknown as { RS_FOR?: string }).RS_FOR = company;
    const load = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(s);
      });
    load("/js/theme.js")
      .then(() => load("/js/site.js"))
      .then(() => load("/js/extras.js"))
      .then(() => load("/js/arcade.js"))
      .catch((e) => console.error(e));
  }, [company]);

  return <div id="site-root" ref={ref} />;
}
