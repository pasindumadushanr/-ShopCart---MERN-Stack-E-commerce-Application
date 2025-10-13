import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const GoogleOAuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { checkAuth } = useAuth();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      const error = searchParams.get('error');

      if (error) {
        let errorMessage = 'Google login failed';
        
        switch (error) {
          case 'oauth_failed':
            errorMessage = 'Google OAuth authentication failed';
            break;
          case 'oauth_error':
            errorMessage = 'An error occurred during Google login';
            break;
          default:
            errorMessage = 'Google login failed';
        }
        
        toast.error(errorMessage);
        navigate('/login');
        return;
      }

      // Extract token from cookies and store in localStorage for Google OAuth users
      console.log('OAuth Callback: Extracting token from cookies...');
      console.log('All cookies:', document.cookie);
      
      // Better cookie extraction
      const getCookieValue = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
      };
      
      const token = getCookieValue('token');
      console.log('Extracted token:', token ? `${token.slice(0, 20)}...` : 'NOT FOUND');
      
      if (token) {
        console.log('OAuth Callback: Storing token in localStorage');
        localStorage.setItem('token', token);
        console.log('OAuth Callback: Token stored successfully');
      } else {
        console.error('OAuth Callback: No token found in cookies!');
        console.log('Available cookies:', document.cookie.split(';').map(c => c.trim()));
      }

      // Add a small delay to ensure cookies are set and localStorage is updated
      setTimeout(async () => {
        try {
          console.log('OAuth Callback: Starting authentication check...');
          const user = await checkAuth();
          console.log('OAuth Callback: Authentication check result:', user);
          
          if (user) {
            console.log('OAuth Callback: User authenticated successfully, showing success message');
            toast.success('Successfully logged in with Google!');
            
            // Add another small delay to ensure state is fully updated before navigation
            setTimeout(() => {
              console.log('OAuth Callback: Navigating to home page');
              navigate('/');
            }, 500);
          } else {
            console.error('OAuth Callback: No user returned from checkAuth');
            toast.error('Failed to complete Google login');
            navigate('/login');
          }
        } catch (err) {
          console.error('OAuth callback error:', err);
          toast.error('Failed to complete Google login');
          navigate('/login');
        }
      }, 1000); // 1 second delay
    };

    handleOAuthCallback();
  }, [searchParams, navigate, checkAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Completing Google Sign In...
        </h2>
        <p className="text-gray-600">
          Please wait while we log you in.
        </p>
      </div>
    </div>
  );
};

export default GoogleOAuthCallback;