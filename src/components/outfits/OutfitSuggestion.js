import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const OutfitSuggestion = ({ userId }) => {
  const [outfit, setOutfit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [items, setItems] = useState({});

  useEffect(() => {
    generateTodaysOutfit();
  }, [userId]);

  const generateTodaysOutfit = async (occasion = 'casual') => {
    setLoading(true);
    try {
      // Get current weather - this would need an actual weather API integration
      const weatherData = {
        temperature: 72,
        condition: 'sunny',
        location: 'New York, NY'
      };
      setWeather(weatherData);

      // For demo purposes, we'll create a mock outfit
      const mockOutfit = {
        id: 'mock-outfit-1',
        items: {
          top: 'item-1',
          bottom: 'item-2',
          shoes: 'item-3'
        },
        style: 'casual',
        dominantColors: ['blue', 'white'],
        confidence: 0.85,
        reasoning: 'A comfortable casual outfit suitable for today\'s weather.'
      };

      setOutfit(mockOutfit);
      
      // Mock item details
      setItems({
        'item-1': {
          id: 'item-1',
          name: 'Blue Cotton T-Shirt',
          category: 'top',
          colors: ['blue'],
          image_url: '/placeholder-tshirt.jpg'
        },
        'item-2': {
          id: 'item-2',
          name: 'Dark Jeans',
          category: 'bottom',
          colors: ['blue'],
          image_url: '/placeholder-jeans.jpg'
        },
        'item-3': {
          id: 'item-3',
          name: 'White Sneakers',
          category: 'shoes',
          colors: ['white'],
          image_url: '/placeholder-sneakers.jpg'
        }
      });

    } catch (error) {
      console.error('Error generating outfit:', error);
    } finally {
      setLoading(false);
    }
  };

  const provideFeedback = async (feedbackType) => {
    if (!outfit?.id) return;

    try {
      // Mock feedback API call
      console.log('Feedback provided:', feedbackType, 'for outfit:', outfit.id);
      showToast(`Thanks for your feedback! We're learning your style.`);
    } catch (error) {
      console.error('Error providing feedback:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      {weather && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm opacity-90">{weather.location}</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{Math.round(weather.temperature)}°F</div>
              <div className="text-sm opacity-90 capitalize">{weather.condition}</div>
            </div>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Today's Outfit</h2>
          <button
            onClick={() => generateTodaysOutfit()}
            className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            disabled={loading}
          >
            <span>Refresh</span>
          </button>
        </div>

        {outfit && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {Object.entries(outfit.items).map(([category, itemId]) => {
                const item = items[itemId];
                if (!item) return null;

                return (
                  <div key={category} className="text-center">
                    <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2">
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        [Image Placeholder]
                      </div>
                    </div>
                    <div className="text-sm">
                      <div className="font-medium capitalize text-gray-700">{category}</div>
                      <div className="text-gray-500 truncate">{item.name}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {outfit.reasoning && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Why this combination?</h3>
                <p className="text-sm text-gray-600">{outfit.reasoning}</p>
                <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                  <span>Style: {outfit.style}</span>
                  <span>Colors: {outfit.dominantColors?.join(', ')}</span>
                  <span>Confidence: {Math.round((outfit.confidence || 0) * 100)}%</span>
                </div>
              </div>
            )}

            <div className="flex justify-center space-x-4">
              <button
                onClick={() => provideFeedback('dislike')}
                className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <span>Not my style</span>
              </button>
              
              <button
                onClick={() => provideFeedback('like')}
                className="flex items-center space-x-2 px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              >
                <span>I like it</span>
              </button>
              
              <button
                onClick={() => provideFeedback('love')}
                className="flex items-center space-x-2 px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <span>Love it!</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Utility function for toast notifications
const showToast = (message) => {
  // Simple toast implementation - could use a library like react-hot-toast
  const toast = document.createElement('div');
  toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg z-50';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
};

export default OutfitSuggestion;
