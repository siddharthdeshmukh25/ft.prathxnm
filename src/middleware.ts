import { NextResponse, type NextRequest } from "next/server";
import {
  CHECKOUT_ACCESS_COOKIE,
  CHECKOUT_ACCESS_MAX_AGE,
  createCheckoutAccessToken,
  verifyCheckoutAccessToken,
} from "@/lib/checkout-access";

const SESSION_COOKIE = "admin_session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }

  const userAgent = req.headers.get("user-agent") || "";
  const checkoutSession = req.cookies.get(CHECKOUT_ACCESS_COOKIE)?.value || "";
  const productMatch = pathname.match(/^\/resources\/([^/]+)\/?$/);
  if (productMatch) {
    const response = NextResponse.next();
    const token = await createCheckoutAccessToken(decodeURIComponent(productMatch[1]), userAgent);
    response.cookies.set(CHECKOUT_ACCESS_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CHECKOUT_ACCESS_MAX_AGE,
    });
    return response;
  }

  const checkoutMatch = pathname.match(/^\/checkout\/([^/]+)\/?$/);
  if (checkoutMatch) {
    const slug = decodeURIComponent(checkoutMatch[1]);
    const valid = checkoutSession && await verifyCheckoutAccessToken(checkoutSession, userAgent, slug);
    if (!valid) {
      const url = req.nextUrl.clone();
      url.pathname = `/resources/${encodeURIComponent(slug)}`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (pathname === "/order-success" && !(checkoutSession && await verifyCheckoutAccessToken(checkoutSession, userAgent))) {
    const url = req.nextUrl.clone();
    url.pathname = "/resources";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/resources/:slug", "/checkout/:slug", "/order-success"],
};
