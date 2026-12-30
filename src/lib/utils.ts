import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE = {
  name: "SBSNext",
  legal: "SBSNext LLC",
  tagline: "Software quality for teams tired of broken releases",
  description:
    "SBSNext helps teams find bugs faster, catch problems before release, and see what's really happening in production.",
  shortDescription:
    "Software quality for teams tired of broken releases.",
  url: "https://sbsnext.com",
  phone: "(551) 294-4913",
  phoneHref: "tel:+15512944913",
  phoneE164: "+1-551-294-4913",
  email: "info@sbsnext.com",
  linkedin: "https://www.linkedin.com/company/sbsnext",
  github: "https://github.com/acostmig/sbsnext",
    qaPlayer: "https://qaplayer.com",
  twitter: "@sbsnext",
  founder: "Miguel Acosta-Quinones",
  foundingDate: "2023",
  addressCountry: "US",
  addressRegion: "NJ",
  keywords: [
    "Software quality",
    "Software debugging",
    "Production support",
    "Test automation",
    "AI code review",
    "Reviewing AI-generated code",
    "Load testing",
    "Playwright automation",
    "Product analytics",
    "Customer health scores",
    "Application monitoring",
    "Internal tools development",
    "Custom AI agents",
    "Software consulting",
    "SBSNext",
  ],
} as const;

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";
