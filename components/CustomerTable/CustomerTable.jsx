// import { motion, AnimatePresence } from 'framer-motion';
// import { useState } from 'react';
// import styles from './CustomerTable.module.css';
// import ConfirmationModal from '../ConfirmationModal/ConfirmationModal';

// export default function CustomerTable({ customers, onEdit, onDelete, isLoading }) {
//   const [showConfirm, setShowConfirm] = useState(false);
//   const [customerToDelete, setCustomerToDelete] = useState(null);
//   const [deletingId, setDeletingId] = useState(null);

//   const handleDeleteClick = (id) => {
//     setCustomerToDelete(id);
//     setShowConfirm(true);
//   };

//   const handleConfirmDelete = async () => {
//     try {
//       setDeletingId(customerToDelete);
//       await onDelete(customerToDelete);
// const event = new Event('refreshCustomers');
// window.dispatchEvent(event);
//       setShowConfirm(false);
//     } finally {
//       setDeletingId(null);
//       setCustomerToDelete(null);
//     }
//   };

//   return (
//     <div className={styles.tableContainer}>
//       {/* Confirmation Modal */}
//       <AnimatePresence>
//         {showConfirm && (
//           <ConfirmationModal
//             isOpen={showConfirm}
//             onConfirm={handleConfirmDelete}
//             onCancel={() => {
//               setShowConfirm(false);
//               setCustomerToDelete(null);
//             }}
//             message="Are you sure you want to delete this customer? This action cannot be undone."
//           />
//         )}
//       </AnimatePresence>

//       {/* Table Content */}
//       {customers.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className={styles.emptyState}
//         >
//           {isLoading ? 'Loading customers...' : 'No customers found'}
//         </motion.div>
//       ) : (
//         <table className={styles.table}>
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Contact</th>
//               <th>House No</th>
//               <th>Block</th>
//               <th>Milk Type</th>
//               <th>Shift</th>
//               <th>Litres</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {customers.map((customer) => (
//               <motion.tr
//                 key={customer.id}
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//               >
//                 <td>{customer.name || 'N/A'}</td>
//                 <td>{customer.contact || 'N/A'}</td>
//                 <td>{customer.houseNo || 'N/A'}</td>
//                 <td>{customer.block || 'N/A'}</td>
//                 <td>{customer.milkType || 'N/A'}</td>
//                 <td>{customer.shift || 'N/A'}</td>
//                 <td>{customer.litres || 'N/A'}</td>
//                 <td className={styles.actions}>
//                   <motion.button
//                     whileHover={{ scale: 1.05 }}
//                     whileTap={{ scale: 0.95 }}
//                     className={styles.editButton}
//                     onClick={() => onEdit(customer)}
//                     disabled={isLoading || deletingId === customer.id}
//                   >
//                     Edit
//                   </motion.button>
//                   <motion.button
//                     whileHover={{ scale: 1.05 }}
//                     whileTap={{ scale: 0.95 }}
//                     className={styles.deleteButton}
//                     onClick={() => handleDeleteClick(customer.id)}
//                     disabled={isLoading || deletingId === customer.id}
//                   >
//                     {deletingId === customer.id ? 'Deleting...' : 'Delete'}
//                   </motion.button>
//                 </td>
//               </motion.tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// }



import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import styles from './CustomerTable.module.css';
import ConfirmationModal from '../ConfirmationModal/ConfirmationModal';

export default function CustomerTable({ customers, onEdit, onDelete, isLoading }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleDeleteClick = (id) => {
    setCustomerToDelete(id);
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setDeletingId(customerToDelete);
      await onDelete(customerToDelete);
      const event = new Event('refreshCustomers');
      window.dispatchEvent(event);
      setShowConfirm(false);
    } finally {
      setDeletingId(null);
      setCustomerToDelete(null);
    }
  };

  // Mobile Card Component
  const MobileCustomerCard = ({ customer }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={styles.customerCard}
    >
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{customer.name || 'N/A'}</h3>
        <span className={`${styles.statusBadge} ${customer.isActive ? styles.active : styles.inactive}`}>
          {customer.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      
      <div className={styles.cardInfo}>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>Contact:</span>
          <span className={styles.cardValue}>{customer.contact || 'N/A'}</span>
        </div>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>House No:</span>
          <span className={styles.cardValue}>{customer.houseNo || 'N/A'}</span>
        </div>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>Block:</span>
          <span className={styles.cardValue}>{customer.block || 'N/A'}</span>
        </div>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>Milk Type:</span>
          <span className={styles.cardValue}>{customer.milkType || 'N/A'}</span>
        </div>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>Shift:</span>
          <span className={styles.cardValue}>{customer.shift || 'N/A'}</span>
        </div>
        <div className={styles.cardInfoItem}>
          <span className={styles.cardLabel}>Litres:</span>
          <span className={styles.cardValue}>{customer.litres || 'N/A'}</span>
        </div>
      </div>
      
      <div className={styles.cardActions}>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={styles.editButton}
          onClick={() => onEdit(customer)}
          disabled={isLoading || deletingId === customer.id}
        >
          Edit
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={styles.deleteButton}
          onClick={() => handleDeleteClick(customer.id)}
          disabled={isLoading || deletingId === customer.id}
        >
          {deletingId === customer.id ? 'Deleting...' : 'Delete'}
        </motion.button>
      </div>
    </motion.div>
  );

  return (
    <div className={styles.tableContainer}>
      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <ConfirmationModal
            isOpen={showConfirm}
            onConfirm={handleConfirmDelete}
            onCancel={() => {
              setShowConfirm(false);
              setCustomerToDelete(null);
            }}
            message="Are you sure you want to delete this customer? This action cannot be undone."
          />
        )}
      </AnimatePresence>

      {/* Empty State */}
      {customers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={styles.emptyState}
        >
          {isLoading ? 'Loading customers...' : 'No customers found'}
        </motion.div>
      ) : (
        <>
          {/* Desktop Table View */}
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>House No</th>
                <th>Block</th>
                <th>Milk Type</th>
                <th>Shift</th>
                <th>Litres</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <motion.tr
                  key={customer.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td>{customer.name || 'N/A'}</td>
                  <td>{customer.contact || 'N/A'}</td>
                  <td>{customer.houseNo || 'N/A'}</td>
                  <td>{customer.block || 'N/A'}</td>
                  <td>{customer.milkType || 'N/A'}</td>
                  <td>{customer.shift || 'N/A'}</td>
                  <td>{customer.litres || 'N/A'}</td>
                  <td className={styles.actions}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={styles.editButton}
                      onClick={() => onEdit(customer)}
                      disabled={isLoading || deletingId === customer.id}
                    >
                      Edit
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={styles.deleteButton}
                      onClick={() => handleDeleteClick(customer.id)}
                      disabled={isLoading || deletingId === customer.id}
                    >
                      {deletingId === customer.id ? 'Deleting...' : 'Delete'}
                    </motion.button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {/* Mobile Card View */}
          <div className={styles.mobileCard}>
            {customers.map((customer) => (
              <MobileCustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}