"use client";

import { useEffect } from "react";
import { analyticsOn, GA_ID, track } from "@/lib/analytics";

// /download/<brand> and /download/<brand>/<platform>: the installer links.
function installerOf(link: HTMLAnchorElement) {
  if (link.origin !== window.location.origin) return null;
  const match = link.pathname.match(/^\/download\/([^/]+)(?:\/([^/]+))?\/?$/);
  return match ? { brand: match[1], platform: match[2] ?? "windows-x64" } : null;
}

// Puts Google's tag on the page: its queue first, so what happens while the
// script is on its way is kept, then the script.
function loadTag() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // Google's script reads these entries as `arguments`, not as arrays.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

// Counts visits to the live site with Google Analytics. Every visitor is
// counted: there is no cookie question and no way to opt out on the site.
// It shows nothing and keeps no state, so it can't disturb the page around it
// while that is still loading.
export function Analytics() {
  useEffect(() => {
    if (!analyticsOn()) return;
    loadTag();

    // Clicks on an installer link, whichever block of a page it is in.
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const installer = link && installerOf(link as HTMLAnchorElement);
      if (installer) track("installer_download", installer);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
