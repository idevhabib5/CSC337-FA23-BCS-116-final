import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
export async function middleware(req: NextRequest) {
  const h = new Headers(req.headers),
    id = h.get("x-correlation-id") || crypto.randomUUID();
  h.set("x-correlation-id", id);
  const path = req.nextUrl.pathname;
  let res = NextResponse.next({ request: { headers: h } });
  if (path.startsWith("/dashboard") || path.startsWith("/staff")) {
    const user = await getToken({ req });
    if (!user)
      res = NextResponse.redirect(
        new URL("/login" + req.nextUrl.search, req.url),
      );
    else if (path.startsWith("/staff") && user.role !== "staff")
      res = NextResponse.redirect(new URL("/dashboard", req.url));
    else if (path.startsWith("/dashboard") && user.role === "staff")
      res = NextResponse.redirect(new URL("/staff", req.url));
  }
  res.headers.set("x-correlation-id", id);
  return res;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
