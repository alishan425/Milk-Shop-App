// import Link from 'next/link';
// import styles from './Navbar.module.css';

// export default function Navbar({ onLoginClick }) {
//   return (
//     <nav className={styles.navbar}>
//       <div className={styles.logo}>
//         <Link href="/">Mohammadi Milk Shop</Link>
//       </div>
//       <div className={styles.navLinks}>
//         <Link href="/">Home</Link>
//         <button onClick={onLoginClick}>Login</button>

       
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

  useEffect(() => {
    // Check if user is logged in when component mounts
    const user = JSON.parse(localStorage.getItem('user'));
    setIsLoggedIn(!!user);
  }, []);

  const handleLogout = () => {
    // Remove user from localStorage
    localStorage.removeItem('user');
    // Update state to reflect logout
    setIsLoggedIn(false);
    // Redirect to home page
    router.push('/');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <Link href="/">Mohammadi Milk Shop</Link>
      </div>
      <div className={styles.navLinks}>
        <Link href="/">Home</Link>
        {isLoggedIn ? (
          <button onClick={handleLogout} className={styles.logoutButton}>
            Logout
          </button>
        ) : (
          <button onClick={onLoginClick}>Login</button>
        )}
      </div>
    </nav>
  );
}