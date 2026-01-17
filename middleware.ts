import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware to protect /admin routes
 * Checks for valid session cookie and redirects to login if missing
 */
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Only protect /admin routes (except /admin/login)
    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
        const sessionCookie = request.cookies.get('admin_session');

        if (!sessionCookie?.value) {
            // No session - redirect to login
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('from', pathname);
            return NextResponse.redirect(loginUrl);
        }

        // Verify the session token (simple check - full verification in API routes)
        // The token format is: base64(username:timestamp:signature)
        try {
            const decoded = atob(sessionCookie.value);
            const [, timestamp] = decoded.split(':');
            const sessionAge = Date.now() - parseInt(timestamp, 10);
            const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

            if (sessionAge > maxAge) {
                // Session expired - redirect to login
                const loginUrl = new URL('/admin/login', request.url);
                const response = NextResponse.redirect(loginUrl);
                response.cookies.delete('admin_session');
                return response;
            }
        } catch {
            // Invalid token format - redirect to login
            const loginUrl = new URL('/admin/login', request.url);
            const response = NextResponse.redirect(loginUrl);
            response.cookies.delete('admin_session');
            return response;
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*'],
};
