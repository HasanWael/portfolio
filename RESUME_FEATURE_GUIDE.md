# Resume/CV Upload Feature - Setup Guide

## Overview
A complete CV upload system has been implemented in your CMS. This allows you to upload and manage your resume directly through the admin dashboard.

## What Was Created

### 1. Database Schema (`scripts/resume_schema.sql`)
- **Table**: `resume_settings`
  - Stores CV metadata (URL, filename, size, timestamps)
  - Single row with ID 'default'
  - Public read access, admin write access

### 2. API Route (`/api/upload/resume`)
- **POST**: Upload new resume (PDF only, max 10MB)
  - Replaces previous resume automatically
  - Stores file in Supabase Storage under `uploads/resume/`
  - Updates database with metadata
- **GET**: Retrieve current resume info

### 3. Admin Component (`ResumeManager.tsx`)
- Beautiful UI for managing resume
- Shows current resume details (filename, size, upload date)
- Click-to-upload or drag-and-drop interface
- Download and replace actions
- Real-time feedback with toast notifications

### 4. Updated Components
- **Admin Dashboard**: New "Resume" tab added
- **ResumeButton** (Navbar): Now fetches CV from database instead of static file

## Setup Instructions

### Step 1: Run SQL Schema
1. Go to your Supabase Dashboard → SQL Editor
2. Copy the content from `scripts/resume_schema.sql`
3. Run the SQL to create the table and policies

### Step 2: Test Locally
1. Navigate to `/admin`
2. Click the "Resume" tab
3. Upload a PDF file (your CV)
4. Verify the upload succeeded

### Step 3: Test Public Site
1. Go to your homepage
2. The Resume button in the navbar should now fetch from Supabase
3. Click "Resume" to view in new tab
4. Click the download icon to download

### Step 4: Deploy
- The feature will work automatically in production
- No additional environment variables needed (uses existing Supabase config)

## Features

✅ Single PDF upload (replaces previous version)
✅ File validation (PDF only, max 10MB)  
✅ Automatic cleanup (deletes old resume when new one uploaded)
✅ Public download button on portfolio
✅ Beautiful admin UI with file metadata
✅ Loading states and error handling
✅ Toast notifications for feedback

## File Storage
- Location: `uploads/resume/` bucket in Supabase Storage
- Format: `cv-{timestamp}.pdf`
- Public access: Yes (for portfolio visitors to download)

## Notes
- The Resume button will be hidden if no CV is uploaded
- Maximum file size: 10MB
- Only PDF files are accepted
- Old resume files are automatically deleted when uploading new ones
