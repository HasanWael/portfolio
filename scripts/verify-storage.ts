
import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function checkStorage() {
    console.log('Checking Supabase Storage Buckets...');

    // List all buckets
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
        console.error('Error listing buckets:', error);
        return;
    }

    console.log('Buckets found:', buckets.length);

    const uploadsBucket = buckets.find(b => b.name === 'uploads');

    if (!uploadsBucket) {
        console.error('❌ Bucket "uploads" NOT found!');
        console.log('Please create a public bucket named "uploads" in your Supabase Dashboard.');
    } else {
        console.log('✅ Bucket "uploads" found.');
        console.log('   Public:', uploadsBucket.public);

        if (!uploadsBucket.public) {
            console.error('   ❌ This bucket is NOT public. Images will not load via public URLs.');
            console.log('   Please go to Supabase Dashboard > Storage > uploads > Edit Bucket > Public Bucket.');
        } else {
            console.log('   ✅ Bucket is configured as valid Public bucket.');
        }
    }
}

checkStorage();
