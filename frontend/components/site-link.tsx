import NextLink from "next/link";
import type { ComponentProps } from "react";

type SiteLinkProps = ComponentProps<typeof NextLink>;

// /download/... answers with a redirect to an installer, not with a page.
function isDownload(href: SiteLinkProps["href"]) {
  return typeof href === "string" && /^\/download(\/|$)/.test(href);
}

// The link for an address that comes from Sanity (buttons, menus, text).
// It is next/link, except for a download address, which is a plain link:
// next/link would fetch it in the background to get the page ready, be sent on
// to the installer on another domain, and be refused there, once for every
// visitor who only looked at the button.
export default function SiteLink({
  href,
  prefetch,
  replace,
  scroll,
  shallow,
  passHref,
  legacyBehavior,
  locale,
  onNavigate,
  ...anchor
}: SiteLinkProps) {
  if (isDownload(href)) {
    return <a href={href as string} {...anchor} />;
  }

  return (
    <NextLink
      href={href}
      prefetch={prefetch}
      replace={replace}
      scroll={scroll}
      shallow={shallow}
      passHref={passHref}
      legacyBehavior={legacyBehavior}
      locale={locale}
      onNavigate={onNavigate}
      {...anchor}
    />
  );
}
