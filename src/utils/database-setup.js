import { supabase } from '../services/supabase';

// Database setup utility for creating tables and storage buckets
export const setupDatabase = async () => {
  try {
    console.log('Setting up database...');

    // Create clothing_items table
    const { error: clothingItemsError } = await supabase.rpc('create_clothing_items_table');
    if (clothingItemsError) {
      console.log('clothing_items table might already exist or error occurred:', clothingItemsError.message);
    } else {
      console.log('✅ clothing_items table created successfully');
    }

    // Create outfit_combinations table
    const { error: outfitCombinationsError } = await supabase.rpc('create_outfit_combinations_table');
    if (outfitCombinationsError) {
      console.log('outfit_combinations table might already exist or error occurred:', outfitCombinationsError.message);
    } else {
      console.log('✅ outfit_combinations table created successfully');
    }

    // Create user_preferences table
    const { error: userPreferencesError } = await supabase.rpc('create_user_preferences_table');
    if (userPreferencesError) {
      console.log('user_preferences table might already exist or error occurred:', userPreferencesError.message);
    } else {
      console.log('✅ user_preferences table created successfully');
    }

    console.log('Database setup completed!');
    return true;
  } catch (error) {
    console.error('Error setting up database:', error);
    return false;
  }
};

// Manual table creation using SQL (alternative approach)
export const createTablesManually = async () => {
  try {
    console.log('Creating tables manually...');

    // Create clothing_items table
    const { error: clothingItemsError } = await supabase
      .from('clothing_items')
      .select('*')
      .limit(1);

    if (clothingItemsError && clothingItemsError.code === '42P01') {
      // Table doesn't exist, create it
      console.log('Creating clothing_items table...');
      // Note: You'll need to run this SQL in your Supabase dashboard:
      // CREATE TABLE clothing_items (
      //   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      //   user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
      //   name TEXT NOT NULL,
      //   category TEXT NOT NULL,
      //   color TEXT,
      //   season TEXT,
      //   occasion TEXT,
      //   brand TEXT,
      //   price DECIMAL(10,2),
      //   notes TEXT,
      //   image_url TEXT,
      //   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      //   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      // );
    }

    // Create outfit_combinations table
    const { error: outfitCombinationsError } = await supabase
      .from('outfit_combinations')
      .select('*')
      .limit(1);

    if (outfitCombinationsError && outfitCombinationsError.code === '42P01') {
      console.log('Creating outfit_combinations table...');
      // Note: You'll need to run this SQL in your Supabase dashboard:
      // CREATE TABLE outfit_combinations (
      //   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      //   user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
      //   items JSONB NOT NULL,
      //   style TEXT,
      //   occasion TEXT,
      //   weather_condition TEXT,
      //   feedback TEXT,
      //   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      // );
    }

    // Create user_preferences table
    const { error: userPreferencesError } = await supabase
      .from('user_preferences')
      .select('*')
      .limit(1);

    if (userPreferencesError && userPreferencesError.code === '42P01') {
      console.log('Creating user_preferences table...');
      // Note: You'll need to run this SQL in your Supabase dashboard:
      // CREATE TABLE user_preferences (
      //   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      //   user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
      //   location TEXT,
      //   style_preferences JSONB,
      //   notification_preferences JSONB,
      //   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      //   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      // );
    }

    console.log('Manual table creation check completed!');
    return true;
  } catch (error) {
    console.error('Error checking tables:', error);
    return false;
  }
};

// Check if required tables exist
export const checkTablesExist = async () => {
  try {
    const tables = ['clothing_items', 'outfit_combinations', 'user_preferences'];
    const results = {};

    for (const table of tables) {
      try {
        const { error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        results[table] = !error;
      } catch (err) {
        results[table] = false;
      }
    }

    console.log('Table existence check:', results);
    return results;
  } catch (error) {
    console.error('Error checking table existence:', error);
    return {};
  }
};

// Initialize database with sample data (for development)
export const initializeSampleData = async (userId) => {
  try {
    console.log('Initializing sample data...');

    const sampleItems = [
      {
        user_id: userId,
        name: 'Blue Cotton T-Shirt',
        category: 'top',
        color: 'Blue',
        season: 'All Season',
        occasion: 'Casual',
        brand: 'H&M',
        price: 19.99,
        notes: 'Comfortable everyday t-shirt'
      },
      {
        user_id: userId,
        name: 'Dark Blue Jeans',
        category: 'bottom',
        color: 'Blue',
        season: 'All Season',
        occasion: 'Casual',
        brand: 'Levi\'s',
        price: 89.99,
        notes: 'Classic straight leg jeans'
      },
      {
        user_id: userId,
        name: 'White Sneakers',
        category: 'shoes',
        color: 'White',
        season: 'All Season',
        occasion: 'Casual',
        brand: 'Converse',
        price: 65.00,
        notes: 'Versatile canvas sneakers'
      }
    ];

    for (const item of sampleItems) {
      const { error } = await supabase
        .from('clothing_items')
        .insert(item);
      
      if (error) {
        console.error('Error inserting sample item:', error);
      }
    }

    console.log('✅ Sample data initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing sample data:', error);
    return false;
  }
};

// Export all functions
export default {
  setupDatabase,
  createTablesManually,
  checkTablesExist,
  initializeSampleData
};
