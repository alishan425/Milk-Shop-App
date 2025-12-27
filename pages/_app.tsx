// import "@/styles/globals.css";
// import type { AppProps } from "next/app";

// export default function App({ Component, pageProps }: AppProps) {
//   return <Component {...pageProps} />;
// }



// pages/_app.tsx

// import '@/styles/globals.css'; // Global CSS
// import type { AppProps } from 'next/app';
// import { ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css'; // Toastify CSS

// function MyApp({ Component, pageProps }: AppProps) {
//   return (
//     <>
//       <Component {...pageProps} />
//       <ToastContainer 
//         position="top-right"
//         autoClose={5000}
//         hideProgressBar={false}
//         newestOnTop={false}
//         closeOnClick
//         rtl={false}
//         pauseOnFocusLoss
//         draggable
//         pauseOnHover
//       />
//     </>
//   );
// }

// export default MyApp;




import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import AuthModal from '../components/Auth/AuthModal';

function MyApp({ Component, pageProps, router }: AppProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authType, setAuthType] = useState<'login' | 'signup'>('login');

  // Pages where navbar should NOT appear (if any)
  const noNavbarRoutes: string[] = [];
  
  // Check if current route should hide navbar
  const shouldShowNavbar = !noNavbarRoutes.includes(router.pathname);

  return (
    <>
      {/* Global Navbar - appears on all pages */}
      {shouldShowNavbar && (
        <Navbar 
          onLoginClick={() => {
            setAuthType('login');
            setShowAuthModal(true);
          }}
        />
      )}

      {/* Page Content */}
      <Component {...pageProps} />

      {/* Global Auth Modal */}
      {showAuthModal && (
        <AuthModal
          type={authType}
          onClose={() => setShowAuthModal(false)}
          onSwitchType={() => setAuthType(authType === 'login' ? 'signup' : 'login')}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}

export default MyApp;