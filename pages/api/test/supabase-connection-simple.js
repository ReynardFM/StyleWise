import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Check if environment variables are set
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return res.status(500).json({
        success: false,
        message: 'Missing Supabase environment variables',
        error: 'NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY not configured'
      });
    }

    // Create Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // Test basic connection by making a simple query
    const { data, error } = await supabase
      .from('clothing_items')
      .select('count')
      .limit(1);

    if (error) {
      // Check if it's a table doesn't exist error (which is expected if tables aren't set up yet)
      if (error.code === 'PGRST116') {
        return res.status(200).json({
          success: true,
          message: 'Successfully connected to Supabase (tables not yet created)',
          connection: 'Connected',
          database: 'Connected',
          tables: 'Not created yet',
          recommendation: 'Run the database setup to create required tables'
        });
      }
      
      // Other database errors
      throw error;
    }

    // Success - we can connect and query the database
    return res.status(200).json({
      success: true,
      message: 'Successfully connected to Supabase with full access',
      connection: 'Connected',
      database: 'Connected',
      tables: 'Accessible',
      recommendation: 'Database is ready to use'
    });

  } catch (error) {
    console.error('Supabase connection test error:', error);
    
    // Provide more specific error information
    let errorMessage = error.message;
    let recommendation = 'Check your Supabase configuration and network connection';
    
    if (error.message.includes('fetch')) {
      errorMessage = 'Network connection failed - check your internet connection and Supabase URL';
      recommendation = 'Verify NEXT_PUBLIC_SUPABASE_URL is correct and accessible';
    } else if (error.message.includes('Invalid API key')) {
      errorMessage = 'Invalid API key - check your Supabase anon key';
      recommendation = 'Verify NEXT_PUBLIC_SUPABASE_ANON_KEY is correct';
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to connect to Supabase',
      error: errorMessage,
      connection: 'Failed',
      database: 'Failed',
      recommendation: recommendation
    });
  }
}
