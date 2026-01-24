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

        const folder = data.get('folder') as string || 'icons';
        const subfolder = data.get('subfolder') as string || '';
        const oldUrl = data.get('oldUrl') as string || '';

        // 2. Initialize Admin Client
        const supabaseAdmin = createSupabaseAdminClient();

        // 3. Delete old file if provided
        if (oldUrl && oldUrl.includes('/storage/v1/object/public/uploads/')) {
            try {
                const oldPath = oldUrl.split('/storage/v1/object/public/uploads/')[1];
                if (oldPath) {
                    await supabaseAdmin.storage.from('uploads').remove([oldPath]);
                }
            } catch (e) {
                console.error('Failed to delete old icon:', e);
            }
        }

        // Validate file type (only allow images)
        const allowedTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ success: false, error: 'Invalid file type. Only PNG, JPG, SVG, WEBP, GIF allowed.' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const shouldCompress = data.get('compress') !== 'false';
        let optimizedBuffer: any = buffer;
        let finalExtension = 'webp';
        let finalContentType = 'image/webp';

        if (shouldCompress) {
            // Optimize Image
            const { buffer: result } = await optimizeImage(buffer);
            optimizedBuffer = result;
        } else {
            finalExtension = file.name.split('.').pop() || 'png';
            finalContentType = file.type;
        }

        // Save to public/icons (bucket folder)
        const safeName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9.-]/g, '');
        const path = subfolder ? `${folder}/${subfolder}` : folder;
        const filename = `${path}/${Date.now()}-${safeName}.${finalExtension}`;

        // 2. Upload using Admin Client (Bypass RLS)
        const { data: uploadData, error } = await supabaseAdmin.storage
            .from('uploads') // Using the same 'uploads' bucket
            .upload(filename, optimizedBuffer, {
                contentType: 'image/webp',
                upsert: false
            });

        if (error) {
            console.error('Supabase Storage Error:', error);
            return NextResponse.json({ success: false, error: 'Upload failed: ' + error.message }, { status: 500 });
        }

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('uploads')
            .getPublicUrl(filename);

        return NextResponse.json({ success: true, url: publicUrl });
    } catch (error: any) {
        console.error('Icon upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
