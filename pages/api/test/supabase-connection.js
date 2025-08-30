import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Test basic connection first
    const { data, error: connectionError } = await supabase
      .from('clothing_items')
      .select('count')
      .limit(1);

    if (connectionError) {
      // If we can't even connect to the database, that's a connection issue
      throw new Error(`Database connection failed: ${connectionError.message}`);
    }

    // Test authentication separately
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        // This is expected when no user is logged in
        return res.status(200).json({
          success: true,
          message: 'Successfully connected to Supabase (no authenticated user)',
          connection: 'Connected',
          authentication: 'No active session',
          user: null
        });
      }

      // User is authenticated
      return res.status(200).json({
        success: true,
        message: 'Successfully connected to Supabase with authenticated user',
        connection: 'Connected',
        authentication: 'Authenticated',
        user: {
          id: user.id,
          email: user.email
        }
      });

    } catch (authError) {
      // Handle auth-specific errors gracefully
      return res.status(200).json({
        success: true,
        message: 'Successfully connected to Supabase (authentication check failed)',
        connection: 'Connected',
        authentication: 'Check failed',
        user: null,
        authError: authError.message
      });
    }

  } catch (error) {
    console.error('Supabase connection test error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to connect to Supabase',
      error: error.message,
      connection: 'Failed',
      authentication: 'Unknown'
    });
  }
}
