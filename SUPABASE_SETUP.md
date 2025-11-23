# Supabase Setup Guide

## 1. Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub or email

## 2. Create New Project

1. Click "New Project"
2. Enter project details:
   - **Name**: namekit3 (or your choice)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users
3. Wait 1-2 minutes for project creation

## 3. Get API Credentials

1. Go to Project Settings → API
2. Copy these values to `.env`:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`

Example:
```
VITE_SUPABASE_URL=https://abcdefghijklmno.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Create Database Tables

1. Go to SQL Editor in Supabase dashboard
2. Click "New query"
3. Paste and run this SQL:

```sql
-- Create saved_generations table
CREATE TABLE public.saved_generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  criteria JSONB NOT NULL,
  names JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.saved_generations ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own data
CREATE POLICY "Users can view own generations"
  ON public.saved_generations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policy: Users can insert own data
CREATE POLICY "Users can insert own generations"
  ON public.saved_generations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete own data
CREATE POLICY "Users can delete own generations"
  ON public.saved_generations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policy: Users can update own data
CREATE POLICY "Users can update own generations"
  ON public.saved_generations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX saved_generations_user_id_idx ON public.saved_generations(user_id);
CREATE INDEX saved_generations_created_at_idx ON public.saved_generations(created_at DESC);
```

4. Click "Run" - you should see "Success"

## 5. Enable Email Authentication

1. Go to Authentication → Providers
2. Enable "Email" provider (should be enabled by default)
3. (Optional) Configure email templates under Authentication → Email Templates

## 6. Test Connection

Update `.env` with your credentials and restart the dev server:
```bash
npm run dev
```

You're ready to go! Users can now register and log in.

## Troubleshooting

**Issue**: "Invalid API key"
- Double-check you copied the **anon public** key, not the service_role key
- Make sure key starts with `eyJ`

**Issue**: "Network error"
- Check VITE_SUPABASE_URL is correct
- Make sure URL starts with `https://`

**Issue**: "Row Level Security violation"
- Make sure you ran the SQL policies above
- RLS must be enabled on the table

## Free Tier Limits

- ✅ 500MB database
- ✅ 50MB file storage  
- ✅ 2GB bandwidth/month
- ✅ Unlimited auth users
- ✅ 50,000 monthly active users

More than enough for this application!
