// components/ProtectedRoute.jsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function ProtectedRoute({ 
  role, 
  children, 
  redirectTo = '/login' 
}) {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Safely get and parse user data
    const userString = localStorage.getItem('user');
    
    if (!userString) {
      router.push(redirectTo);
      return;
    }

    let user;
    try {
      user = JSON.parse(userString);
      
      // If user doesn't exist or is invalid
      if (!user || typeof user !== 'object' || !user.role) {
        throw new Error('Invalid user data');
      }

      // Check role authorization
      if (role && user.role !== role) {
        const redirectPath = user.role === 'ADMIN' 
          ? '/admin/dashboard' 
          : '/user/dashboard';
        router.push(redirectPath);
        return;
      }

    } catch (error) {
      console.error('Authentication error:', error);
      // Clear invalid user data and redirect
      localStorage.removeItem('user');
      router.push(redirectTo);
    } finally {
      setIsCheckingAuth(false);
    }
  }, [role, router, redirectTo]);

  if (isCheckingAuth) {
    return <div>Loading...</div>; // Replace with your loading component
  }

  return <>{children}</>;
}