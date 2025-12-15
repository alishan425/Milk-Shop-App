import { useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import styles from '../styles/Home.module.css';
import AuthModal from '../components/Auth/AuthModal';






export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);
 const [authType, setAuthType] = useState<'login' | 'signup'>('login');

  return (
    <div className={styles.container}>
      {/* Animated Milk Background */}
      <video 
        autoPlay 
        loop 
        muted 
        className={styles.videoBg}
      >
        <source src="/images/milk-bg.mp4" type="video/mp4" />
      </video>

      {/* Navbar */}
      <Navbar 
        onLoginClick={() => {
          setAuthType('login');
          setShowAuthModal(true);
        }}
      />

      {/* Main Content */}
      <main className={styles.main}>
        <h1 className={styles.title}>Fresh Milk Delivered Daily</h1>
        <p className={styles.subtitle}>Pure, organic milk straight from local farms</p>
      </main>

{showAuthModal && (
  <AuthModal
    type={authType}
    onClose={() => setShowAuthModal(false)}
    onSwitchType={() => setAuthType(authType === 'login' ? 'signup' : 'login')}
  />
)}
     
    </div>
  );
}