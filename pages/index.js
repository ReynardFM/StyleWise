import Head from "next/head";
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import OutfitSuggestion from '../src/components/outfits/OutfitSuggestion';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Home() {
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');



  // Check for user session and test connection
  useEffect(() => {
    const testConnection = async () => {
      try {
        // Test connection using our API endpoint
        const response = await fetch('/api/test/supabase-connection');
        const data = await response.json();
        console.log('Supabase connection test:', data);
        
        // Get session
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user);
      } catch (error) {
        console.error('Error testing connection:', error);
      }
    };

    testConnection();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user);
    });

    return () => subscription?.unsubscribe();
  }, []);

  return (
    <>
      <Head>
        <title>StyleWise - Your AI Wardrobe Assistant</title>
        <meta name="description" content="Get personalized outfit recommendations based on your wardrobe, weather, and style preferences" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-2xl font-bold text-purple-600">StyleWise</h1>
              </div>
              <div className="flex items-center">
                {user ? (
                  <button
                    onClick={() => supabase.auth.signOut()}
                    className="ml-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-purple-600 bg-purple-50 hover:bg-purple-100"
                  >
                    Sign In / Sign Up
                  </button>
                )}
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {user ? (
            // Authenticated view
            <div className="px-4 py-6 sm:px-0">
              <OutfitSuggestion userId={user.id} />
            </div>
          ) : (
            // Landing page
            <div className="text-center px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
                Your AI Wardrobe Assistant
              </h2>
              <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                Get personalized outfit recommendations based on your wardrobe, the weather, and your style preferences.
              </p>
              <div className="mt-10">
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 md:py-4 md:text-lg md:px-10"
                >
                  Get Started
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Authentication Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="relative bg-white rounded-lg shadow-xl p-8 max-w-md w-full m-4">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {formData.email ? (isSignUp ? 'Create Account' : 'Welcome Back') : 'Welcome to StyleWise'}
              </h2>
              <p className="text-gray-600">
                {formData.email ? 'Complete your details below' : 'Enter your email to get started'}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setError('');

              if (!formData.email || !formData.password) {
                setError('Please fill in all fields');
                return;
              }

              if (isSignUp && formData.password !== formData.confirmPassword) {
                setError('Passwords do not match');
                return;
              }

              try {
                if (isSignUp) {
                  const { data, error: signUpError } = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password
                  });
                  
                  if (signUpError) throw signUpError;
                  
                  setError('Please check your email to confirm your account');
                } else {
                  const { data, error: signInError } = await supabase.auth.signInWithPassword({
                    email: formData.email,
                    password: formData.password
                  });
                  
                  if (signInError) throw signInError;
                }
                
                setIsSignUp(false);
              } catch (error) {
                setError(error.message);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 rounded-md border-2 border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 outline-none"
                  />
                </div>

                {formData.email && (
                  <>
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <input
                        type="password"
                        id="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 rounded-md border-2 border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 outline-none"
                      />
                    </div>

                    {isSignUp && (
                      <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                          Confirm Password
                        </label>
                        <input
                          type="password"
                          id="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 rounded-md border-2 border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 outline-none"
                        />
                      </div>
                    )}
                  </>
                )}

                <div className="flex flex-col space-y-2">
                  <button
                    type="submit"
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                  >
                    {formData.email ? (isSignUp ? 'Create Account' : 'Sign In') : 'Continue with Email'}
                  </button>

                  {formData.email && !isSignUp && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
                            redirectTo: window.location.origin + '/auth/reset-password'
                          });
                          if (error) throw error;
                          setError('Password reset link sent to your email');
                        } catch (error) {
                          setError(error.message);
                        }
                      }}
                      className="text-sm text-gray-600 hover:text-gray-500"
                    >
                      Forgot your password?
                    </button>
                  )}

                  {formData.email && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, email: '' })}
                      className="text-sm text-purple-600 hover:text-purple-500"
                    >
                      Use a different email
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="mt-4 text-center">
              {formData.email && (
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-sm text-gray-600 hover:text-gray-500"
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setShowModal(false);
                setFormData({ email: '', password: '', confirmPassword: '' });
                setError('');
                setIsSignUp(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-500"
            >
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
