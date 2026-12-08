import { NextResponse, type NextRequest } from "next/server";
import { legacyRedirectMap } from "@/lib/redirects";

/**
 * Old WordPress URLs → new routes in ONE 301 hop (Next's built-in trailing-slash
 * redirect is disabled in next.config so /dental-implant/ doesn't take two hops).
 */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  const target = legacyRedirectMap(clean);
  if (target) return NextResponse.redirect(new URL(target + search, req.url), 301);

  if (clean !== pathname) return NextResponse.redirect(new URL(clean + search, req.url), 301);
  return NextResponse.next();
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, robots.txt, sitemap.xml)
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
