// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';

// const BatchCustomerAttendanceReport = () => {
//   const [blocks, setBlocks] = useState([]);
//   const [selectedBlock, setSelectedBlock] = useState('');
//   const [shift, setShift] = useState('morning');
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [fromDate, setFromDate] = useState(new Date());
//   const [toDate, setToDate] = useState(new Date());
//   const [isLoading, setIsLoading] = useState(false);
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [progress, setProgress] = useState({ current: 0, total: 0 });

//   // Fetch blocks and customers
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setIsLoading(true);
//         const [blocksRes, customersRes] = await Promise.all([
//           axios.get('/api/customerReportAPI?endpoint=blocks'),
//           axios.get('/api/customerReportAPI?endpoint=customers')
//         ]);
        
//         setBlocks(blocksRes.data);
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };
    
//     fetchData();
//   }, []);

//   // Filter customers based on block and shift
//   useEffect(() => {
//     let results = customers;
    
//     if (selectedBlock) {
//       results = results.filter(c => c.block === selectedBlock);
//     }
    
//     if (shift) {
//       results = results.filter(c => c.shift?.toLowerCase() === shift.toLowerCase());
//     }
    
//     setFilteredCustomers(results);
//   }, [selectedBlock, shift, customers]);

//   const formatDate = (date) => {
//     const d = new Date(date);
//     const year = d.getFullYear();
//     const month = String(d.getMonth() + 1).padStart(2, '0');
//     const day = String(d.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };

//   const generateCustomerReport = async (customer) => {
//     try {
//       const response = await axios.get('/api/customerReportAPI', {
//         params: {
//           endpoint: 'report',
//           customerId: customer.id,
//           fromDate: formatDate(fromDate),
//           toDate: formatDate(toDate)
//         }
//       });
//       return response.data;
//     } catch (error) {
//       console.error(`Error generating report for ${customer.name}:`, error);
//       return null;
//     }
//   };

//   const printCustomerSlip = (customer, reportData) => {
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
//           <div><strong>Customer:</strong> ${customer.name}</div>
//           <div><strong>Block:</strong> ${customer.block}</div>
//           <div><strong>House No:</strong> ${customer.houseNo}</div>
//           <div><strong>Shift:</strong> ${shift.charAt(0).toUpperCase() + shift.slice(1)}</div>
//           <div><strong>Interval:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</div>
//         </div>
        
//         <div class="summary">
//           <div class="summary-item"><span>Total Days:</span> <span>${reportData.totalDays}</span></div>
//           <div class="summary-item"><span>Present:</span> <span>${reportData.presentCount}</span></div>
//           <div class="summary-item"><span>Absent:</span> <span>${reportData.absentCount}</span></div>
//           <div class="summary-item"><span>Total Rs:</span> <span>Rs ${reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0).toFixed(2)}</span></div>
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

//   const printAllSlips = async () => {
//     if (!selectedBlock || filteredCustomers.length === 0) return;
    
//     setIsPrinting(true);
//     setProgress({ current: 0, total: filteredCustomers.length });
    
//     // Process customers one by one
//     for (let i = 0; i < filteredCustomers.length; i++) {
//       const customer = filteredCustomers[i];
//       setProgress({ current: i + 1, total: filteredCustomers.length });
      
//       try {
//         const reportData = await generateCustomerReport(customer);
//         if (reportData) {
//           printCustomerSlip(customer, reportData);
//         }
        
//         // Add a small delay between prints to avoid overwhelming the browser
//         await new Promise(resolve => setTimeout(resolve, 500));
//       } catch (error) {
//         console.error(`Error processing customer ${customer.name}:`, error);
//       }
//     }
    
//     setIsPrinting(false);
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
//             Batch Customer Reports
//           </motion.h1>
//           <motion.p 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="text-gray-600"
//           >
//             Generate and print attendance slips for all customers in a block
//           </motion.p>
//         </div>

//         {/* Filters Section */}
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
//                 disabled={isLoading}
//               >
//                 <option value="">Select Block</option>
//                 {blocks.map(block => (
//                   <option key={block} value={block}>{block}</option>
//                 ))}
//               </select>
//             </div>
            
//             {/* Shift Filter */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Select Shift</label>
//               <select
//                 value={shift}
//                 onChange={(e) => setShift(e.target.value)}
//                 className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
//                 disabled={isLoading}
//               >
//                 <option value="morning">Morning</option>
//                 <option value="evening">Evening</option>
//               </select>
//             </div>
            
//             {/* Date Range */}
//             <div className="md:col-span-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
//               <div className="grid grid-cols-2 gap-2">
//                 <DatePicker
//                   selected={fromDate}
//                   onChange={date => setFromDate(date)}
//                   maxDate={new Date()}
//                   className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
//                   disabled={isLoading}
//                 />
//                 <DatePicker
//                   selected={toDate}
//                   onChange={date => setToDate(date)}
//                   maxDate={new Date()}
//                   className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
//                   disabled={isLoading}
//                 />
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers Summary */}
//         <motion.div 
//           className="bg-white rounded-xl shadow-md overflow-hidden mb-8"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="p-6">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Customers in {selectedBlock || 'All Blocks'} ({shift})
//             </h3>
            
//             {isLoading ? (
//               <div className="flex justify-center items-center py-8">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//               </div>
//             ) : (
//               <>
//                 <div className="mb-4">
//                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//                     <div className="bg-blue-50 p-3 rounded-lg shadow-sm">
//                       <div className="text-sm text-gray-500">Total Customers</div>
//                       <div className="text-xl font-bold text-blue-600">{filteredCustomers.length}</div>
//                     </div>
//                   </div>
//                 </div>
                
//                 {filteredCustomers.length > 0 && (
//                   <div className="overflow-x-auto">
//                     <table className="min-w-full divide-y divide-gray-200">
//                       <thead className="bg-blue-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">House No</th>
//                           <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Customer Name</th>
//                           <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Contact</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-gray-200">
//                         {filteredCustomers.map((customer) => (
//                           <motion.tr 
//                             key={customer.id}
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             transition={{ duration: 0.3 }}
//                             className="hover:bg-gray-50"
//                           >
//                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.houseNo}</td>
//                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{customer.name}</td>
//                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
//                           </motion.tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </motion.div>

//         {/* Print Button */}
//         <motion.div 
//           className="text-center"
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.3 }}
//         >
//           <button
//             onClick={printAllSlips}
//             disabled={!selectedBlock || filteredCustomers.length === 0 || isPrinting}
//             className={`py-3 px-8 rounded-lg shadow-sm text-white font-medium flex items-center justify-center mx-auto ${(!selectedBlock || filteredCustomers.length === 0) ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
//           >
//             {isPrinting ? (
//               <>
//                 <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//                 Printing {progress.current} of {progress.total}...
//               </>
//             ) : (
//               <>
//                 <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
//                 </svg>
//                 Print All Slips
//               </>
//             )}
//           </button>
          
//           {isPrinting && (
//             <div className="mt-4">
//               <div className="w-full bg-gray-200 rounded-full h-2.5">
//                 <div 
//                   className="bg-blue-600 h-2.5 rounded-full" 
//                   style={{ width: `${(progress.current / progress.total) * 100}%` }}
//                 ></div>
//               </div>
//               <p className="text-sm text-gray-600 mt-1">
//                 Printing slip {progress.current} of {progress.total}
//               </p>
//             </div>
//           )}
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// };

// export default BatchCustomerAttendanceReport;






import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const BatchCustomerAttendanceReport = () => {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState('');
  const [shift, setShift] = useState('morning');
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [printQueue, setPrintQueue] = useState([]);
  const [progress, setProgress] = useState({ current: 0, total: 0, phase: 'idle' }); // 'idle', 'generating', 'printing'
  const [errors, setErrors] = useState([]);

  // Fetch blocks and customers
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [blocksRes, customersRes] = await Promise.all([
          axios.get('/api/customers/customerReportAPI?endpoint=blocks'),
          axios.get('/api/customers/customerReportAPI?endpoint=customers')
        ]);
        
        setBlocks(blocksRes.data);
        setCustomers(customersRes.data);
        setFilteredCustomers(customersRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter customers based on block and shift
  useEffect(() => {
    let results = customers;
    
    if (selectedBlock) {
      results = results.filter(c => c.block === selectedBlock);
    }
    
    if (shift) {
      results = results.filter(c => c.shift?.toLowerCase() === shift.toLowerCase());
    }
    
    setFilteredCustomers(results);
  }, [selectedBlock, shift, customers]);

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const generateCustomerReport = async (customer) => {
    try {
      const response = await axios.get('/api/customers/customerReportAPI', {
        params: {
          endpoint: 'report',
          customerId: customer.id,
          fromDate: formatDate(fromDate),
          toDate: formatDate(toDate)
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error generating report for ${customer.name}:`, error);
      setErrors(prev => [...prev, `Failed to generate report for ${customer.name}`]);
      return null;
    }
  };

const printAllSlips = async () => {
  if (!selectedBlock || filteredCustomers.length === 0) return;

  setErrors([]);
  setIsPrinting(true);
  setProgress({ current: 0, total: filteredCustomers.length, phase: 'generating' });

  // ✅ 1️⃣ Generate all reports
  const reports = [];
  for (let i = 0; i < filteredCustomers.length; i++) {
    const customer = filteredCustomers[i];
    setProgress(prev => ({ ...prev, current: i + 1 }));

    try {
      const reportData = await generateCustomerReport(customer);
      if (reportData) reports.push({ customer, reportData });
    } catch (error) {
      console.error(`Error generating report for ${customer.name}`, error);
    }
  }

  // ✅ 2️⃣ Use the same layout for each slip
  const combinedHtml = reports
    .map(({ customer, reportData }) => {
      return `
        <div style="page-break-after: always;">
          <div class="header" style="text-align:center; margin-bottom:10px;">
            <div class="title" style="font-size:18px;font-weight:bold;">M Milk Shop</div>
            <div class="subtitle" style="font-size:14px;margin-bottom:10px;">${new Date().toLocaleDateString()}</div>
          </div>

          <div class="customer-info" style="margin-bottom:10px;font-family:Arial;">
            <div><strong>Customer:</strong> ${customer.name}</div>
            <div><strong>Block:</strong> ${customer.block}</div>
            <div><strong>House No:</strong> ${customer.houseNo}</div>
            <div><strong>Shift:</strong> ${shift.charAt(0).toUpperCase() + shift.slice(1)}</div>
            <div><strong>Interval:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</div>
          </div>

          <div class="summary" style="margin:10px 0;border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;">
            <table style="width:93%;border-collapse:collapse;font-size:14px;font-weight:bold;">
              <tr><td><strong>Total Days:</strong></td><td style="text-align:right;width:30%;">${reportData.totalDays}</td></tr>
              <tr><td><strong>Present:</strong></td><td style="text-align:right;width:30%;">${reportData.presentCount}</td></tr>
              <tr><td><strong>Absent:</strong></td><td style="text-align:right;width:30%;">${reportData.absentCount}</td></tr>
              <tr><td><strong>Total Rs:</strong></td><td style="text-align:right;width:30%;">Rs ${reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0).toFixed(2)}</td></tr>
            </table>
          </div>

          <div class="details" style="margin-top:10px;">
            <div class="details-title" style="font-weight:bold;margin-bottom:5px;">Daily Records:</div>
            ${reportData.dailyRecords
              .map(record => `
                <div class="details-row" style="display:flex;justify-content:space-between;border-bottom:1px dotted #ccc;padding:2px 0;font-family:Arial;font-size:13px;">
                  <span>${new Date(record.date).toLocaleDateString()}</span>
                  <span>${record.present ? "Present" : "Absent"}</span>
                  <span>${record.litres || 0}L</span>
                  <span>Rs ${record.totalRs?.toFixed(2) || "0.00"}</span>
                </div>
              `)
              .join("")}
          </div>

          <div class="footer" style="margin-top:10px;text-align:center;font-size:12px;">Thank you!</div>
        </div>
      `;
    })
    .join("");

// ✅ 3️⃣ Open ONE print window
const printWindow = window.open("", "_blank");
printWindow.document.write(`
  <html>
    <head>
      <title>Batch Reports</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 5mm;
        }
        body {
          font-family: Arial, sans-serif;
          width: 80mm;
          margin: 0;
          padding: 0;
        }
        .slip-container {
          width: 100%;
          page-break-after: always;
          box-sizing: border-box;
          padding: 5px;
        }
      </style>
    </head>
    <body>
      ${reports
        .map(
          ({ customer, reportData }) => `
        <div class="slip-container">
          <div class="header" style="text-align:center; margin-bottom:10px;">
            <div class="title" style="font-size:18px;font-weight:bold;">M Milk Shop</div>
            <div class="subtitle" style="font-size:14px;margin-bottom:10px;">${new Date().toLocaleDateString()}</div>
          </div>

          <div class="customer-info" style="margin-bottom:10px;font-family:Arial;">
            <div><strong>Customer:</strong> ${customer.name}</div>
            <div><strong>Block:</strong> ${customer.block}</div>
            <div><strong>House No:</strong> ${customer.houseNo}</div>
            <div><strong>Shift:</strong> ${shift.charAt(0).toUpperCase() + shift.slice(1)}</div>
            <div><strong>Interval:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</div>
          </div>

          <div class="summary" style="margin:10px 0;border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;">
            <table style="width:93%;border-collapse:collapse;font-size:14px;font-weight:bold;">
              <tr><td><strong>Total Days:</strong></td><td style="text-align:right;width:30%;">${reportData.totalDays}</td></tr>
              <tr><td><strong>Present:</strong></td><td style="text-align:right;width:30%;">${reportData.presentCount}</td></tr>
              <tr><td><strong>Absent:</strong></td><td style="text-align:right;width:30%;">${reportData.absentCount}</td></tr>
              <tr><td><strong>Total Rs:</strong></td><td style="text-align:right;width:30%;">Rs ${reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0).toFixed(2)}</td></tr>
            </table>
          </div>

          <div class="details" style="margin-top:10px;">
            <div class="details-title" style="font-weight:bold;margin-bottom:5px;">Daily Records:</div>
            ${reportData.dailyRecords
              .map(
                (record) => `
              <div class="details-row" style="display:flex;justify-content:space-between;border-bottom:1px dotted #ccc;padding:2px 0;font-family:Arial;font-size:13px;">
                <span>${new Date(record.date).toLocaleDateString()}</span>
                <span>${record.present ? "Present" : "Absent"}</span>
                <span>${record.litres || 0}L</span>
                <span>Rs ${record.totalRs?.toFixed(2) || "0.00"}</span>
              </div>`
              )
              .join("")}
          </div>

          <div class="footer" style="margin-top:10px;text-align:center;font-size:12px;">Thank you!</div>
        </div>`
        )
        .join("")}
    </body>
  </html>
`);
printWindow.document.close();

// ✅ Print after loading
printWindow.onload = () => {
  printWindow.print();
  printWindow.onafterprint = () => {
    printWindow.close();
    setIsPrinting(false);
    setProgress({ current: reports.length, total: reports.length, phase: "idle" });
  };
};

};


  // Print the queue one by one
  useEffect(() => {
    if (printQueue.length === 0) return;

    const printNext = async () => {
      const { customer, reportData } = printQueue[0];
      setProgress(prev => ({
        ...prev,
        current: generatedReports.length - printQueue.length + 1
      }));

      const slipHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${customer.name}'s Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; }
            .header { text-align: center; margin-bottom: 10px; }
            .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
            .subtitle { font-size: 14px; margin-bottom: 10px; }
            .customer-info { margin-bottom: 10px; }
            .summary { margin: 10px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0; }
            .summary-item { display: flex; justify-content: space-between; }
                      .summary div {
  font-size: 14px;
  color: #000 !important;
  font-weight: bold;
}
            .details { margin-top: 10px; }
            .details-title { font-weight: bold; margin-bottom: 5px; }
            .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 2px 0; }
            .footer { margin-top: 10px; text-align: center; font-size: 12px; }
            @media print { 
              body { width: 80mm; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">M Milk Shop</div>
            <div class="subtitle">${new Date().toLocaleDateString()}</div>
          </div>
          
          <div class="customer-info">
            <div><strong>Customer:</strong> ${customer.name}</div>
            <div><strong>Block:</strong> ${customer.block}</div>
            <div><strong>House No:</strong> ${customer.houseNo}</div>
            <div><strong>Shift:</strong> ${shift.charAt(0).toUpperCase() + shift.slice(1)}</div>
            <div><strong>Interval:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</div>
          </div>
          
<div class="summary">
  <table style="width: 93%; border-collapse: collapse;">
    <tr>
      <td><strong>Total Days:</strong></td>
      <td style="text-align:right; width: 30%;">${reportData.totalDays}</td>
    </tr>
    <tr>
      <td><strong>Present:</strong></td>
      <td style="text-align:right; width: 60%;">${reportData.presentCount}</td>
    </tr>
    <tr>
      <td><strong>Absent:</strong></td>
      <td style="text-align:right; width: 60%;">${reportData.absentCount}</td>
    </tr>
    <tr>
      <td><strong>Total Rs:</strong></td>
      <td style="text-align:right; width: 60%;">Rs ${reportData.dailyRecords.reduce((sum, r) => sum + (r.totalRs || 0), 0).toFixed(2)}</td>
    </tr>
  </table>
</div>

          
          <div class="details">
            <div class="details-title">Daily Records:</div>
            ${reportData.dailyRecords.map(record => `
              <div class="details-row">
                <span>${new Date(record.date).toLocaleDateString()}</span>
                <span>${record.present ? 'Present' : 'Absent'}</span>
                <span>${record.litres || 0}L</span>
                <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="footer">
            Thank you!
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
                window.close();
              }, 200);
            };
          </script>
        </body>
        </html>
      `;

      try {
        const blob = new Blob([slipHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const printWindow = window.open(url, '_blank');
        
        if (printWindow) {
          printWindow.onload = () => {
            printWindow.print();
            setTimeout(() => {
              printWindow.close();
              URL.revokeObjectURL(url);
              setPrintQueue(prev => prev.slice(1));
            }, 1000);
          };
        } else {
          setErrors(prev => [...prev, `Popup blocked for ${customer.name}'s report`]);
          setPrintQueue(prev => prev.slice(1));
        }
      } catch (error) {
        console.error(`Error printing ${customer.name}'s report:`, error);
        setErrors(prev => [...prev, `Error printing ${customer.name}'s report`]);
        setPrintQueue(prev => prev.slice(1));
      }
    };

    const timer = setTimeout(printNext, 1000);
    return () => clearTimeout(timer);
  }, [printQueue]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <motion.h1 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className="text-3xl md:text-4xl font-bold text-blue-600 mb-2"
          >
            Batch Customer Reports
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-600"
          >
            Generate and print attendance slips for all customers in a block
          </motion.p>
        </div>

        {/* Filters Section */}
        <motion.div 
          className="bg-white rounded-xl shadow-md p-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Block Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Block</label>
              <select
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              >
                <option value="">Select Block</option>
                {blocks.map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>
            
            {/* Shift Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              >
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
              </select>
            </div>
            
            {/* Date Range */}
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <div className="grid grid-cols-2 gap-2">
                <DatePicker
                  selected={fromDate}
                  onChange={date => setFromDate(date)}
                  maxDate={new Date()}
                  className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
                  disabled={isLoading}
                />
                <DatePicker
                  selected={toDate}
                  onChange={date => setToDate(date)}
                  maxDate={new Date()}
                  className="w-full p-2 border border-gray-300 rounded-lg shadow-sm"
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Customers Summary */}
        <motion.div 
          className="bg-white rounded-xl shadow-md overflow-hidden mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Customers in {selectedBlock || 'All Blocks'} ({shift})
            </h3>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg shadow-sm">
                      <div className="text-sm text-gray-500">Total Customers</div>
                      <div className="text-xl font-bold text-blue-600">{filteredCustomers.length}</div>
                    </div>
                  </div>
                </div>
                
                {filteredCustomers.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-blue-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">House No</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Customer Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Contact</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredCustomers.map((customer) => (
                          <motion.tr 
                            key={customer.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.houseNo}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{customer.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>

        {/* Status Display */}
        <div className="space-y-4 mb-8">
          {progress.phase === 'generating' && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Generating reports...</span>
                <span>{progress.current} of {progress.total}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                ></div>
              </div>
            </div>
          )}

          {progress.phase === 'printing' && printQueue.length > 0 && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Printing reports...</span>
                <span>{progress.current} of {generatedReports.length}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-yellow-500 h-2.5 rounded-full" 
                  style={{ width: `${((progress.current) / generatedReports.length) * 100}%` }}
                ></div>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                Please keep this page open until all reports are printed
              </p>
            </div>
          )}

          {generatedReports.length > 0 && printQueue.length === 0 && (
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="font-medium">Processing complete!</span>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                {generatedReports.length} reports processed ({generatedReports.length - errors.length} printed successfully)
              </p>
            </div>
          )}

          {errors.length > 0 && (
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-red-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{errors.length} errors occurred</span>
              </div>
              <div className="mt-2 text-sm text-gray-600 max-h-32 overflow-y-auto">
                {errors.map((error, index) => (
                  <p key={index} className="py-1 border-b border-red-100 last:border-0">{error}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Print Button */}
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={printAllSlips}
            disabled={!selectedBlock || filteredCustomers.length === 0 || isPrinting || printQueue.length > 0}
            className={`py-3 px-8 rounded-lg shadow-sm text-white font-medium flex items-center justify-center mx-auto ${
              (!selectedBlock || filteredCustomers.length === 0 || isPrinting || printQueue.length > 0) 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {progress.phase !== 'idle' ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {progress.phase === 'generating' ? 'Generating Reports...' : 'Printing Reports...'}
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Generate & Print All Reports
              </>
            )}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default BatchCustomerAttendanceReport;