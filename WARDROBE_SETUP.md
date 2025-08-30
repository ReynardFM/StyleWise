# 🎯 StyleWise Wardrobe Management Setup Guide

## **Phase 1 Complete! 🎉**

You've successfully built the core wardrobe management system for StyleWise. Here's what's been implemented and how to get it running.

## **✅ What's Been Built**

### **1. Wardrobe Add Item Page** (`/wardrobe/add`)
- **Photo upload** with drag & drop support
- **Comprehensive form** with all clothing details
- **Image preview** and management
- **Supabase storage integration** for images
- **Form validation** and error handling

### **2. Main Wardrobe Page** (`/wardrobe`)
- **Grid/List view** toggle for different viewing preferences
- **Search functionality** by name and brand
- **Advanced filtering** by category and color
- **Item management** (edit, delete, view details)
- **Responsive design** for mobile and desktop

### **3. Database Setup Tools**
- **Database setup utility** (`src/utils/database-setup.js`)
- **API endpoint** for checking table status (`/api/setup-database`)
- **Database setup component** for development
- **Comprehensive SQL scripts** for table creation

### **4. Settings Page** (`/settings`)
- **User preferences** management
- **Location settings** for weather integration
- **Style preferences** configuration
- **Notification settings**
- **Development tools** (database setup)

## **🚀 Getting Started**

### **Step 1: Set Up Supabase Database**

1. **Go to your Supabase Dashboard** → SQL Editor
2. **Run the following SQL commands** to create the required tables:

#### **Create `clothing_items` table:**
```sql
CREATE TABLE clothing_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  color TEXT,
  season TEXT,
  occasion TEXT,
  brand TEXT,
  price DECIMAL(10,2),
  notes TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE clothing_items ENABLE ROW LEVEL SECURITY;

-- Create policies for user isolation
CREATE POLICY "Users can view own clothing items" ON clothing_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clothing items" ON clothing_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clothing items" ON clothing_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clothing items" ON clothing_items
  FOR DELETE USING (auth.uid() = user_id);
```

#### **Create `outfit_combinations` table:**
```sql
CREATE TABLE outfit_combinations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  style TEXT,
  occasion TEXT,
  weather_condition TEXT,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE outfit_combinations ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own outfits" ON outfit_combinations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own outfits" ON outfit_combinations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own outfits" ON outfit_combinations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own outfits" ON outfit_combinations
  FOR DELETE USING (auth.uid() = user_id);
```

#### **Create `user_preferences` table:**
```sql
CREATE TABLE user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  location TEXT,
  style_preferences JSONB,
  notification_preferences JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own preferences" ON user_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences" ON user_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" ON user_preferences
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own preferences" ON user_preferences
  FOR DELETE USING (auth.uid() = user_id);
```

### **Step 2: Set Up Supabase Storage**

1. **Go to Storage** in your Supabase dashboard
2. **Create a new bucket** named `clothing-images`
3. **Make it public** (for image access)
4. **Set up RLS policies** for user isolation:

```sql
-- Create storage policy for clothing-images bucket
CREATE POLICY "Users can upload own images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'clothing-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'clothing-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update own images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'clothing-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'clothing-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

### **Step 3: Test the System**

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to `/settings`** to use the database setup tool
3. **Click "Check Database Setup"** to verify everything is working
4. **Add your first clothing item** at `/wardrobe/add`
5. **View your wardrobe** at `/wardrobe`

## **🔧 Environment Variables**

Make sure you have these in your `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # Optional, for admin operations
```

## **📱 Features Available**

### **Wardrobe Management**
- ✅ **Add clothing items** with photos and details
- ✅ **View wardrobe** in grid or list format
- ✅ **Search and filter** items
- ✅ **Edit and delete** items
- ✅ **Image upload** to Supabase storage

### **User Experience**
- ✅ **Responsive design** for all devices
- ✅ **Intuitive navigation** with sidebar
- ✅ **Form validation** and error handling
- ✅ **Loading states** and user feedback
- ✅ **Professional UI** with Tailwind CSS

### **Data Management**
- ✅ **User authentication** integration
- ✅ **Row Level Security** for data privacy
- ✅ **Image storage** with user isolation
- ✅ **Database utilities** for development

## **🚀 Next Steps (Phase 2)**

Once you've tested the wardrobe management system:

1. **Weather Integration** - Connect OpenWeatherMap API
2. **Smart Outfit Generation** - Use real wardrobe data
3. **Analytics Dashboard** - Track wardrobe utilization
4. **Advanced Features** - AI-powered recommendations

## **🐛 Troubleshooting**

### **Common Issues:**

1. **"Table doesn't exist" errors:**
   - Run the SQL commands in Supabase dashboard
   - Check the database setup tool in `/settings`

2. **Image upload fails:**
   - Verify storage bucket exists and is public
   - Check RLS policies for storage
   - Ensure proper environment variables

3. **Authentication issues:**
   - Verify Supabase auth is properly configured
   - Check environment variables
   - Clear browser storage and try again

### **Need Help?**

- Check the **Database Setup** component in `/settings`
- Review **browser console** for error messages
- Verify **Supabase dashboard** configuration
- Check **environment variables** are loaded

## **🎯 Success Metrics**

You'll know Phase 1 is working when:
- ✅ Users can sign up and log in
- ✅ Users can add clothing items with photos
- ✅ Users can view their wardrobe in different layouts
- ✅ Users can search and filter their items
- ✅ Images are properly stored and displayed
- ✅ Data is properly isolated between users

---

**🎉 Congratulations!** You've built a solid foundation for StyleWise. The wardrobe management system is now ready for users to start building their digital closets!
