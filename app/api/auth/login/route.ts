import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/login
 * Validates credentials and sets session cookie
 */
export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json();

        // Get credentials from environment
        const adminUser = process.env.ADMIN_USER;
        const adminPass = process.env.ADMIN_PASS;

        // Validate environment is configured
        if (!adminUser || !adminPass) {
            console.error('Admin credentials not configured in environment');
            return NextResponse.json(
                { error: 'Server configuration error' },
                { status: 500 }
            );
        }

        // Validate credentials
        if (username !== adminUser || password !== adminPass) {
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Create session token: base64(username:timestamp:signature)
        const timestamp = Date.now().toString();
        const signature = await createSignature(username, timestamp);
        const token = btoa(`${username}:${timestamp}:${signature}`);

        // Set session cookie
        const response = NextResponse.json({ success: true });
        response.cookies.set('admin_session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
            path: '/',
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Invalid request' },
            { status: 400 }
        );
    }
}

/**
 * Simple signature using Web Crypto API
 * Uses JWT_SECRET from environment
 */
async function createSignature(username: string, timestamp: string): Promise<string> {
    const secret = process.env.JWT_SECRET || 'fallback-secret-change-in-production';
    const data = `${username}:${timestamp}`;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
}
