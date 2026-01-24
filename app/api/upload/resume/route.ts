import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase';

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

        // Validate file type (PDF only)
        if (file.type !== 'application/pdf') {
            return NextResponse.json({
                success: false,
                error: 'Invalid file type. Only PDF files are allowed.'
            }, { status: 400 });
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return NextResponse.json({
                success: false,
                error: 'File too large. Maximum size is 10MB.'
            }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Sanitize filename
        const safeName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9.-]/g, '');
        const filename = `resume/${safeName}.pdf`;

        // 2. Upload using Admin Client
        const supabaseAdmin = createSupabaseAdminClient();

        // Delete old resume files first
        const { data: existingFiles } = await supabaseAdmin.storage
            .from('uploads')
            .list('resume');

        if (existingFiles && existingFiles.length > 0) {
            const filesToDelete = existingFiles.map(f => `resume/${f.name}`);
            await supabaseAdmin.storage.from('uploads').remove(filesToDelete);
        }

        // Upload new file
        const { data: uploadData, error } = await supabaseAdmin.storage
            .from('uploads')
            .upload(filename, buffer, {
                contentType: file.type,
                upsert: false
            });

        if (error) {
            console.error('Supabase Storage Error:', error);
            return NextResponse.json({
                success: false,
                error: 'Upload failed: ' + error.message
            }, { status: 500 });
        }

        // Get Public URL
        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('uploads')
            .getPublicUrl(filename);

        // Update resume_settings table
        const { error: dbError } = await supabaseAdmin
            .from('resume_settings')
            .upsert({
                id: 'default',
                file_url: publicUrl,
                file_name: file.name,
                file_size: file.size,
                updated_at: new Date().toISOString()
            });

        if (dbError) {
            console.error('Database update error:', dbError);
            return NextResponse.json({
                success: false,
                error: 'Failed to update database'
            }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            url: publicUrl,
            fileName: file.name,
            fileSize: file.size
        });

    } catch (error: any) {
        console.error('Resume upload error:', error);
        return NextResponse.json({
            success: false,
            error: 'Upload failed'
        }, { status: 500 });
    }
}

// GET endpoint to retrieve current resume info
export async function GET() {
    try {
        const supabase = createSupabaseAdminClient();

        const { data, error } = await supabase
            .from('resume_settings')
            .select('*')
            .eq('id', 'default')
            .single();

        if (error) {
            return NextResponse.json({
                success: false,
                error: error.message
            }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            data
        });

    } catch (error: any) {
        console.error('Resume fetch error:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to fetch resume'
        }, { status: 500 });
    }
}
