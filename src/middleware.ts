import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

// Cookie names for session management
const SESSION_TOKEN = process.env.NODE_ENV === "production" 
  ? "__Secure-next-auth.session-token"
  : "next-auth.session-token";

// Define public routes
const PUBLIC_ROUTES = [
  "/",
  "/api/public",
  "/api/webhooks/github",
  "/terms",
  "/privacy",
  "/favicon.ico",
];

// Define static routes to skip middleware
const STATIC_ROUTES = [
  "/_next",
  "/api/auth",
  "/static",
  "/images",
];

export async function middleware(req: NextRequest) {
  // Skip middleware for static files and auth API routes
  if (STATIC_ROUTES.some(route => req.nextUrl.pathname.startsWith(route))) {
    return null;
  }

  try {
    const token = await getToken({ 
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const isAuth = !!token;
    const isAuthPage = req.nextUrl.pathname.startsWith("/auth");
    const isPublicRoute = PUBLIC_ROUTES.some(route => 
      req.nextUrl.pathname === route || req.nextUrl.pathname.startsWith(route)
    );

    // Allow public routes
    if (isPublicRoute) {
      return addSecurityHeaders(NextResponse.next());
    }

    // Handle auth pages
    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return addSecurityHeaders(NextResponse.next());
    }

    // Protect other routes
    if (!isAuth) {
      return handleUnauthenticatedAccess(req);
    }

    // Check token expiration
    if (token.exp) {
      const tokenExpiryTime = (token.exp as number) * 1000;
      const now = Date.now();
      
      // If token is expired or about to expire (within 5 minutes)
      if (tokenExpiryTime - now < 5 * 60 * 1000) {
        return handleExpiredSession(req);
      }
    }

    // Role-based access control
    const userRole = token?.role as string;
    if (!handleRoleBasedAccess(req, userRole)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Continue with valid session
    return addSecurityHeaders(NextResponse.next());

  } catch (error) {
    console.error("Middleware error:", error);
    return handleMiddlewareError(req);
  }
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Set security headers
  const headers = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' https://homebase-bucket.sfo3.digitaloceanspaces.com https://avatars.githubusercontent.com",
      "connect-src 'self'",
      "font-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  };

  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

function handleUnauthenticatedAccess(req: NextRequest): NextResponse {
  const from = req.nextUrl.pathname + (req.nextUrl.search || "");
  const response = NextResponse.redirect(
    new URL(`/auth/login?from=${encodeURIComponent(from)}`, req.url)
  );
  
  response.cookies.set("redirect_url", from, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 5, // 5 minutes
  });

  return addSecurityHeaders(response);
}

function handleExpiredSession(req: NextRequest): NextResponse {
  return addSecurityHeaders(
    NextResponse.redirect(
      new URL(`/auth/login?error=SessionExpired&from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
    )
  );
}

function handleMiddlewareError(req: NextRequest): NextResponse {
  const response = NextResponse.redirect(
    new URL(`/auth/login?error=session&from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
  );
  
  response.cookies.delete(SESSION_TOKEN);
  return addSecurityHeaders(response);
}

function handleRoleBasedAccess(req: NextRequest, userRole: string): boolean {
  const isAdminPage = req.nextUrl.pathname.startsWith("/admin");
  const isTeamPage = req.nextUrl.pathname.startsWith("/team");
  
  if (isAdminPage && userRole !== "ADMIN" && userRole !== "OWNER") {
    return false;
  }

  if (isTeamPage && userRole === "CLIENT") {
    return false;
  }

  return true;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
}; 