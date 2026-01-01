// import { motion } from 'framer-motion';
// import { useState, useEffect } from 'react';
// import styles from './CustomerForm.module.css';

// const milkTypes = ['Majah', 'Goka', 'Mix'];
// const deliveryShifts = ['Morning', 'Evening'];
// const blocks = [
//   'Badar Block',
//   'Bhekewal Block',
//   'Gulshan Block',
//   'Kamran Block',
//   'Karim Block',
//   'Mehran Block',
//   'Nishtar Block',
//   'Nizam Block',
//   'Rachna Block',
//   'Ravi Block',
//   'Raza Block',
//   'Sikandar Block',
//   'Umar Block'
// ];

// // const litreOptions = Array.from({ length: 10 }, (_, i) => (i + 1).toString());

// const litreOptions = Array.from( { length: 20 },  (_, i) => ((i + 1) * 0.5).toString() );

// export default function CustomerForm({ customer, onSubmit, onClose }) {
//   const [formData, setFormData] = useState({
//     name: '',
//     contact: '',
//     houseNo: '',
//     block: 'Badar Block',
//     milkType: 'Majah',
//     shift: 'Morning',
//     litres: '1',
//     isActive: true
//   });

//   const [error, setError] = useState(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   useEffect(() => {
//     if (customer) {
//       setFormData({
//         id: customer.id,  
//         name: customer.name || '',
//         contact: customer.contact || '',
//         houseNo: customer.houseNo || '',
//         block: customer.block || 'Badar Block',
//         milkType: customer.milkType || 'Majah',
//         shift: customer.shift || 'Morning',
//         litres: customer.litres || '1',
//         isActive: customer.isActive !== undefined ? customer.isActive : true
//       });
//     }
//   }, [customer]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//     setError(null); // Clear error when user makes changes
//   };

// const checkExistingCustomer = async () => {
//   try {
//     // Skip check if editing existing customer
//     if (customer) return { exists: false };
    
//     const response = await fetch('/api/customers/customers', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         check: true,
//         contact: formData.contact,
//         block: formData.block,
//         houseNo: formData.houseNo
//       })
//     });
    
//     const data = await response.json();
    
//     if (!response.ok) {
//       throw new Error(data.error || 'Check failed');
//     }
    
//     return data;
//   } catch (err) {
//     console.error('Check error:', err);
//     return { 
//       exists: false,
//       error: err.message 
//     };
//   }
// };

// const handleSubmit = async (e) => {
//   e.preventDefault();
//   setIsSubmitting(true);
//   setError(null);

//   try {
//     // Validate contact format
//     if (!/^03\d{9}$/.test(formData.contact)) {
//       throw new Error('Please enter a valid Pakistani phone number (03XXXXXXXXX)');
//     }

//     // Check for existing customer
//     const { exists, error } = await checkExistingCustomer();
    
//     if (error) {
//       throw new Error(error);
//     }
    
//     if (exists) {
//       throw new Error('Customer with these details already exists');
//     }

//     const finalData = {
//       ...formData,
//       litres: parseInt(formData.litres, 10),
//     };

//     await onSubmit(finalData);
    
//     // Refresh customer list
//     if (typeof window !== 'undefined') {
//       const event = new Event('refreshCustomers');
//       window.dispatchEvent(event);
//     }
    
//     onClose();
//   } catch (error) {
//     console.error("Submission error:", error);
//     setError(error.message);
//   } finally {
//     setIsSubmitting(false);
//   }
// };

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className={styles.modalOverlay}
//     >
//       <motion.div
//         initial={{ y: 50 }}
//         animate={{ y: 0 }}
//         className={styles.modalContent}
//       >
//         <motion.button
//           whileHover={{ scale: 1.1 }}
//           className={styles.closeButton}
//           onClick={onClose}
//           disabled={isSubmitting}
//         >
//           ×
//         </motion.button>
        
//         <h2 className={styles.formTitle}>
//           {customer ? 'Edit Customer' : 'Add New Customer'}
//         </h2>
        
//         {error && (
//           <motion.div 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className={styles.errorMessage}
//           >
//             {error}
//           </motion.div>
//         )}

//         <form onSubmit={handleSubmit} className={styles.form}>
//           <div className={styles.formGroup}>
//             <label>Full Name</label>
//             <input
//               type="text"
//               name="name"
//               value={formData.name}
//               onChange={handleChange}
//               required
//               disabled={isSubmitting}
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Contact Number</label>
//             <input
//               type="tel"
//               name="contact"
//               value={formData.contact}
//               onChange={handleChange}
//               required
//               pattern="03[0-9]{9}"
//               title="Pakistani phone number (03XXXXXXXXX)"
//               disabled={isSubmitting}
//             />
//             <small className={styles.hint}>Format: 03XXXXXXXXX</small>
//           </div>

//           <div className={styles.formGroup}>
//             <label>House Number</label>
//             <input
//               type="text"
//               name="houseNo"
//               value={formData.houseNo}
//               onChange={handleChange}
//               required
//               disabled={isSubmitting}
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Block</label>
//             <select
//               name="block"
//               value={formData.block}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             >
//               {blocks.map(block => (
//                 <option key={block} value={block}>{block}</option>
//               ))}
//             </select>
//           </div>

//           <div className={styles.formGroup}>
//             <label>Milk Type</label>
//             <select
//               name="milkType"
//               value={formData.milkType}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             >
//               {milkTypes.map(type => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>

//           <div className={styles.formGroup}>
//             <label>Delivery Shift</label>
//             <select
//               name="shift"
//               value={formData.shift}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             >
//               {deliveryShifts.map(shift => (
//                 <option key={shift} value={shift}>{shift}</option>
//               ))}
//             </select>
//           </div>

//           <div className={styles.formGroup}>
//             <label>Number of Litres</label>
//             <select
//               name="litres"
//               value={formData.litres}
//               onChange={handleChange}
//               required
//               disabled={isSubmitting}
//             >
//               {litreOptions.map(litre => (
//                 <option key={litre} value={litre}>{litre} litre{litre !== '1' ? 's' : ''}</option>
//               ))}
//             </select>
//           </div>

//           <motion.div 
//             className={styles.formGroup} 
//             whileHover={{ scale: 1.02 }}
//           >
//             <label>Active Status</label>
//             <div className={styles.toggleContainer}>
//               <button
//                 type="button"
//                 className={`${styles.toggleBtn} ${formData.isActive ? styles.active : ''}`}
//                 onClick={() => setFormData({ ...formData, isActive: true })}
//                 disabled={isSubmitting}
//               >
//                 Active
//               </button>
//               <button
//                 type="button"
//                 className={`${styles.toggleBtn} ${!formData.isActive ? styles.active : ''}`}
//                 onClick={() => setFormData({ ...formData, isActive: false })}
//                 disabled={isSubmitting}
//               >
//                 Inactive
//               </button>
//             </div>
//           </motion.div>

//           <motion.button
//             whileHover={{ scale: 1.03 }}
//             whileTap={{ scale: 0.97 }}
//             type="submit"
//             className={styles.submitButton}
//             disabled={isSubmitting}
//           >
//             {isSubmitting ? (
//               'Processing...'
//             ) : customer ? (
//               'Update Customer'
//             ) : (
//               'Add Customer'
//             )}
//           </motion.button>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// }









import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import styles from './CustomerForm.module.css';

const milkTypes = ['Majah', 'Goka', 'Mix'];
const deliveryShifts = ['Morning', 'Evening'];
const blocks = [
  'Badar Block',
  'Bhekewal Block',
  'Gulshan Block',
  'Kamran Block',
  'Karim Block',
  'Mehran Block',
  'Nishtar Block',
  'Nizam Block',
  'Rachna Block',
  'Ravi Block',
  'Raza Block',
  'Sikandar Block',
  'Umar Block'
];

const litreOptions = Array.from({ length: 20 }, (_, i) => ((i + 1) * 0.5).toString());

export default function CustomerForm({ customer, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    houseNo: '',
    block: 'Badar Block',
    milkType: 'Majah',
    shift: 'Morning',
    litres: '1',
    // Mix milk fields
    majahMorning: '0',
    majahEvening: '0',
    gokaMorning: '0',
    gokaEvening: '0',
    isActive: true
  });

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (customer) {
      const customerData = {
        id: customer.id,
        name: customer.name || '',
        contact: customer.contact || '',
        houseNo: customer.houseNo || '',
        block: customer.block || 'Badar Block',
        milkType: customer.milkType || 'Majah',
        shift: customer.shift || 'Morning',
        litres: String(customer.litres || '1'),
        isActive: customer.isActive !== undefined ? customer.isActive : true
      };

      // Handle Mix milk customers
      if (customer.milkType === 'Mix') {
        // Convert old format (majahLitres/majahShift) to new format (majahMorning/majahEvening)
        if (customer.majahLitres && customer.majahShift) {
          customerData.majahMorning = customer.majahShift === 'Morning' ? String(customer.majahLitres) : '0';
          customerData.majahEvening = customer.majahShift === 'Evening' ? String(customer.majahLitres) : '0';
        } else {
          customerData.majahMorning = String(customer.majahMorning || '0');
          customerData.majahEvening = String(customer.majahEvening || '0');
        }

        if (customer.gokaLitres && customer.gokaShift) {
          customerData.gokaMorning = customer.gokaShift === 'Morning' ? String(customer.gokaLitres) : '0';
          customerData.gokaEvening = customer.gokaShift === 'Evening' ? String(customer.gokaLitres) : '0';
        } else {
          customerData.gokaMorning = String(customer.gokaMorning || '0');
          customerData.gokaEvening = String(customer.gokaEvening || '0');
        }
      } else {
        // Set defaults for non-Mix customers
        customerData.majahMorning = '0';
        customerData.majahEvening = '0';
        customerData.gokaMorning = '0';
        customerData.gokaEvening = '0';
      }

      setFormData(customerData);
    }
  }, [customer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const checkExistingCustomer = async () => {
    try {
      if (customer) return { exists: false };
      
      const response = await fetch('/api/customers/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          check: true,
          contact: formData.contact,
          block: formData.block,
          houseNo: formData.houseNo
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Check failed');
      }
      
      return data;
    } catch (err) {
      console.error('Check error:', err);
      return { 
        exists: false,
        error: err.message 
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!/^03\d{9}$/.test(formData.contact)) {
        throw new Error('Please enter a valid Pakistani phone number (03XXXXXXXXX)');
      }

      const { exists, error } = await checkExistingCustomer();
      
      if (error) {
        throw new Error(error);
      }
      
      if (exists) {
        throw new Error('Customer with these details already exists');
      }

      // Prepare final data
      const finalData = {
        ...formData,
        litres: parseFloat(formData.litres),
        majahMorning: parseFloat(formData.majahMorning),
        majahEvening: parseFloat(formData.majahEvening),
        gokaMorning: parseFloat(formData.gokaMorning),
        gokaEvening: parseFloat(formData.gokaEvening)
      };

      await onSubmit(finalData);
      
      if (typeof window !== 'undefined') {
        const event = new Event('refreshCustomers');
        window.dispatchEvent(event);
      }
      
      onClose();
    } catch (error) {
      console.error("Submission error:", error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={styles.modalOverlay}
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className={styles.modalContent}
      >
        <motion.button
          whileHover={{ scale: 1.1 }}
          className={styles.closeButton}
          onClick={onClose}
          disabled={isSubmitting}
        >
          ×
        </motion.button>
        
        <h2 className={styles.formTitle}>
          {customer ? 'Edit Customer' : 'Add New Customer'}
        </h2>
        
        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={styles.errorMessage}
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Contact Number</label>
            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              required
              pattern="03[0-9]{9}"
              title="Pakistani phone number (03XXXXXXXXX)"
              disabled={isSubmitting}
            />
            <small className={styles.hint}>Format: 03XXXXXXXXX</small>
          </div>

          <div className={styles.formGroup}>
            <label>House Number</label>
            <input
              type="text"
              name="houseNo"
              value={formData.houseNo}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Block</label>
            <select
              name="block"
              value={formData.block}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              {blocks.map(block => (
                <option key={block} value={block}>{block}</option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Milk Type</label>
            <select
              name="milkType"
              value={formData.milkType}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              {milkTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {formData.milkType === 'Mix' ? (
            <div className={`${styles.mixContainer} ${styles.formGroup}`}>
              <h4 className={styles.mixTitle}>Mix Milk Quantity Grid</h4>
              
              <div className={styles.gridHeader}>
                <div>Type</div>
                <div>Morning (L)</div>
                <div>Evening (L)</div>
              </div>

              {/* Majah Row */}
              <div className={styles.mixGridRow}>
                <div className={styles.milkLabel}>Majah</div>
                <select
                  name="majahMorning"
                  value={formData.majahMorning}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={styles.mixSelect}
                >
                  <option value="0">0</option>
                  {litreOptions.map(l => (
                    <option key={`majah-morning-${l}`} value={l}>{l}</option>
                  ))}
                </select>
                <select
                  name="majahEvening"
                  value={formData.majahEvening}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={styles.mixSelect}
                >
                  <option value="0">0</option>
                  {litreOptions.map(l => (
                    <option key={`majah-evening-${l}`} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Goka Row */}
              <div className={styles.mixGridRow}>
                <div className={styles.milkLabel}>Goka</div>
                <select
                  name="gokaMorning"
                  value={formData.gokaMorning}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={styles.mixSelect}
                >
                  <option value="0">0</option>
                  {litreOptions.map(l => (
                    <option key={`goka-morning-${l}`} value={l}>{l}</option>
                  ))}
                </select>
                <select
                  name="gokaEvening"
                  value={formData.gokaEvening}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={styles.mixSelect}
                >
                  <option value="0">0</option>
                  {litreOptions.map(l => (
                    <option key={`goka-evening-${l}`} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.formGroup}>
                <label>Delivery Shift</label>
                <select
                  name="shift"
                  value={formData.shift}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  {deliveryShifts.map(shift => (
                    <option key={shift} value={shift}>{shift}</option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Number of Litres</label>
                <select
                  name="litres"
                  value={formData.litres}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                >
                  {litreOptions.map(litre => (
                    <option key={litre} value={litre}>
                      {litre} litre{litre !== '1' ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <motion.div 
            className={styles.formGroup} 
            whileHover={{ scale: 1.02 }}
          >
            <label>Active Status</label>
            <div className={styles.toggleContainer}>
              <button
                type="button"
                className={`${styles.toggleBtn} ${formData.isActive ? styles.active : ''}`}
                onClick={() => setFormData({ ...formData, isActive: true })}
                disabled={isSubmitting}
              >
                Active
              </button>
              <button
                type="button"
                className={`${styles.toggleBtn} ${!formData.isActive ? styles.active : ''}`}
                onClick={() => setFormData({ ...formData, isActive: false })}
                disabled={isSubmitting}
              >
                Inactive
              </button>
            </div>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              'Processing...'
            ) : customer ? (
              'Update Customer'
            ) : (
              'Add Customer'
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}




// import { motion } from 'framer-motion';
// import { useState, useEffect } from 'react';
// import styles from './CustomerForm.module.css';

// const milkTypes = ['Majah', 'Goka', 'Mix'];
// const deliveryShifts = ['Morning', 'Evening'];
// const blocks = [
//   'Badar Block',
//   'Bhekewal Block',
//   'Gulshan Block',
//   'Kamran Block',
//   'Karim Block',
//   'Mehran Block',
//   'Nishtar Block',
//   'Nizam Block',
//   'Rachna Block',
//   'Ravi Block',
//   'Raza Block',
//   'Sikandar Block',
//   'Umar Block'
// ];

// const litreOptions = Array.from({ length: 20 }, (_, i) => ((i + 1) * 0.5).toString());

// export default function CustomerForm({ customer, onSubmit, onClose }) {
//   const [formData, setFormData] = useState({
//     name: '',
//     contact: '',
//     houseNo: '',
//     block: 'Badar Block',
//     milkType: 'Majah',
//     shift: 'Morning',
//     litres: '1',
//     // Mix milk fields
//     majahMorning: '0',
//     majahEvening: '0',
//     gokaMorning: '0',
//     gokaEvening: '0',
//     isActive: true
//   });

//   const [error, setError] = useState(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   useEffect(() => {
//     if (customer) {
//       const customerData = {
//         id: customer.id,
//         name: customer.name || '',
//         contact: customer.contact || '',
//         houseNo: customer.houseNo || '',
//         block: customer.block || 'Badar Block',
//         milkType: customer.milkType || 'Majah',
//         shift: customer.shift || 'Morning',
//         litres: String(customer.litres || '1'),
//         isActive: customer.isActive !== undefined ? customer.isActive : true
//       };

//       // Handle Mix milk customers
//       if (customer.milkType === 'Mix') {
//         // Convert old format (majahLitres/majahShift) to new format (majahMorning/majahEvening)
//         if (customer.majahLitres && customer.majahShift) {
//           customerData.majahMorning = customer.majahShift === 'Morning' ? String(customer.majahLitres) : '0';
//           customerData.majahEvening = customer.majahShift === 'Evening' ? String(customer.majahLitres) : '0';
//         } else {
//           customerData.majahMorning = String(customer.majahMorning || '0');
//           customerData.majahEvening = String(customer.majahEvening || '0');
//         }

//         if (customer.gokaLitres && customer.gokaShift) {
//           customerData.gokaMorning = customer.gokaShift === 'Morning' ? String(customer.gokaLitres) : '0';
//           customerData.gokaEvening = customer.gokaShift === 'Evening' ? String(customer.gokaLitres) : '0';
//         } else {
//           customerData.gokaMorning = String(customer.gokaMorning || '0');
//           customerData.gokaEvening = String(customer.gokaEvening || '0');
//         }
//       } else {
//         // Set defaults for non-Mix customers
//         customerData.majahMorning = '0';
//         customerData.majahEvening = '0';
//         customerData.gokaMorning = '0';
//         customerData.gokaEvening = '0';
//       }

//       setFormData(customerData);
//     }
//   }, [customer]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//     setError(null);
//   };

//   const checkExistingCustomer = async () => {
//     try {
//       if (customer) return { exists: false };
      
//       const response = await fetch('/api/customers/customers', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           check: true,
//           contact: formData.contact,
//           block: formData.block,
//           houseNo: formData.houseNo
//         })
//       });
      
//       const data = await response.json();
      
//       if (!response.ok) {
//         throw new Error(data.error || 'Check failed');
//       }
      
//       return data;
//     } catch (err) {
//       console.error('Check error:', err);
//       return { 
//         exists: false,
//         error: err.message 
//       };
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);
//     setError(null);

//     try {
//       if (!/^03\d{9}$/.test(formData.contact)) {
//         throw new Error('Please enter a valid Pakistani phone number (03XXXXXXXXX)');
//       }

//       const { exists, error } = await checkExistingCustomer();
      
//       if (error) {
//         throw new Error(error);
//       }
      
//       if (exists) {
//         throw new Error('Customer with these details already exists');
//       }

//       // Prepare final data
//       const finalData = {
//         ...formData,
//         litres: parseFloat(formData.litres),
//         majahMorning: parseFloat(formData.majahMorning),
//         majahEvening: parseFloat(formData.majahEvening),
//         gokaMorning: parseFloat(formData.gokaMorning),
//         gokaEvening: parseFloat(formData.gokaEvening)
//       };

//       await onSubmit(finalData);
      
//       if (typeof window !== 'undefined') {
//         const event = new Event('refreshCustomers');
//         window.dispatchEvent(event);
//       }
      
//       onClose();
//     } catch (error) {
//       console.error("Submission error:", error);
//       setError(error.message);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className={styles.modalOverlay}
//     >
//       <motion.div
//         initial={{ y: 50 }}
//         animate={{ y: 0 }}
//         className={styles.modalContent}
//       >
//         <motion.button
//           whileHover={{ scale: 1.1 }}
//           className={styles.closeButton}
//           onClick={onClose}
//           disabled={isSubmitting}
//         >
//           ×
//         </motion.button>
        
//         <h2 className={styles.formTitle}>
//           {customer ? 'Edit Customer' : 'Add New Customer'}
//         </h2>
        
//         {error && (
//           <motion.div 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className={styles.errorMessage}
//           >
//             {error}
//           </motion.div>
//         )}

//         <form onSubmit={handleSubmit} className={styles.form}>
//           <div className={styles.formGroup}>
//             <label>Full Name</label>
//             <input
//               type="text"
//               name="name"
//               value={formData.name}
//               onChange={handleChange}
//               required
//               disabled={isSubmitting}
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Contact Number</label>
//             <input
//               type="tel"
//               name="contact"
//               value={formData.contact}
//               onChange={handleChange}
//               required
//               pattern="03[0-9]{9}"
//               title="Pakistani phone number (03XXXXXXXXX)"
//               disabled={isSubmitting}
//             />
//             <small className={styles.hint}>Format: 03XXXXXXXXX</small>
//           </div>

//           <div className={styles.formGroup}>
//             <label>House Number</label>
//             <input
//               type="text"
//               name="houseNo"
//               value={formData.houseNo}
//               onChange={handleChange}
//               required
//               disabled={isSubmitting}
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Block</label>
//             <select
//               name="block"
//               value={formData.block}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             >
//               {blocks.map(block => (
//                 <option key={block} value={block}>{block}</option>
//               ))}
//             </select>
//           </div>

//           <div className={styles.formGroup}>
//             <label>Milk Type</label>
//             <select
//               name="milkType"
//               value={formData.milkType}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             >
//               {milkTypes.map(type => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>

//           {formData.milkType === 'Mix' ? (
//             <div className={`${styles.mixContainer} ${styles.formGroup}`}>
//               <h4 className={styles.mixTitle}>Mix Milk Quantity Grid (Litres)</h4>
              
//               <div className="grid grid-cols-3 gap-2 mb-2 font-bold text-[10px] uppercase text-gray-500">
//                 <div>Milk Type</div>
//                 <div>Morning</div>
//                 <div>Evening</div>
//               </div>

//               {/* Majah Row */}
//               <div className="grid grid-cols-3 gap-2 items-center mb-3">
//                 <div className="text-sm font-bold text-gray-700">Majah</div>
//                 <input 
//                   type="number" 
//                   step="0.5" 
//                   min="0"
//                   name="majahMorning" 
//                   value={formData.majahMorning} 
//                   onChange={handleChange} 
//                   className="p-2 border rounded text-sm font-bold" 
//                   disabled={isSubmitting}
//                 />
//                 <input 
//                   type="number" 
//                   step="0.5" 
//                   min="0"
//                   name="majahEvening" 
//                   value={formData.majahEvening} 
//                   onChange={handleChange} 
//                   className="p-2 border rounded text-sm font-bold" 
//                   disabled={isSubmitting}
//                 />
//               </div>

//               {/* Goka Row */}
//               <div className="grid grid-cols-3 gap-2 items-center">
//                 <div className="text-sm font-bold text-gray-700">Goka</div>
//                 <input 
//                   type="number" 
//                   step="0.5" 
//                   min="0"
//                   name="gokaMorning" 
//                   value={formData.gokaMorning} 
//                   onChange={handleChange} 
//                   className="p-2 border rounded text-sm font-bold" 
//                   disabled={isSubmitting}
//                 />
//                 <input 
//                   type="number" 
//                   step="0.5" 
//                   min="0"
//                   name="gokaEvening" 
//                   value={formData.gokaEvening} 
//                   onChange={handleChange} 
//                   className="p-2 border rounded text-sm font-bold" 
//                   disabled={isSubmitting}
//                 />
//               </div>
//             </div>
//           ) : (
//             <>
//               <div className={styles.formGroup}>
//                 <label>Delivery Shift</label>
//                 <select
//                   name="shift"
//                   value={formData.shift}
//                   onChange={handleChange}
//                   disabled={isSubmitting}
//                 >
//                   {deliveryShifts.map(shift => (
//                     <option key={shift} value={shift}>{shift}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className={styles.formGroup}>
//                 <label>Number of Litres</label>
//                 <select
//                   name="litres"
//                   value={formData.litres}
//                   onChange={handleChange}
//                   required
//                   disabled={isSubmitting}
//                 >
//                   {litreOptions.map(litre => (
//                     <option key={litre} value={litre}>
//                       {litre} litre{litre !== '1' ? 's' : ''}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </>
//           )}

//           <motion.div 
//             className={styles.formGroup} 
//             whileHover={{ scale: 1.02 }}
//           >
//             <label>Active Status</label>
//             <div className={styles.toggleContainer}>
//               <button
//                 type="button"
//                 className={`${styles.toggleBtn} ${formData.isActive ? styles.active : ''}`}
//                 onClick={() => setFormData({ ...formData, isActive: true })}
//                 disabled={isSubmitting}
//               >
//                 Active
//               </button>
//               <button
//                 type="button"
//                 className={`${styles.toggleBtn} ${!formData.isActive ? styles.active : ''}`}
//                 onClick={() => setFormData({ ...formData, isActive: false })}
//                 disabled={isSubmitting}
//               >
//                 Inactive
//               </button>
//             </div>
//           </motion.div>

//           <motion.button
//             whileHover={{ scale: 1.03 }}
//             whileTap={{ scale: 0.97 }}
//             type="submit"
//             className={styles.submitButton}
//             disabled={isSubmitting}
//           >
//             {isSubmitting ? (
//               'Processing...'
//             ) : customer ? (
//               'Update Customer'
//             ) : (
//               'Add Customer'
//             )}
//           </motion.button>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// }