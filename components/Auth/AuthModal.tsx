import { motion, AnimatePresence } from 'framer-motion';
import AuthForm from './AuthForm';
import styles from '../../styles/Auth.module.css';

interface AuthModalProps {
  type: 'login' | 'signup';
  onClose: () => void;
  onSwitchType: () => void;
}

export default function AuthModal({ type, onClose, onSwitchType }: AuthModalProps) {
  return (
    <AnimatePresence>
      <motion.div
        className={styles.modalOverlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className={styles.modalContent}
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <AuthForm 
            isLogin={type === 'login'}
            onClose={onClose}
            onSwitchType={onSwitchType}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}