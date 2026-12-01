import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "veladita_session";

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "la-veladita-del-ano-1-fallback-dev-secret-2026";
  return new TextEncoder().encode(secret);
}

const PROTECTED_PREFIXES = [
  "/perfil",
  "/panel-peleador",
  "/panel-juez",
  "/admin",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    await jwtVerify(token, getJwtSecretKey());
    return NextResponse.next();
  } catch {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: [
    "/perfil/:path*",
    "/panel-peleador/:path*",
    "/panel-juez/:path*",
    "/admin/:path*",
  ],
};
