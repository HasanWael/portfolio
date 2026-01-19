import { NextRequest, NextResponse } from 'next/server';
import { createSupabasePublicClient } from '@/lib/supabase';

export async function GET(request: NextRequest) {
    try {
        const supabase = createSupabasePublicClient();

        // Get resume info from database
        const { data, error } = await supabase
            .from('resume_settings')
            .select('file_url, file_name')
            .eq('id', 'default')
            .single();

        if (error || !data?.file_url) {
            return NextResponse.json({
                success: false,
                error: 'Resume not found'
            }, { status: 404 });
        }

        // Fetch the PDF from Supabase Storage
        const response = await fetch(data.file_url);

        if (!response.ok) {
            return NextResponse.json({
                success: false,
                error: 'Failed to fetch resume'
            }, { status: 500 });
        }

        const blob = await response.blob();
        const buffer = await blob.arrayBuffer();

        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');
        const disposition = type === 'view' ? 'inline' : 'attachment';

        // Use a professional, consistent filename for downloads
        const downloadFilename = 'Hasan_Wael_Resume.pdf';

        // Return the file with proper headers to force download/view
        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `${disposition}; filename="${downloadFilename}"`,
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
            },
        });

    } catch (error: any) {
        console.error('Download error:', error);
        return NextResponse.json({
            success: false,
            error: 'Download failed'
        }, { status: 500 });
    }
}
