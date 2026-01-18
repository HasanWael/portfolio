import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json(); // keeping 'username' field name from frontend, effectively 'email'

        const supabase = await createSupabaseServerClient();

        // Assuming the 'username' field actually contains the email for Supabase Auth
        // If your frontend sends "username" but Supabase needs email, user needs to input email.
        const { error } = await supabase.auth.signInWithPassword({
            email: username,
            password,
        });

        if (error) {
            return NextResponse.json(
                { error: error.message },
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
