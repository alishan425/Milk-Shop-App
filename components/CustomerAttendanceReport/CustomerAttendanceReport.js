// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';

// const CustomerAttendanceReport = () => {
//   const [blocks, setBlocks] = useState([]);
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [fromDate, setFromDate] = useState(new Date());
//   const [toDate, setToDate] = useState(new Date());
//   const [reportData, setReportData] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isGenerating, setIsGenerating] = useState(false);

//   // Fetch blocks and customers
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [blocksRes, customersRes] = await Promise.all([
//           axios.get('/api/customers/customerReportAPI?endpoint=blocks'),
//           axios.get('/api/customers/customerReportAPI?endpoint=customers')
//         ]);
        
//         setBlocks(blocksRes.data);
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//       }
//     };
    
//     fetchData();
//   }, []);

//   // Filter customers based on search term and block
//   useEffect(() => {
//     let results = customers;
    
//     if (selectedBlock !== 'all') {
//       results = results.filter(c => c.block === selectedBlock);
//     }
    
//     if (searchTerm) {
//       const term = searchTerm.toLowerCase();
//       results = results.filter(c => 
//         c.name.toLowerCase().includes(term) || 
//         (c.houseNo && c.houseNo.toString().toLowerCase().includes(term))
//       );
//     }
    
//     setFilteredCustomers(results);
//   }, [searchTerm, selectedBlock, customers]);

//   const generateReport = async () => {
//     if (!selectedCustomer) return;
    
//     setIsGenerating(true);
//     try {
//       const formatDate = (date) => {
//         const d = new Date(date);
//         const year = d.getFullYear();
//         const month = String(d.getMonth() + 1).padStart(2, '0');
//         const day = String(d.getDate()).padStart(2, '0');
//         return `${year}-${month}-${day}`;
//       };

//       const response = await axios.get('/api/customers/customerReportAPI', {
//         params: {
//           endpoint: 'report',
//           customerId: selectedCustomer.id,
//           fromDate: formatDate(fromDate),
//           toDate: formatDate(toDate)
//         }
//       });
      
//       setReportData(response.data);
//     } catch (error) {
//       console.error('Error generating report:', error);
//       alert('Failed to generate report');
//     } finally {
//       setIsGenerating(false);
//     }
//   };

// // Replace the printSlip function in CustomerAttendanceReport.jsx

// const printSlip = () => {
//   const printWindow = window.open('', '_blank');
  
//   // Calculate total amount
//   const totalAmount = reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0);
  
//   printWindow.document.write(`
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <title>Customer Attendance Report</title>
//       <style>
//         body { 
//           font-family: Arial, sans-serif; 
//           margin: 0; 
//           padding: 10px; 
//           width: 80mm; 
//         }
//         .header { 
//           text-align: center; 
//           margin-bottom: 10px;
//           border-bottom: 2px solid #000;
//           padding-bottom: 8px;
//         }
//         .title { 
//           font-size: 20px; 
//           font-weight: bold; 
//           margin-bottom: 3px; 
//         }
//         .subtitle { 
//           font-size: 12px; 
//           color: #666;
//           margin-bottom: 5px; 
//         }
//         .customer-info { 
//           margin: 10px 0;
//           font-size: 13px;
//         }
//         .customer-info div {
//           margin: 3px 0;
//         }
//         .summary { 
//           margin: 12px 0; 
//           border-top: 2px dashed #000; 
//           border-bottom: 2px dashed #000; 
//           padding: 8px 0; 
//         }
//         .summary table {
//           width: 100%;
//           font-size: 13px;
//         }
//         .summary td {
//           padding: 3px 0;
//         }
//         .summary .value {
//           text-align: right;
//           font-weight: bold;
//         }
//         .details { 
//           margin-top: 10px; 
//         }
//         .details-title { 
//           font-weight: bold; 
//           margin-bottom: 5px;
//           font-size: 14px;
//           text-align: center;
//           background: #f0f0f0;
//           padding: 3px;
//         }
//         .details-row { 
//           display: flex; 
//           justify-content: space-between; 
//           border-bottom: 1px dotted #ccc; 
//           padding: 4px 2px;
//           font-size: 12px;
//         }
//         .details-row .date {
//           width: 35%;
//         }
//         .details-row .status {
//           width: 25%;
//           text-align: center;
//         }
//         .details-row .litres {
//           width: 20%;
//           text-align: center;
//         }
//         .details-row .amount {
//           width: 20%;
//           text-align: right;
//         }
//         .present {
//           color: #059669;
//           font-weight: 600;
//         }
//         .absent {
//           color: #dc2626;
//         }
//         .footer { 
//           margin-top: 15px; 
//           text-align: center; 
//           font-size: 11px;
//           font-style: italic;
//           border-top: 1px solid #000;
//           padding-top: 8px;
//         }
//         .total-row {
//           font-weight: bold;
//           margin-top: 8px;
//           padding-top: 8px;
//           border-top: 2px solid #000;
//           font-size: 14px;
//         }
//         @media print { 
//           body { 
//             width: 80mm;
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//           }
//           button { display: none; }
//         }
//       </style>
//     </head>
//     <body>
//       <div class="header">
//         <div class="title">M Milk Shop</div>
//         <div class="subtitle">Attendance Report</div>
//         <div class="subtitle">${new Date().toLocaleDateString('en-IN')}</div>
//       </div>
      
//       <div class="customer-info">
//         <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
//         <div><strong>Block:</strong> ${selectedCustomer.block} | <strong>House:</strong> ${selectedCustomer.houseNo}</div>
//         <div><strong>Period:</strong> ${new Date(fromDate).toLocaleDateString('en-IN')} to ${new Date(toDate).toLocaleDateString('en-IN')}</div>
//       </div>

//       <div class="summary">
//         <table>
//           <tr>
//             <td>Total Days:</td>
//             <td class="value">${reportData.totalDays}</td>
//           </tr>
//           <tr>
//             <td>Present Days:</td>
//             <td class="value" style="color: #059669;">${reportData.presentCount}</td>
//           </tr>
//           <tr>
//             <td>Absent Days:</td>
//             <td class="value" style="color: #dc2626;">${reportData.absentCount}</td>
//           </tr>
//           <tr>
//             <td>Attendance %:</td>
//             <td class="value">${reportData.attendancePercentage}%</td>
//           </tr>
//           <tr>
//             <td>Total Litres:</td>
//             <td class="value">${reportData.totalLitres} L</td>
//           </tr>
//         </table>
//       </div>
      
//       <div class="details">
//         <div class="details-title">Daily Records</div>
//         ${reportData.dailyRecords.map(record => `
//           <div class="details-row">
//             <span class="date">${new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
//             <span class="status ${record.present ? 'present' : 'absent'}">
//               ${record.present ? '✓ Present' : '✗ Absent'}
//             </span>
//             <span class="litres">${record.litres ? record.litres.toFixed(1) + 'L' : '-'}</span>
//             <span class="amount">Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//           </div>
//         `).join('')}
//       </div>
      
//       <div class="total-row">
//         <div style="display: flex; justify-content: space-between; padding: 0 2px;">
//           <span>TOTAL AMOUNT:</span>
//           <span>Rs ${totalAmount.toFixed(2)}</span>
//         </div>
//       </div>
      
//       <div class="footer">
//         Thank you for your business!<br>
//         Contact: +92 323 550 8867
//       </div>
      
//       <script>
//         window.onload = function() {
//           setTimeout(function() {
//             window.print();
//             setTimeout(() => window.close(), 300);
//           }, 200);
//         };
//       </script>
//     </body>
//     </html>
//   `);
//   printWindow.document.close();
// };

//   // Mobile Customer Card Component
//   const CustomerCard = ({ customer }) => (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 hover:shadow-md transition-shadow"
//     >
//       <div className="flex justify-between items-start mb-2">
//         <div className="flex-1">
//           <h3 className="font-semibold text-gray-900 text-base">{customer.name}</h3>
//           <p className="text-sm text-gray-500">{customer.houseNo} - {customer.block}</p>
//         </div>
//         <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
//           {customer.milkType}
//         </span>
//       </div>
      
//       <div className="mb-3">
//         <p className="text-xs text-gray-500">Contact</p>
//         <p className="text-sm font-medium text-gray-900">{customer.contact || 'N/A'}</p>
//       </div>
      
//       <button
//         onClick={() => setSelectedCustomer(customer)}
//         className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium text-sm transition-colors"
//       >
//         Generate Report
//       </button>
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
//         <div className="mb-6 md:mb-8 text-center">
//           <motion.h1 
//             initial={{ scale: 0.9 }}
//             animate={{ scale: 1 }}
//             transition={{ type: 'spring', stiffness: 100 }}
//             className="text-2xl sm:text-3xl md:text-4xl font-bold text-blue-600 mb-2"
//           >
//             Customer Attendance Reports
//           </motion.h1>
//           <motion.p 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="text-sm sm:text-base text-gray-600"
//           >
//             Generate and print customer attendance slips
//           </motion.p>
//         </div>

//         {/* Search Section */}
//         <motion.div 
//           className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-6 md:mb-8"
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.1 }}
//         >
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
//             {/* Block Filter */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Select Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={(e) => setSelectedBlock(e.target.value)}
//                 className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => (
//                   <option key={block} value={block}>{block}</option>
//                 ))}
//               </select>
//             </div>
            
//             {/* Search Input */}
//             <div className="sm:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Search Customer</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Enter name or house number"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full p-2.5 sm:p-3 pl-10 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base"
//                 />
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                   </svg>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers List */}
//         <motion.div 
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           {/* Mobile Card View */}
//           <div className="block lg:hidden">
//             {filteredCustomers.length === 0 ? (
//               <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
//                 No customers found
//               </div>
//             ) : (
//               filteredCustomers.map((customer) => (
//                 <CustomerCard key={customer.id} customer={customer} />
//               ))
//             )}
//           </div>

//           {/* Desktop Table View */}
//           <div className="hidden lg:block bg-white rounded-xl shadow-md overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-blue-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">House No</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Block</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Customer Name</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Contact</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Milk Type</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {filteredCustomers.length === 0 ? (
//                     <tr>
//                       <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
//                         No customers found
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredCustomers.map((customer) => (
//                       <motion.tr 
//                         key={customer.id}
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ duration: 0.3 }}
//                         className="hover:bg-gray-50"
//                       >
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.houseNo}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{customer.name}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           <button
//                             onClick={() => setSelectedCustomer(customer)}
//                             className="text-blue-600 hover:text-blue-800 font-medium"
//                           >
//                             Generate Report
//                           </button>
//                         </td>
//                       </motion.tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </motion.div>

//         {/* Report Modal */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <motion.div 
//               className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={() => {
//                 setSelectedCustomer(null);
//                 setReportData(null);
//               }}
//             >
//               <motion.div 
//                 className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-4 max-h-[95vh] overflow-y-auto"
//                 initial={{ scale: 0.9, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.9, opacity: 0 }}
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="p-4 sm:p-6">
//                   {/* Modal Header */}
//                   <div className="flex justify-between items-start mb-4 sm:mb-6">
//                     <div>
//                       <h3 className="text-lg sm:text-xl font-bold text-gray-800">
//                         Generate Report
//                       </h3>
//                       <p className="text-sm text-gray-600 mt-1">{selectedCustomer.name}</p>
//                     </div>
//                     <button
//                       onClick={() => {
//                         setSelectedCustomer(null);
//                         setReportData(null);
//                       }}
//                       className="text-gray-400 hover:text-gray-600 p-1"
//                     >
//                       <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                       </svg>
//                     </button>
//                   </div>

//                   {/* Date Range Selection */}
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
//                       <DatePicker
//                         selected={fromDate}
//                         onChange={date => setFromDate(date)}
//                         maxDate={new Date()}
//                         className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
//                         dateFormat="dd/MM/yyyy"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
//                       <DatePicker
//                         selected={toDate}
//                         onChange={date => setToDate(date)}
//                         maxDate={new Date()}
//                         className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
//                         dateFormat="dd/MM/yyyy"
//                       />
//                     </div>
//                   </div>

//                   {/* Generate Report Button */}
//                   <div className="mb-4 sm:mb-6">
//                     <motion.button
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       onClick={generateReport}
//                       disabled={isGenerating}
//                       className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center font-medium disabled:opacity-70"
//                     >
//                       {isGenerating ? (
//                         <>
//                           <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                           </svg>
//                           Generating Report...
//                         </>
//                       ) : 'Generate Report'}
//                     </motion.button>
//                   </div>

//                   {/* Report Summary */}
//                   {reportData && (
//                     <>
//                       <div className="bg-blue-50 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6">
//                         <h4 className="text-base sm:text-lg font-semibold text-blue-800 mb-3">Attendance Summary</h4>
//                         <div className="grid grid-cols-2 gap-2 sm:gap-3">
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-xs sm:text-sm text-gray-500">Total Days</div>
//                             <div className="text-xl sm:text-2xl font-bold text-blue-600">{reportData.totalDays}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-xs sm:text-sm text-gray-500">Present</div>
//                             <div className="text-xl sm:text-2xl font-bold text-green-600">{reportData.presentCount}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-xs sm:text-sm text-gray-500">Absent</div>
//                             <div className="text-xl sm:text-2xl font-bold text-red-600">{reportData.absentCount}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-xs sm:text-sm text-gray-500">Attendance %</div>
//                             <div className="text-xl sm:text-2xl font-bold text-purple-600">{reportData.attendancePercentage}%</div>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Detailed Records */}
//                       <div className="mb-4 sm:mb-6">
//                         <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">Daily Records</h4>
//                         <div className="max-h-60 sm:max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
//                           <table className="min-w-full divide-y divide-gray-200">
//                             <thead className="bg-gray-50 sticky top-0">
//                               <tr>
//                                 <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
//                                 <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                                 <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Rs</th>
//                               </tr>
//                             </thead>
//                             <tbody className="bg-white divide-y divide-gray-200">
//                               {reportData.dailyRecords.map((record, index) => (
//                                 <tr key={index}>
//                                   <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-900">
//                                     {new Date(record.date).toLocaleDateString()}
//                                   </td>
//                                   <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm">
//                                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                                       record.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                                     }`}>
//                                       {record.present ? 'Present' : 'Absent'}
//                                     </span>
//                                   </td>
//                                   <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-900">
//                                     Rs {record.totalRs?.toFixed(2) || '0.00'}
//                                   </td>
//                                 </tr>
//                               ))}
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>

//                       {/* Print Button */}
//                       <motion.button
//                         whileHover={{ scale: 1.02 }}
//                         whileTap={{ scale: 0.98 }}
//                         onClick={printSlip}
//                         className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center font-medium"
//                       >
//                         <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
//                         </svg>
//                         Print Slip
//                       </motion.button>
//                     </>
//                   )}
//                 </div>
//               </motion.div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </motion.div>
//     </div>
//   );
// };

// export default CustomerAttendanceReport;










import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const CustomerAttendanceReport = () => {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch blocks and customers
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [blocksRes, customersRes] = await Promise.all([
          axios.get('/api/customers/customerReportAPI?endpoint=blocks'),
          axios.get('/api/customers/customerReportAPI?endpoint=customers')
        ]);
        
        setBlocks(blocksRes.data);
        setCustomers(customersRes.data);
        setFilteredCustomers(customersRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    
    fetchData();
  }, []);

  // Filter customers based on search term and block
  useEffect(() => {
    let results = customers;
    
    if (selectedBlock !== 'all') {
      results = results.filter(c => c.block === selectedBlock);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(c => 
        c.name.toLowerCase().includes(term) || 
        (c.houseNo && c.houseNo.toString().toLowerCase().includes(term))
      );
    }
    
    setFilteredCustomers(results);
  }, [searchTerm, selectedBlock, customers]);

  const generateReport = async () => {
    if (!selectedCustomer) return;
    
    setIsGenerating(true);
    try {
      const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const response = await axios.get('/api/customers/customerReportAPI', {
        params: {
          endpoint: 'report',
          customerId: selectedCustomer.id,
          fromDate: formatDate(fromDate),
          toDate: formatDate(toDate)
        }
      });
      
      setReportData(response.data);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const printSlip = () => {
    const printWindow = window.open('', '_blank');
    
    // Calculate totals
    const totalAmount = reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0);
    const totalMajahLitres = reportData.totalMajahLitres || 0;
    const totalGokaLitres = reportData.totalGokaLitres || 0;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Customer Attendance Report</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 10px; 
            width: 80mm; 
          }
          .header { 
            text-align: center; 
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 8px;
          }
          .title { 
            font-size: 20px; 
            font-weight: bold; 
            margin-bottom: 3px; 
          }
          .subtitle { 
            font-size: 12px; 
            color: #666;
            margin-bottom: 5px; 
          }
          .customer-info { 
            margin: 10px 0;
            font-size: 13px;
          }
          .customer-info div {
            margin: 3px 0;
          }
          .summary { 
            margin: 12px 0; 
            border-top: 2px dashed #000; 
            border-bottom: 2px dashed #000; 
            padding: 8px 0; 
          }
          .summary table {
            width: 100%;
            font-size: 13px;
          }
          .summary td {
            padding: 3px 0;
          }
          .summary .value {
            text-align: right;
            font-weight: bold;
          }
          .details { 
            margin-top: 10px; 
          }
          .details-title { 
            font-weight: bold; 
            margin-bottom: 5px;
            font-size: 14px;
            text-align: center;
            background: #f0f0f0;
            padding: 3px;
          }
          .details-row { 
            display: flex; 
            justify-content: space-between; 
            border-bottom: 1px dotted #ccc; 
            padding: 4px 2px;
            font-size: 12px;
          }
          .details-row .date {
            width: 30%;
          }
          .details-row .shift {
            width: 20%;
            text-align: center;
          }
          .details-row .litres {
            width: 25%;
            text-align: center;
          }
          .details-row .amount {
            width: 25%;
            text-align: right;
          }
          .present {
            color: #059669;
            font-weight: 600;
          }
          .absent {
            color: #dc2626;
          }
          .footer { 
            margin-top: 15px; 
            text-align: center; 
            font-size: 11px;
            font-style: italic;
            border-top: 1px solid #000;
            padding-top: 8px;
          }
          .total-row {
            font-weight: bold;
            margin-top: 8px;
            padding-top: 8px;
            border-top: 2px solid #000;
            font-size: 14px;
          }
          @media print { 
            body { 
              width: 80mm;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">M Milk Shop</div>
          <div class="subtitle">Attendance Report</div>
          <div class="subtitle">${new Date().toLocaleDateString('en-IN')}</div>
        </div>
        
        <div class="customer-info">
          <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
          <div><strong>Block:</strong> ${selectedCustomer.block} | <strong>House:</strong> ${selectedCustomer.houseNo}</div>
          <div><strong>Period:</strong> ${new Date(fromDate).toLocaleDateString('en-IN')} to ${new Date(toDate).toLocaleDateString('en-IN')}</div>
          <div><strong>Milk Type:</strong> ${selectedCustomer.milkType}</div>
        </div>

        <div class="summary">
          <table>
            <tr>
              <td>Total Days:</td>
              <td class="value">${reportData.totalDays}</td>
            </tr>
            <tr>
              <td>Present Days:</td>
              <td class="value" style="color: #059669;">${reportData.presentCount}</td>
            </tr>
            <tr>
              <td>Absent Days:</td>
              <td class="value" style="color: #dc2626;">${reportData.absentCount}</td>
            </tr>
            <tr>
              <td>Attendance %:</td>
              <td class="value">${reportData.attendancePercentage}%</td>
            </tr>
            <tr>
              <td>Majah Litres:</td>
              <td class="value">${totalMajahLitres} L</td>
            </tr>
            <tr>
              <td>Goka Litres:</td>
              <td class="value">${totalGokaLitres} L</td>
            </tr>
            <tr style="border-top: 1px solid #000;">
              <td><strong>GRAND TOTAL LITRES:</strong></td>
              <td class="value"><strong>${reportData.totalLitres} L</strong></td>
            </tr>
          </table>
        </div>
        
        <div class="details">
          <div class="details-title">Daily Records</div>
          ${reportData.dailyRecords.map(record => {
            const date = new Date(record.date);
            const milkType = record.milkType || selectedCustomer.milkType;
            const typeLabel = milkType === 'Mix' ? (record.currentMilkType || 'Mixed') : milkType;
            
            return `
              <div class="details-row">
                <span class="date">${date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                <span class="shift">${record.shift || '-'}</span>
                <span class="litres">
                  ${record.litres ? record.litres.toFixed(1) + 'L' : '0L'} 
                  <small style="color: #666;">${typeLabel}</small>
                </span>
                <span class="amount">Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
              </div>
            `;
          }).join('')}
        </div>
        
        <div class="total-row">
          <div style="display: flex; justify-content: space-between; padding: 0 2px;">
            <span>TOTAL AMOUNT:</span>
            <span>Rs ${totalAmount.toFixed(2)}</span>
          </div>
        </div>
        
        <div class="footer">
          Thank you for your business!<br>
          Contact: +92 323 550 8867
        </div>
        
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              setTimeout(() => window.close(), 300);
            }, 200);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Mobile Customer Card Component
  const CustomerCard = ({ customer }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-base">{customer.name}</h3>
          <p className="text-sm text-gray-500">{customer.houseNo} - {customer.block}</p>
        </div>
        <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
          customer.milkType === 'Majah' ? 'bg-gray-100 text-gray-800' : 
          customer.milkType === 'Goka' ? 'bg-blue-100 text-blue-800' : 
          'bg-purple-100 text-purple-800'
        }`}>
          {customer.milkType}
        </span>
      </div>
      
      <div className="mb-3">
        <p className="text-xs text-gray-500">Contact</p>
        <p className="text-sm font-medium text-gray-900">{customer.contact || 'N/A'}</p>
      </div>
      
      <button
        onClick={() => setSelectedCustomer(customer)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium text-sm transition-colors"
      >
        Generate Report
      </button>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-8 pt-20 md:pt-24">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="mb-6 md:mb-8 text-center">
          <motion.h1 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-blue-600 mb-2"
          >
            Customer Attendance Reports
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-base text-gray-600"
          >
            Generate and print customer attendance slips
          </motion.p>
        </div>

        {/* Search Section */}
        <motion.div 
          className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-6 md:mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* Block Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Block</label>
              <select
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
              >
                <option value="all">All Blocks</option>
                {blocks.map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>
            
            {/* Search Input */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Search Customer</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter name or house number"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2.5 sm:p-3 pl-10 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Customers List */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Mobile Card View */}
          <div className="block lg:hidden">
            {filteredCustomers.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
                No customers found
              </div>
            ) : (
              filteredCustomers.map((customer) => (
                <CustomerCard key={customer.id} customer={customer} />
              ))
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block bg-white rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">House No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Block</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Customer Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Milk Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                        No customers found
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <motion.tr 
                        key={customer.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.houseNo}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{customer.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            customer.milkType === 'Majah' ? 'bg-gray-100 text-gray-800' : 
                            customer.milkType === 'Goka' ? 'bg-blue-100 text-blue-800' : 
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {customer.milkType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            Generate Report
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Report Modal */}
        <AnimatePresence>
          {selectedCustomer && (
            <motion.div 
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedCustomer(null);
                setReportData(null);
              }}
            >
              <motion.div 
                className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-4 max-h-[95vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4 sm:p-6">
                  {/* Modal Header */}
                  <div className="flex justify-between items-start mb-4 sm:mb-6">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                        Generate Report
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{selectedCustomer.name}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedCustomer(null);
                        setReportData(null);
                      }}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Date Range Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                      <DatePicker
                        selected={fromDate}
                        onChange={date => setFromDate(date)}
                        maxDate={new Date()}
                        className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
                        dateFormat="dd/MM/yyyy"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                      <DatePicker
                        selected={toDate}
                        onChange={date => setToDate(date)}
                        maxDate={new Date()}
                        className="w-full p-2.5 border border-gray-300 rounded-lg shadow-sm text-base"
                        dateFormat="dd/MM/yyyy"
                      />
                    </div>
                  </div>

                  {/* Generate Report Button */}
                  <div className="mb-4 sm:mb-6">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={generateReport}
                      disabled={isGenerating}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center font-medium disabled:opacity-70"
                    >
                      {isGenerating ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Generating Report...
                        </>
                      ) : 'Generate Report'}
                    </motion.button>
                  </div>

                  {/* Report Summary */}
                  {reportData && (
                    <>
                      <div className="bg-blue-50 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6">
                        <h4 className="text-base sm:text-lg font-semibold text-blue-800 mb-3">Attendance Summary</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Total Days</div>
                            <div className="text-xl sm:text-2xl font-bold text-blue-600">{reportData.totalDays}</div>
                          </div>
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Present</div>
                            <div className="text-xl sm:text-2xl font-bold text-green-600">{reportData.presentCount}</div>
                          </div>
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Absent</div>
                            <div className="text-xl sm:text-2xl font-bold text-red-600">{reportData.absentCount}</div>
                          </div>
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Attendance %</div>
                            <div className="text-xl sm:text-2xl font-bold text-purple-600">{reportData.attendancePercentage}%</div>
                          </div>
                        </div>
                        
                        {/* Litres Breakdown */}
                        <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-3">
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Majah Litres</div>
                            <div className="text-xl sm:text-2xl font-bold text-blue-600">{reportData.totalMajahLitres || 0} L</div>
                          </div>
                          <div className="bg-white p-3 rounded-lg shadow-sm text-center">
                            <div className="text-xs sm:text-sm text-gray-500">Goka Litres</div>
                            <div className="text-xl sm:text-2xl font-bold text-blue-600">{reportData.totalGokaLitres || 0} L</div>
                          </div>
                        </div>
                        
                        {/* Grand Total */}
                        <div className="mt-3 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-200">
                          <div className="flex justify-between items-center">
                            <div className="text-sm sm:text-base font-semibold text-blue-800">GRAND TOTAL LITRES:</div>
                            <div className="text-lg sm:text-2xl font-bold text-blue-700">{reportData.totalLitres} L</div>
                          </div>
                        </div>
                      </div>

                      {/* Detailed Records */}
                      <div className="mb-4 sm:mb-6">
                        <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">Daily Records</h4>
                        <div className="max-h-60 sm:max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shift</th>
                                <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
                                <th className="px-3 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {reportData.dailyRecords.map((record, index) => {
                                const milkType = record.milkType || selectedCustomer.milkType;
                                const typeLabel = milkType === 'Mix' ? (record.currentMilkType || 'Mixed') : milkType;
                                
                                return (
                                  <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                                      {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                    </td>
                                    <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-600">
                                      {record.shift || '-'}
                                    </td>
                                    <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm">
                                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                                        typeLabel === 'Majah' ? 'bg-gray-100 text-gray-800' : 
                                        typeLabel === 'Goka' ? 'bg-blue-100 text-blue-800' : 
                                        'bg-purple-100 text-purple-800'
                                      }`}>
                                        {typeLabel}
                                      </span>
                                    </td>
                                    <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                                      {record.litres ? record.litres.toFixed(1) + 'L' : '0L'}
                                    </td>
                                    <td className="px-3 sm:px-4 py-2 whitespace-nowrap text-xs sm:text-sm text-gray-900 font-medium">
                                      Rs {record.totalRs?.toFixed(2) || '0.00'}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Print Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={printSlip}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center font-medium"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Print Slip
                      </motion.button>
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default CustomerAttendanceReport;