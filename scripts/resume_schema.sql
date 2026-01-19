-- Resume/CV Settings Table
CREATE TABLE IF NOT EXISTS resume_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE resume_settings ENABLE ROW LEVEL SECURITY;

-- Public read access (anyone can download the resume)
CREATE POLICY "Public read access" ON resume_settings FOR SELECT USING (true);

-- Admin write access
CREATE POLICY "Admin write access" ON resume_settings FOR ALL USING (auth.role() = 'authenticated');

-- Insert initial row (will be updated by admin)
INSERT INTO resume_settings (id, file_url, file_name, file_size)
VALUES ('default', '', 'No resume uploaded', 0)
ON CONFLICT (id) DO NOTHING;
