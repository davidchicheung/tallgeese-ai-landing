// Google Analytics for the live site. The tag is loaded by
// components/analytics.tsx.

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

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Notes something a visitor did (a download, a form sent, a video played).
// Does nothing where the tag is not loaded.
export function track(
  event: string,
  details: Record<string, string | number | undefined> = {},
) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, details);
}
