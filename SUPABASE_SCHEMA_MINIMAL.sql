-- 🎯 StyleWise Minimal Database Schema for Supabase
-- Just the essentials for basic wardrobe management and styling analysis
-- Copy and paste this into your Supabase SQL Editor

-- ========================================
-- STEP 1: Enable Extensions
-- ========================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- STEP 2: Create Core Tables
-- ========================================

-- Clothing categories table
CREATE TABLE IF NOT EXISTS public.clothing_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outfit combinations table
CREATE TABLE IF NOT EXISTS public.outfit_combinations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    items JSONB NOT NULL, -- Array of clothing item IDs
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- STEP 3: Insert Basic Categories
-- ========================================

INSERT INTO public.clothing_categories (name, color) VALUES
    ('Tops', '#3B82F6'),
    ('Bottoms', '#10B981'),
    ('Dresses', '#F59E0B'),
    ('Outerwear', '#8B5CF6'),
    ('Shoes', '#EF4444'),
    ('Accessories', '#06B6D4')
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- STEP 4: Enable Security
-- ========================================

ALTER TABLE public.clothing_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clothing_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_combinations ENABLE ROW LEVEL SECURITY;

-- ========================================
-- STEP 5: Create Security Policies
-- ========================================

-- Categories (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view categories" ON public.clothing_categories
    FOR SELECT USING (auth.role() = 'authenticated');

-- Clothing items policies
CREATE POLICY "Users can manage their own clothing" ON public.clothing_items
    FOR ALL USING (auth.uid() = user_id);

-- Outfit policies
CREATE POLICY "Users can manage their own outfits" ON public.outfit_combinations
    FOR ALL USING (auth.uid() = user_id);

-- ========================================
-- STEP 6: Create Storage Bucket
-- ========================================

-- Go to Supabase Dashboard → Storage → Create a new bucket
-- Name: clothing-images
-- Public bucket: Yes
-- File size limit: 50MB
-- Allowed MIME types: image/*

-- ========================================
-- 🎉 Minimal Schema Complete!
-- ========================================

-- This minimal schema provides:
-- ✅ Add clothing items with photos
-- ✅ Organize by category, color, season, occasion
-- ✅ Create and rate outfit combinations
-- ✅ Basic styling analysis
-- ✅ User data security

-- Test your setup:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
