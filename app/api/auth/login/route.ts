import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: NextRequest) {
    try {
        const { email, password, website } = await request.json();

        // Honeypot check: If the hidden 'website' field is filled, it's a bot.
        if (website) {
            console.warn('Honeypot triggered by bot login attempt');
            await sleep(3000); // Penalty delay
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        const supabase = await createSupabaseServerClient();

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            // Brute force protection: always delay failed attempts
            await sleep(2000);
            return NextResponse.json(
                { error: 'Invalid credentials' }, // Use generic message
                { status: 401 }
            );
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Invalid request' },
            { status: 400 }
        );
    }
}
