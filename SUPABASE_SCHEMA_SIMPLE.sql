-- 🎯 StyleWise Simple Database Schema for Supabase
-- Essential tables for basic wardrobe management and styling analysis
-- Copy and paste this into your Supabase SQL Editor

-- ========================================
-- STEP 1: Enable Extensions
-- ========================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- STEP 2: Create Essential Tables
-- ========================================

-- Clothing categories table
CREATE TABLE IF NOT EXISTS public.clothing_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    color TEXT
);

-- Clothing items table
CREATE TABLE IF NOT EXISTS public.clothing_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    category_id UUID REFERENCES public.clothing_categories(id),
    color TEXT,
    season TEXT,
    occasion TEXT,
    image_url TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outfit combinations table
CREATE TABLE IF NOT EXISTS public.outfit_combinations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    occasion TEXT,
    season TEXT,
    items JSONB NOT NULL, -- Array of clothing item IDs
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- STEP 3: Insert Basic Categories
-- ========================================

INSERT INTO public.clothing_categories (name, description, color) VALUES
    ('Tops', 'Shirts, t-shirts, sweaters', '#3B82F6'),
    ('Bottoms', 'Pants, skirts, jeans', '#10B981'),
    ('Dresses', 'One-piece dresses', '#F59E0B'),
    ('Outerwear', 'Jackets, coats', '#8B5CF6'),
    ('Shoes', 'Sneakers, heels, boots', '#EF4444'),
    ('Accessories', 'Bags, jewelry, scarves', '#06B6D4')
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- STEP 4: Enable Row Level Security
-- ========================================

ALTER TABLE public.clothing_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clothing_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_combinations ENABLE ROW LEVEL SECURITY;

-- ========================================
-- STEP 5: Create Security Policies
-- ========================================

-- Clothing categories (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view clothing categories" ON public.clothing_categories
    FOR SELECT USING (auth.role() = 'authenticated');

-- Clothing items policies
CREATE POLICY "Users can view their own clothing items" ON public.clothing_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clothing items" ON public.clothing_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clothing items" ON public.clothing_items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clothing items" ON public.clothing_items
    FOR DELETE USING (auth.uid() = user_id);

-- Outfit combinations policies
CREATE POLICY "Users can view their own outfits" ON public.outfit_combinations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfits" ON public.outfit_combinations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outfits" ON public.outfit_combinations
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfits" ON public.outfit_combinations
    FOR DELETE USING (auth.uid() = user_id);

-- ========================================
-- STEP 6: Create Storage Bucket
-- ========================================

-- Go to Supabase Dashboard → Storage → Create a new bucket
-- Name: clothing-images
-- Public bucket: Yes
-- File size limit: 50MB
-- Allowed MIME types: image/*

-- ========================================
-- STEP 7: Test Your Setup
-- ========================================

-- Run this query to verify tables were created:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;

-- Run this query to verify RLS is enabled:
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Run this query to verify policies were created:
-- SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public';

-- ========================================
-- 🎉 Simple Schema Complete!
-- ========================================

-- This simplified schema provides:
-- ✅ Basic wardrobe management (add, edit, delete clothing items)
-- ✅ Outfit creation and rating
-- ✅ Essential styling analysis (categories, colors, seasons, occasions)
-- ✅ User data isolation and security
-- ✅ Image storage for clothing items

-- Now you can:
-- 1. Add clothing items with photos
-- 2. Create outfit combinations
-- 3. Rate and analyze your style choices
-- 4. Track your wardrobe by category and occasion
