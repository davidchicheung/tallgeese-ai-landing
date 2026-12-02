// Google Analytics for the live site. The tag is loaded by
// components/analytics.tsx, which also asks visitors who must be asked.

// The website's stream in the "Tallgeese Website" property. Not a secret: it is
// in the page of every site that uses Google Analytics.
export const GA_ID = "G-GFFBFPVQGV";

// Only the live site counts visits: not a preview deployment, not a developer's
// computer (NEXT_PUBLIC_ANALYTICS_TEST=1 turns it on there, to try a change),
// and not the site shown inside another page, as the Studio does. For the
// browser only.
const LIVE_HOSTS = ["www.tallgeese.ai", "tallgeese.ai"];

export function analyticsOn(): boolean {
  if (window.self !== window.top) return false;
  return (
    LIVE_HOSTS.includes(window.location.hostname) ||
    process.env.NEXT_PUBLIC_ANALYTICS_TEST === "1"
  );
}

// Where a visitor's answer to the cookie question is kept, in their browser.
export const CHOICE_KEY = "tgs-analytics";

// Countries whose visitors are asked before any analytics cookie is set: the
// European Union, the rest of the European Economic Area, the United Kingdom
// and Switzerland.
export const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Notes something a visitor did (a download, a form sent, a video played).
// Does nothing until the tag is loaded, so nothing is kept for a visitor who
// declined or has not answered.
export function track(
  event: string,
  details: Record<string, string | number | undefined> = {},
) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, details);
}
