-- Enable RLS on all tables

-- 1. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY, -- Changed to TEXT to support legacy IDs and frontend temp IDs
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    short_description TEXT,
    tech_stack TEXT[],
    thumbnail TEXT,
    featured BOOLEAN DEFAULT false,
    overview TEXT,
    role TEXT,
    responsibilities TEXT[],
    challenges JSONB[],
    outcomes TEXT[],
    screenshots TEXT[],
    github TEXT,
    live TEXT,
    display_order INTEGER DEFAULT 0, -- Added for ordering
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- 2. Skill Categories Table
CREATE TABLE IF NOT EXISTS skill_categories (
    id TEXT PRIMARY KEY, -- Changed to TEXT
    name TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;

-- 3. Skills Table
CREATE TABLE IF NOT EXISTS skills (
    id TEXT PRIMARY KEY, -- Changed to TEXT
    category_id TEXT REFERENCES skill_categories(id) ON DELETE CASCADE, -- Changed to TEXT
    name TEXT NOT NULL,
    icon TEXT,
    custom_icon TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- 4. Case Studies Table
CREATE TABLE IF NOT EXISTS case_studies (
    id TEXT PRIMARY KEY, -- Changed to TEXT
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    thumbnail TEXT,
    link_live TEXT,
    link_figma TEXT,
    display_order INTEGER DEFAULT 0, -- Added for ordering
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE case_studies ENABLE ROW LEVEL SECURITY;


-- POLICIES

-- Public Read Access
CREATE POLICY "Public read access" ON projects FOR SELECT USING (true);
CREATE POLICY "Public read access" ON skill_categories FOR SELECT USING (true);
CREATE POLICY "Public read access" ON skills FOR SELECT USING (true);
CREATE POLICY "Public read access" ON case_studies FOR SELECT USING (true);

-- Admin Write Access (Authenticated Users Only)
CREATE POLICY "Admin write access projects" ON projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write access categories" ON skill_categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write access skills" ON skills FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write access case_studies" ON case_studies FOR ALL USING (auth.role() = 'authenticated');


-- STORAGE
-- Remember to create 'uploads' bucket in Dashboard and add policies:
-- CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id = 'uploads');
-- CREATE POLICY "Admin upload access" ON storage.objects FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND bucket_id = 'uploads');
-- CREATE POLICY "Admin delete access" ON storage.objects FOR DELETE USING (auth.role() = 'authenticated' AND bucket_id = 'uploads');
-- CREATE POLICY "Admin update access" ON storage.objects FOR UPDATE USING (auth.role() = 'authenticated' AND bucket_id = 'uploads');
