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
//       const event = new Event('refreshCustomers');
//       window.dispatchEvent(event);
//       setShowConfirm(false);
//     } finally {
//       setDeletingId(null);
//       setCustomerToDelete(null);
//     }
//   };

//   // Mobile Card Component
//   const MobileCustomerCard = ({ customer }) => (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0 }}
//       className={styles.customerCard}
//     >
//       <div className={styles.cardHeader}>
//         <h3 className={styles.cardTitle}>{customer.name || 'N/A'}</h3>
//         <span className={`${styles.statusBadge} ${customer.isActive ? styles.active : styles.inactive}`}>
//           {customer.isActive ? 'Active' : 'Inactive'}
//         </span>
//       </div>
      
//       <div className={styles.cardInfo}>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>Contact:</span>
//           <span className={styles.cardValue}>{customer.contact || 'N/A'}</span>
//         </div>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>House No:</span>
//           <span className={styles.cardValue}>{customer.houseNo || 'N/A'}</span>
//         </div>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>Block:</span>
//           <span className={styles.cardValue}>{customer.block || 'N/A'}</span>
//         </div>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>Milk Type:</span>
//           <span className={styles.cardValue}>{customer.milkType || 'N/A'}</span>
//         </div>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>Shift:</span>
//           <span className={styles.cardValue}>{customer.shift || 'N/A'}</span>
//         </div>
//         <div className={styles.cardInfoItem}>
//           <span className={styles.cardLabel}>Litres:</span>
//           <span className={styles.cardValue}>{customer.litres || 'N/A'}</span>
//         </div>
//       </div>
      
//       <div className={styles.cardActions}>
//         <motion.button
//           whileHover={{ scale: 1.02 }}
//           whileTap={{ scale: 0.98 }}
//           className={styles.editButton}
//           onClick={() => onEdit(customer)}
//           disabled={isLoading || deletingId === customer.id}
//         >
//           Edit
//         </motion.button>
//         <motion.button
//           whileHover={{ scale: 1.02 }}
//           whileTap={{ scale: 0.98 }}
//           className={styles.deleteButton}
//           onClick={() => handleDeleteClick(customer.id)}
//           disabled={isLoading || deletingId === customer.id}
//         >
//           {deletingId === customer.id ? 'Deleting...' : 'Delete'}
//         </motion.button>
//       </div>
//     </motion.div>
//   );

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

//       {/* Empty State */}
//       {customers.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className={styles.emptyState}
//         >
//           {isLoading ? 'Loading customers...' : 'No customers found'}
//         </motion.div>
//       ) : (
//         <>
//           {/* Desktop Table View */}
//           <table className={styles.table}>
//             <thead>
//               <tr>
//                 <th>Name</th>
//                 <th>Contact</th>
//                 <th>House No</th>
//                 <th>Block</th>
//                 <th>Milk Type</th>
//                 <th>Shift</th>
//                 <th>Litres</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {customers.map((customer) => (
//                 <motion.tr
//                   key={customer.id}
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   exit={{ opacity: 0 }}
//                 >
//                   <td>{customer.name || 'N/A'}</td>
//                   <td>{customer.contact || 'N/A'}</td>
//                   <td>{customer.houseNo || 'N/A'}</td>
//                   <td>{customer.block || 'N/A'}</td>
//                   <td>{customer.milkType || 'N/A'}</td>
//                   <td>{customer.shift || 'N/A'}</td>
//                   <td>{customer.litres || 'N/A'}</td>
//                   <td className={styles.actions}>
//                     <motion.button
//                       whileHover={{ scale: 1.05 }}
//                       whileTap={{ scale: 0.95 }}
//                       className={styles.editButton}
//                       onClick={() => onEdit(customer)}
//                       disabled={isLoading || deletingId === customer.id}
//                     >
//                       Edit
//                     </motion.button>
//                     <motion.button
//                       whileHover={{ scale: 1.05 }}
//                       whileTap={{ scale: 0.95 }}
//                       className={styles.deleteButton}
//                       onClick={() => handleDeleteClick(customer.id)}
//                       disabled={isLoading || deletingId === customer.id}
//                     >
//                       {deletingId === customer.id ? 'Deleting...' : 'Delete'}
//                     </motion.button>
//                   </td>
//                 </motion.tr>
//               ))}
//             </tbody>
//           </table>

//           {/* Mobile Card View */}
//           <div className={styles.mobileCard}>
//             {customers.map((customer) => (
//               <MobileCustomerCard key={customer.id} customer={customer} />
//             ))}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }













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
//       setShowConfirm(false);
//     } finally {
//       setDeletingId(null);
//       setCustomerToDelete(null);
//     }
//   };

//   // Modern Compact Mix Detail Component
//   const MixMilkDisplay = ({ customer }) => {
//     const hasMorning = parseFloat(customer.majahMorning) > 0 || parseFloat(customer.gokaMorning) > 0;
//     const hasEvening = parseFloat(customer.majahEvening) > 0 || parseFloat(customer.gokaEvening) > 0;

//     return (
//       <div className="flex flex-col gap-1.5 py-1">
//         {/* Morning Row */}
//         {hasMorning && (
//           <div className="flex items-center gap-2">
//             <span title="Morning" className="text-orange-500 text-sm">☀️</span>
//             <div className="flex gap-1">
//               {parseFloat(customer.majahMorning) > 0 && (
//                 <span className="bg-slate-800 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
//                   M: {customer.majahMorning}L
//                 </span>
//               )}
//               {parseFloat(customer.gokaMorning) > 0 && (
//                 <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
//                   G: {customer.gokaMorning}L
//                 </span>
//               )}
//             </div>
//           </div>
//         )}
        
//         {/* Evening Row */}
//         {hasEvening && (
//           <div className="flex items-center gap-2">
//             <span title="Evening" className="text-indigo-500 text-sm">🌙</span>
//             <div className="flex gap-1">
//               {parseFloat(customer.majahEvening) > 0 && (
//                 <span className="bg-slate-800 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
//                   M: {customer.majahEvening}L
//                 </span>
//               )}
//               {parseFloat(customer.gokaEvening) > 0 && (
//                 <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
//                   G: {customer.gokaEvening}L
//                 </span>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-6">
//       <AnimatePresence>
//         {showConfirm && (
//           <ConfirmationModal
//             isOpen={showConfirm}
//             onConfirm={handleConfirmDelete}
//             onCancel={() => setShowConfirm(false)}
//             message="Are you sure you want to delete this customer?"
//           />
//         )}
//       </AnimatePresence>

//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse">
//           <thead>
//             <tr className="bg-slate-50 border-b border-slate-200">
//               <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
//               <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Address</th>
//               <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
//               <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Shift & Litres</th>
//               <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100">
//             {customers.map((customer, index) => (
//               <motion.tr 
//                 key={customer.id} 
//                 initial={{ opacity: 0, y: 10 }} 
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: index * 0.05 }}
//                 className="hover:bg-blue-50/50 transition-colors group"
//               >
//                 {/* Identity */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center gap-3">
//                     <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-400 flex items-center justify-center text-white font-bold text-sm shadow-sm">
//                       {customer.name.charAt(0)}
//                     </div>
//                     <div>
//                       <div className="font-bold text-slate-800 text-sm">{customer.name}</div>
//                       <div className="text-xs text-slate-500 font-medium">{customer.contact}</div>
//                     </div>
//                   </div>
//                 </td>

//                 {/* Location */}
//                 <td className="px-6 py-4">
//                   <div className="text-sm font-semibold text-slate-700">House #{customer.houseNo}</div>
//                   <div className="text-[10px] font-bold text-blue-500 uppercase tracking-tight">{customer.block}</div>
//                 </td>

//                 {/* Type Badge */}
//                 <td className="px-6 py-4">
//                   <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
//                     customer.milkType === 'Mix' 
//                     ? 'bg-purple-100 text-purple-600 border border-purple-200' 
//                     : 'bg-emerald-100 text-emerald-600 border border-emerald-200'
//                   }`}>
//                     {customer.milkType}
//                   </span>
//                 </td>

//                 {/* THE GRID LOGIC */}
//                 <td className="px-6 py-4">
//                   {customer.milkType === 'Mix' ? (
//                     <MixMilkDisplay customer={customer} />
//                   ) : (
//                     <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 w-fit shadow-sm">
//                       <span className="text-lg">{customer.shift === 'Morning' ? '☀️' : '🌙'}</span>
//                       <div>
//                         <div className="text-[10px] font-bold text-slate-400 uppercase leading-none">{customer.shift}</div>
//                         <div className="text-sm font-black text-slate-800">{customer.litres} Litres</div>
//                       </div>
//                     </div>
//                   )}
//                 </td>

//                 {/* Stylish Actions */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center justify-center gap-2">
//                     <button 
//                       onClick={() => onEdit(customer)}
//                       className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all active:scale-95"
//                       title="Edit Customer"
//                     >
//                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
//                     </button>
//                     <button 
//                       onClick={() => handleDeleteClick(customer.id)}
//                       disabled={deletingId === customer.id}
//                       className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-95 disabled:opacity-30"
//                       title="Delete Customer"
//                     >
//                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
//                     </button>
//                   </div>
//                 </td>
//               </motion.tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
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
      setShowConfirm(false);
    } finally {
      setDeletingId(null);
      setCustomerToDelete(null);
    }
  };

  // Modern Compact Mix Detail Component
  // const MixMilkDisplay = ({ customer }) => {
  //   const hasMorning = parseFloat(customer.majahMorning) > 0 || parseFloat(customer.gokaMorning) > 0;
  //   const hasEvening = parseFloat(customer.majahEvening) > 0 || parseFloat(customer.gokaEvening) > 0;

  //   return (
  //     <div className="flex flex-col gap-1.5 py-1">
  //       {/* Morning Row */}
  //       {hasMorning && (
  //         <div className="flex items-center gap-2">
  //           <span title="Morning" className="text-orange-500 text-sm">☀️</span>
  //           <div className="flex gap-1.5">
  //             {parseFloat(customer.majahMorning) > 0 && (
  //               <span className="bg-slate-900 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
  //                 M: {customer.majahMorning}L
  //               </span>
  //             )}
  //             {parseFloat(customer.gokaMorning) > 0 && (
  //               <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
  //                 G: {customer.gokaMorning}L
  //               </span>
  //             )}
  //           </div>
  //         </div>
  //       )}
        
  //       {/* Evening Row */}
  //       {hasEvening && (
  //         <div className="flex items-center gap-2">
  //           <span title="Evening" className="text-indigo-500 text-sm">🌙</span>
  //           <div className="flex gap-1.5">
  //             {parseFloat(customer.majahEvening) > 0 && (
  //               <span className="bg-slate-900 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
  //                 M: {customer.majahEvening}L
  //               </span>
  //             )}
  //             {parseFloat(customer.gokaEvening) > 0 && (
  //               <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
  //                 G: {customer.gokaEvening}L
  //               </span>
  //             )}
  //           </div>
  //         </div>
  //       )}
  //     </div>
  //   );
  // };

const MixMilkDisplay = ({ customer }) => {
  const hasMorning = parseFloat(customer.majahMorning) > 0 || parseFloat(customer.gokaMorning) > 0;
  const hasEvening = parseFloat(customer.majahEvening) > 0 || parseFloat(customer.gokaEvening) > 0;

  return (
    <div className="flex flex-col gap-2 py-1">
      {/* Morning Row */}
      {hasMorning && (
        <div className="flex items-center gap-2">
          <span title="Morning" className="text-orange-500 text-sm">☀️</span>
          <div className="flex gap-2">
            {parseFloat(customer.majahMorning) > 0 && (
              <div className="flex flex-col bg-slate-900 text-white px-2 py-1 rounded shadow-sm">
                <span className="text-[10px] font-bold uppercase leading-none">Majah</span>
                <span className="text-xs font-black">{customer.majahMorning}L</span>
              </div>
            )}
            {parseFloat(customer.gokaMorning) > 0 && (
              <div className="flex flex-col bg-blue-600 text-white px-2 py-1 rounded shadow-sm">
                <span className="text-[10px] font-bold uppercase leading-none">Goka</span>
                <span className="text-xs font-black">{customer.gokaMorning}L</span>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Evening Row */}
      {hasEvening && (
        <div className="flex items-center gap-2">
          <span title="Evening" className="text-indigo-500 text-sm">🌙</span>
          <div className="flex gap-2">
            {parseFloat(customer.majahEvening) > 0 && (
              <div className="flex flex-col bg-slate-900 text-white px-2 py-1 rounded shadow-sm">
                <span className="text-[10px] font-bold uppercase leading-none">Majah</span>
                <span className="text-xs font-black">{customer.majahEvening}L</span>
              </div>
            )}
            {parseFloat(customer.gokaEvening) > 0 && (
              <div className="flex flex-col bg-blue-600 text-white px-2 py-1 rounded shadow-sm">
                <span className="text-[10px] font-bold uppercase leading-none">Goka</span>
                <span className="text-xs font-black">{customer.gokaEvening}L</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

  return (
    <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-6">
      <AnimatePresence>
        {showConfirm && (
          <ConfirmationModal
            isOpen={showConfirm}
            onConfirm={handleConfirmDelete}
            onCancel={() => setShowConfirm(false)}
            message="Are you sure you want to delete this customer?"
          />
        )}
      </AnimatePresence>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Address</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Shift & Litres</th>
              <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((customer, index) => (
              <motion.tr 
                key={customer.id} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-blue-50/50 transition-colors group"
              >
                {/* Identity */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-400 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{customer.name}</div>
                      <div className="text-xs text-slate-500 font-medium">{customer.contact}</div>
                    </div>
                  </div>
                </td>

                {/* Location */}
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-slate-700">House #{customer.houseNo}</div>
                  <div className="text-[10px] font-bold text-blue-500 uppercase tracking-tight">{customer.block}</div>
                </td>

                {/* Type Badge - UPDATED COLORS */}
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                    customer.milkType === 'Mix' 
                    ? 'bg-purple-100 text-purple-600 border-purple-200' 
                    : customer.milkType === 'Majah'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-blue-100 text-blue-600 border-blue-200'
                  }`}>
                    {customer.milkType}
                  </span>
                </td>

                {/* THE GRID LOGIC - UPDATED SIZES */}
                <td className="px-6 py-4">
                  {customer.milkType === 'Mix' ? (
                    <MixMilkDisplay customer={customer} />
                  ) : (
                    <div className={`flex items-center gap-3 px-3 py-1.5 rounded-lg border w-fit shadow-sm ${
                        customer.milkType === 'Majah' ? 'bg-slate-50 border-slate-200' : 'bg-blue-50 border-blue-100'
                    }`}>
                      <span className="text-lg">{customer.shift === 'Morning' ? '☀️' : '🌙'}</span>
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase leading-none">{customer.shift}</div>
                        <div className={`text-sm font-black ${customer.milkType === 'Majah' ? 'text-slate-900' : 'text-blue-700'}`}>
                            {customer.litres} Litres
                        </div>
                      </div>
                    </div>
                  )}
                </td>

                {/* Stylish Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      onClick={() => onEdit(customer)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all active:scale-95"
                      title="Edit Customer"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(customer.id)}
                      disabled={deletingId === customer.id}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-95 disabled:opacity-30"
                      title="Delete Customer"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}