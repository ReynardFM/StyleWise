import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/common/Layout';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';

const Home = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [recentOutfits, setRecentOutfits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If not authenticated and auth check is complete, redirect to landing
    if (!authLoading && !user) {
      router.push('/landing');
      return;
    }

    const fetchRecentOutfits = async () => {
      try {
        const { data, error } = await supabase
          .from('outfit_combinations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (error) throw error;
        setRecentOutfits(data || []);
      } catch (error) {
        console.error('Error fetching recent outfits:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchRecentOutfits();
    }
  }, [user, authLoading, router]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading StyleWise...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.email}
        </h1>
        <p className="mt-2 text-gray-600">
          Your AI-powered wardrobe assistant is ready to help you look your best.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-2">
            <a
              href="/wardrobe/add"
              className="block px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg"
            >
              Add New Item
            </a>
            <a
              href="/outfits/generate"
              className="block px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg"
            >
              Generate Outfit
            </a>
            <a
              href="/analytics"
              className="block px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg"
            >
              View Analytics
            </a>
          </div>
        </div>

        {/* Weather Widget (placeholder) */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Today's Weather
          </h2>
          <p className="text-gray-600">Weather widget coming soon...</p>
        </div>

        {/* Recent Outfits */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Outfits
          </h2>
          {loading ? (
            <p className="text-gray-600">Loading...</p>
          ) : recentOutfits.length > 0 ? (
            <div className="space-y-2">
              {recentOutfits.map((outfit) => (
                <div
                  key={outfit.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg"
                >
                  <span className="text-sm text-gray-600">
                    {new Date(outfit.created_at).toLocaleDateString()}
                  </span>
                  <span className="text-sm text-gray-400">
                    {outfit.occasion || 'Casual'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No recent outfits</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Wrap the page with the Layout component
Home.getLayout = function getLayout(page) {
  return <Layout>{page}</Layout>;
};

export default Home;
