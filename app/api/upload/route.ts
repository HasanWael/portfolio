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

        const folder = data.get('folder') as string || 'misc';
        const subfolder = data.get('subfolder') as string || '';
        const oldUrl = data.get('oldUrl') as string || '';

        // 2. Initialize Admin Client
        const supabaseAdmin = createSupabaseAdminClient();

        // 3. Delete old file if provided to free up space
        if (oldUrl && oldUrl.includes('/storage/v1/object/public/uploads/')) {
            try {
                const oldPath = oldUrl.split('/storage/v1/object/public/uploads/')[1];
                if (oldPath) {
                    await supabaseAdmin.storage.from('uploads').remove([oldPath]);
                }
            } catch (e) {
                console.error('Failed to delete old file:', e);
            }
        }

        // Validate MIME type
        if (!file.type.startsWith('image/') && !file.type.startsWith('application/pdf')) {
            return NextResponse.json({ success: false, error: 'Only images and PDFs are allowed' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Optimize Image if it is an image
        let finalBuffer: any = buffer;
        let finalContentType = file.type;
        let finalExtension = file.name.split('.').pop() || '';
        const shouldCompress = data.get('compress') !== 'false';

        if (file.type.startsWith('image/') && shouldCompress) {
            const result = await optimizeImage(buffer);
            finalBuffer = result.buffer;
            finalContentType = 'image/webp';
            finalExtension = 'webp';
        }

        // Sanitize filename & formatting
        const safeName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9.-]/g, '');

        let filename = '';
        if (folder === 'cv') {
            // For CV, keep original name (sanitized) to be professional
            filename = `${folder}/${safeName}.${finalExtension}`;
        } else {
            // For others, use timestamp to avoid collisions
            const path = subfolder ? `${folder}/${subfolder}` : folder;
            filename = `${path}/${Date.now()}-${safeName}.${finalExtension}`;
        }

        // 2. Upload using Admin Client (Bypass RLS for reliability/speed)
        const { data: uploadData, error } = await supabaseAdmin.storage
            .from('uploads')
            .upload(filename, finalBuffer, {
                contentType: finalContentType,
                upsert: true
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
