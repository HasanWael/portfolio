import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase';
import { optimizeImage } from '@/lib/image-optimizer';

export async function POST(request: NextRequest) {
    try {
        // 1. Verify Authentication
        const supabase = await createSupabaseServerClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            console.error('Upload blocked: User not authenticated');
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
        }

        // Validate MIME type
        if (!file.type.startsWith('image/')) {
            return NextResponse.json({ success: false, error: 'Only images are allowed' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Optimize Image
        const { buffer: optimizedBuffer } = await optimizeImage(buffer);

        // Sanitize filename & force .webp extension
        const safeName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9.-]/g, '');
        const filename = `${Date.now()}-${safeName}.webp`;

        // 2. Upload using Admin Client (Bypass RLS for reliability/speed)
        const supabaseAdmin = createSupabaseAdminClient();
        const { data: uploadData, error } = await supabaseAdmin.storage
            .from('uploads')
            .upload(filename, optimizedBuffer, {
                contentType: 'image/webp',
                upsert: false
            });

        if (error) {
            console.error('Supabase Storage Error:', error);
            return NextResponse.json({ success: false, error: 'Upload failed: ' + error.message }, { status: 500 });
        }

        // Get Public URL (Use standard client or manual construction)
        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('uploads')
            .getPublicUrl(filename);

        return NextResponse.json({ success: true, url: publicUrl });

    } catch (error: any) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
