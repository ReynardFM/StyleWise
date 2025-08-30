import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    console.log('Setting up database...');

    // Check if tables exist
    const tables = ['clothing_items', 'outfit_combinations', 'user_preferences'];
    const tableStatus = {};

    for (const table of tables) {
      try {
        const { error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        tableStatus[table] = !error;
      } catch (err) {
        tableStatus[table] = false;
      }
    }

    console.log('Current table status:', tableStatus);

    // Return the current status
    return res.status(200).json({
      success: true,
      message: 'Database setup check completed',
      tableStatus,
      nextSteps: [
        'Run the SQL commands in your Supabase dashboard to create missing tables',
        'Create a storage bucket named "clothing-images" for image uploads',
        'Set up Row Level Security (RLS) policies for the tables'
      ],
      sqlCommands: {
        clothing_items: `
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

-- Create policy for users to see only their own items
CREATE POLICY "Users can view own clothing items" ON clothing_items
  FOR SELECT USING (auth.uid() = user_id);

-- Create policy for users to insert their own items
CREATE POLICY "Users can insert own clothing items" ON clothing_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update their own items
CREATE POLICY "Users can update own clothing items" ON clothing_items
  FOR UPDATE USING (auth.uid() = user_id);

-- Create policy for users to delete their own items
CREATE POLICY "Users can delete own clothing items" ON clothing_items
  FOR DELETE USING (auth.uid() = user_id);
        `,
        outfit_combinations: `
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

-- Create policy for users to see only their own outfits
CREATE POLICY "Users can view own outfits" ON outfit_combinations
  FOR SELECT USING (auth.uid() = user_id);

-- Create policy for users to insert their own outfits
CREATE POLICY "Users can insert own outfits" ON outfit_combinations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update their own outfits
CREATE POLICY "Users can update own outfits" ON outfit_combinations
  FOR UPDATE USING (auth.uid() = user_id);

-- Create policy for users to delete their own outfits
CREATE POLICY "Users can delete own outfits" ON outfit_combinations
  FOR DELETE USING (auth.uid() = user_id);
        `,
        user_preferences: `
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

-- Create policy for users to see only their own preferences
CREATE POLICY "Users can view own preferences" ON user_preferences
  FOR SELECT USING (auth.uid() = user_id);

-- Create policy for users to insert their own preferences
CREATE POLICY "Users can insert own preferences" ON user_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update their own preferences
CREATE POLICY "Users can update own preferences" ON user_preferences
  FOR UPDATE USING (auth.uid() = user_id);

-- Create policy for users to delete their own preferences
CREATE POLICY "Users can delete own preferences" ON user_preferences
  FOR DELETE USING (auth.uid() = user_id);
        `
      }
    });

  } catch (error) {
    console.error('Database setup error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking database setup',
      error: error.message
    });
  }
}
