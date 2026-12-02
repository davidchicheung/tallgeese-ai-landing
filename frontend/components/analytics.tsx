"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { analyticsOn, CHOICE_KEY, GA_ID, track } from "@/lib/analytics";
import { dictionary } from "@/lib/dictionary";
import { localePath } from "@/lib/i18n";

type Choice = "granted" | "denied";

// A browser can refuse storage (private windows, blocked site data): the
// question is then asked again on the next page, and nothing breaks.
function readChoice(): Choice | null {
  try {
    const stored = window.localStorage.getItem(CHOICE_KEY);
    return stored === "granted" || stored === "denied" ? stored : null;
  } catch {
    return null;
  }
}

function writeChoice(choice: Choice) {
  try {
    window.localStorage.setItem(CHOICE_KEY, choice);
  } catch {}
}

// Whether this visitor must be asked first. Asked of the server once per
// browser session; when it can't be reached, the answer is yes.
async function mustAsk(): Promise<boolean> {
  const key = "tgs-analytics-ask";
  try {
    const known = window.sessionStorage.getItem(key);
    if (known) return known === "1";
  } catch {}

  let required = true;
  try {
    const response = await fetch("/api/consent-region");
    if (response.ok) required = (await response.json()).required !== false;
  } catch {}

  try {
    window.sessionStorage.setItem(key, required ? "1" : "0");
  } catch {}
  return required;
}

// Stops the tag that is already on the page, and removes its cookies.
function stopTag() {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;

  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

// /download/<brand> and /download/<brand>/<platform>: the installer links.
function installerOf(link: HTMLAnchorElement) {
  if (link.origin !== window.location.origin) return null;
  const match = link.pathname.match(/^\/download\/([^/]+)(?:\/([^/]+))?\/?$/);
  return match ? { brand: match[1], platform: match[2] ?? "windows-x64" } : null;
}

const OpenCookieSettings = createContext<(() => void) | null>(null);

// Counts visits with Google Analytics on the live site, and puts the cookie
// question to visitors from countries where it has to be asked first. Everyone
// else is counted unless they say no under "Cookie settings" in the footer.
export function Analytics({
  lang,
  children,
}: {
  lang: string;
  children: React.ReactNode;
}) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [required, setRequired] = useState<boolean | null>(null);
  const [asking, setAsking] = useState(false);
  // The tag stays on the page once loaded: a later "no" stops it instead.
  const [loaded, setLoaded] = useState(false);

  // Decided in the browser, after the first render.
  const [on, setOn] = useState(false);

  useEffect(() => setOn(analyticsOn()), []);

  useEffect(() => {
    if (!on) return;
    setChoice(readChoice());
    let current = true;
    mustAsk().then((answer) => current && setRequired(answer));
    return () => {
      current = false;
    };
  }, [on]);

  const allowed =
    on && (choice === "granted" || (choice === null && required === false));

  useEffect(() => {
    if (allowed) setLoaded(true);
  }, [allowed]);

  // Clicks on an installer link, whichever block of a page it is in.
  useEffect(() => {
    if (!on) return;
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const installer = link && installerOf(link as HTMLAnchorElement);
      if (installer) track("installer_download", installer);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [on]);

  const answer = useCallback((next: Choice) => {
    writeChoice(next);
    setChoice(next);
    setAsking(false);
    const off = `ga-disable-${GA_ID}`;
    if (next === "denied") stopTag();
    else (window as unknown as Record<string, boolean>)[off] = false;
  }, []);

  const open = useCallback(() => setAsking(true), []);
  const showQuestion = on && (asking || (required === true && choice === null));

  // Two children, always: the page's own parts are told apart by where they
  // sit, so nothing may appear or disappear beside them while they load.
  return (
    <OpenCookieSettings.Provider value={on ? open : null}>
      {children}
      <Extras
        lang={lang}
        loaded={loaded}
        showQuestion={showQuestion}
        answer={answer}
      />
    </OpenCookieSettings.Provider>
  );
}

// The tag once it may load, and the cookie question while it is open.
function Extras({
  lang,
  loaded,
  showQuestion,
  answer,
}: {
  lang: string;
  loaded: boolean;
  showQuestion: boolean;
  answer: (choice: Choice) => void;
}) {
  const text = dictionary(lang).cookies;

  return (
    <>
      {loaded && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {showQuestion && (
        <div
          role="dialog"
          aria-label={text.settings}
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-xl shadow-black/10 sm:flex-row sm:items-center"
        >
          <p className="flex-1 text-sm leading-6 text-muted-foreground">
            {text.message}{" "}
            <Link
              href={localePath(lang, "/privacy")}
              className="font-medium text-foreground underline underline-offset-4"
            >
              {dictionary(lang).privacy}
            </Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="sm" onClick={() => answer("denied")}>
              {text.decline}
            </Button>
            <Button size="sm" onClick={() => answer("granted")}>
              {text.accept}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

// The footer's way back to the cookie question, to change an answer. Not shown
// where nothing is counted (previews, local development).
export function CookieSettingsButton({ lang }: { lang: string }) {
  const open = useContext(OpenCookieSettings);
  if (!open) return null;

  return (
    <button
      type="button"
      onClick={open}
      className="cursor-pointer text-foreground/60 underline-offset-4 hover:text-foreground hover:underline"
    >
      {dictionary(lang).cookies.settings}
    </button>
  );
}
