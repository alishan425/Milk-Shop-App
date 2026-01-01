


// import Link from 'next/link';
// import { useRouter } from 'next/router';
// import { useEffect, useState } from 'react';
// import styles from './Navbar.module.css';

// export default function Navbar({ onLoginClick }) {
//   const router = useRouter();
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);

//   useEffect(() => {
//     // Check if user is logged in when component mounts or route changes
//     const checkAuth = () => {
//       const user = localStorage.getItem('user');
//       setIsLoggedIn(!!user);
//     };

//     checkAuth();

//     // Listen for route changes
//     router.events?.on('routeChangeComplete', checkAuth);

//     return () => {
//       router.events?.off('routeChangeComplete', checkAuth);
//     };
//   }, [router]);

//   const handleLogout = () => {
//     // Remove user from localStorage
//     localStorage.removeItem('user');
//     localStorage.removeItem('token');
//     // Update state to reflect logout
//     setIsLoggedIn(false);
//     // Close mobile menu
//     setMenuOpen(false);
//     // Redirect to home page
//     router.push('/');
//   };

//   return (
//     <nav className={styles.navbar}>
//       <div className={styles.logo}>
//         <Link href="/">Mohammadi Milk Shop</Link>
//       </div>

//       {/* Hamburger Menu Button */}
//       <button 
//         className={styles.hamburger}
//         onClick={() => setMenuOpen(!menuOpen)}
//         aria-label="Toggle menu"
//       >
//         <span className={menuOpen ? styles.open : ''}></span>
//         <span className={menuOpen ? styles.open : ''}></span>
//         <span className={menuOpen ? styles.open : ''}></span>
//       </button>

//       {/* Navigation Links */}
//       <div className={`${styles.navLinks} ${menuOpen ? styles.active : ''}`}>
//         <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
//         {isLoggedIn ? (
//           <button onClick={handleLogout} className={styles.logoutButton}>
//             Logout
//           </button>
//         ) : (
//           <button onClick={() => { onLoginClick(); setMenuOpen(false); }} className={styles.loginButton}>
//             Login
//           </button>
//         )}
//       </div>
//     </nav>
//   );
// }




import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';

export default function Navbar({ onLoginClick }) {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Check if user is logged in when component mounts or route changes
    const checkAuth = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          setUser(userData);
          setIsLoggedIn(true);
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setIsLoggedIn(false);
          setUser(null);
        }
      } else {
        setIsLoggedIn(false);
        setUser(null);
      }
    };

    checkAuth();

    // Listen for route changes
    router.events?.on('routeChangeComplete', checkAuth);

    return () => {
      router.events?.off('routeChangeComplete', checkAuth);
    };
  }, [router]);

  const handleLogout = () => {
    // Remove user from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    // Update state to reflect logout
    setIsLoggedIn(false);
    setUser(null);
    // Close mobile menu
    setMenuOpen(false);
    // Redirect to home page
    router.push('/');
  };

  // Close mobile menu when clicking a link
  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  // Get current route to highlight active link
  const isActive = (path) => {
    return router.pathname === path;
  };

  // Fix: Use case-insensitive role check
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  return (
    <>
      <nav className={styles.navbar}>
        <div className={styles.logo}>
          <Link href="/">Mohammadi Milk Shop</Link>
        </div>

        {/* Hamburger Menu Button */}
        <button 
          className={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={menuOpen ? styles.open : ''}></span>
          <span className={menuOpen ? styles.open : ''}></span>
          <span className={menuOpen ? styles.open : ''}></span>
        </button>

        {/* Navigation Links */}
        <div className={`${styles.navLinks} ${menuOpen ? styles.active : ''}`}>
          <Link 
            href="/" 
            onClick={handleLinkClick}
            className={`${styles.navLink} ${isActive('/') ? styles.activeLink : ''}`}
          >
            Home
          </Link>
          
          {isLoggedIn && isAdmin ? (
            <>
              {/* Admin Navigation Links */}
              <Link 
                href="/admin/customers" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/customers') ? styles.activeLink : ''}`}
              >
                Customers
              </Link>
              <Link 
                href="/admin/milk-prices" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/milk-prices') ? styles.activeLink : ''}`}
              >
                Milk Price
              </Link>
              <Link 
                href="/admin/billing" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/billing') ? styles.activeLink : ''}`}
              >
                Billing
              </Link>
              <Link 
                href="/admin/MilkTrackingSystem" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/MilkTrackingSystem') ? styles.activeLink : ''}`}
              >
                Daily Attendance
              </Link>
              <Link 
                href="/admin/reports" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/reports') ? styles.activeLink : ''}`}
              >
                Single Report
              </Link>
<Link 
  href="/admin/additional-items" 
  onClick={handleLinkClick}
  className={`${styles.navLink} ${isActive('/admin/additional-items') ? styles.activeLink : ''}`}
>
  Additional Items
</Link>

              <Link 
                href="/admin/batch-report" 
                onClick={handleLinkClick}
                className={`${styles.navLink} ${isActive('/admin/batch-report') ? styles.activeLink : ''}`}
              >
                Batch Report
              </Link>
              
              {/* REMOVED User Info & Only Logout button remains */}
              <button onClick={handleLogout} className={styles.logoutButton}>
                Logout
              </button>
            </>
          ) : isLoggedIn ? (
            <>
              {/* Regular User - Only Logout button */}
              <button onClick={handleLogout} className={styles.logoutButton}>
                Logout
              </button>
            </>
          ) : (
            // Not logged in - show only Login button
            <button onClick={() => { onLoginClick(); handleLinkClick(); }} className={styles.loginButton}>
              Login
            </button>
          )}
        </div>
      </nav>
      {/* Spacer div to push content below fixed navbar */}
      <div className={styles.navbarSpacer}></div>
    </>
  );
}