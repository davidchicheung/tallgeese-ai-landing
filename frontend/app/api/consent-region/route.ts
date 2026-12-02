import { CONSENT_COUNTRIES } from "@/lib/analytics";

// Whether this visitor has to be asked before analytics cookies are set, from
// the country Vercel says the request came from. Without a country (a
// developer's computer, another host) the answer is yes.
export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  const required = !country || CONSENT_COUNTRIES.has(country);

  return Response.json(
    { required },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
