import { MiddlewareConfig, NextRequest, NextResponse } from "next/server";

export const config: MiddlewareConfig = {
  matcher:
    "/((?!_next/|img|locales|favicon.ico|fonts|blocked|api|manifest.json|sha.txt).*)",
};

const BLOCKED_COUNTRIES = [
  "BY", // Belarus
  "CU", // Cuba
  "KP", // North Korea
  "IR", // Iran
  "LB", // Lebanon
  "RU", // Russia
  "SY", // Syria
];

const BLOCKED_REGIONS = [
  {
    country: "UA", // Ukraine
    regions: [
      "43", // Crimea
      "14", // Donetsk
      "09", // Luhansk
    ],
  },
];

export function middleware(req: NextRequest) {
  if (req.method === "HEAD") {
    return new NextResponse(null, { status: 200 });
  }

  if (req.nextUrl.pathname.startsWith("/get")) {
    return NextResponse.next();
  }

  const country = req.geo?.country;
  const region = req.geo?.region;

  if (country && BLOCKED_COUNTRIES.includes(country)) {
    return NextResponse.redirect(new URL("/blocked", req.url));
  }

  if (
    country &&
    region &&
    BLOCKED_REGIONS.find((x) => x.country === country)?.regions.includes(region)
  ) {
    return NextResponse.redirect(new URL("/blocked", req.url));
  }

  const host = req.headers.get("host")?.split(":")[0];
  if (!host) {
    return NextResponse.redirect(new URL("/blocked", req.url));
  }

  const hasCustomHyperlaneWarpRoutes = req.nextUrl.searchParams.has(
    "hyperlaneWarpRoutes"
  );
  const widget = req.nextUrl.searchParams.has("widget");
  if (!!hasCustomHyperlaneWarpRoutes || !!widget) {
    // SSR fallback
    return NextResponse.next();
  }

  const fallback = [
    "/api",
    "/development",
    "/client-terms",
    "/client-privacy",
    "/privacy",
    "/terms",
    "/help",
    "/support",
    "/register",
    "/docs",
    "/blog",
  ];

  if (fallback.find((path) => req.nextUrl.pathname.startsWith(path))) {
    // forward to API handlers
    return NextResponse.next();
  }

  const rewrittenUrl = req.nextUrl.clone();
  rewrittenUrl.pathname = `/_sites/${req.nextUrl.hostname}`;

  return NextResponse.rewrite(rewrittenUrl);
}
