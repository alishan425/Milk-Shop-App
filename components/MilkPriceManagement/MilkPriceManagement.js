// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import axios from 'axios';
// import { useRouter } from 'next/router';

// const MilkPriceManagement = () => {
//   const router = useRouter();
//   const [prices, setPrices] = useState({
//     goka: '',
//     majah: ''
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);
//   const [currentPrices, setCurrentPrices] = useState({
//     goka: 0,
//     majah: 0
//   });
//   const [priceHistory, setPriceHistory] = useState([]);

//   // Fetch current prices and history on load
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const response = await axios.get('/api/milk-prices');
//         setPriceHistory(response.data);
        
//         if (response.data.length > 0) {
//           const latest = response.data[0]; // Already ordered by dateFrom desc
//           setCurrentPrices({
//             goka: latest.priceGoka || 0,
//             majah: latest.priceMajah || 0
//           });
//         }
//       } catch (error) {
//         console.error('Error fetching prices:', error);
//       }
//     };
    
//     fetchData();
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setPrices(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     // Validate inputs
//     if (!prices.goka || !prices.majah || 
//         isNaN(prices.goka) || isNaN(prices.majah) ||
//         prices.goka <= 0 || prices.majah <= 0) {
//       alert('Please enter valid positive numbers for both prices');
//       return;
//     }

//     setIsLoading(true);
    
//     try {
//       await axios.post('/api/milk-prices', {
//         priceGoka: parseFloat(prices.goka),
//         priceMajah: parseFloat(prices.majah),
//         dateFrom: new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD
//       });
      
//       setSaveSuccess(true);
//       setTimeout(() => {
//         setSaveSuccess(false);
//         router.reload();
//       }, 2000);
//     } catch (error) {
//       console.error('Error saving prices:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 md:p-8">
//       <motion.div 
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ duration: 0.5 }}
//         className="max-w-4xl mx-auto"
//       >
//         {/* Header with animation */}
//         <motion.div
//           initial={{ y: -50 }}
//           animate={{ y: 0 }}
//           transition={{ type: 'spring', stiffness: 100 }}
//           className="text-center mb-10"
//         >
//           <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500 mb-2">
//             Milk Price Management
//           </h1>
//           <p className="text-gray-600">Set current market prices for milk types</p>
//         </motion.div>

//         {/* Current Prices Display */}
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           transition={{ delay: 0.2 }}
//           className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10"
//         >
//           <div className="bg-white p-6 rounded-xl shadow-lg border border-purple-100 transform hover:scale-[1.02] transition-all duration-300">
//             <h3 className="text-xl font-semibold text-purple-700 mb-2">Current Goka Price</h3>
//             <p className="text-3xl font-bold text-blue-600">
//               {currentPrices.goka.toFixed(2)} <span className="text-lg">PKR/L</span>
//             </p>
//           </div>
//           <div className="bg-white p-6 rounded-xl shadow-lg border border-blue-100 transform hover:scale-[1.02] transition-all duration-300">
//             <h3 className="text-xl font-semibold text-blue-700 mb-2">Current Majah Price</h3>
//             <p className="text-3xl font-bold text-purple-600">
//               {currentPrices.majah.toFixed(2)} <span className="text-lg">PKR/L</span>
//             </p>
//           </div>
//         </motion.div>

//         {/* Price Setting Form */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.4 }}
//           className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
//         >
//           <h2 className="text-2xl font-bold text-gray-800 mb-6">Update Milk Prices</h2>
          
//           <form onSubmit={handleSubmit}>
//             <div className="space-y-6">
//               {/* Goka Price Input */}
//               <motion.div
//                 whileHover={{ scale: 1.01 }}
//                 whileTap={{ scale: 0.99 }}
//                 className="relative"
//               >
//                 <label htmlFor="goka" className="block text-sm font-medium text-gray-700 mb-1">
//                   Goka Price (PKR/L)
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="number"
//                     id="goka"
//                     name="goka"
//                     value={prices.goka}
//                     onChange={handleInputChange}
//                     step="0.01"
//                     min="0"
//                     className="w-full p-4 pl-12 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-lg font-medium"
//                     placeholder="Enter price"
//                     required
//                   />
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <span className="text-purple-500 font-bold">Rs.</span>
//                   </div>
//                 </div>
//               </motion.div>

//               {/* Majah Price Input */}
//               <motion.div
//                 whileHover={{ scale: 1.01 }}
//                 whileTap={{ scale: 0.99 }}
//                 className="relative"
//               >
//                 <label htmlFor="majah" className="block text-sm font-medium text-gray-700 mb-1">
//                   Majah Price (PKR/L)
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="number"
//                     id="majah"
//                     name="majah"
//                     value={prices.majah}
//                     onChange={handleInputChange}
//                     step="0.01"
//                     min="0"
//                     className="w-full p-4 pl-12 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-medium"
//                     placeholder="Enter price"
//                     required
//                   />
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <span className="text-blue-500 font-bold">Rs.</span>
//                   </div>
//                 </div>
//               </motion.div>

//               {/* Submit Button */}
//               <motion.button
//                 type="submit"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.97 }}
//                 disabled={isLoading}
//                 className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${isLoading ? 'bg-gray-400' : 'bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600'}`}
//               >
//                 {isLoading ? (
//                   <div className="flex items-center justify-center">
//                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Saving...
//                   </div>
//                 ) : 'Update Prices'}
//               </motion.button>
//             </div>
//           </form>
//         </motion.div>

//         {/* Price History Table */}
//         <div className="mt-12 bg-white p-6 rounded-2xl shadow-lg">
//           <h3 className="text-xl font-bold text-gray-800 mb-4">Price History</h3>
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goka Price</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Majah Price</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {priceHistory.map((price) => {
//                   const dateObj = new Date(price.dateFrom);
//                   return (
//                     <tr key={price.id}>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {dateObj.toLocaleDateString()}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
//                         {price.priceGoka.toFixed(2)} PKR
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-600 font-medium">
//                         {price.priceMajah.toFixed(2)} PKR
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Success Notification */}
//         <AnimatePresence>
//           {saveSuccess && (
//             <motion.div
//               initial={{ opacity: 0, y: -20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="fixed top-6 right-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50 flex items-center"
//             >
//               <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
//               </svg>
//               Prices updated successfully!
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </motion.div>
//     </div>
//   );
// };

// export default MilkPriceManagement;




import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useRouter } from 'next/router';

const MilkPriceManagement = () => {
  const router = useRouter();
  const [prices, setPrices] = useState({
    goka: '',
    majah: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [currentPrices, setCurrentPrices] = useState({
    goka: 0,
    majah: 0
  });
  const [priceHistory, setPriceHistory] = useState([]);

  // Fetch current prices and history on load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/milk-prices');
        setPriceHistory(response.data);
        
        if (response.data.length > 0) {
          const latest = response.data[0];
          setCurrentPrices({
            goka: latest.priceGoka || 0,
            majah: latest.priceMajah || 0
          });
        }
      } catch (error) {
        console.error('Error fetching prices:', error);
      }
    };
    
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPrices(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!prices.goka || !prices.majah || 
        isNaN(prices.goka) || isNaN(prices.majah) ||
        prices.goka <= 0 || prices.majah <= 0) {
      alert('Please enter valid positive numbers for both prices');
      return;
    }

    setIsLoading(true);
    
    try {
      await axios.post('/api/milk-prices', {
        priceGoka: parseFloat(prices.goka),
        priceMajah: parseFloat(prices.majah),
        dateFrom: new Date().toISOString().split('T')[0]
      });
      
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        router.reload();
      }, 2000);
    } catch (error) {
      console.error('Error saving prices:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-3 sm:p-4 md:p-8 pt-20 md:pt-24">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header with animation */}
        <motion.div
          initial={{ y: -50 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="text-center mb-6 md:mb-10"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500 mb-2 px-4">
            Milk Price Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600 px-4">Set current market prices for milk types</p>
        </motion.div>

        {/* Current Prices Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-10 px-2"
        >
          <div className="bg-white p-4 sm:p-5 md:p-6 rounded-xl shadow-lg border border-purple-100 transform hover:scale-[1.02] transition-all duration-300">
            <h3 className="text-base sm:text-lg md:text-xl font-semibold text-purple-700 mb-2">Current Goka Price</h3>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600">
              {currentPrices.goka.toFixed(2)} <span className="text-sm sm:text-base md:text-lg">PKR/L</span>
            </p>
          </div>
          <div className="bg-white p-4 sm:p-5 md:p-6 rounded-xl shadow-lg border border-blue-100 transform hover:scale-[1.02] transition-all duration-300">
            <h3 className="text-base sm:text-lg md:text-xl font-semibold text-blue-700 mb-2">Current Majah Price</h3>
            <p className="text-2xl sm:text-3xl font-bold text-purple-600">
              {currentPrices.majah.toFixed(2)} <span className="text-sm sm:text-base md:text-lg">PKR/L</span>
            </p>
          </div>
        </motion.div>

        {/* Price Setting Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100 mx-2"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 md:mb-6">Update Milk Prices</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 md:space-y-6">
              {/* Goka Price Input */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="relative"
              >
                <label htmlFor="goka" className="block text-sm font-medium text-gray-700 mb-1">
                  Goka Price (PKR/L)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="goka"
                    name="goka"
                    value={prices.goka}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="w-full p-3 sm:p-4 pl-10 sm:pl-12 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-base sm:text-lg font-medium"
                    placeholder="Enter price"
                    required
                  />
                  <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
                    <span className="text-purple-500 font-bold text-sm sm:text-base">Rs.</span>
                  </div>
                </div>
              </motion.div>

              {/* Majah Price Input */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="relative"
              >
                <label htmlFor="majah" className="block text-sm font-medium text-gray-700 mb-1">
                  Majah Price (PKR/L)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="majah"
                    name="majah"
                    value={prices.majah}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="w-full p-3 sm:p-4 pl-10 sm:pl-12 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base sm:text-lg font-medium"
                    placeholder="Enter price"
                    required
                  />
                  <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
                    <span className="text-blue-500 font-bold text-sm sm:text-base">Rs.</span>
                  </div>
                </div>
              </motion.div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                disabled={isLoading}
                className={`w-full py-3 sm:py-4 px-6 rounded-xl text-white font-bold text-base sm:text-lg shadow-lg transition-all ${isLoading ? 'bg-gray-400' : 'bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600'}`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : 'Update Prices'}
              </motion.button>
            </div>
          </form>
        </motion.div>

        {/* Price History Table */}
        <div className="mt-8 md:mt-12 bg-white p-4 sm:p-6 rounded-2xl shadow-lg mx-2">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Price History</h3>
          
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goka Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Majah Price</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {priceHistory.map((price) => {
                  const dateObj = new Date(price.dateFrom);
                  return (
                    <tr key={price.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dateObj.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                        {price.priceGoka.toFixed(2)} PKR
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-600 font-medium">
                        {price.priceMajah.toFixed(2)} PKR
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {priceHistory.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No price history available</p>
            ) : (
              priceHistory.map((price) => {
                const dateObj = new Date(price.dateFrom);
                return (
                  <motion.div
                    key={price.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                  >
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-200">
                      <span className="text-xs font-medium text-gray-500 uppercase">Date</span>
                      <span className="text-sm font-semibold text-gray-700">
                        {dateObj.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Goka Price</p>
                        <p className="text-base font-bold text-blue-600">
                          {price.priceGoka.toFixed(2)} <span className="text-xs">PKR</span>
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Majah Price</p>
                        <p className="text-base font-bold text-purple-600">
                          {price.priceMajah.toFixed(2)} <span className="text-xs">PKR</span>
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Success Notification */}
        <AnimatePresence>
          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-4 sm:top-6 right-4 sm:right-6 left-4 sm:left-auto bg-green-500 text-white px-4 sm:px-6 py-3 rounded-xl shadow-lg z-50 flex items-center justify-center sm:justify-start"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <span className="text-sm sm:text-base">Prices updated successfully!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default MilkPriceManagement;