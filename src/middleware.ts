import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export default withAuth(
  async function middleware(req) {
    try {
      const token = await getToken({ req });
      const isAuth = !!token;
      const isAuthPage = req.nextUrl.pathname.startsWith("/auth");

      if (isAuthPage) {
        if (isAuth) {
          return NextResponse.redirect(new URL("/dashboard", req.url));
        }
        return null;
      }

      if (!isAuth) {
        let from = req.nextUrl.pathname;
        if (req.nextUrl.search) {
          from += req.nextUrl.search;
        }

        // Store the current URL in a cookie for post-login redirect
        const response = NextResponse.redirect(
          new URL(`/auth/login?from=${encodeURIComponent(from)}`, req.url)
        );
        
        // Set a cookie with the redirect URL
        response.cookies.set("redirect_url", from, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });

        return response;
      }

      // Role-based access control
      const userRole = token?.role as string;
      const isAdminPage = req.nextUrl.pathname.startsWith("/admin");

      if (isAdminPage && userRole !== "ADMIN" && userRole !== "OWNER") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }

      return null;
    } catch (error) {
      console.error("Middleware error:", error);
      // On error, redirect to login but preserve the original URL
      return NextResponse.redirect(
        new URL(`/auth/login?error=session&from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
      );
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth (authentication pages)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|auth).*)",
  ],
}; 