// import Link from 'next/link';
// import { useRouter } from 'next/router';
// import { useEffect, useState } from 'react';
// import styles from './Navbar.module.css';

// export default function Navbar({ onLoginClick }) {
//   const router = useRouter();
//   const [isLoggedIn, setIsLoggedIn] = useState(false);

//   useEffect(() => {
//     // Check if user is logged in when component mounts
//     const user = JSON.parse(localStorage.getItem('user'));
//     setIsLoggedIn(!!user);
//   }, []);

//   const handleLogout = () => {
//     // Remove user from localStorage
//     localStorage.removeItem('user');
//     // Update state to reflect logout
//     setIsLoggedIn(false);
//     // Redirect to home page
//     router.push('/');
//   };

//   return (
//     <nav className={styles.navbar}>
//       <div className={styles.logo}>
//         <Link href="/">Mohammadi Milk Shop</Link>
//       </div>
//       <div className={styles.navLinks}>
//         <Link href="/">Home</Link>
//         {isLoggedIn ? (
//           <button onClick={handleLogout} className={styles.logoutButton}>
//             Logout
//           </button>
//         ) : (
//           <button onClick={onLoginClick}>Login</button>
//         )}
//       </div>
//     </nav>
//   );
// }



// import Link from 'next/link';
// import { useRouter } from 'next/router';
// import { useEffect, useState } from 'react';
// import styles from './Navbar.module.css';

// export default function Navbar({ onLoginClick }) {
//   const router = useRouter();
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);

//   useEffect(() => {
//     // Check if user is logged in when component mounts
//     const user = localStorage.getItem('user');
//     setIsLoggedIn(!!user);
//   }, []);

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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Check if user is logged in when component mounts or route changes
    const checkAuth = () => {
      const user = localStorage.getItem('user');
      setIsLoggedIn(!!user);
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
    // Close mobile menu
    setMenuOpen(false);
    // Redirect to home page
    router.push('/');
  };

  return (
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
        <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
        {isLoggedIn ? (
          <button onClick={handleLogout} className={styles.logoutButton}>
            Logout
          </button>
        ) : (
          <button onClick={() => { onLoginClick(); setMenuOpen(false); }} className={styles.loginButton}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
}