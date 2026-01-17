import { NextResponse } from 'next/server';

/**
 * POST /api/auth/logout
 * Clears the session cookie and redirects to login
 */
export async function POST() {
    const response = NextResponse.json({ success: true });

    response.cookies.set('admin_session', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0, // Expire immediately
        path: '/',
    });

    return response;
}
