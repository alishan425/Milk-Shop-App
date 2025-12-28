// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';

// const MilkTrackingSystem = () => {
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [shift, setShift] = useState('Morning');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [selectedMilkType, setSelectedMilkType] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [customers, setCustomers] = useState([]);
//   const [attendance, setAttendance] = useState([]);
//   const [blocks, setBlocks] = useState([]);
//   const [milkTypes, setMilkTypes] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);

//   // Fetch blocks independently


//   useEffect(() => {
//   const fetchAllBlocks = async () => {
//     try {
//       const response = await axios.get('/api/customers/customer_for_bill', {
//         params: { fetch: 'blocks' }
//       });
//       // Sort blocks alphabetically (case-insensitive)
//       const sortedBlocks = response.data.sort((a, b) => 
//         a.toLowerCase().localeCompare(b.toLowerCase())
//       );
//       setBlocks(sortedBlocks);
//     } catch (error) {
//       console.error('Error fetching blocks:', error);
//     }
//   };
//   fetchAllBlocks();
// }, []);

//   // Fetch customers and attendance when filters change
//   useEffect(() => {
//     fetchCustomers();
//     fetchAttendance();
//   }, [selectedDate, shift, selectedBlock, selectedMilkType]);

//   const fetchCustomers = async () => {
//     try {
//       const response = await axios.get('/api/customers/customer_for_bill', {
//         params: { 
//           block: selectedBlock, 
//           milkType: selectedMilkType,
//           shift
//         }
//       });
      
//       setCustomers(response.data);
      
//       // Extract milk types from the response
//       const uniqueMilkTypes = [...new Set(response.data.map(c => c.milkType))];
//       setMilkTypes(uniqueMilkTypes);
//     } catch (error) {
//       console.error('Fetch error:', error);
//     }
//   };

//   // const fetchAttendance = async () => {
//   //   setIsLoading(true);
//   //   try {
//   //     const dateStr = selectedDate.toLocaleDateString('en-CA');
//   //     const response = await axios.get(`/api/attendance/${dateStr}`, {
//   //       params: { 
//   //         shift,
//   //         block: selectedBlock,
//   //         milkType: selectedMilkType
//   //       }
//   //     });
      
//   //     const transformedData = response.data.map(item => ({
//   //       customer: item.customer,
//   //       attendance: item.attendance,
//   //       recordId: item.recordId,
//   //       originalLitres: item.attendance.litres
//   //     }));
      
//   //     setAttendance(transformedData);
//   //   } catch (error) {
//   //     console.error('Error fetching attendance:', error);
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };


//   const fetchAttendance = async () => {
//   setIsLoading(true);
//   try {
//     const dateStr = selectedDate.toLocaleDateString('en-CA');
//     const response = await axios.get('/api/attendance/date', {
//       params: { 
//         date: dateStr,
//         shift,
//         block: selectedBlock,
//         milkType: selectedMilkType
//       }
//     });
    
//     // Maintain the same data transformation as before
//     const transformedData = response.data.map(item => ({
//       customer: item.customer,
//       attendance: item.attendance,
//       recordId: item.recordId,
//       originalLitres: item.attendance.litres
//     }));
    
//     setAttendance(transformedData);
//   } catch (error) {
//     console.error('Error fetching attendance:', error);
//     // Optionally add error handling (e.g., show toast notification)
//   } finally {
//     setIsLoading(false);
//   }
// };

//   const handleQuantityChange = (customerId, newLitres) => {
//     setAttendance(prev => 
//       prev.map(item => 
//         item.customer._id === customerId 
//           ? { 
//               ...item, 
//               attendance: {
//                 present: newLitres > 0,
//                 litres: newLitres
//               }
//             } 
//           : item
//       )
//     );
//   };

//   const handleStatusToggle = (customerId) => {
//     setAttendance(prev => 
//       prev.map(item => {
//         if (item.customer._id === customerId) {
//           const newStatus = !item.attendance.present;
//           return { 
//             ...item, 
//             attendance: {
//               present: newStatus,
//               litres: newStatus ? (item.attendance.litres || 1) : 0
//             }
//           };
//         }
//         return item;
//       })
//     );
//   };

//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       const dateStr = selectedDate.toLocaleDateString('en-CA');
//       const updates = attendance.map(item => ({
//         customerId: Number(item.customer.id),
//         _id: Number(item.customer.id),
//         status: Boolean(item.attendance.present),
//         litres: parseFloat(item.attendance.litres) || 0,
//         milkType: String(item.customer.milkType || 'Goka')
//       }));

//       const normalizedShift = shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();

//       // await axios.post(`/api/attendance/${dateStr}`, {
//       //   updates,
//       //   shift: normalizedShift
//       // });

//       await axios.post('/api/attendance/date', {
//   date: dateStr,  // Include date in the request body
//   updates,
//   shift: normalizedShift
// });

//       setSaveSuccess(true);
//       setTimeout(() => setSaveSuccess(false), 3000);
//       await Promise.all([fetchCustomers(), fetchAttendance()]);
//     } catch (error) {
//       console.error('Save Failed:', error);
//       alert(`Save failed: ${error.response?.data?.error || error.message}`);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // const filteredCustomers = customers
//   //   .filter(customer => customer.shifts.includes(shift))
//   //   .filter(customer => {
//   //     if (!searchTerm) return true;
//   //     const term = searchTerm.toLowerCase();
//   //     return (
//   //       customer.name.toLowerCase().includes(term) ||
//   //       (customer.contact && customer.contact.toString().includes(term))
//   //     );
//   //   });

// const filteredCustomers = customers
//   .filter(customer => customer.shifts.includes(shift))
//   .filter(customer => {
//     if (!searchTerm) return true;
//     const term = searchTerm.toLowerCase();
//     return (
//       customer.name.toLowerCase().includes(term) ||
//       (customer.houseNo && customer.houseNo.toString().toLowerCase().includes(term))
//     );
//   });

//   const totalLitres = attendance.reduce((sum, item) => sum + (item.attendance.present ? item.attendance.litres : 0), 0);
//   const presentCustomers = attendance.filter(item => item.attendance.present).length;

//   return (
//     <div className="min-h-screen bg-gray-50 p-4 md:p-8">
//       <motion.div 
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="max-w-6xl mx-auto"
//       >
//         {/* Header */}
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
//           <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Milk Delivery Tracking</h1>
          
//           <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
//             <div className="flex-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
//               <DatePicker
//                 selected={selectedDate}
//                 onChange={date => setSelectedDate(date)}
//                 maxDate={new Date()}
//                 className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
//               />
//             </div>
            
//             <div className="flex-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
//               <div className="flex rounded-md shadow-sm">
//                 <button
//                   onClick={() => setShift('Morning')}
//                   className={`flex-1 py-2 px-4 rounded-l-md ${shift === 'Morning' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
//                 >
//                   Morning
//                 </button>
//                 <button
//                   onClick={() => setShift('Evening')}
//                   className={`flex-1 py-2 px-4 rounded-r-md ${shift === 'Evening' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
//                 >
//                   Evening
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <motion.div 
//           className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.1 }}
//         >
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
//             <select
//               value={selectedBlock}
//               onChange={(e) => setSelectedBlock(e.target.value)}
//               className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
//             >
//               <option value="all">All Blocks</option>
//               {blocks.map(block => (
//                 <option key={block} value={block}>{block}</option>
//               ))}
//             </select>
//           </div>
          
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Milk Type</label>
//             <select
//               value={selectedMilkType}
//               onChange={(e) => setSelectedMilkType(e.target.value)}
//               className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
//             >
//               <option value="all">All Types</option>
//               {milkTypes.map(type => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Name or House No"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full p-2 border border-gray-300 rounded-md shadow-sm pl-10"
//               />
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
          
//           <div className="flex items-end">
//             <button
//               onClick={handleSave}
//               disabled={isSaving}
//               className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md shadow-sm flex items-center justify-center"
//             >
//               {isSaving ? (
//                 <>
//                   <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Saving...
//                 </>
//               ) : 'Save Day'}
//             </button>
//           </div>
//         </motion.div>

//         {/* Summary Cards */}
//         <motion.div 
//           className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-lg font-medium text-gray-700">Total Litres</h3>
//             <p className="text-3xl font-bold text-blue-600">{totalLitres.toFixed(1)} L</p>
//           </div>
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-lg font-medium text-gray-700">Customers Present</h3>
//             <p className="text-3xl font-bold text-green-600">{presentCustomers}/{filteredCustomers.length}</p>
//           </div>
//         </motion.div>

//         {/* Save Success Notification */}
//         <AnimatePresence>
//           {saveSuccess && (
//             <motion.div
//               initial={{ opacity: 0, y: -20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50"
//             >
//               Data saved successfully!
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Customer Table */}
//         <motion.div 
//           className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.3 }}
//         >
//           {isLoading ? (
//             <div className="p-8 flex justify-center items-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//             </div>
//           ) : (
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Milk Type</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   <AnimatePresence>
//                     {filteredCustomers.map((customer, index) => {
//                       const attendanceRecord = attendance.find(item => item.customer._id === customer._id)?.attendance || {
//                         present: true,
//                         litres: 1
//                       };
//                       return (
//                         <motion.tr
//                           key={customer._id}
//                           initial={{ opacity: 0, y: 10 }}
//                           animate={{ opacity: 1, y: 0 }}
//                           transition={{ delay: index * 0.05 }}
//                           className="hover:bg-gray-50"
//                         >
//                           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.name}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             <button
//                               onClick={() => handleStatusToggle(customer._id)}
//                               className={`px-3 py-1 rounded-full text-xs font-medium ${
//                                 attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                               }`}
//                             >
//                               {attendanceRecord.present ? 'Present' : 'Absent'}
//                             </button>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             <div className="flex items-center gap-2">
//                               <button
//                                 onClick={() => handleQuantityChange(customer._id, Math.max(0, attendanceRecord.litres - 0.5))}
//                                 disabled={!attendanceRecord.present}
//                                 className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                               >
//                                 -
//                               </button>
//                               <motion.span
//                                 key={`litres-${customer._id}-${attendanceRecord.litres}`}
//                                 initial={{ scale: 1.2 }}
//                                 animate={{ scale: 1 }}
//                                 className="w-12 text-center"
//                               >
//                                 {attendanceRecord.litres.toFixed(1)}
//                               </motion.span>
//                               <button
//                                 onClick={() => handleQuantityChange(customer._id, attendanceRecord.litres + 0.5)}
//                                 disabled={!attendanceRecord.present}
//                                 className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                               >
//                                 +
//                               </button>
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             <button className="text-blue-600 hover:text-blue-800">Details</button>
//                           </td>
//                         </motion.tr>
//                       );
//                     })}
//                   </AnimatePresence>
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// };

// export default MilkTrackingSystem;





// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';

// const MilkTrackingSystem = () => {
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [shift, setShift] = useState('Morning');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [selectedMilkType, setSelectedMilkType] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [customers, setCustomers] = useState([]);
//   const [attendance, setAttendance] = useState([]);
//   const [blocks, setBlocks] = useState([]);
//   const [milkTypes, setMilkTypes] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);

//   // Fetch blocks independently
//   useEffect(() => {
//     const fetchAllBlocks = async () => {
//       try {
//         const response = await axios.get('/api/customers/customer_for_bill', {
//           params: { fetch: 'blocks' }
//         });
//         const sortedBlocks = response.data.sort((a, b) => 
//           a.toLowerCase().localeCompare(b.toLowerCase())
//         );
//         setBlocks(sortedBlocks);
//       } catch (error) {
//         console.error('Error fetching blocks:', error);
//       }
//     };
//     fetchAllBlocks();
//   }, []);

//   // Fetch customers and attendance when filters change
//   useEffect(() => {
//     fetchCustomers();
//     fetchAttendance();
//   }, [selectedDate, shift, selectedBlock, selectedMilkType]);

//   const fetchCustomers = async () => {
//     try {
//       const response = await axios.get('/api/customers/customer_for_bill', {
//         params: { 
//           block: selectedBlock, 
//           milkType: selectedMilkType,
//           shift
//         }
//       });
      
//       setCustomers(response.data);
      
//       const uniqueMilkTypes = [...new Set(response.data.map(c => c.milkType))];
//       setMilkTypes(uniqueMilkTypes);
//     } catch (error) {
//       console.error('Fetch error:', error);
//     }
//   };

//   const fetchAttendance = async () => {
//     setIsLoading(true);
//     try {
//       const dateStr = selectedDate.toLocaleDateString('en-CA');
//       const response = await axios.get('/api/attendance/date', {
//         params: { 
//           date: dateStr,
//           shift,
//           block: selectedBlock,
//           milkType: selectedMilkType
//         }
//       });
      
//       const transformedData = response.data.map(item => ({
//         customer: item.customer,
//         attendance: item.attendance,
//         recordId: item.recordId,
//         originalLitres: item.attendance.litres
//       }));
      
//       setAttendance(transformedData);
//     } catch (error) {
//       console.error('Error fetching attendance:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleQuantityChange = (customerId, newLitres) => {
//     setAttendance(prev => 
//       prev.map(item => 
//         item.customer._id === customerId 
//           ? { 
//               ...item, 
//               attendance: {
//                 present: newLitres > 0,
//                 litres: newLitres
//               }
//             } 
//           : item
//       )
//     );
//   };

//   const handleStatusToggle = (customerId) => {
//     setAttendance(prev => 
//       prev.map(item => {
//         if (item.customer._id === customerId) {
//           const newStatus = !item.attendance.present;
//           return { 
//             ...item, 
//             attendance: {
//               present: newStatus,
//               litres: newStatus ? (item.attendance.litres || 1) : 0
//             }
//           };
//         }
//         return item;
//       })
//     );
//   };

//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       const dateStr = selectedDate.toLocaleDateString('en-CA');
//       const updates = attendance.map(item => ({
//         customerId: Number(item.customer.id),
//         _id: Number(item.customer.id),
//         status: Boolean(item.attendance.present),
//         litres: parseFloat(item.attendance.litres) || 0,
//         milkType: String(item.customer.milkType || 'Goka')
//       }));

//       const normalizedShift = shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();

//       await axios.post('/api/attendance/date', {
//         date: dateStr,
//         updates,
//         shift: normalizedShift
//       });

//       setSaveSuccess(true);
//       setTimeout(() => setSaveSuccess(false), 3000);
//       await Promise.all([fetchCustomers(), fetchAttendance()]);
//     } catch (error) {
//       console.error('Save Failed:', error);
//       alert(`Save failed: ${error.response?.data?.error || error.message}`);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const filteredCustomers = customers
//     .filter(customer => customer.shifts.includes(shift))
//     .filter(customer => {
//       if (!searchTerm) return true;
//       const term = searchTerm.toLowerCase();
//       return (
//         customer.name.toLowerCase().includes(term) ||
//         (customer.houseNo && customer.houseNo.toString().toLowerCase().includes(term))
//       );
//     });

//   const totalLitres = attendance.reduce((sum, item) => sum + (item.attendance.present ? item.attendance.litres : 0), 0);
//   const presentCustomers = attendance.filter(item => item.attendance.present).length;

//   // Mobile Customer Card Component
//   const CustomerCard = ({ customer, attendanceRecord, index }) => (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ delay: index * 0.05 }}
//       className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3"
//     >
//       {/* Header */}
//       <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-200">
//         <div>
//           <h3 className="font-semibold text-gray-900 text-base">{customer.name}</h3>
//           <p className="text-sm text-gray-500">
//             {customer.houseNo} - {customer.block}
//           </p>
//         </div>
//         <button
//   onClick={() => handleStatusToggle(customer._id)}
//   className={`px-5 py-2.5 rounded-full text-base font-bold ${
//     attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//   }`}
// >
//           {attendanceRecord.present ? 'Present' : 'Absent'}
//         </button>
//       </div>

//       {/* Details */}
//       <div className="grid grid-cols-2 gap-3 mb-3">
//         <div>
//           <p className="text-xs text-gray-500">Contact</p>
//           <p className="text-sm font-medium text-gray-900">{customer.contact || 'N/A'}</p>
//         </div>
//         <div>
//           <p className="text-xs text-gray-500">Milk Type</p>
//           <p className="text-sm font-medium text-gray-900">{customer.milkType}</p>
//         </div>
//       </div>

//       {/* Quantity Control */}
//       <div className="bg-gray-50 rounded-lg p-3">
//         <p className="text-xs text-gray-500 mb-2">Quantity (Litres)</p>
//         <div className="flex items-center justify-center gap-3">
//           <button
//             onClick={() => handleQuantityChange(customer._id, Math.max(0, attendanceRecord.litres - 0.5))}
//             disabled={!attendanceRecord.present}
//             className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
//           >
//             -
//           </button>
//           <motion.span
//             key={`litres-${customer._id}-${attendanceRecord.litres}`}
//             initial={{ scale: 1.2 }}
//             animate={{ scale: 1 }}
//             className="text-2xl font-bold text-blue-600 w-20 text-center"
//           >
//             {attendanceRecord.litres.toFixed(1)}
//           </motion.span>
//           <button
//             onClick={() => handleQuantityChange(customer._id, attendanceRecord.litres + 0.5)}
//             disabled={!attendanceRecord.present}
//             className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
//           >
//             +
//           </button>
//         </div>
//       </div>
//     </motion.div>
//   );

//   return (
//     <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-8 pt-20 md:pt-24">
//       <motion.div 
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="max-w-6xl mx-auto"
//       >
//         {/* Header */}
//         <div className="mb-4 md:mb-6">
//           <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4">
//             Milk Delivery Tracking
//           </h1>
          
//           {/* Date and Shift Controls */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
//               <DatePicker
//                 selected={selectedDate}
//                 onChange={date => setSelectedDate(date)}
//                 maxDate={new Date()}
//                 className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
//                 dateFormat="dd/MM/yyyy"
//               />
//             </div>
            
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
//               <div className="grid grid-cols-2 gap-2">
//                 <button
//                   onClick={() => setShift('Morning')}
//                   className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
//                     shift === 'Morning' 
//                       ? 'bg-blue-600 text-white shadow-md' 
//                       : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//                   }`}
//                 >
//                   Morning
//                 </button>
//                 <button
//                   onClick={() => setShift('Evening')}
//                   className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
//                     shift === 'Evening' 
//                       ? 'bg-blue-600 text-white shadow-md' 
//                       : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//                   }`}
//                 >
//                   Evening
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <motion.div 
//           className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.1 }}
//         >
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
//             <select
//               value={selectedBlock}
//               onChange={(e) => setSelectedBlock(e.target.value)}
//               className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
//             >
//               <option value="all">All Blocks</option>
//               {blocks.map(block => (
//                 <option key={block} value={block}>{block}</option>
//               ))}
//             </select>
//           </div>
          
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Milk Type</label>
//             <select
//               value={selectedMilkType}
//               onChange={(e) => setSelectedMilkType(e.target.value)}
//               className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
//             >
//               <option value="all">All Types</option>
//               {milkTypes.map(type => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Name or House No"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg shadow-sm text-base"
//               />
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Summary Cards */}
//         <motion.div 
//           className="grid grid-cols-2 gap-3 mb-4"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-sm font-medium text-gray-600 mb-1">Total Litres</h3>
//             <p className="text-2xl sm:text-3xl font-bold text-blue-600">{totalLitres.toFixed(1)} L</p>
//           </div>
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-sm font-medium text-gray-600 mb-1">Present</h3>
//             <p className="text-2xl sm:text-3xl font-bold text-green-600">{presentCustomers}/{filteredCustomers.length}</p>
//           </div>
//         </motion.div>

//         {/* Save Button - Sticky on Mobile */}
//         <div className="sticky top-16 md:top-20 z-10 mb-4">
//           <motion.button
//             whileHover={{ scale: 1.02 }}
//             whileTap={{ scale: 0.98 }}
//             onClick={handleSave}
//             disabled={isSaving}
//             className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 px-6 rounded-lg shadow-lg font-semibold text-base flex items-center justify-center disabled:opacity-70"
//           >
//             {isSaving ? (
//               <>
//                 <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//                 Saving...
//               </>
//             ) : (
//               <>
//                 <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                 </svg>
//                 Save Day
//               </>
//             )}
//           </motion.button>
//         </div>

//         {/* Save Success Notification */}
//         <AnimatePresence>
//           {saveSuccess && (
//             <motion.div
//               initial={{ opacity: 0, y: -20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="fixed top-20 md:top-24 left-4 right-4 md:left-auto md:right-4 md:w-auto bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center justify-center"
//             >
//               <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//               </svg>
//               Data saved successfully!
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Customer List - Cards on Mobile, Table on Desktop */}
//         <motion.div 
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.3 }}
//         >
//           {isLoading ? (
//             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 flex justify-center items-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//             </div>
//           ) : (
//             <>
//               {/* Mobile Card View */}
//               <div className="block lg:hidden">
//                 <AnimatePresence>
//                   {filteredCustomers.map((customer, index) => {
//                     const attendanceRecord = attendance.find(item => item.customer._id === customer._id)?.attendance || {
//                       present: true,
//                       litres: 1
//                     };
//                     return (
//                       <CustomerCard 
//                         key={customer._id}
//                         customer={customer}
//                         attendanceRecord={attendanceRecord}
//                         index={index}
//                       />
//                     );
//                   })}
//                 </AnimatePresence>
//                 {filteredCustomers.length === 0 && (
//                   <div className="text-center py-12 text-gray-500">
//                     No customers found for selected filters
//                   </div>
//                 )}
//               </div>

//               {/* Desktop Table View */}
//               <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//                 <div className="overflow-x-auto">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Milk Type</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-gray-200">
//                       <AnimatePresence>
//                         {filteredCustomers.map((customer, index) => {
//                           const attendanceRecord = attendance.find(item => item.customer._id === customer._id)?.attendance || {
//                             present: true,
//                             litres: 1
//                           };
//                           return (
//                             <motion.tr
//                               key={customer._id}
//                               initial={{ opacity: 0, y: 10 }}
//                               animate={{ opacity: 1, y: 0 }}
//                               transition={{ delay: index * 0.05 }}
//                               className="hover:bg-gray-50"
//                             >
//                               <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.name}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <button
//                                   onClick={() => handleStatusToggle(customer._id)}
//                                   className={`px-3 py-1 rounded-full text-xs font-medium ${
//                                     attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                                   }`}
//                                 >
//                                   {attendanceRecord.present ? 'Present' : 'Absent'}
//                                 </button>
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <div className="flex items-center gap-2">
//                                   <button
//                                     onClick={() => handleQuantityChange(customer._id, Math.max(0, attendanceRecord.litres - 0.5))}
//                                     disabled={!attendanceRecord.present}
//                                     className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                                   >
//                                     -
//                                   </button>
//                                   <motion.span
//                                     key={`litres-${customer._id}-${attendanceRecord.litres}`}
//                                     initial={{ scale: 1.2 }}
//                                     animate={{ scale: 1 }}
//                                     className="w-12 text-center font-medium"
//                                   >
//                                     {attendanceRecord.litres.toFixed(1)}
//                                   </motion.span>
//                                   <button
//                                     onClick={() => handleQuantityChange(customer._id, attendanceRecord.litres + 0.5)}
//                                     disabled={!attendanceRecord.present}
//                                     className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                                   >
//                                     +
//                                   </button>
//                                 </div>
//                               </td>
//                             </motion.tr>
//                           );
//                         })}
//                       </AnimatePresence>
//                     </tbody>
//                   </table>
//                 </div>
//                 {filteredCustomers.length === 0 && (
//                   <div className="text-center py-12 text-gray-500">
//                     No customers found for selected filters
//                   </div>
//                 )}
//               </div>
//             </>
//           )}
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// };

// export default MilkTrackingSystem;





// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';

// const MilkTrackingSystem = () => {
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [shift, setShift] = useState('Morning');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [selectedMilkType, setSelectedMilkType] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [customers, setCustomers] = useState([]);
//   const [attendance, setAttendance] = useState([]);
//   const [blocks, setBlocks] = useState([]);
//   const [milkTypes, setMilkTypes] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);

//   useEffect(() => {
//     const fetchAllBlocks = async () => {
//       try {
//         const response = await axios.get('/api/customers/customer_for_bill', {
//           params: { fetch: 'blocks' }
//         });
//         const sortedBlocks = response.data.sort((a, b) =>
//           a.toLowerCase().localeCompare(b.toLowerCase())
//         );
//         setBlocks(sortedBlocks);
//       } catch (error) {
//         console.error('Error fetching blocks:', error);
//       }
//     };
//     fetchAllBlocks();
//   }, []);

//   useEffect(() => {
//     fetchCustomers();
//     fetchAttendance();
//   }, [selectedDate, shift, selectedBlock, selectedMilkType]);

//   const fetchCustomers = async () => {
//     try {
//       const response = await axios.get('/api/customers/customer_for_bill', {
//         params: {
//           block: selectedBlock,
//           milkType: selectedMilkType,
//           shift
//         }
//       });
     
//       setCustomers(response.data);
     
//       const uniqueMilkTypes = [...new Set(response.data.map(c => c.milkType))];
//       setMilkTypes(uniqueMilkTypes);
//     } catch (error) {
//       console.error('Fetch error:', error);
//     }
//   };

//   const fetchAttendance = async () => {
//     setIsLoading(true);
//     try {
//       const dateStr = selectedDate.toLocaleDateString('en-CA');
//       const response = await axios.get('/api/attendance/date', {
//         params: {
//           date: dateStr,
//           shift,
//           block: selectedBlock,
//           milkType: selectedMilkType
//         }
//       });
     
//       const transformedData = response.data.map(item => ({
//         customer: item.customer,
//         attendance: item.attendance,
//         recordId: item.recordId,
//         originalLitres: item.attendance.litres
//       }));
     
//       setAttendance(transformedData);
//     } catch (error) {
//       console.error('Error fetching attendance:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ✅ FIX: Use correct customer ID field
//   const handleQuantityChange = (customerId, newLitres) => {
//     console.log('🔢 Quantity change:', { customerId, newLitres });
   
//     setAttendance(prev =>
//       prev.map(item => {
//         const itemId = item.customer.id || item.customer._id;
       
//         if (itemId === customerId) {
//           return {
//             ...item,
//             attendance: {
//               present: newLitres > 0,
//               litres: newLitres
//             }
//           };
//         }
//         return item;
//       })
//     );
//   };

//   // ✅ FIX: Use correct customer ID field
//   const handleStatusToggle = (customerId) => {
//     console.log('🔘 Status toggle:', { customerId });
   
//     setAttendance(prev =>
//       prev.map(item => {
//         const itemId = item.customer.id || item.customer._id;
       
//         if (itemId === customerId) {
//           const newStatus = !item.attendance.present;
//           return {
//             ...item,
//             attendance: {
//               present: newStatus,
//               litres: newStatus ? (item.attendance.litres || 1) : 0
//             }
//           };
//         }
//         return item;
//       })
//     );
//   };

//   // ✅ FIX: Proper customer ID extraction and incremental billing
//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       const dateStr = selectedDate.toLocaleDateString('en-CA');
     
//       // Map attendance to updates with correct customer ID
//       const updates = attendance.map(item => {
//         const customerId = item.customer.id || item.customer._id;
       
//         console.log('📦 Preparing update for customer:', {
//           name: item.customer.name,
//           id: customerId,
//           litres: item.attendance.litres,
//           present: item.attendance.present
//         });
       
//         if (!customerId) {
//           console.error('❌ Missing customer ID for:', item.customer);
//           throw new Error(`Customer ${item.customer.name} has no ID`);
//         }
       
//         return {
//           customerId: customerId,
//           _id: customerId,
//           status: Boolean(item.attendance.present),
//           litres: parseFloat(item.attendance.litres) || 0,
//           milkType: String(item.customer.milkType || 'Goka')
//         };
//       });
//       console.log('📤 Sending updates:', updates.length, 'records');
//       const normalizedShift = shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();
//       // ✅ NEW: Save attendance with incremental billing
//       await axios.post('/api/attendance/date', {
//         date: dateStr,
//         updates,
//         shift: normalizedShift
//       });
//       setSaveSuccess(true);
//       setTimeout(() => setSaveSuccess(false), 3000);
//       await Promise.all([fetchCustomers(), fetchAttendance()]);
//     } catch (error) {
//       console.error('Save Failed:', error);
//       alert(`Save failed: ${error.response?.data?.details || error.message}`);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const filteredCustomers = customers
//     .filter(customer => customer.shifts && customer.shifts.includes(shift))
//     .filter(customer => {
//       if (!searchTerm) return true;
//       const term = searchTerm.toLowerCase();
//       return (
//         customer.name.toLowerCase().includes(term) ||
//         (customer.houseNo && customer.houseNo.toString().toLowerCase().includes(term))
//       );
//     });

//   const totalLitres = attendance.reduce((sum, item) => sum + (item.attendance.present ? item.attendance.litres : 0), 0);
//   const presentCustomers = attendance.filter(item => item.attendance.present).length;

//   // Mobile Customer Card Component
//   const CustomerCard = ({ customer, attendanceRecord, index }) => {
//     const customerId = customer.id || customer._id; // ✅ FIX
   
//     return (
//       <motion.div
//         initial={{ opacity: 0, y: 10 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: index * 0.05 }}
//         className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3"
//       >
//         <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-200">
//           <div>
//             <h3 className="font-semibold text-gray-900 text-base">{customer.name}</h3>
//             <p className="text-sm text-gray-500">
//               {customer.houseNo} - {customer.block}
//             </p>
//           </div>
//           <button
//             onClick={() => handleStatusToggle(customerId)}
//             className={`px-5 py-2.5 rounded-full text-base font-bold ${
//               attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//             }`}
//           >
//             {attendanceRecord.present ? 'Present' : 'Absent'}
//           </button>
//         </div>
//         <div className="grid grid-cols-2 gap-3 mb-3">
//           <div>
//             <p className="text-xs text-gray-500">Contact</p>
//             <p className="text-sm font-medium text-gray-900">{customer.contact || 'N/A'}</p>
//           </div>
//           <div>
//             <p className="text-xs text-gray-500">Milk Type</p>
//             <p className="text-sm font-medium text-gray-900">{customer.milkType}</p>
//           </div>
//         </div>
//         <div className="bg-gray-50 rounded-lg p-3">
//           <p className="text-xs text-gray-500 mb-2">Quantity (Litres)</p>
//           <div className="flex items-center justify-center gap-3">
//             <button
//               onClick={() => handleQuantityChange(customerId, Math.max(0, attendanceRecord.litres - 0.5))}
//               disabled={!attendanceRecord.present}
//               className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
//             >
//               -
//             </button>
//             <motion.span
//               key={`litres-${customerId}-${attendanceRecord.litres}`}
//               initial={{ scale: 1.2 }}
//               animate={{ scale: 1 }}
//               className="text-2xl font-bold text-blue-600 w-20 text-center"
//             >
//               {attendanceRecord.litres.toFixed(1)}
//             </motion.span>
//             <button
//               onClick={() => handleQuantityChange(customerId, attendanceRecord.litres + 0.5)}
//               disabled={!attendanceRecord.present}
//               className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
//             >
//               +
//             </button>
//           </div>
//         </div>
//       </motion.div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-8 pt-20 md:pt-24">
//       <motion.div
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="max-w-6xl mx-auto"
//       >
//         <div className="mb-4 md:mb-6">
//           <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4">
//             Milk Delivery Tracking
//           </h1>
         
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
//               <DatePicker
//                 selected={selectedDate}
//                 onChange={date => setSelectedDate(date)}
//                 maxDate={new Date()}
//                 className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
//                 dateFormat="dd/MM/yyyy"
//               />
//             </div>
           
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
//               <div className="grid grid-cols-2 gap-2">
//                 <button
//                   onClick={() => setShift('Morning')}
//                   className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
//                     shift === 'Morning'
//                       ? 'bg-blue-600 text-white shadow-md'
//                       : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//                   }`}
//                 >
//                   Morning
//                 </button>
//                 <button
//                   onClick={() => setShift('Evening')}
//                   className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
//                     shift === 'Evening'
//                       ? 'bg-blue-600 text-white shadow-md'
//                       : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
//                   }`}
//                 >
//                   Evening
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//         <motion.div
//           className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.1 }}
//         >
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
//             <select
//               value={selectedBlock}
//               onChange={(e) => setSelectedBlock(e.target.value)}
//               className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
//             >
//               <option value="all">All Blocks</option>
//               {blocks.map(block => (
//                 <option key={block} value={block}>{block}</option>
//               ))}
//             </select>
//           </div>
         
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Milk Type</label>
//             <select
//               value={selectedMilkType}
//               onChange={(e) => setSelectedMilkType(e.target.value)}
//               className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
//             >
//               <option value="all">All Types</option>
//               {milkTypes.map(type => (
//                 <option key={type} value={type}>{type}</option>
//               ))}
//             </select>
//           </div>
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Name or House No"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg shadow-sm text-base"
//               />
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>
//         <motion.div
//           className="grid grid-cols-2 gap-3 mb-4"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-sm font-medium text-gray-600 mb-1">Total Litres</h3>
//             <p className="text-2xl sm:text-3xl font-bold text-blue-600">{totalLitres.toFixed(1)} L</p>
//           </div>
//           <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//             <h3 className="text-sm font-medium text-gray-600 mb-1">Present</h3>
//             <p className="text-2xl sm:text-3xl font-bold text-green-600">{presentCustomers}/{filteredCustomers.length}</p>
//           </div>
//         </motion.div>
//         <div className="sticky top-16 md:top-20 z-10 mb-4">
//           <motion.button
//             whileHover={{ scale: 1.02 }}
//             whileTap={{ scale: 0.98 }}
//             onClick={handleSave}
//             disabled={isSaving}
//             className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 px-6 rounded-lg shadow-lg font-semibold text-base flex items-center justify-center disabled:opacity-70"
//           >
//             {isSaving ? (
//               <>
//                 <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//                 Saving...
//               </>
//             ) : (
//               <>
//                 <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                 </svg>
//                 Save Day
//               </>
//             )}
//           </motion.button>
//         </div>
//         <AnimatePresence>
//           {saveSuccess && (
//             <motion.div
//               initial={{ opacity: 0, y: -20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="fixed top-20 md:top-24 left-4 right-4 md:left-auto md:right-4 md:w-auto bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center justify-center"
//             >
//               <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//               </svg>
//               Data saved successfully!
//             </motion.div>
//           )}
//         </AnimatePresence>
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.3 }}
//         >
//           {isLoading ? (
//             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 flex justify-center items-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//             </div>
//           ) : (
//             <>
//               <div className="block lg:hidden">
//                 <AnimatePresence>
//                   {filteredCustomers.map((customer, index) => {
//                     const customerId = customer.id || customer._id;
//                     const attendanceRecord = attendance.find(item => {
//                       const itemId = item.customer.id || item.customer._id;
//                       return itemId === customerId;
//                     })?.attendance || {
//                       present: true,
//                       litres: customer.litres || 1
//                     };
//                     return (
//                       <CustomerCard
//                         key={customerId}
//                         customer={customer}
//                         attendanceRecord={attendanceRecord}
//                         index={index}
//                       />
//                     );
//                   })}
//                 </AnimatePresence>
//                 {filteredCustomers.length === 0 && (
//                   <div className="text-center py-12 text-gray-500">
//                     No customers found for selected filters
//                   </div>
//                 )}
//               </div>
//               <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//                 <div className="overflow-x-auto">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Milk Type</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-gray-200">
//                       <AnimatePresence>
//                         {filteredCustomers.map((customer, index) => {
//                           const customerId = customer.id || customer._id;
//                           const attendanceRecord = attendance.find(item => {
//                             const itemId = item.customer.id || item.customer._id;
//                             return itemId === customerId;
//                           })?.attendance || {
//                             present: true,
//                             litres: customer.litres || 1
//                           };
//                           return (
//                             <motion.tr
//                               key={customerId}
//                               initial={{ opacity: 0, y: 10 }}
//                               animate={{ opacity: 1, y: 0 }}
//                               transition={{ delay: index * 0.05 }}
//                               className="hover:bg-gray-50"
//                             >
//                               <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.name}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <button
//                                   onClick={() => handleStatusToggle(customerId)}
//                                   className={`px-3 py-1 rounded-full text-xs font-medium ${
//                                     attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                                   }`}
//                                 >
//                                   {attendanceRecord.present ? 'Present' : 'Absent'}
//                                 </button>
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <div className="flex items-center gap-2">
//                                   <button
//                                     onClick={() => handleQuantityChange(customerId, Math.max(0, attendanceRecord.litres - 0.5))}
//                                     disabled={!attendanceRecord.present}
//                                     className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                                   >
//                                     -
//                                   </button>
//                                   <motion.span
//                                     key={`litres-${customerId}-${attendanceRecord.litres}`}
//                                     initial={{ scale: 1.2 }}
//                                     animate={{ scale: 1 }}
//                                     className="w-12 text-center font-medium"
//                                   >
//                                     {attendanceRecord.litres.toFixed(1)}
//                                   </motion.span>
//                                   <button
//                                     onClick={() => handleQuantityChange(customerId, attendanceRecord.litres + 0.5)}
//                                     disabled={!attendanceRecord.present}
//                                     className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
//                                   >
//                                     +
//                                   </button>
//                                 </div>
//                               </td>
//                             </motion.tr>
//                           );
//                         })}
//                       </AnimatePresence>
//                     </tbody>
//                   </table>
//                 </div>
//                 {filteredCustomers.length === 0 && (
//                   <div className="text-center py-12 text-gray-500">
//                     No customers found for selected filters
//                   </div>
//                 )}
//               </div>
//             </>
//           )}
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// };

// export default MilkTrackingSystem;




import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const MilkTrackingSystem = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [shift, setShift] = useState('Morning');
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [selectedMilkType, setSelectedMilkType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [milkTypes, setMilkTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const fetchAllBlocks = async () => {
      try {
        const response = await axios.get('/api/customers/customer_for_bill', {
          params: { fetch: 'blocks' }
        });
        const sortedBlocks = response.data.sort((a, b) =>
          a.toLowerCase().localeCompare(b.toLowerCase())
        );
        setBlocks(sortedBlocks);
      } catch (error) {
        console.error('Error fetching blocks:', error);
      }
    };
    fetchAllBlocks();
  }, []);

  useEffect(() => {
    fetchCustomers();
    fetchAttendance();
  }, [selectedDate, shift, selectedBlock, selectedMilkType]);

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('/api/customers/customer_for_bill', {
        params: {
          block: selectedBlock,
          milkType: selectedMilkType,
          shift
        }
      });
      
      setCustomers(response.data);
      
      const uniqueMilkTypes = [...new Set(response.data.map(c => c.milkType))];
      setMilkTypes(uniqueMilkTypes);
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  const fetchAttendance = async () => {
    setIsLoading(true);
    try {
      const dateStr = selectedDate.toLocaleDateString('en-CA');
      const response = await axios.get('/api/attendance/date', {
        params: {
          date: dateStr,
          shift,
          block: selectedBlock,
          milkType: selectedMilkType
        }
      });
      
      const transformedData = response.data.map(item => ({
        customer: item.customer,
        attendance: item.attendance,
        recordId: item.recordId,
        originalLitres: item.attendance.litres
      }));
      
      setAttendance(transformedData);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuantityChange = (customerId, newLitres) => {
    console.log('🔢 Quantity change:', { customerId, newLitres });
    
    setAttendance(prev =>
      prev.map(item => {
        const itemId = item.customer.id || item.customer._id;
        
        if (itemId === customerId) {
          return {
            ...item,
            attendance: {
              present: newLitres > 0,
              litres: newLitres
            }
          };
        }
        return item;
      })
    );
  };

  const handleStatusToggle = (customerId) => {
    console.log('🔘 Status toggle:', { customerId });
    
    setAttendance(prev =>
      prev.map(item => {
        const itemId = item.customer.id || item.customer._id;
        
        if (itemId === customerId) {
          const newStatus = !item.attendance.present;
          return {
            ...item,
            attendance: {
              present: newStatus,
              litres: newStatus ? (item.attendance.litres || 1) : 0
            }
          };
        }
        return item;
      })
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const dateStr = selectedDate.toLocaleDateString('en-CA');
      
      const updates = attendance.map(item => {
        const customerId = item.customer.id || item.customer._id;
        
        console.log('📦 Preparing update for customer:', {
          name: item.customer.name,
          id: customerId,
          litres: item.attendance.litres,
          present: item.attendance.present
        });
        
        if (!customerId) {
          console.error('❌ Missing customer ID for:', item.customer);
          throw new Error(`Customer ${item.customer.name} has no ID`);
        }
        
        return {
          customerId: customerId,
          _id: customerId,
          status: Boolean(item.attendance.present),
          litres: parseFloat(item.attendance.litres) || 0,
          milkType: String(item.customer.milkType || 'Goka')
        };
      });
      console.log('📤 Sending updates:', updates.length, 'records');
      const normalizedShift = shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();
      
      await axios.post('/api/attendance/date', {
        date: dateStr,
        updates,
        shift: normalizedShift
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await Promise.all([fetchCustomers(), fetchAttendance()]);
    } catch (error) {
      console.error('Save Failed:', error);
      alert(`Save failed: ${error.response?.data?.details || error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCustomers = customers
    .filter(customer => customer.shifts && customer.shifts.includes(shift))
    .filter(customer => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        customer.name.toLowerCase().includes(term) ||
        (customer.houseNo && customer.houseNo.toString().toLowerCase().includes(term))
      );
    });

  const totalLitres = attendance.reduce((sum, item) => sum + (item.attendance.present ? item.attendance.litres : 0), 0);
  const presentCustomers = attendance.filter(item => item.attendance.present).length;

  const CustomerCard = ({ customer, attendanceRecord, index }) => {
    const customerId = customer.id || customer._id;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3"
      >
        <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-200">
          <div>
            <h3 className="font-semibold text-gray-900 text-base">{customer.name}</h3>
            <p className="text-sm text-gray-500">
              {customer.houseNo} - {customer.block}
            </p>
          </div>
          <button
            onClick={() => handleStatusToggle(customerId)}
            className={`px-5 py-2.5 rounded-full text-base font-bold ${
              attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {attendanceRecord.present ? 'Present' : 'Absent'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <p className="text-xs text-gray-500">Contact</p>
            <p className="text-sm font-medium text-gray-900">{customer.contact || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Milk Type</p>
            <p className="text-sm font-medium text-gray-900">{customer.milkType}</p>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-2">Quantity (Litres)</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => handleQuantityChange(customerId, Math.max(0, attendanceRecord.litres - 0.5))}
              disabled={!attendanceRecord.present}
              className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
            >
              -
            </button>
            <motion.span
              key={`litres-${customerId}-${attendanceRecord.litres}`}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="text-2xl font-bold text-blue-600 w-20 text-center"
            >
              {attendanceRecord.litres.toFixed(1)}
            </motion.span>
            <button
              onClick={() => handleQuantityChange(customerId, attendanceRecord.litres + 0.5)}
              disabled={!attendanceRecord.present}
              className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold text-gray-700"
            >
              +
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-8 pt-20 md:pt-24">
      {/* ✅ ADD: Custom DatePicker Styling for Mobile */}
      <style jsx global>{`
        /* Mobile-responsive DatePicker fixes */
        @media (max-width: 768px) {
          .react-datepicker-popper {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            z-index: 9999 !important;
            width: 90vw !important;
            max-width: 350px !important;
          }
          
          .react-datepicker {
            width: 100% !important;
            font-size: 0.9rem !important;
          }
          
          .react-datepicker__month-container {
            width: 100% !important;
          }
          
          .react-datepicker__header {
            padding-top: 12px !important;
          }
          
          .react-datepicker__day-name,
          .react-datepicker__day {
            width: 2.2rem !important;
            line-height: 2.2rem !important;
            margin: 0.2rem !important;
          }
          
          .react-datepicker__current-month {
            font-size: 1rem !important;
          }
          
          .react-datepicker__navigation {
            top: 16px !important;
          }
          
          /* Dark overlay for mobile */
          .react-datepicker-popper[data-placement^="bottom"]::before,
          .react-datepicker-popper[data-placement^="top"]::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: -1;
          }
        }
        
        /* Desktop styles */
        @media (min-width: 769px) {
          .react-datepicker-popper {
            z-index: 50 !important;
          }
        }
      `}</style>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="mb-4 md:mb-6">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4">
            Milk Delivery Tracking
          </h1>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <DatePicker
                selected={selectedDate}
                onChange={date => setSelectedDate(date)}
                maxDate={new Date()}
                className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
                dateFormat="dd/MM/yyyy"
                popperClassName="mobile-responsive-datepicker"
                popperPlacement="auto"
                showPopperArrow={false}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShift('Morning')}
                  className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
                    shift === 'Morning'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Morning
                </button>
                <button
                  onClick={() => setShift('Evening')}
                  className={`py-2.5 px-4 rounded-lg font-medium transition-all ${
                    shift === 'Evening'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Evening
                </button>
              </div>
            </div>
          </div>
        </div>
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
            <select
              value={selectedBlock}
              onChange={(e) => setSelectedBlock(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
            >
              <option value="all">All Blocks</option>
              {blocks.map(block => (
                <option key={block} value={block}>{block}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Milk Type</label>
            <select
              value={selectedMilkType}
              onChange={(e) => setSelectedMilkType(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-base"
            >
              <option value="all">All Types</option>
              {milkTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Name or House No"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg shadow-sm text-base"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div
          className="grid grid-cols-2 gap-3 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 mb-1">Total Litres</h3>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600">{totalLitres.toFixed(1)} L</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 mb-1">Present</h3>
            <p className="text-2xl sm:text-3xl font-bold text-green-600">{presentCustomers}/{filteredCustomers.length}</p>
          </div>
        </motion.div>
        <div className="sticky top-16 md:top-20 z-10 mb-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 px-6 rounded-lg shadow-lg font-semibold text-base flex items-center justify-center disabled:opacity-70"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Day
              </>
            )}
          </motion.button>
        </div>
        <AnimatePresence>
          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-20 md:top-24 left-4 right-4 md:left-auto md:right-4 md:w-auto bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Data saved successfully!
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <>
              <div className="block lg:hidden">
                <AnimatePresence>
                  {filteredCustomers.map((customer, index) => {
                    const customerId = customer.id || customer._id;
                    const attendanceRecord = attendance.find(item => {
                      const itemId = item.customer.id || item.customer._id;
                      return itemId === customerId;
                    })?.attendance || {
                      present: true,
                      litres: customer.litres || 1
                    };
                    return (
                      <CustomerCard
                        key={customerId}
                        customer={customer}
                        attendanceRecord={attendanceRecord}
                        index={index}
                      />
                    );
                  })}
                </AnimatePresence>
                {filteredCustomers.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    No customers found for selected filters
                  </div>
                )}
              </div>
              <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Milk Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      <AnimatePresence>
                        {filteredCustomers.map((customer, index) => {
                          const customerId = customer.id || customer._id;
                          const attendanceRecord = attendance.find(item => {
                            const itemId = item.customer.id || item.customer._id;
                            return itemId === customerId;
                          })?.attendance || {
                            present: true,
                            litres: customer.litres || 1
                          };
                          return (
                            <motion.tr
                              key={customerId}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="hover:bg-gray-50"
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <button
                                  onClick={() => handleStatusToggle(customerId)}
                                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {attendanceRecord.present ? 'Present' : 'Absent'}
                                </button>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleQuantityChange(customerId, Math.max(0, attendanceRecord.litres - 0.5))}
                                    disabled={!attendanceRecord.present}
                                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                                  >
                                    -
                                  </button>
                                  <motion.span
                                    key={`litres-${customerId}-${attendanceRecord.litres}`}
                                    initial={{ scale: 1.2 }}
                                    animate={{ scale: 1 }}
                                    className="w-12 text-center font-medium"
                                  >
                                    {attendanceRecord.litres.toFixed(1)}
                                  </motion.span>
                                  <button
                                    onClick={() => handleQuantityChange(customerId, attendanceRecord.litres + 0.5)}
                                    disabled={!attendanceRecord.present}
                                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
                {filteredCustomers.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    No customers found for selected filters
                  </div>
                )}
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default MilkTrackingSystem;