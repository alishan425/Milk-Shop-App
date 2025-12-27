// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import CustomerForm from '../CustomerForm/CustomerForm';
// import CustomerTable from '../CustomerTable/CustomerTable';

// export default function CustomerManagement() {
//   // State management
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [editingCustomer, setEditingCustomer] = useState(null);
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);
  
//   // Filter states
//   const [searchTerm, setSearchTerm] = useState('');
//   const [blockFilter, setBlockFilter] = useState('All');
//   const [milkTypeFilter, setMilkTypeFilter] = useState('All');

//   // Add event listener for refresh
//   useEffect(() => {
//     const handleRefresh = () => {
//       fetchCustomers();
//     };
    
//     window.addEventListener('refreshCustomers', handleRefresh);
//     return () => window.removeEventListener('refreshCustomers', handleRefresh);
//   }, []);

//   // Fetch customers from API
//   useEffect(() => {
//     fetchCustomers();
//   }, []);

//   // Apply filters whenever dependencies change
//   useEffect(() => {
//     filterCustomers();
//   }, [customers, searchTerm, blockFilter, milkTypeFilter]);

//   // const fetchCustomers = async () => {
//   //   setIsLoading(true);
//   //   try {
//   //     const response = await fetch('/api/customers/customers');
//   //     if (!response.ok) throw new Error('Failed to fetch customers');
//   //     const data = await response.json();
//   //     setCustomers(Array.isArray(data) ? data : []);
//   //     setError(null);
//   //   } catch (error) {
//   //     console.error('Error fetching customers:', error);
//   //     setCustomers([]);
//   //     setError(error.message);
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };


// const fetchCustomers = async () => {
//   setIsLoading(true);
//   try {
//     const response = await fetch('/api/customers/customers');
    
//     // Log response for debugging
//     console.log('Response status:', response.status, response.statusText);
    
//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('❌ API Error Response:', errorText);
//       throw new Error(`HTTP ${response.status}: ${response.statusText}`);
//     }
    
//     const data = await response.json();
//     console.log('✅ API Data received:', data);
    
//     // Handle both possible response formats
//     let customersArray = [];
    
//     if (Array.isArray(data)) {
//       // Format 1: Direct array response
//       customersArray = data;
//       console.log('📋 Using direct array format');
//     } else if (data && data.success && Array.isArray(data.customers)) {
//       // Format 2: {success: true, customers: [...]}
//       customersArray = data.customers;
//       console.log('📋 Using success-object format');
//     } else if (data && Array.isArray(data)) {
//       // Extra safety check
//       customersArray = data;
//       console.log('📋 Using nested array format');
//     } else {
//       console.warn('⚠️ Unknown data format:', data);
//       customersArray = [];
//     }
    
//     console.log(`✅ Setting ${customersArray.length} customers`);
//     setCustomers(customersArray);
//     setError(null);
    
//   } catch (error) {
//     console.error('❌ Error fetching customers:', {
//       message: error.message,
//       stack: error.stack
//     });
//     setCustomers([]);
//     setError('Failed to load customers: ' + error.message);
//   } finally {
//     setIsLoading(false);
//   }
// };

//   const filterCustomers = () => {
//     if (!customers || customers.length === 0) {
//       setFilteredCustomers([]);
//       return;
//     }

//     let results = [...customers];

//     // Case-insensitive search
//     // if (searchTerm) {
//     //   const term = searchTerm.toLowerCase();
//     //   results = results.filter(c => 
//     //     c.name?.toLowerCase().includes(term) || 
//     //     c.contact?.includes(searchTerm)
//     //   );
//     // }


//     if (searchTerm) {
//   const term = searchTerm.toLowerCase();
//   results = results.filter(c => 
//     c.name?.toLowerCase().includes(term) || 
//     (c.houseNo && c.houseNo.toString().toLowerCase().includes(term))
//   );
// }
    
//     // Block filter
//     if (blockFilter !== 'All') {
//       results = results.filter(c => 
//         c.block?.toLowerCase() === blockFilter.toLowerCase()
//       );
//     }
    
//     // Milk type filter
//     if (milkTypeFilter !== 'All') {
//       results = results.filter(c => 
//         c.milkType?.toLowerCase() === milkTypeFilter.toLowerCase()
//       );
//     }

//     setFilteredCustomers(results);
//   };

//   const handleSubmit = async (customerData) => {
//     setIsLoading(true);
//     try {
//       const method = editingCustomer ? 'PUT' : 'POST';
//       const url = '/api/customers/customers';

//       const response = await fetch(url, {
//         method,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(customerData)
//       });

//       if (!response.ok) throw new Error('Failed to save customer');
      
//       const event = new Event('refreshCustomers');
//       window.dispatchEvent(event);
      
//       setIsFormOpen(false);
//       setError(null);
//     } catch (error) {
//       console.error('Error saving customer:', error);
//       setError(error.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleDelete = async (id) => {
//     setIsLoading(true);
//     try {
//       const response = await fetch(`/api/customers/customers?id=${id}`, {
//         method: 'DELETE'
//       });
      
//       if (!response.ok) throw new Error('Failed to delete customer');
      
//       const event = new Event('refreshCustomers');
//       window.dispatchEvent(event);
      
//       setError(null);
//     } catch (error) {
//       console.error('Error deleting customer:', error);
//       setError(error.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Calculate statistics
//   const totalCustomers = customers.length;
//   const filteredCount = filteredCustomers.length;
//   const popularMilkType = customers.length > 0 
//     ? Object.entries(
//         customers.reduce((acc, { milkType }) => {
//           acc[milkType] = (acc[milkType] || 0) + 1;
//           return acc;
//         }, {})
//       ).sort((a, b) => b[1] - a[1])[0][0]
//     : 'N/A';

//   return (
//     <div className="customer-page">
//       <motion.h1 
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="page-title"
//       >
//         Customers Information
//       </motion.h1>

//       {error && (
//         <motion.div 
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="error-message"
//         >
//           {error}
//         </motion.div>
//       )}

//       {/* Search and Filter Section */}
//       <div className="filters-section">
//         <input
//           type="text"
//           placeholder="Search by name or house number"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           className="search-bar"
//           disabled={isLoading}
//         />
        
//         <select 
//           value={blockFilter} 
//           onChange={(e) => setBlockFilter(e.target.value)}
//           className="filter-select"
//           disabled={isLoading}
//         >
//           <option value="All">All Blocks</option>
//           <option value="Badar Block">Badar Block</option>
//           <option value="Bhekewal Block">Bhekewal Block</option>
//           <option value="Gulshan Block">Gulshan Block</option>
//           <option value="Kamran Block">Kamran Block</option>
//           <option value="Karim Block">Karim Block</option>
//           <option value="Mehran Block">Mehran Block</option>
//           <option value="Nishtar Block">Nishtar Block</option>
//           <option value="Nizam Block">Nizam Block</option>
//           <option value="Rachna Block">Rachna Block</option>
//           <option value="Ravi Block">Ravi Block</option>
//           <option value="Raza Block">Raza Block</option>
//           <option value="Sikandar Block">Sikandar Block</option>
//           <option value="Umar Block">Umar Block</option>
//         </select>
        
//         <select
//           value={milkTypeFilter}
//           onChange={(e) => setMilkTypeFilter(e.target.value)}
//           className="filter-select"
//           disabled={isLoading}
//         >
//           <option value="All">All Milk Types</option>
//           <option value="Majah">Majah</option>
//           <option value="Goka">Goka</option>
//           <option value="Mix">Mix</option>
//         </select>
//       </div>

//       {/* Stats Section */}
//       <div className="stats-section">
//         <motion.div 
//           className="stat-card"
//           whileHover={{ y: -5 }}
//         >
//           <h4>Total Customers</h4>
//           <p>{totalCustomers}</p>
//         </motion.div>
        
//         <motion.div 
//           className="stat-card"
//           whileHover={{ y: -5 }}
//         >
//           <h4>{blockFilter === 'All' ? 'Filtered' : blockFilter} Customers</h4>
//           <p>{filteredCount}</p>
//         </motion.div>
        
//         <motion.div 
//           className="stat-card"
//           whileHover={{ y: -5 }}
//         >
//           <h4>Most Popular Milk</h4>
//           <p>{popularMilkType}</p>
//         </motion.div>
//       </div>

//       <motion.button
//         whileHover={{ scale: 1.05 }}
//         whileTap={{ scale: 0.95 }}
//         className="add-button"
//         onClick={() => {
//           setEditingCustomer(null);
//           setIsFormOpen(true);
//         }}
//         disabled={isLoading}
//       >
//         {isLoading ? 'Processing...' : 'Add New Customer'}
//       </motion.button>

//       {isLoading && !isFormOpen ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="loading-spinner"
//         >
//           Loading customers...
//         </motion.div>
//       ) : (
//         <CustomerTable 
//           customers={filteredCustomers} 
//           onEdit={(customer) => {
//             setEditingCustomer(customer);
//             setIsFormOpen(true);
//           }}
//           onDelete={handleDelete}
//           isLoading={isLoading}
//         />
//       )}

//       <AnimatePresence>
//         {isFormOpen && (
//           <CustomerForm
//             customer={editingCustomer}
//             onSubmit={handleSubmit}
//             onClose={() => setIsFormOpen(false)}
//             isLoading={isLoading}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }



import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomerForm from '../CustomerForm/CustomerForm';
import CustomerTable from '../CustomerTable/CustomerTable';
import styles from './CustomerManagement.module.css';

export default function CustomerManagement() {
  // State management
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [blockFilter, setBlockFilter] = useState('All');
  const [milkTypeFilter, setMilkTypeFilter] = useState('All');

  // Add event listener for refresh
  useEffect(() => {
    const handleRefresh = () => {
      fetchCustomers();
    };
    
    window.addEventListener('refreshCustomers', handleRefresh);
    return () => window.removeEventListener('refreshCustomers', handleRefresh);
  }, []);

  // Fetch customers from API
  useEffect(() => {
    fetchCustomers();
  }, []);

  // Apply filters whenever dependencies change
  useEffect(() => {
    filterCustomers();
  }, [customers, searchTerm, blockFilter, milkTypeFilter]);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/customers/customers');
      
      // Log response for debugging
      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ API Data received:', data);
      
      // Handle both possible response formats
      let customersArray = [];
      
      if (Array.isArray(data)) {
        // Format 1: Direct array response
        customersArray = data;
        console.log('📋 Using direct array format');
      } else if (data && data.success && Array.isArray(data.customers)) {
        // Format 2: {success: true, customers: [...]}
        customersArray = data.customers;
        console.log('📋 Using success-object format');
      } else if (data && Array.isArray(data)) {
        // Extra safety check
        customersArray = data;
        console.log('📋 Using nested array format');
      } else {
        console.warn('⚠️ Unknown data format:', data);
        customersArray = [];
      }
      
      console.log(`✅ Setting ${customersArray.length} customers`);
      setCustomers(customersArray);
      setError(null);
      
    } catch (error) {
      console.error('❌ Error fetching customers:', {
        message: error.message,
        stack: error.stack
      });
      setCustomers([]);
      setError('Failed to load customers: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const filterCustomers = () => {
    if (!customers || customers.length === 0) {
      setFilteredCustomers([]);
      return;
    }

    let results = [...customers];

    // Case-insensitive search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(c => 
        c.name?.toLowerCase().includes(term) || 
        (c.houseNo && c.houseNo.toString().toLowerCase().includes(term))
      );
    }
    
    // Block filter
    if (blockFilter !== 'All') {
      results = results.filter(c => 
        c.block?.toLowerCase() === blockFilter.toLowerCase()
      );
    }
    
    // Milk type filter
    if (milkTypeFilter !== 'All') {
      results = results.filter(c => 
        c.milkType?.toLowerCase() === milkTypeFilter.toLowerCase()
      );
    }

    setFilteredCustomers(results);
  };

  const handleSubmit = async (customerData) => {
    setIsLoading(true);
    try {
      const method = editingCustomer ? 'PUT' : 'POST';
      const url = '/api/customers/customers';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData)
      });

      if (!response.ok) throw new Error('Failed to save customer');
      
      const event = new Event('refreshCustomers');
      window.dispatchEvent(event);
      
      setIsFormOpen(false);
      setError(null);
    } catch (error) {
      console.error('Error saving customer:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/customers/customers?id=${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete customer');
      
      const event = new Event('refreshCustomers');
      window.dispatchEvent(event);
      
      setError(null);
    } catch (error) {
      console.error('Error deleting customer:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics
  const totalCustomers = customers.length;
  const filteredCount = filteredCustomers.length;
  const popularMilkType = customers.length > 0 
    ? Object.entries(
        customers.reduce((acc, { milkType }) => {
          acc[milkType] = (acc[milkType] || 0) + 1;
          return acc;
        }, {})
      ).sort((a, b) => b[1] - a[1])[0][0]
    : 'N/A';

  return (
    <div className={styles.customerPage}>
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={styles.pageTitle}
      >
        Customers Information
      </motion.h1>

      {error && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={styles.errorMessage}
        >
          {error}
        </motion.div>
      )}

      {/* Search and Filter Section */}
      <div className={styles.filtersSection}>
        <input
          type="text"
          placeholder="Search by name or house number"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchBar}
          disabled={isLoading}
        />
        
        <select 
          value={blockFilter} 
          onChange={(e) => setBlockFilter(e.target.value)}
          className={styles.filterSelect}
          disabled={isLoading}
        >
          <option value="All">All Blocks</option>
          <option value="Badar Block">Badar Block</option>
          <option value="Bhekewal Block">Bhekewal Block</option>
          <option value="Gulshan Block">Gulshan Block</option>
          <option value="Kamran Block">Kamran Block</option>
          <option value="Karim Block">Karim Block</option>
          <option value="Mehran Block">Mehran Block</option>
          <option value="Nishtar Block">Nishtar Block</option>
          <option value="Nizam Block">Nizam Block</option>
          <option value="Rachna Block">Rachna Block</option>
          <option value="Ravi Block">Ravi Block</option>
          <option value="Raza Block">Raza Block</option>
          <option value="Sikandar Block">Sikandar Block</option>
          <option value="Umar Block">Umar Block</option>
        </select>
        
        <select
          value={milkTypeFilter}
          onChange={(e) => setMilkTypeFilter(e.target.value)}
          className={styles.filterSelect}
          disabled={isLoading}
        >
          <option value="All">All Milk Types</option>
          <option value="Majah">Majah</option>
          <option value="Goka">Goka</option>
          <option value="Mix">Mix</option>
        </select>
      </div>

      {/* Stats Section */}
      <div className={styles.statsSection}>
        <motion.div 
          className={styles.statCard}
          whileHover={{ y: -5 }}
        >
          <h4>Total Customers</h4>
          <p>{totalCustomers}</p>
        </motion.div>
        
        <motion.div 
          className={styles.statCard}
          whileHover={{ y: -5 }}
        >
          <h4>{blockFilter === 'All' ? 'Filtered' : blockFilter} Customers</h4>
          <p>{filteredCount}</p>
        </motion.div>
        
        <motion.div 
          className={styles.statCard}
          whileHover={{ y: -5 }}
        >
          <h4>Most Popular Milk</h4>
          <p>{popularMilkType}</p>
        </motion.div>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={styles.addButton}
        onClick={() => {
          setEditingCustomer(null);
          setIsFormOpen(true);
        }}
        disabled={isLoading}
      >
        {isLoading ? 'Processing...' : 'Add New Customer'}
      </motion.button>

      {isLoading && !isFormOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={styles.loadingSpinner}
        >
          Loading customers...
        </motion.div>
      ) : (
        <CustomerTable 
          customers={filteredCustomers} 
          onEdit={(customer) => {
            setEditingCustomer(customer);
            setIsFormOpen(true);
          }}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      )}

      <AnimatePresence>
        {isFormOpen && (
          <CustomerForm
            customer={editingCustomer}
            onSubmit={handleSubmit}
            onClose={() => setIsFormOpen(false)}
            isLoading={isLoading}
          />
        )}
      </AnimatePresence>
    </div>
  );
}