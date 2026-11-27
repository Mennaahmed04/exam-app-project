import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const autoRoutes = new Set([
  "/login",
  "/reset-password",
  "/forget-password",
  "/register",
]);

// These routes and all nested pages require authentication.
const privatePrefixes = ["/diplomas", "/exams", "/account-setting", "/admin"];

const isPrivate = (pathname: string) =>
  privatePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));

// Redirects users according to authentication and route access.
export default async function proxy(req: NextRequest) {
  const jwt = await getToken({ req });
  const { pathname } = req.nextUrl;

  // the main page is /diplomas
  if (pathname === "/") {
    const target = jwt ? "/diplomas" : "/login";
    return NextResponse.redirect(new URL(target, req.nextUrl.origin));
  }

  if (isPrivate(pathname)) {
    if (jwt) return NextResponse.next();

    const redirect = new URL("/login", req.nextUrl.origin);
    return NextResponse.redirect(redirect);
  }

  if (autoRoutes.has(pathname)) {
    if (!jwt) return NextResponse.next();

    const redirect = new URL("/diplomas", req.nextUrl.origin); // logged-in users never see login/register
    return NextResponse.redirect(redirect);
  }

  return NextResponse.next();
}
