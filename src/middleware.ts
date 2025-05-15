import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

// Cookie names for session management
const SESSION_TOKEN = process.env.NODE_ENV === "production" 
  ? "__Secure-next-auth.session-token"
  : "next-auth.session-token";

export async function middleware(req: NextRequest) {
  // Skip middleware for static files and auth API routes
  if (
    req.nextUrl.pathname.startsWith('/_next') ||
    req.nextUrl.pathname.startsWith('/api/auth') ||
    req.nextUrl.pathname === '/favicon.ico'
  ) {
    return null;
  }

  try {
    const token = await getToken({ 
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const isAuth = !!token;
    const isAuthPage = req.nextUrl.pathname.startsWith("/auth");
    const isPublicRoute = req.nextUrl.pathname === "/" || 
                         req.nextUrl.pathname.startsWith("/api/public") ||
                         req.nextUrl.pathname === "/api/webhooks/github";

    // Allow public routes
    if (isPublicRoute) {
      return null;
    }

    // Handle auth pages
    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return null;
    }

    // Protect other routes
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
        maxAge: 60 * 5, // 5 minutes
      });

      return response;
    }

    // Check token expiration
    if (token.exp) {
      const tokenExpiryTime = (token.exp as number) * 1000;
      const now = Date.now();
      
      // If token is expired or about to expire (within 5 minutes)
      if (tokenExpiryTime - now < 5 * 60 * 1000) {
        // Redirect to login with session expired message
        return NextResponse.redirect(
          new URL(`/auth/login?error=SessionExpired&from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
        );
      }
    }

    // Role-based access control
    const userRole = token?.role as string;
    const isAdminPage = req.nextUrl.pathname.startsWith("/admin");

    if (isAdminPage && userRole !== "ADMIN" && userRole !== "OWNER") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Continue with valid session
    const response = NextResponse.next();

    // Set secure headers
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' https://homebase-bucket.sfo3.digitaloceanspaces.com https://avatars.githubusercontent.com;"
    );

    return response;

  } catch (error) {
    console.error("Middleware error:", error);
    // Clear any existing session cookies on error
    const response = NextResponse.redirect(
      new URL(`/auth/login?error=session&from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
    );
    
    response.cookies.delete(SESSION_TOKEN);
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/auth (NextAuth.js API routes)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
}; 