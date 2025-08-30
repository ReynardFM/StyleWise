-- 🎯 StyleWise Database Schema for Supabase
-- This file contains all the necessary tables, indexes, and security policies
-- Copy and paste this into your Supabase SQL Editor

-- ========================================
-- 1. ENABLE REQUIRED EXTENSIONS
-- ========================================

-- Enable UUID extension for generating unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for password hashing (if needed)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ========================================
-- 2. CREATE TABLES
-- ========================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    location TEXT,
    timezone TEXT DEFAULT 'UTC',
    style_preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clothing categories table
CREATE TABLE IF NOT EXISTS public.clothing_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    color TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clothing items table
CREATE TABLE IF NOT EXISTS public.clothing_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES public.clothing_categories(id),
    color TEXT,
    brand TEXT,
    size TEXT,
    season TEXT[],
    occasion TEXT[],
    material TEXT,
    price DECIMAL(10,2),
    purchase_date DATE,
    image_url TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    wear_count INTEGER DEFAULT 0,
    last_worn DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outfit combinations table
CREATE TABLE IF NOT EXISTS public.outfit_combinations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    occasion TEXT,
    season TEXT,
    weather_conditions JSONB,
    items JSONB NOT NULL, -- Array of clothing item IDs
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outfit history table (tracks when outfits were worn)
CREATE TABLE IF NOT EXISTS public.outfit_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    outfit_id UUID REFERENCES public.outfit_combinations(id) ON DELETE CASCADE,
    worn_date DATE NOT NULL,
    weather_data JSONB,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences table
CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    style_type TEXT[],
    color_preferences TEXT[],
    fit_preferences TEXT[],
    budget_range TEXT,
    sustainability_focus BOOLEAN DEFAULT FALSE,
    notification_preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Weather data cache table
CREATE TABLE IF NOT EXISTS public.weather_cache (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    location TEXT NOT NULL,
    weather_data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 3. CREATE INDEXES FOR PERFORMANCE
-- ========================================

-- Clothing items indexes
CREATE INDEX IF NOT EXISTS idx_clothing_items_user_id ON public.clothing_items(user_id);
CREATE INDEX IF NOT EXISTS idx_clothing_items_category_id ON public.clothing_items(category_id);
CREATE INDEX IF NOT EXISTS idx_clothing_items_color ON public.clothing_items(color);
CREATE INDEX IF NOT EXISTS idx_clothing_items_season ON public.clothing_items USING GIN(season);
CREATE INDEX IF NOT EXISTS idx_clothing_items_occasion ON public.clothing_items USING GIN(occasion);
CREATE INDEX IF NOT EXISTS idx_clothing_items_is_active ON public.clothing_items(is_active);
CREATE INDEX IF NOT EXISTS idx_clothing_items_created_at ON public.clothing_items(created_at);

-- Outfit combinations indexes
CREATE INDEX IF NOT EXISTS idx_outfit_combinations_user_id ON public.outfit_combinations(user_id);
CREATE INDEX IF NOT EXISTS idx_outfit_combinations_occasion ON public.outfit_combinations(occasion);
CREATE INDEX IF NOT EXISTS idx_outfit_combinations_season ON public.outfit_combinations(season);
CREATE INDEX IF NOT EXISTS idx_outfit_combinations_created_at ON public.outfit_combinations(created_at);

-- Outfit history indexes
CREATE INDEX IF NOT EXISTS idx_outfit_history_user_id ON public.outfit_history(user_id);
CREATE INDEX IF NOT EXISTS idx_outfit_history_outfit_id ON public.outfit_history(outfit_id);
CREATE INDEX IF NOT EXISTS idx_outfit_history_worn_date ON public.outfit_history(worn_date);

-- Weather cache indexes
CREATE INDEX IF NOT EXISTS idx_weather_cache_location ON public.weather_cache(location);
CREATE INDEX IF NOT EXISTS idx_weather_cache_expires_at ON public.weather_cache(expires_at);

-- ========================================
-- 4. INSERT DEFAULT DATA
-- ========================================

-- Insert default clothing categories
INSERT INTO public.clothing_categories (name, description, icon, color) VALUES
    ('Tops', 'Shirts, blouses, t-shirts, sweaters', 'shirt', '#3B82F6'),
    ('Bottoms', 'Pants, skirts, shorts, jeans', 'pants', '#10B981'),
    ('Dresses', 'One-piece dresses and jumpsuits', 'dress', '#F59E0B'),
    ('Outerwear', 'Jackets, coats, blazers, cardigans', 'jacket', '#8B5CF6'),
    ('Shoes', 'Sneakers, heels, boots, sandals', 'shoe', '#EF4444'),
    ('Accessories', 'Bags, jewelry, scarves, belts', 'accessory', '#06B6D4'),
    ('Underwear', 'Bras, underwear, shapewear', 'underwear', '#84CC16'),
    ('Activewear', 'Workout clothes, sports gear', 'activewear', '#F97316')
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- 5. ENABLE ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clothing_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clothing_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_combinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_cache ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 6. CREATE RLS POLICIES
-- ========================================

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON public.user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Clothing categories policies (read-only for all authenticated users)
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

-- Outfit history policies
CREATE POLICY "Users can view their own outfit history" ON public.outfit_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfit history" ON public.outfit_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outfit history" ON public.outfit_history
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfit history" ON public.outfit_history
    FOR DELETE USING (auth.uid() = user_id);

-- User preferences policies
CREATE POLICY "Users can view their own preferences" ON public.user_preferences
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own preferences" ON public.user_preferences
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences" ON public.user_preferences
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own preferences" ON public.user_preferences
    FOR DELETE USING (auth.uid() = user_id);

-- Weather cache policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view weather cache" ON public.weather_cache
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert weather cache" ON public.weather_cache
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ========================================
-- 7. CREATE FUNCTIONS AND TRIGGERS
-- ========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON public.user_profiles 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_clothing_items_updated_at 
    BEFORE UPDATE ON public.clothing_items 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_outfit_combinations_updated_at 
    BEFORE UPDATE ON public.outfit_combinations 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at 
    BEFORE UPDATE ON public.user_preferences 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- 8. CREATE STORAGE BUCKET
-- ========================================

-- Note: Storage buckets must be created through the Supabase dashboard
-- Go to Storage → Create a new bucket
-- Name: clothing-images
-- Public bucket: Yes
-- File size limit: 50MB
-- Allowed MIME types: image/*

-- ========================================
-- 9. STORAGE POLICIES
-- ========================================

-- Note: These policies are for the clothing-images bucket
-- They should be created in the Storage section of Supabase dashboard

-- Policy: Users can upload their own images
-- Bucket: clothing-images
-- Policy name: Users can upload their own images
-- Operation: INSERT
-- Policy definition: (bucket_id = 'clothing-images' AND auth.uid()::text = (storage.foldername(name))[1])

-- Policy: Users can view all images (for public access)
-- Bucket: clothing-images
-- Policy name: Users can view all images
-- Operation: SELECT
-- Policy definition: (bucket_id = 'clothing-images')

-- Policy: Users can update their own images
-- Bucket: clothing-images
-- Policy name: Users can update their own images
-- Operation: UPDATE
-- Policy definition: (bucket_id = 'clothing-images' AND auth.uid()::text = (storage.foldername(name))[1])

-- Policy: Users can delete their own images
-- Bucket: clothing-images
-- Policy name: Users can delete their own images
-- Operation: DELETE
-- Policy definition: (bucket_id = 'clothing-images' AND auth.uid()::text = (storage.foldername(name))[1])

-- ========================================
-- 10. VERIFICATION QUERIES
-- ========================================

-- Check if tables were created successfully
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;

-- Check if RLS is enabled
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check if policies were created
-- SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public';

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

-- 🎉 Schema setup complete! 
-- 
-- Next steps:
-- 1. Create the 'clothing-images' storage bucket in Supabase Dashboard
-- 2. Set up the storage policies as described above
-- 3. Test the connection using the Database Setup tool in your app
-- 4. Start adding clothing items and creating outfits!
