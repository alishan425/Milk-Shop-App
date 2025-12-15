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
//   axios.get('/api/customerReportAPI?endpoint=blocks'),
//   axios.get('/api/customerReportAPI?endpoint=customers')
// ]);

        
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
//         (c.contact && c.contact.toString().includes(term))
//       );
//     }
    
//     setFilteredCustomers(results);
//   }, [searchTerm, selectedBlock, customers]);

// //   const generateReport = async () => {
// //     if (!selectedCustomer) return;
    
// //     setIsGenerating(true);
// //     try {
// //       const response = await axios.get('/api/customerReportAPI', {
// //   params: {
// //     endpoint: 'report',
// //     customerId: selectedCustomer.id,
// //     fromDate: fromDate.toISOString().split('T')[0],
// //     toDate: toDate.toISOString().split('T')[0]
// //   }
// // });
      
// //       setReportData(response.data);
// //     } catch (error) {
// //       console.error('Error generating report:', error);
// //       alert('Failed to generate report');
// //     } finally {
// //       setIsGenerating(false);
// //     }
// //   };


// const generateReport = async () => {
//   if (!selectedCustomer) return;
  
//   setIsGenerating(true);
//   try {
//     // Helper function to format date as YYYY-MM-DD without timezone conversion
//     const formatDate = (date) => {
//       const d = new Date(date);
//       const year = d.getFullYear();
//       const month = String(d.getMonth() + 1).padStart(2, '0');
//       const day = String(d.getDate()).padStart(2, '0');
//       return `${year}-${month}-${day}`;
//     };

//     const response = await axios.get('/api/customerReportAPI', {
//       params: {
//         endpoint: 'report',
//         customerId: selectedCustomer.id,
//         fromDate: formatDate(fromDate),
//         toDate: formatDate(toDate)
//       }
//     });
    
//     setReportData(response.data);
//   } catch (error) {
//     console.error('Error generating report:', error);
//     alert('Failed to generate report');
//   } finally {
//     setIsGenerating(false);
//   }
// };





// const printSlip = () => {
//     const printWindow = window.open('', '_blank');
//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>Customer Attendance Report</title>
//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; }
//           .header { text-align: center; margin-bottom: 10px; }
//           .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//           .subtitle { font-size: 14px; margin-bottom: 10px; }
//           .customer-info { margin-bottom: 10px; }
//           .summary { margin: 10px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0; }
//           .summary-item { display: flex; justify-content: space-between; }
//           .details { margin-top: 10px; }
//           .details-title { font-weight: bold; margin-bottom: 5px; }
//           .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 2px 0; }
//           .footer { margin-top: 10px; text-align: center; font-size: 12px; }
//           @media print { 
//             body { width: 80mm; }
//             button { display: none; }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">M Milk Shop</div>
//           <div class="subtitle">${new Date().toLocaleDateString()}</div>
//         </div>
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
//           <div><strong>Block:</strong> ${selectedCustomer.block}</div>
//           <div><strong>House No:</strong> ${selectedCustomer.houseNo}</div>
//           <div><strong>Interval:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</div>
//         </div>
        
//         <div class="summary">
//           <div class="summary-item"><span>Total Days:</span> <span>${reportData.totalDays}</span></div>
//           <div class="summary-item"><span>Present:</span> <span>${reportData.presentCount}</span></div>
//           <div class="summary-item"><span>Absent:</span> <span>${reportData.absentCount}</span></div>
//          <div class="summary-item"><span>Total Rs:</span> <span>Rs ${reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0).toFixed(2)}</span></div>
//         </div>
        
//         <div class="details">
//           <div class="details-title">Daily Records:</div>
//           ${reportData.dailyRecords.map(record => `
//             <div class="details-row">
//               <span>${new Date(record.date).toLocaleDateString()}</span>
//               <span>${record.present ? 'Present' : 'Absent'}</span>
//               <span>${record.litres || 0}L</span>
//               <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//             </div>
//           `).join('')}
//         </div>
        
//         <div class="footer">
//           Thank you!
//         </div>
        
//         <script>
//           window.onload = function() {
//             window.print();
//             setTimeout(() => window.close(), 500);
//           };
//         </script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-4 md:p-8">
//       <motion.div 
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="max-w-6xl mx-auto"
//       >
//         {/* Header */}
//         <div className="mb-8 text-center">
//           <motion.h1 
//             initial={{ scale: 0.9 }}
//             animate={{ scale: 1 }}
//             transition={{ type: 'spring', stiffness: 100 }}
//             className="text-3xl md:text-4xl font-bold text-blue-600 mb-2"
//           >
//             Customer Attendance Reports
//           </motion.h1>
//           <motion.p 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="text-gray-600"
//           >
//             Generate and print customer attendance slips
//           </motion.p>
//         </div>

//         {/* Search Section */}
//         <motion.div 
//           className="bg-white rounded-xl shadow-md p-6 mb-8"
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.1 }}
//         >
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             {/* Block Filter */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Select Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={(e) => setSelectedBlock(e.target.value)}
//                 className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => (
//                   <option key={block} value={block}>{block}</option>
//                 ))}
//               </select>
//             </div>
            
//             {/* Search Input */}
//             <div className="md:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Search Customer</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Enter name or contact number"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full p-3 pl-10 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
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

//         {/* Customers Table */}
//         <motion.div 
//           className="bg-white rounded-xl shadow-md overflow-hidden"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-blue-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">House No</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Block</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Customer Name</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Contact</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Milk Type</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {filteredCustomers.map((customer) => (
//                   <motion.tr 
//                    key={customer.id}
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     transition={{ duration: 0.3 }}
//                     className="hover:bg-gray-50"
//                   >
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.houseNo}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{customer.name}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                       <button
//                         onClick={() => setSelectedCustomer(customer)}
//                         className="text-blue-600 hover:text-blue-800 font-medium"
//                       >
//                         Generate Report
//                       </button>
//                     </td>
//                   </motion.tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
         
//         </motion.div>

//         {/* Report Modal */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <motion.div 
//               className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//             >
//               <motion.div 
//                 className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
//                 initial={{ scale: 0.9, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.9, opacity: 0 }}
//               >
//                 <div className="p-6">
//                   <div className="flex justify-between items-center mb-4">
//                     <h3 className="text-xl font-bold text-gray-800">
//                       Generate Report for {selectedCustomer.name}
//                     </h3>
//                     <button
//                       onClick={() => {
//                         setSelectedCustomer(null);
//                         setReportData(null);
//                       }}
//                       className="text-gray-500 hover:text-gray-700"
//                     >
//                       <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                       </svg>
//                     </button>
//                   </div>

//                   {/* Date Range Selection */}
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
//                       <DatePicker
//                         selected={fromDate}
//                         onChange={date => setFromDate(date)}
//                         maxDate={new Date()}
//                         className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
//                       <DatePicker
//                         selected={toDate}
//                         onChange={date => setToDate(date)}
//                         maxDate={new Date()}
//                         className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
//                       />
//                     </div>
//                   </div>

//                   {/* Generate Report Button */}
//                   <div className="mb-6">
//                     <button
//                       onClick={generateReport}
//                       disabled={isGenerating}
//                       className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center"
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
//                     </button>
//                   </div>

//                   {/* Report Summary */}
//                   {reportData && (
//                     <>
//                       <div className="bg-blue-50 p-4 rounded-lg mb-6">
//                         <h4 className="text-lg font-semibold text-blue-800 mb-3">Attendance Summary</h4>
//                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-sm text-gray-500">Total Days</div>
//                             <div className="text-2xl font-bold text-blue-600">{reportData.totalDays}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-sm text-gray-500">Present</div>
//                             <div className="text-2xl font-bold text-green-600">{reportData.presentCount}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-sm text-gray-500">Absent</div>
//                             <div className="text-2xl font-bold text-red-600">{reportData.absentCount}</div>
//                           </div>
//                           <div className="bg-white p-3 rounded-lg shadow-sm text-center">
//                             <div className="text-sm text-gray-500">Attendance %</div>
//                             <div className="text-2xl font-bold text-purple-600">{reportData.attendancePercentage}%</div>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Detailed Records */}
//                       <div className="mb-6">
//                         <h4 className="text-lg font-semibold text-gray-800 mb-3">Daily Records</h4>
//                         <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
//                           <table className="min-w-full divide-y divide-gray-200">
//                             <thead className="bg-gray-50">
//                               <tr>
//                                 <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
//                                 <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Rs</th>

//                               </tr>
//                             </thead>
//                             <tbody className="bg-white divide-y divide-gray-200">
//                               {reportData.dailyRecords.map((record, index) => (
//                                 <tr key={index}>
//                                   <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
//                                     {new Date(record.date).toLocaleDateString()}
//                                   </td>
//                                   <td className="px-4 py-2 whitespace-nowrap text-sm">
//                                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                                       record.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                                     }`}>
//                                       {record.present ? 'Present' : 'Absent'}
//                                     </span>
//                                   </td>
//                                   <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
//   Rs {record.totalRs?.toFixed(2) || '0.00'}
// </td>
//                                 </tr>
//                               ))}
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>

//                       {/* Print Button */}
//                       <button
//                         onClick={printSlip}
//                         className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg shadow-sm flex items-center justify-center"
//                       >
//                         <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
//                         </svg>
//                         Print Slip
//                       </button>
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
















import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import CustomerAttendanceReport from '../../components/CustomerAttendanceReport/CustomerAttendanceReport';

export default function CustomerAttendanceReportPage() {
  return (
    <ProtectedRoute role="ADMIN"> {/* Adjust role as needed */}
      <div className="customer-attendance-report-page">
        <CustomerAttendanceReport />
      </div>
    </ProtectedRoute>
  );
}