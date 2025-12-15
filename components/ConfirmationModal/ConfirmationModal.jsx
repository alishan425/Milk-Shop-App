import { motion } from 'framer-motion';
import styles from './ConfirmationModal.module.css';

export default function ConfirmationModal({ 
  isOpen, 
  onConfirm, 
  onCancel, 
  message 
}) {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={styles.modalOverlay}
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        className={styles.modalContent}
      >
        <h3>Confirm Deletion</h3>
        <p>{message}</p>
        <div className={styles.buttonGroup}>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={styles.cancelButton}
            onClick={onCancel}
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={styles.confirmButton}
            onClick={onConfirm}
          >
            Confirm Delete
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}