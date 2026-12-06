import type { Metadata } from "next";
import { SiteApp } from "@/components/site/SiteApp";

/**
 * Personal links for applications: rakshith.de/for/sap, rakshith.de/for/deutsche-bahn …
 * The page is the normal homepage with a greeting for that company. Because the company is
 * part of the path, Vercel Web Analytics lists each link as its own page (free on Hobby).
 */
type Props = { params: Promise<{ company: string }> };

// letters of any language, digits and dashes (RegExp constructor: the project targets ES5)
const ALLOWED = new RegExp("[^\\p{L}\\p{N}-]", "gu");

function companyName(slug: string) {
  const clean = decodeURIComponent(slug).replace(ALLOWED, "").slice(0, 40);
  return clean
    .split("-")
    .filter(Boolean)
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join(" ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = companyName((await params).company);
  return {
    title: `For ${name} | Rakshith Shivananjegowda`,
    robots: { index: false, follow: false }, // personal links should not show up in Google
  };
}

export default async function ForCompany({ params }: Props) {
  return <SiteApp company={companyName((await params).company)} />;
}
