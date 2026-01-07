// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// // Billing Summary Component (now for aggregate/lifetime, but we'll use it for modal aggregate)
// const BillingSummary = ({ billing, className = '' }) => (
//   <motion.div
//     initial={{ opacity: 0, y: 10 }}
//     animate={{ opacity: 1, y: 0 }}
//     className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 shadow-sm border border-blue-100 ${className}`}
//   >
//     <h3 className="text-base sm:text-lg font-semibold text-blue-800 mb-3 sm:mb-4 border-b pb-2 border-blue-200">
//       Lifetime Billing Summary
//     </h3>
//     <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Billed:</span>
//         <span className="font-medium text-gray-900">Rs. {billing.totalAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Paid:</span>
//         <span className="font-medium text-green-600">Rs. {billing.paidAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center font-medium">
//         <span className="text-gray-700">Total Balance:</span>
//         <span className={`px-2 py-1 rounded-md text-xs sm:text-sm ${
//           billing.balance > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
//         }`}>
//           Rs. {Math.abs(billing.balance)?.toFixed(2) || '0.00'} {billing.balance > 0 ? 'Due' : '(Paid)'}
//         </span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Status:</span>
//         <span className={`px-2 py-1 rounded-md text-xs font-medium ${
//           billing.status === 'paid' ? 'bg-green-100 text-green-800' :
//           billing.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//           'bg-red-100 text-red-800'
//         }`}>
//           {billing.status?.toUpperCase() || 'UNPAID'}
//         </span>
//       </div>
//     </div>
//   </motion.div>
// );

// // Customer Payment History Component (unchanged)
// const CustomerPaymentHistory = ({ payments }) => (
//   <div className="mt-4 sm:mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
//     <div className="p-3 sm:p-4 bg-gradient-to-r from-blue-600 to-indigo-600">
//       <h3 className="text-base sm:text-lg font-semibold text-white">Payment History (All Months)</h3>
//     </div>
//     <div className="divide-y divide-gray-200">
//       {payments.length === 0 ? (
//         <div className="p-6 text-center text-gray-500">No payment records found</div>
//       ) : (
//         <>
//           {/* Mobile: Cards */}
//           <div className="block sm:hidden space-y-3 p-3">
//             {payments.map((payment) => (
//               <motion.div
//                 key={payment.id}
//                 initial={{ opacity: 0, y: 5 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className="bg-gray-50 p-3 rounded-lg"
//               >
//                 <div className="flex justify-between mb-1">
//                   <span className="text-sm font-medium text-gray-900">{new Date(payment.paymentDate).toLocaleDateString('en-IN')}</span>
//                   <span className="text-sm font-medium text-green-600">Rs. {payment.amount.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between text-xs text-gray-500">
//                   <span>{payment.paymentMode?.toUpperCase()}</span>
//                   <span>{payment.month}</span>
//                 </div>
//                 {payment.receiptId && <p className="text-xs text-blue-600 mt-1">Receipt: {payment.receiptId}</p>}
//               </motion.div>
//             ))}
//           </div>
//           {/* Desktop: Table */}
//           <div className="hidden sm:block overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receipt</th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {payments.map((payment) => (
//                   <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-gray-900">
//                       {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
//                       Rs. {payment.amount.toFixed(2)}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
//                       {payment.paymentMode}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-blue-600 font-medium">
//                       {payment.receiptId || 'N/A'}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                       {payment.month}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </>
//       )}
//     </div>
//   </div>
// );

// // Billing History Component (month-wise + total at top)
// const BillingHistory = ({ history, totalLifetimeDue }) => (
//   <motion.div
//     initial={{ opacity: 0, height: 0 }}
//     animate={{ opacity: 1, height: 'auto' }}
//     className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
//   >
//     <div className="p-4 bg-gradient-to-r from-purple-600 to-indigo-600">
//       <h3 className="text-lg font-semibold text-white">Month-Wise Billing History</h3>
//     </div>
//     <div className="p-4 space-y-3">
//       <div className="flex justify-between items-center bg-yellow-50 p-3 rounded-lg">
//         <span className="font-medium text-gray-700">Grand Total:</span>
//         <span className="font-bold text-red-600 text-lg">Rs. {totalLifetimeDue.toFixed(2)}</span>
//       </div>
//       {history.length === 0 ? (
//         <p className="text-center text-gray-500 py-4">No billing history found</p>
//       ) : (
//         history.map((bill) => (
//           <div key={bill.month} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400">
//             <div className="flex justify-between mb-2">
//               <span className="font-medium">{bill.month}</span>
//               <span className={`text-sm px-2 py-1 rounded ${
//                 bill.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//               }`}>
//                 {bill.status?.toUpperCase()}
//               </span>
//             </div>
//             <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-gray-600">
//               <div>Total: Rs. {bill.totalAmountRs?.toFixed(2) || '0.00'}</div>
//               <div>Paid: Rs. {bill.paidAmountRs?.toFixed(2) || '0.00'}</div>
//               <div>Balance: Rs. {bill.balance?.toFixed(2) || '0.00'}</div>
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   </motion.div>
// );

// const MilkBillingSystem = () => {
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [blocks, setBlocks] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMakingPayment, setIsMakingPayment] = useState(false);
//   const [user, setUser] = useState({ name: 'Admin' });
//   const [customerBilling, setCustomerBilling] = useState(null); // Aggregate lifetime
//   const [customerPayments, setCustomerPayments] = useState([]);
//   const [billingHistory, setBillingHistory] = useState([]);
//   const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);
//   // NEW: Month picker only in modal for payments/print
//   const [paymentMonth, setPaymentMonth] = useState(new Date());
//   const [paymentAmount, setPaymentAmount] = useState('');
//   const [paymentMode, setPaymentMode] = useState('cash');

//   // Fetch customers and blocks (lifetime, no month)
//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);
//       try {
//         const [customersRes, blocksRes] = await Promise.all([
//           axios.get(`/api/billing/customers?block=${selectedBlock}&search=${searchTerm}`).catch(err => {
//             console.error('Customers API failed:', err);
//             return { data: [] };
//           }),
//           axios.get('/api/billing/blocks').catch(err => {
//             console.error('Blocks API failed:', err);
//             return { data: [] };
//           })
//         ]);
       
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//         setBlocks(blocksRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         toast.error('Failed to load data. Check backend APIs.');
//       } finally {
//         setIsLoading(false);
//       }
//     };
   
//     fetchData();
//   }, [selectedBlock, searchTerm]); // No selectedMonth dependency

//   // Filter customers client-side? No, now server-side via query params, but since search/block are in deps, it refetches

//   // Fetch customer data (all months history + payments)
// // In MilkBillingSystem.js, replace fetchCustomerData with:
// const fetchCustomerData = async () => {
//   if (!selectedCustomer?.id) return;
//   setIsLoadingCustomerData(true);
//   try {
//     const [paymentsRes, historyRes] = await Promise.all([
//       axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
//         console.error('Payments API failed:', err);
//         return { data: [] };
//       }),
//       axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
//         console.error('History API failed:', err);
//         return { data: { history: [], totalLifetimeDue: 0 } };
//       })
//     ]);
//     setCustomerPayments(paymentsRes.data || []);
//     setBillingHistory(historyRes.data?.history || []);

//     // Compute aggregate lifetime billing from history
//     const aggregate = (historyRes.data?.history || []).reduce((acc, b) => ({
//       totalAmountRs: acc.totalAmountRs + (b.totalAmountRs || 0),
//       paidAmountRs: acc.paidAmountRs + (b.paidAmountRs || 0),
//       balance: acc.balance + (b.balance || 0),
//     }), { totalAmountRs: 0, paidAmountRs: 0, balance: 0 });

//     // Set status for aggregate
//     let status = 'unpaid';
//     if (aggregate.balance <= 0 && aggregate.totalAmountRs > 0) status = 'paid';
//     else if (aggregate.paidAmountRs > 0) status = 'partial';
//     aggregate.status = status;

//     setCustomerBilling(aggregate);

//     // REMOVED: setSelectedCustomer update (causes loop) - use existing selectedCustomer data
//     // If you need lastPaymentDate/contact, compute without setting state
//     const lastPaymentDate = paymentsRes.data[0]?.paymentDate || null;
//     console.log('Last payment:', lastPaymentDate); // Log or use in render
//   } catch (error) {
//     console.error('Error fetching customer data:', error);
//     toast.error('Failed to load customer details');
//     setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
//     setCustomerPayments([]);
//     setBillingHistory([]);
//   } finally {
//     setIsLoadingCustomerData(false);
//   }
// };

// // Replace the useEffect with:
// useEffect(() => {
//   if (selectedCustomer?.id) {  // Precise check
//     fetchCustomerData();
//   }
// }, [selectedCustomer?.id]);  // Dependency on ID only (stable, no loop)

//   const handlePayment = async () => {
//     if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
//       toast.error('Invalid payment details');
//       return;
//     }
//     setIsMakingPayment(true);
//     try {
//       const monthParam = `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
//       const parsedAmount = Math.max(0, parseFloat(paymentAmount));
//       const paymentData = {
//         customerId: selectedCustomer.id,
//         amount: parsedAmount.toFixed(2),
//         paymentMode: paymentMode || 'cash',
//         month: monthParam,
//         receivedBy: user?.name || 'System'
//       };
//       const response = await axios.post('/api/billing/payment', paymentData);
//       const receiptId = response.data?.receiptId;
//       // Optimistic update for list (refresh customers)
//       setTimeout(() => {
//         window.location.reload(); // Simple refresh; or refetch customers
//       }, 1000);
//       // Refresh modal data
//       await fetchCustomerData();
//       setPaymentAmount('');
//       toast.success(`Payment recorded for ${monthParam}! Receipt: ${receiptId}`);
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Payment failed');
//     } finally {
//       setIsMakingPayment(false);
//     }
//   };

//   // Async printBill for specific month
//   const printBill = async (customerId, month) => {
//     try {
//       const monthParam = month ? month : `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
//       const response = await axios.get(`/api/billing?customerId=${customerId}&month=${monthParam}`);
//       const data = response.data;
//       // const customer = await axios.get(`/api/customers/${customerId}`).then(res => res.data); // Assume you have /api/customers/:id
// const customer = await axios.get(`/api/customers/${customerId}`).catch(err => {
//   console.error('Customer API failed:', err);
//   return { data: { name: 'Unknown', houseNo: 'N/A', block: 'N/A' } }; // Fallback
// }).then(res => res.data);
//       const printWindow = window.open('', '_blank');
//       const monthName = new Date(monthParam + '-01').toLocaleString('default', { month: 'long' });
//       const year = paymentMonth.getFullYear();
//       const loggedInUsername = user?.name || 'Admin';
      
//       printWindow.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//           <title>Milk Bill - ${customer.name} - ${monthName} ${year}</title>
//           <style>
//             body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//             .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//             .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//             .subtitle { font-size: 14px; margin-bottom: 5px; }
//             .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//             .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//             .bill-period { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 5px; background: #e9e9e9; }
//             .summary { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//             .summary-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//             .details { margin-top: 10px; }
//             .details-title { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 3px; background: #f0f0f0; }
//             .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 4px 0; }
//             .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//             .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//             .highlight { font-weight: bold; color: #d32f2f; }
//             @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .summary-item { font-size: 13px; } } }
//           </style>
//         </head>
//         <body>
//           <div class="header">
//             <div class="title">M Milk Shop</div>
//             <div class="subtitle">${new Date().toLocaleDateString()}</div>
//           </div>
          
//           ${data.receiptId ? `<div class="receipt-id">Receipt #: ${data.receiptId}</div>` : ''}
          
//           <div class="customer-info">
//             <div><strong>Customer:</strong> ${customer.name}</div>
//             <div><strong>Block:</strong> ${customer.block}</div>
//             <div><strong>House No:</strong> ${customer.houseNo}</div>
//           </div>
          
//           <div class="bill-period">
//             <strong>Bill Period:</strong> ${monthName} ${year}
//           </div>
          
//           <div class="summary">
//             <div class="summary-item">
//               <span>Total Amount:</span>
//               <span>Rs ${data.totalAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item">
//               <span>Paid Amount:</span>
//               <span>Rs ${data.paidAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item highlight">
//               <span>Balance Due:</span>
//               <span>Rs ${data.balance?.toFixed(2) || '0.00'}</span>
//             </div>
//           </div>
          
//           <div class="details">
//             <div class="details-title">Daily Records</div>
//             ${data.records?.map(record => `
//               <div class="details-row">
//                 <span>${new Date(record.date).toLocaleDateString()}</span>
//                 <span>${record.quantityLtr}L</span>
//                 <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//               </div>
//             `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
//           </div>
          
//           <div class="received-by">
//             Received by: ${loggedInUsername}
//           </div>
          
//           <div class="footer">
//             Thank you for your business!<br>
//             Contact: +91 9876543210
//           </div>
          
//           <script>
//             window.onload = function() {
//               setTimeout(function() {
//                 window.print();
//                 setTimeout(() => window.close(), 300);
//               }, 200);
//             };
//           </script>
//         </body>
//         </html>
//       `);
//       printWindow.document.close();
//     } catch (error) {
//       toast.error('Failed to generate bill');
//     }
//   };

//   // Mobile: Customer cards (lifetime balance, highlight if due)
//   const renderCustomersMobile = () => (
//     <div className="block sm:hidden space-y-3">
//       {filteredCustomers.map((customer) => {
//         const balance = customer.balance || 0;
//         return (
//           <motion.div
//             key={customer.id}
//             initial={{ opacity: 0, y: 10 }}
//             animate={{ opacity: 1, y: 0 }}
//             className={`bg-white rounded-xl p-4 shadow-sm border ${balance > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
//           >
//             <div className="flex justify-between items-start mb-2">
//               <h4 className="font-semibold text-gray-900">{customer.name}</h4>
//               {balance > 0 && (
//                 <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full ml-2">
//                   Due Rs. {balance.toFixed(2)}
//                 </span>
//               )}
//             </div>
//             <p className="text-sm text-gray-600 mb-2">{customer.houseNo} - {customer.block}</p>
//             <div className="grid grid-cols-2 gap-2 text-sm mb-3">
//               <div>Total: Rs. {customer.totalAmount?.toFixed(2) || '0.00'}</div>
//               <div>Paid: Rs. {customer.paidAmount?.toFixed(2) || '0.00'}</div>
//               <div className={balance > 0 ? 'text-red-600' : 'text-green-600'}>
//                 Balance: Rs. {balance.toFixed(2)}
//               </div>
//               <span className={`text-xs px-2 py-1 rounded-full ${
//                 customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                 customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                 'bg-red-100 text-red-800'
//               }`}>
//                 {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//               </span>
//             </div>
//             <div className="flex space-x-2">
//               <button
//                 onClick={() => setSelectedCustomer(customer)}
//                 className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium"
//               >
//                 View Details
//               </button>
//             </div>
//           </motion.div>
//         );
//       })}
//     </div>
//   );

//   // Desktop: Table (lifetime balance, highlight if due)
//   const renderCustomersDesktop = () => (
//     <div className="hidden sm:block">
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Billed</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Paid</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Balance</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {filteredCustomers.map((customer) => {
//               const balance = customer.balance || 0;
//               return (
//                 <motion.tr
//                   key={customer.id}
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
//                   className={`${balance > 0 ? 'bg-red-50' : ''}`}
//                 >
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                     {customer.name}
//                     {balance > 0 && <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">Due Rs. {balance.toFixed(2)}</span>}
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">Rs. {customer.totalAmount?.toFixed(2) || '0.00'}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">Rs. {customer.paidAmount?.toFixed(2) || '0.00'}</td>
//                   <td className={`px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
//                     Rs. {balance.toFixed(2)}
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
//                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                       customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                       customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                       'bg-red-100 text-red-800'
//                     }`}>
//                       {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                     </span>
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     <button onClick={() => setSelectedCustomer(customer)} className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium">View Details</button>
//                   </td>
//                 </motion.tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );

//   if (filteredCustomers.length === 0 && !isLoading) {
//     return <div className="text-center py-12 text-gray-500">No customers found</div>;
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-2 sm:p-4 md:p-8">
//       <div className="max-w-7xl mx-auto">
//         <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
//           <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
//             Milk Shop Billing System
//           </h1>
//           <p className="text-gray-600 text-sm sm:text-base">Manage lifetime billing and monthly payments</p>
//         </motion.div>

//         {/* Filters: Removed month, kept block/search */}
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 border border-gray-100">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
//             <div>
//               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={e => setSelectedBlock(e.target.value)}
//                 className="w-full p-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => <option key={block} value={block}>{block}</option>)}
//               </select>
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Search</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Name or house no."
//                   value={searchTerm}
//                   onChange={e => setSearchTerm(e.target.value)}
//                   className="w-full p-2 pl-8 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 />
//                 <svg className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers List */}
//         <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
//           {isLoading ? (
//             <div className="p-8 text-center">
//               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
//               <p className="text-gray-600">Loading lifetime data...</p>
//             </div>
//           ) : (
//             <>
//               {renderCustomersMobile()}
//               {renderCustomersDesktop()}
//             </>
//           )}
//         </div>

//         {/* Modal: Full-screen on mobile */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <motion.div
//               className="fixed inset-0 z-50 p-2 sm:p-4"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//             >
//               <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSelectedCustomer(null)} />
//               <motion.div
//                 className="relative bg-white rounded-2xl shadow-2xl max-w-6xl mx-auto max-h-[95vh] overflow-y-auto"
//                 initial={{ scale: 0.95, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.95, opacity: 0 }}
//               >
//                 <div className="p-4 sm:p-6">
//                   <div className="flex justify-between items-center mb-4">
//                     <h3 className="text-lg sm:text-xl font-bold text-gray-800">Details: {selectedCustomer.name}</h3>
//                     <button
//                       onClick={() => setSelectedCustomer(null)}
//                       className="p-2 rounded-lg hover:bg-gray-100"
//                       aria-label="Close"
//                     >
//                       <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                       </svg>
//                     </button>
//                   </div>
//                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
//                     <div>
//                       {/* Customer Info */}
//                       <div className="mb-4">
//                         <h4 className="text-base font-semibold text-gray-800 mb-2">Info</h4>
//                         <div className="bg-gray-50 p-3 sm:p-4 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//                           <div><span className="text-gray-500">House:</span> {selectedCustomer.houseNo}</div>
//                           <div><span className="text-gray-500">Block:</span> {selectedCustomer.block}</div>
//                           <div><span className="text-gray-500">Phone:</span> {selectedCustomer.contact || 'N/A'}</div>
//                           <div><span className="text-gray-500">Billing Months:</span> {selectedCustomer.billingMonthsCount || 0}</div>
//                         </div>
//                       </div>

//                       {/* Aggregate Lifetime Summary */}
//                       {isLoadingCustomerData ? (
//                         <div className="flex justify-center items-center h-32"><div className="animate-spin h-6 w-6 border-t-2 border-b-2 border-blue-500 rounded-full"></div></div>
//                       ) : customerBilling && <BillingSummary billing={customerBilling} />}

//                       {/* Month-Wise History + Grand Total */}
//                       {!isLoadingCustomerData && <BillingHistory history={billingHistory} totalLifetimeDue={customerBilling?.balance || 0} />}

//                       {/* Payment Form with Month Picker */}
//                       <div className="mt-4">
//                         <h4 className="text-base font-semibold text-gray-800 mb-2">Record Payment (Select Month)</h4>
//                         <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
//                           <div className="mb-3">
//                             <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Month</label>
//                             <DatePicker
//                               selected={paymentMonth}
//                               onChange={setPaymentMonth}
//                               dateFormat="MM/yyyy"
//                               showMonthYearPicker
//                               className="w-full p-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                             />
//                           </div>
//                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
//                             <div>
//                               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Amount (Rs.)</label>
//                               <input
//                                 type="number"
//                                 value={paymentAmount}
//                                 onChange={e => setPaymentAmount(e.target.value)}
//                                 placeholder="0.00"
//                                 step="0.01"
//                                 className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                               />
//                             </div>
//                             <div>
//                               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Mode</label>
//                               <select
//                                 value={paymentMode}
//                                 onChange={e => setPaymentMode(e.target.value)}
//                                 className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                               >
//                                 <option value="cash">Cash</option>
//                                 <option value="bank">Bank</option>
//                                 <option value="upi">UPI</option>
//                                 <option value="other">Other</option>
//                               </select>
//                             </div>
//                           </div>
//                           <div className="flex flex-col sm:flex-row gap-3">
//                             <button
//                               onClick={handlePayment}
//                               disabled={isMakingPayment || !paymentAmount}
//                               className={`flex-1 py-2.5 sm:py-3 px-4 rounded-lg shadow-sm flex items-center justify-center text-sm font-medium ${
//                                 isMakingPayment ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
//                               } text-white`}
//                             >
//                               {isMakingPayment ? 'Processing...' : 'Record Payment'}
//                             </button>
//                             <button
//                               onClick={() => printBill(selectedCustomer.id, null)} // Uses paymentMonth
//                               className="flex-1 py-2.5 sm:py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm flex items-center justify-center text-sm font-medium"
//                             >
//                               Print This Month's Bill
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Payments History */}
//                     {!isLoadingCustomerData && <CustomerPaymentHistory payments={customerPayments} />}
//                   </div>
//                 </div>
//               </motion.div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };

// export default MilkBillingSystem;









// below code is working

// below code is working

// below code is working

// below code is working

// below code is working

// below code is working

// below code is working




// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// // Billing Summary Component (now for aggregate/lifetime, but we'll use it for modal aggregate)
// const BillingSummary = ({ billing, className = '' }) => (
//   <motion.div
//     initial={{ opacity: 0, y: 10 }}
//     animate={{ opacity: 1, y: 0 }}
//     className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 shadow-sm border border-blue-100 ${className}`}
//   >
//     <h3 className="text-base sm:text-lg font-semibold text-blue-800 mb-3 sm:mb-4 border-b pb-2 border-blue-200">
//       Billing Summary
//     </h3>
//     <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Billed:</span>
//         <span className="font-medium text-gray-900">Rs. {billing.totalAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Paid:</span>
//         <span className="font-medium text-green-600">Rs. {billing.paidAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center font-medium">
//         <span className="text-gray-700">Total Balance:</span>
//         <span className={`px-2 py-1 rounded-md text-xs sm:text-sm ${
//           billing.balance > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
//         }`}>
//           Rs. {Math.abs(billing.balance)?.toFixed(2) || '0.00'} {billing.balance > 0 ? 'Due' : '(Paid)'}
//         </span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Status:</span>
//         <span className={`px-2 py-1 rounded-md text-xs font-medium ${
//           billing.status === 'paid' ? 'bg-green-100 text-green-800' :
//           billing.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//           'bg-red-100 text-red-800'
//         }`}>
//           {billing.status?.toUpperCase() || 'UNPAID'}
//         </span>
//       </div>
//     </div>
//   </motion.div>
// );

// // Updated CustomerPaymentHistory Component (Lifetime Balance) - WITH printPaymentReceipt
// const CustomerPaymentHistory = ({ payments, billingHistory, customer }) => {
//   // 1. Get lifetime total billed from customer document or billing history
//   const lifetimeTotalBilled = customer?.totalAmount || 
//     billingHistory.reduce((total, bill) => total + (bill.totalAmountRs || 0), 0);
  
//   // 2. Sort payments by date (oldest first for correct running calculation)
//   const sortedPayments = [...payments].sort((a, b) => 
//     new Date(a.paymentDate) - new Date(b.paymentDate)
//   );
  
//   // 3. Calculate lifetime running balance
//   const paymentsWithLifetimeBalance = [];
//   let runningBalance = lifetimeTotalBilled;
  
//   sortedPayments.forEach((payment) => {
//     const balanceBefore = runningBalance;
//     runningBalance -= payment.amount;
//     const balanceAfter = runningBalance;
    
//     paymentsWithLifetimeBalance.push({
//       ...payment,
//       // For display, use these calculated fields
//       balanceBefore,
//       paid: payment.amount,
//       balanceAfter
//     });
//   });
  
//   // 4. Reverse for display (most recent first)
//   const displayPayments = [...paymentsWithLifetimeBalance].reverse();

//   // 5. Print payment receipt function - ADD THIS FUNCTION
//   const printPaymentReceipt = (payment) => {
//     if (!customer) return;
//     const printWindow = window.open('', '_blank');
//     const paymentDate = new Date(payment.paymentDate).toLocaleDateString('en-IN');
//     const loggedInUsername = 'Admin';
    
//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>Payment Receipt - ${customer.name} - ${paymentDate}</title>
//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//           .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//           .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//           .subtitle { font-size: 14px; margin-bottom: 5px; }
//           .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//           .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//           .payment-details { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//           .details-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//           .highlight { font-weight: bold; color: #d32f2f; }
//           .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//           .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//           @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .details-item { font-size: 13px; } } }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">M Milk Shop</div>
//           <div class="subtitle">${new Date().toLocaleDateString()}</div>
//         </div>
        
//         ${payment.receiptId ? `<div class="receipt-id">Receipt #: ${payment.receiptId}</div>` : ''}
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${customer.name}</div>
//           <div><strong>Block:</strong> ${customer.block}</div>
//           <div><strong>House No:</strong> ${customer.houseNo}</div>
//         </div>
        
//         <div class="payment-details">
//           <div class="details-item">
//             <span>Payment Date:</span>
//             <span>${paymentDate}</span>
//           </div>
//           <div class="details-item">
//             <span>Lifetime Balance Before:</span>
//             <span>Rs ${payment.balanceBefore?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item">
//             <span>Paid Amount:</span>
//             <span>Rs ${payment.paid?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item highlight">
//             <span>Lifetime Balance After:</span>
//             <span>Rs ${payment.balanceAfter?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item">
//             <span>Payment Mode:</span>
//             <span>${payment.paymentMode?.toUpperCase() || 'N/A'}</span>
//           </div>
//           ${payment.receiptId ? `<div class="details-item"><span>Receipt ID:</span><span>${payment.receiptId}</span></div>` : ''}
//         </div>
        
//         <div class="received-by">
//           Received by: ${loggedInUsername}
//         </div>
        
//         <div class="footer">
//           Thank you for your payment!<br>
//           Contact: +91 9876543210
//         </div>
        
//         <script>
//           window.onload = function() {
//             setTimeout(function() {
//               window.print();
//               setTimeout(() => window.close(), 300);
//             }, 200);
//           };
//         </script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="mt-4 sm:mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
//       <div className="p-3 sm:p-4 bg-gradient-to-r from-blue-600 to-indigo-600">
//         <h3 className="text-base sm:text-lg font-semibold text-white">
//           Payment History (Lifetime Balance)
//         </h3>
//         <p className="text-sm text-blue-100 mt-1">
//           Shows lifetime running balance after each payment
//         </p>
//       </div>
      
//       {displayPayments.length === 0 ? (
//         <div className="p-6 text-center text-gray-500">No payment records found</div>
//       ) : (
//         <>
//           {/* Mobile Cards (Simplified - No Month) */}
//           <div className="block sm:hidden space-y-3 p-3">
//             {displayPayments.map((payment) => (
//               <motion.div key={payment.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
//                 className="bg-gray-50 p-3 rounded-lg">
//                 <div className="flex justify-between mb-1">
//                   <span className="text-sm font-medium text-gray-900">
//                     {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                   </span>
//                   <span className="text-sm font-medium text-green-600">
//                     Rs. {payment.paid.toFixed(2)}
//                   </span>
//                 </div>
//                 <div className="space-y-1 text-xs">
//                   <div className="flex justify-between">
//                     <span>Balance Before:</span>
//                     <span className="font-medium">Rs. {payment.balanceBefore.toFixed(2)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>Paid:</span>
//                     <span className="text-green-600 font-medium">Rs. {payment.paid.toFixed(2)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>Balance After:</span>
//                     <span className={`font-medium ${payment.balanceAfter > 0 ? 'text-red-600' : 'text-green-600'}`}>
//                       Rs. {payment.balanceAfter.toFixed(2)}
//                     </span>
//                   </div>
//                 </div>
//                 {payment.receiptId && <p className="text-xs text-blue-600 mt-1">Receipt: {payment.receiptId}</p>}
//                 <div className="flex justify-between text-xs text-gray-400 mt-1">
//                   <span>{payment.paymentMode?.toUpperCase()}</span>
//                 </div>
//                 <button
//                   onClick={() => printPaymentReceipt(payment)}
//                   className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
//                 >
//                   Print Receipt
//                 </button>
//               </motion.div>
//             ))}
//           </div>
          
//           {/* Desktop Table (Simplified - No Month Column) */}
//           <div className="hidden sm:block overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Date
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Balance Before
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Paid
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Balance After
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Method
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Receipt
//                   </th>
//                   <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {displayPayments.map((payment) => (
//                   <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-gray-900">
//                       {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
//                       Rs. {payment.balanceBefore.toFixed(2)}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
//                       Rs. {payment.paid.toFixed(2)}
//                     </td>
//                     <td className={`px-3 sm:px-4 py-3 whitespace-nowrap text-sm font-medium ${
//                       payment.balanceAfter > 0 ? 'text-red-600' : 'text-green-600'
//                     }`}>
//                       Rs. {payment.balanceAfter.toFixed(2)}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
//                       {payment.paymentMode}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm text-blue-600 font-medium">
//                       {payment.receiptId || 'N/A'}
//                     </td>
//                     <td className="px-3 sm:px-4 py-3 whitespace-nowrap text-sm">
//                       <button
//                         onClick={() => printPaymentReceipt(payment)}
//                         className="text-green-600 hover:text-green-800 text-xs font-medium transition-colors"
//                       >
//                         Print Receipt
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };


// // Updated Billing History Component (only totals, no paid/balance/status)
// const BillingHistory = ({ history, totalLifetimeDue }) => (
//   <motion.div
//     initial={{ opacity: 0, height: 0 }}
//     animate={{ opacity: 1, height: 'auto' }}
//     className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
//   >
//     <div className="p-4 bg-gradient-to-r from-purple-600 to-indigo-600">
//       <h3 className="text-lg font-semibold text-white">Month-Wise Billing History</h3>
//     </div>
//     <div className="p-4 space-y-3">
//       <div className="flex justify-between items-center bg-yellow-50 p-3 rounded-lg">
//         <span className="font-medium text-gray-700">Grand Total Billed:</span>
//         <span className="font-bold text-blue-600 text-lg">Rs. {totalLifetimeDue.toFixed(2)}</span>
//       </div>
//       {history.length === 0 ? (
//         <p className="text-center text-gray-500 py-4">No billing history found</p>
//       ) : (
//         history.map((bill) => (
//           <div key={bill.month} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400">
//             <div className="flex justify-between mb-2">
//               <span className="font-medium">{bill.month}</span>
//             </div>
//             <div className="grid grid-cols-1 gap-2 text-sm text-gray-600">
//               <div>Total: Rs. {bill.totalAmountRs?.toFixed(2) || '0.00'}</div>
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   </motion.div>
// );

// const MilkBillingSystem = () => {
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [blocks, setBlocks] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMakingPayment, setIsMakingPayment] = useState(false);
//   const [user, setUser] = useState({ name: 'Admin' });
//   const [customerBilling, setCustomerBilling] = useState(null); // Aggregate lifetime
//   const [customerPayments, setCustomerPayments] = useState([]);
//   const [billingHistory, setBillingHistory] = useState([]);
//   const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);
//   // NEW: Month picker only in modal for payments/print
//   const [paymentMonth, setPaymentMonth] = useState(new Date());
//   const [paymentAmount, setPaymentAmount] = useState('');
//   const [paymentMode, setPaymentMode] = useState('cash');

//   // Fetch customers and blocks (lifetime, no month)
//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);
//       try {
//         const [customersRes, blocksRes] = await Promise.all([
//           axios.get(`/api/billing/customers?block=${selectedBlock}&search=${searchTerm}`).catch(err => {
//             console.error('Customers API failed:', err);
//             return { data: [] };
//           }),
//           axios.get('/api/billing/blocks').catch(err => {
//             console.error('Blocks API failed:', err);
//             return { data: [] };
//           })
//         ]);
       
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//         setBlocks(blocksRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         toast.error('Failed to load data. Check backend APIs.');
//       } finally {
//         setIsLoading(false);
//       }
//     };
   
//     fetchData();
//   }, [selectedBlock, searchTerm]); // No selectedMonth dependency

//   // Filter customers client-side? No, now server-side via query params, but since search/block are in deps, it refetches

//   // Fetch customer data (all months history + payments)
// // In MilkBillingSystem.js, replace fetchCustomerData with:
// const fetchCustomerData = async () => {
//   if (!selectedCustomer?.id) return;
//   setIsLoadingCustomerData(true);
//   try {
//     const [paymentsRes, historyRes] = await Promise.all([
//       axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
//         console.error('Payments API failed:', err);
//         return { data: [] };
//       }),
//       axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
//         console.error('History API failed:', err);
//         return { data: { history: [], totalLifetimeDue: 0 } };
//       })
//     ]);
//     setCustomerPayments(paymentsRes.data || []);
//     setBillingHistory(historyRes.data?.history || []);

//     // Compute aggregate lifetime billing from history
//     const aggregate = (historyRes.data?.history || []).reduce((acc, b) => ({
//       totalAmountRs: acc.totalAmountRs + (b.totalAmountRs || 0),
//       paidAmountRs: acc.paidAmountRs + (b.paidAmountRs || 0),
//       balance: acc.balance + (b.balance || 0),
//     }), { totalAmountRs: 0, paidAmountRs: 0, balance: 0 });

//     // Set status for aggregate
//     let status = 'unpaid';
//     if (aggregate.balance <= 0 && aggregate.totalAmountRs > 0) status = 'paid';
//     else if (aggregate.paidAmountRs > 0) status = 'partial';
//     aggregate.status = status;

//     setCustomerBilling(aggregate);

//     // REMOVED: setSelectedCustomer update (causes loop) - use existing selectedCustomer data
//     // If you need lastPaymentDate/contact, compute without setting state
//     const lastPaymentDate = paymentsRes.data[0]?.paymentDate || null;
//     console.log('Last payment:', lastPaymentDate); // Log or use in render
//   } catch (error) {
//     console.error('Error fetching customer data:', error);
//     toast.error('Failed to load customer details');
//     setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
//     setCustomerPayments([]);
//     setBillingHistory([]);
//   } finally {
//     setIsLoadingCustomerData(false);
//   }
// };

// // Replace the useEffect with:
// useEffect(() => {
//   if (selectedCustomer?.id) {  // Precise check
//     fetchCustomerData();
//   }
// }, [selectedCustomer?.id]);  // Dependency on ID only (stable, no loop)

//   const handlePayment = async () => {
//     if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
//       toast.error('Invalid payment details');
//       return;
//     }
//     setIsMakingPayment(true);
//     try {
//       // Hardcode to current month
//       const now = new Date();
//       const monthParam = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
//       const parsedAmount = Math.max(0, parseFloat(paymentAmount));
//       const paymentData = {
//         customerId: selectedCustomer.id,
//         amount: parsedAmount.toFixed(2),
//         paymentMode: paymentMode || 'cash',
//         month: monthParam,
//         receivedBy: user?.name || 'System'
//       };
//       const response = await axios.post('/api/billing/payment', paymentData);
//       const receiptId = response.data?.receiptId;
//       // Optimistic update for list (refresh customers)
//       setTimeout(() => {
//         window.location.reload(); // Simple refresh; or refetch customers
//       }, 1000);
//       // Refresh modal data
//       await fetchCustomerData();
//       setPaymentAmount('');
//       toast.success(`Payment recorded for ${monthParam}! Receipt: ${receiptId}`);
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Payment failed');
//     } finally {
//       setIsMakingPayment(false);
//     }
//   };

//   // Async printBill for specific month
//   const printBill = async (customerId, month) => {
//     try {
//       const monthParam = month ? month : `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
//       const response = await axios.get(`/api/billing?customerId=${customerId}&month=${monthParam}`);
//       const data = response.data;
//       // const customer = await axios.get(`/api/customers/${customerId}`).then(res => res.data); // Assume you have /api/customers/:id
// const customer = await axios.get(`/api/customers/${customerId}`).catch(err => {
//   console.error('Customer API failed:', err);
//   return { data: { name: 'Unknown', houseNo: 'N/A', block: 'N/A' } }; // Fallback
// }).then(res => res.data);
//       const printWindow = window.open('', '_blank');
//       const monthName = new Date(monthParam + '-01').toLocaleString('default', { month: 'long' });
//       const year = paymentMonth.getFullYear();
//       const loggedInUsername = user?.name || 'Admin';
      
//       printWindow.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//           <title>Milk Bill - ${customer.name} - ${monthName} ${year}</title>
//           <style>
//             body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//             .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//             .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//             .subtitle { font-size: 14px; margin-bottom: 5px; }
//             .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//             .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//             .bill-period { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 5px; background: #e9e9e9; }
//             .summary { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//             .summary-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//             .details { margin-top: 10px; }
//             .details-title { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 3px; background: #f0f0f0; }
//             .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 4px 0; }
//             .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//             .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//             .highlight { font-weight: bold; color: #d32f2f; }
//             @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .summary-item { font-size: 13px; } } }
//           </style>
//         </head>
//         <body>
//           <div class="header">
//             <div class="title">M Milk Shop</div>
//             <div class="subtitle">${new Date().toLocaleDateString()}</div>
//           </div>
          
//           ${data.receiptId ? `<div class="receipt-id">Receipt #: ${data.receiptId}</div>` : ''}
          
//           <div class="customer-info">
//             <div><strong>Customer:</strong> ${customer.name}</div>
//             <div><strong>Block:</strong> ${customer.block}</div>
//             <div><strong>House No:</strong> ${customer.houseNo}</div>
//           </div>
          
//           <div class="bill-period">
//             <strong>Bill Period:</strong> ${monthName} ${year}
//           </div>
          
//           <div class="summary">
//             <div class="summary-item">
//               <span>Total Amount:</span>
//               <span>Rs ${data.totalAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item">
//               <span>Paid Amount:</span>
//               <span>Rs ${data.paidAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item highlight">
//               <span>Balance Due:</span>
//               <span>Rs ${data.balance?.toFixed(2) || '0.00'}</span>
//             </div>
//           </div>
          
//           <div class="details">
//             <div class="details-title">Daily Records</div>
//             ${data.records?.map(record => `
//               <div class="details-row">
//                 <span>${new Date(record.date).toLocaleDateString()}</span>
//                 <span>${record.quantityLtr}L</span>
//                 <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//               </div>
//             `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
//           </div>
          
//           <div class="received-by">
//             Received by: ${loggedInUsername}
//           </div>
          
//           <div class="footer">
//             Thank you for your business!<br>
//             Contact: +91 9876543210
//           </div>
          
//           <script>
//             window.onload = function() {
//               setTimeout(function() {
//                 window.print();
//                 setTimeout(() => window.close(), 300);
//               }, 200);
//             };
//           </script>
//         </body>
//         </html>
//       `);
//       printWindow.document.close();
//     } catch (error) {
//       toast.error('Failed to generate bill');
//     }
//   };

//   // Mobile: Customer cards (lifetime balance, highlight if due)
//   const renderCustomersMobile = () => (
//     <div className="block sm:hidden space-y-3">
//       {filteredCustomers.map((customer) => {
//         const balance = customer.balance || 0;
//         return (
//           <motion.div
//             key={customer.id}
//             initial={{ opacity: 0, y: 10 }}
//             animate={{ opacity: 1, y: 0 }}
//             className={`bg-white rounded-xl p-4 shadow-sm border ${balance > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
//           >
//             <div className="flex justify-between items-start mb-2">
//               <h4 className="font-semibold text-gray-900">{customer.name}</h4>
//               {balance > 0 && (
//                 <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full ml-2">
//                   Due Rs. {balance.toFixed(2)}
//                 </span>
//               )}
//             </div>
//             <p className="text-sm text-gray-600 mb-2">{customer.houseNo} - {customer.block}</p>
//             <div className="grid grid-cols-2 gap-2 text-sm mb-3">
//               <div>Total: Rs. {customer.totalAmount?.toFixed(2) || '0.00'}</div>
//               <div>Paid: Rs. {customer.paidAmount?.toFixed(2) || '0.00'}</div>
//               <div className={balance > 0 ? 'text-red-600' : 'text-green-600'}>
//                 Balance: Rs. {balance.toFixed(2)}
//               </div>
//               <span className={`text-xs px-2 py-1 rounded-full ${
//                 customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                 customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                 'bg-red-100 text-red-800'
//               }`}>
//                 {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//               </span>
//             </div>
//             <div className="flex space-x-2">
//               <button
//                 onClick={() => setSelectedCustomer(customer)}
//                 className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium"
//               >
//                 View Details
//               </button>
//             </div>
//           </motion.div>
//         );
//       })}
//     </div>
//   );

//   // Desktop: Table (lifetime balance, highlight if due)
//   const renderCustomersDesktop = () => (
//     <div className="hidden sm:block">
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Billed</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Paid</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Balance</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//               <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {filteredCustomers.map((customer) => {
//               const balance = customer.balance || 0;
//               return (
//                 <motion.tr
//                   key={customer.id}
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
//                   className={`${balance > 0 ? 'bg-red-50' : ''}`}
//                 >
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                     {customer.name}
//                     {balance > 0 && <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">Due Rs. {balance.toFixed(2)}</span>}
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">Rs. {customer.totalAmount?.toFixed(2) || '0.00'}</td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">Rs. {customer.paidAmount?.toFixed(2) || '0.00'}</td>
//                   <td className={`px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
//                     Rs. {balance.toFixed(2)}
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
//                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                       customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                       customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                       'bg-red-100 text-red-800'
//                     }`}>
//                       {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                     </span>
//                   </td>
//                   <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     <button onClick={() => setSelectedCustomer(customer)} className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium">View Details</button>
//                   </td>
//                 </motion.tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );

//   if (filteredCustomers.length === 0 && !isLoading) {
//     return <div className="text-center py-12 text-gray-500">No customers found</div>;
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-2 sm:p-4 md:p-8">
//       <div className="max-w-7xl mx-auto">
//         <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
//           <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
//             Milk Shop Billing System
//           </h1>
//           <p className="text-gray-600 text-sm sm:text-base">Manage lifetime billing and monthly payments</p>
//         </motion.div>

//         {/* Filters: Removed month, kept block/search */}
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 border border-gray-100">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
//             <div>
//               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={e => setSelectedBlock(e.target.value)}
//                 className="w-full p-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => <option key={block} value={block}>{block}</option>)}
//               </select>
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Search</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Name or house no."
//                   value={searchTerm}
//                   onChange={e => setSearchTerm(e.target.value)}
//                   className="w-full p-2 pl-8 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 />
//                 <svg className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers List */}
//         <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
//           {isLoading ? (
//             <div className="p-8 text-center">
//               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
//               <p className="text-gray-600">Loading data...</p>
//             </div>
//           ) : (
//             <>
//               {renderCustomersMobile()}
//               {renderCustomersDesktop()}
//             </>
//           )}
//         </div>

//         {/* Modal: Full-screen on mobile */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <motion.div
//               className="fixed inset-0 z-50 p-2 sm:p-4"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//             >
//               <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSelectedCustomer(null)} />
//               <motion.div
//                 className="relative bg-white rounded-2xl shadow-2xl max-w-6xl mx-auto max-h-[95vh] overflow-y-auto"
//                 initial={{ scale: 0.95, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.95, opacity: 0 }}
//               >
//                 <div className="p-4 sm:p-6">
//                   <div className="flex justify-between items-center mb-4">
//                     <h3 className="text-lg sm:text-xl font-bold text-gray-800">Details: {selectedCustomer.name}</h3>
//                     <button
//                       onClick={() => setSelectedCustomer(null)}
//                       className="p-2 rounded-lg hover:bg-gray-100"
//                       aria-label="Close"
//                     >
//                       <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                       </svg>
//                     </button>
//                   </div>
//                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
//                     <div>
//                       {/* Customer Info */}
//                       <div className="mb-4">
//                         <h4 className="text-base font-semibold text-gray-800 mb-2">Info</h4>
//                         <div className="bg-gray-50 p-3 sm:p-4 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//                           <div><span className="text-gray-500">House:</span> {selectedCustomer.houseNo}</div>
//                           <div><span className="text-gray-500">Block:</span> {selectedCustomer.block}</div>
//                           <div><span className="text-gray-500">Phone:</span> {selectedCustomer.contact || 'N/A'}</div>
//                           <div><span className="text-gray-500">Billing Months:</span> {selectedCustomer.billingMonthsCount || 0}</div>
//                         </div>
//                       </div>

//                       {/* Aggregate Lifetime Summary */}
//                       {isLoadingCustomerData ? (
//                         <div className="flex justify-center items-center h-32"><div className="animate-spin h-6 w-6 border-t-2 border-b-2 border-blue-500 rounded-full"></div></div>
//                       ) : customerBilling && <BillingSummary billing={customerBilling} />}

//                       {/* Month-Wise History + Grand Total */}
//                       {!isLoadingCustomerData && <BillingHistory history={billingHistory} totalLifetimeDue={customerBilling?.totalAmountRs || 0} />}

//                       {/* Payment Form (no month picker, no print button) */}
//                       <div className="mt-4">
//                         <h4 className="text-base font-semibold text-gray-800 mb-2">Record Payment</h4>
//                         <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
//                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
//                             <div>
//                               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Amount (Rs.)</label>
//                               <input
//                                 type="text"
//                                 value={paymentAmount}
//                                 onChange={e => {
//                                   const value = e.target.value;
//                                   // Strict: Only numbers, optional single decimal (no letters/symbols)
//                                   if (/^\d*\.?\d*$/.test(value)) {
//                                     setPaymentAmount(value);
//                                   }
//                                 }}
//                                 placeholder="0.00"
//                                 className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 no-spinner"
//                               />
//                             </div>
//                             <div>
//                               <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Mode</label>
//                               <select
//                                 value={paymentMode}
//                                 onChange={e => setPaymentMode(e.target.value)}
//                                 className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                               >
//                                 <option value="cash">Cash</option>
//                                 <option value="bank">Jazz Cash</option>
//                               </select>
//                             </div>
//                           </div>
//                           <div className="flex flex-col sm:flex-row gap-3">
//                             <button
//                               onClick={handlePayment}
//                               disabled={isMakingPayment || !paymentAmount}
//                               className={`w-full sm:w-auto flex-1 py-2.5 sm:py-3 px-4 rounded-lg shadow-sm flex items-center justify-center text-sm font-medium ${
//                                 isMakingPayment ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
//                               } text-white`}
//                             >
//                               {isMakingPayment ? 'Processing...' : 'Record Payment'}
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Payments History - Pass customer prop */}
//                     {!isLoadingCustomerData && <CustomerPaymentHistory payments={customerPayments} billingHistory={billingHistory} customer={selectedCustomer} />}
//                   </div>
//                 </div>
//               </motion.div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };

// export default MilkBillingSystem;












































// import { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// // Billing Summary Component (now for aggregate/lifetime, but we'll use it for modal aggregate)
// const BillingSummary = ({ billing, className = '' }) => (
//   <motion.div
//     initial={{ opacity: 0, y: 10 }}
//     animate={{ opacity: 1, y: 0 }}
//     transition={{ duration: 0.3 }}
//     className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 shadow-sm border border-blue-100 ${className}`}
//   >
//     <h3 className="text-sm sm:text-base font-semibold text-blue-800 mb-2 sm:mb-3 border-b pb-1.5 sm:pb-2 border-blue-200">
//      Billing Summary
//     </h3>
//     <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Billed:</span>
//         <span className="font-medium text-gray-900">Rs. {billing.totalAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Total Paid:</span>
//         <span className="font-medium text-green-600">Rs. {billing.paidAmountRs?.toFixed(2) || '0.00'}</span>
//       </div>
//       <div className="flex justify-between items-center font-medium">
//         <span className="text-gray-700">Total Balance:</span>
//         <span className={`px-1.5 py-0.5 rounded text-xs sm:text-sm ${
//           billing.balance > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
//         }`}>
//           Rs. {Math.abs(billing.balance)?.toFixed(2) || '0.00'} {billing.balance > 0 ? 'Due' : '(Paid)'}
//         </span>
//       </div>
//       <div className="flex justify-between items-center">
//         <span className="text-gray-600">Status:</span>
//         <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
//           billing.status === 'paid' ? 'bg-green-100 text-green-800' :
//           billing.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//           'bg-red-100 text-red-800'
//         }`}>
//           {billing.status?.toUpperCase() || 'UNPAID'}
//         </span>
//       </div>
//     </div>
//   </motion.div>
// );

// // Updated CustomerPaymentHistory Component (Lifetime Balance) - WITH printPaymentReceipt
// const CustomerPaymentHistory = ({ payments, billingHistory, customer }) => {
//   const [isMobileView, setIsMobileView] = useState(false);
  
//   useEffect(() => {
//     const checkMobile = () => setIsMobileView(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // 1. Get lifetime total billed from customer document or billing history
//   const lifetimeTotalBilled = customer?.totalAmount || 
//     billingHistory.reduce((total, bill) => total + (bill.totalAmountRs || 0), 0);
  
//   // 2. Sort payments by date (oldest first for correct running calculation)
//   const sortedPayments = [...payments].sort((a, b) => 
//     new Date(a.paymentDate) - new Date(b.paymentDate)
//   );
  
//   // 3. Calculate lifetime running balance
//   const paymentsWithLifetimeBalance = [];
//   let runningBalance = lifetimeTotalBilled;
  
//   sortedPayments.forEach((payment) => {
//     const balanceBefore = runningBalance;
//     runningBalance -= payment.amount;
//     const balanceAfter = runningBalance;
    
//     paymentsWithLifetimeBalance.push({
//       ...payment,
//       // For display, use these calculated fields
//       balanceBefore,
//       paid: payment.amount,
//       balanceAfter
//     });
//   });
  
//   // 4. Reverse for display (most recent first)
//   const displayPayments = [...paymentsWithLifetimeBalance].reverse();

//   // 5. Print payment receipt function - ADD THIS FUNCTION
//   const printPaymentReceipt = (payment) => {
//     if (!customer) return;
//     const printWindow = window.open('', '_blank');
//     const paymentDate = new Date(payment.paymentDate).toLocaleDateString('en-IN');
//     const loggedInUsername = 'Admin';
    
//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>Payment Receipt - ${customer.name} - ${paymentDate}</title>
//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//           .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//           .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//           .subtitle { font-size: 14px; margin-bottom: 5px; }
//           .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//           .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//           .payment-details { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//           .details-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//           .highlight { font-weight: bold; color: #d32f2f; }
//           .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//           .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//           @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .details-item { font-size: 13px; } } }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">M Milk Shop</div>
//           <div class="subtitle">${new Date().toLocaleDateString()}</div>
//         </div>
        
//         ${payment.receiptId ? `<div class="receipt-id">Receipt #: ${payment.receiptId}</div>` : ''}
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${customer.name}</div>
//           <div><strong>Block:</strong> ${customer.block}</div>
//           <div><strong>House No:</strong> ${customer.houseNo}</div>
//         </div>
        
//         <div class="payment-details">
//           <div class="details-item">
//             <span>Payment Date:</span>
//             <span>${paymentDate}</span>
//           </div>
//           <div class="details-item">
//             <span>Lifetime Balance Before:</span>
//             <span>Rs ${payment.balanceBefore?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item">
//             <span>Paid Amount:</span>
//             <span>Rs ${payment.paid?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item highlight">
//             <span>Lifetime Balance After:</span>
//             <span>Rs ${payment.balanceAfter?.toFixed(2) || '0.00'}</span>
//           </div>
//           <div class="details-item">
//             <span>Payment Mode:</span>
//             <span>${payment.paymentMode?.toUpperCase() || 'N/A'}</span>
//           </div>
//           ${payment.receiptId ? `<div class="details-item"><span>Receipt ID:</span><span>${payment.receiptId}</span></div>` : ''}
//         </div>
        
//         <div class="received-by">
//           Received by: ${loggedInUsername}
//         </div>
        
//         <div class="footer">
//           Thank you for your payment!<br>
//           Contact: +91 9876543210
//         </div>
        
//         <script>
//           window.onload = function() {
//             setTimeout(function() {
//               window.print();
//               setTimeout(() => window.close(), 300);
//             }, 200);
//           };
//         </script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full">
//       <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600">
//         <h3 className="text-sm sm:text-base font-semibold text-white">
//           Payment History
//         </h3>
//         <p className="text-xs text-blue-100 mt-1">
//           Shows lifetime running balance
//         </p>
//       </div>
      
//       {displayPayments.length === 0 ? (
//         <div className="p-4 text-center text-gray-500 text-sm">No payment records found</div>
//       ) : (
//         <>
//           {/* Mobile Cards */}
//           <div className={`${isMobileView ? 'block' : 'hidden'} space-y-2 p-2 max-h-[300px] overflow-y-auto`}>
//             {displayPayments.map((payment, index) => (
//               <motion.div 
//                 key={payment.id} 
//                 initial={{ opacity: 0, y: 5 }} 
//                 animate={{ opacity: 1, y: 0 }} 
//                 transition={{ duration: 0.2, delay: index * 0.05 }}
//                 className="bg-gray-50 p-3 rounded-lg border border-gray-200"
//               >
//                 <div className="flex justify-between items-center mb-2">
//                   <span className="text-xs font-medium text-gray-900">
//                     {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                   </span>
//                   <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
//                     Rs. {payment.paid.toFixed(2)}
//                   </span>
//                 </div>
//                 <div className="space-y-1.5 text-xs">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Balance Before:</span>
//                     <span className="font-medium">Rs. {payment.balanceBefore.toFixed(2)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Paid:</span>
//                     <span className="text-green-600 font-medium">Rs. {payment.paid.toFixed(2)}</span>
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-gray-600">Balance After:</span>
//                     <span className={`font-medium px-2 py-1 rounded ${payment.balanceAfter > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
//                       Rs. {payment.balanceAfter.toFixed(2)}
//                     </span>
//                   </div>
//                 </div>
//                 {payment.receiptId && (
//                   <div className="mt-2 text-xs text-blue-600 flex justify-between items-center">
//                     <span>Receipt: {payment.receiptId}</span>
//                     <button
//                       onClick={() => printPaymentReceipt(payment)}
//                       className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
//                     >
//                       Print
//                     </button>
//                   </div>
//                 )}
//                 {!payment.receiptId && (
//                   <button
//                     onClick={() => printPaymentReceipt(payment)}
//                     className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white py-1.5 px-2 rounded text-xs font-medium transition-colors"
//                   >
//                     Print Receipt
//                   </button>
//                 )}
//               </motion.div>
//             ))}
//           </div>
          
//           {/* Desktop Table */}
//           <div className={`${isMobileView ? 'hidden' : 'block'} max-h-[300px] overflow-y-auto`}>
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50 sticky top-0">
//                 <tr>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Date
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Before
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Paid
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     After
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Method
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {displayPayments.map((payment) => (
//                   <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
//                     <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
//                       {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
//                       Rs. {payment.balanceBefore.toFixed(2)}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-green-600">
//                       Rs. {payment.paid.toFixed(2)}
//                     </td>
//                     <td className={`px-3 py-2 whitespace-nowrap text-xs font-medium ${
//                       payment.balanceAfter > 0 ? 'text-red-600' : 'text-green-600'
//                     }`}>
//                       Rs. {payment.balanceAfter.toFixed(2)}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
//                       {payment.paymentMode}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs">
//                       <button
//                         onClick={() => printPaymentReceipt(payment)}
//                         className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
//                       >
//                         Print
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// // Updated Billing History Component (only totals, no paid/balance/status)
// const BillingHistory = ({ history, totalLifetimeDue }) => (
//   <motion.div
//     initial={{ opacity: 0, height: 0 }}
//     animate={{ opacity: 1, height: 'auto' }}
//     transition={{ duration: 0.3 }}
//     className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
//   >
//     <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600">
//       <h3 className="text-sm font-semibold text-white">Month-Wise Billing</h3>
//     </div>
//     <div className="p-3 space-y-2 max-h-[200px] overflow-y-auto">
//       <div className="flex justify-between items-center bg-yellow-50 p-3 rounded-lg border border-yellow-200">
//         <span className="font-medium text-gray-700 text-sm">Total Billed:</span>
//         <span className="font-bold text-blue-600 text-sm">Rs. {totalLifetimeDue.toFixed(2)}</span>
//       </div>
//       {history.length === 0 ? (
//         <p className="text-center text-gray-500 py-3 text-sm">No billing history</p>
//       ) : (
//         history.map((bill) => (
//           <div key={bill.month} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400">
//             <div className="flex justify-between mb-1.5">
//               <span className="font-medium text-sm">{bill.month}</span>
//               <span className="text-sm font-semibold text-blue-600">Rs. {bill.totalAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   </motion.div>
// );

// const MilkBillingSystem = () => {
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [blocks, setBlocks] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMakingPayment, setIsMakingPayment] = useState(false);
//   const [user, setUser] = useState({ name: 'Admin' });
//   const [customerBilling, setCustomerBilling] = useState(null); // Aggregate lifetime
//   const [customerPayments, setCustomerPayments] = useState([]);
//   const [billingHistory, setBillingHistory] = useState([]);
//   const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);
//   const [paymentMonth, setPaymentMonth] = useState(new Date());
//   const [paymentAmount, setPaymentAmount] = useState('');
//   const [paymentMode, setPaymentMode] = useState('cash');
//   const [isMobileView, setIsMobileView] = useState(false);

//   // Check mobile view
//   useEffect(() => {
//     const checkMobile = () => setIsMobileView(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // Fetch customers and blocks (lifetime, no month)
//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);
//       try {
//         const [customersRes, blocksRes] = await Promise.all([
//           axios.get(`/api/billing/customers?block=${selectedBlock}&search=${searchTerm}`).catch(err => {
//             console.error('Customers API failed:', err);
//             return { data: [] };
//           }),
//           axios.get('/api/billing/blocks').catch(err => {
//             console.error('Blocks API failed:', err);
//             return { data: [] };
//           })
//         ]);
       
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//         setBlocks(blocksRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         toast.error('Failed to load data. Check backend APIs.');
//       } finally {
//         setIsLoading(false);
//       }
//     };
   
//     fetchData();
//   }, [selectedBlock, searchTerm]);

//   // Fetch customer data (all months history + payments)
//   const fetchCustomerData = async () => {
//     if (!selectedCustomer?.id) return;
//     setIsLoadingCustomerData(true);
//     try {
//       const [paymentsRes, historyRes] = await Promise.all([
//         axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
//           console.error('Payments API failed:', err);
//           return { data: [] };
//         }),
//         axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
//           console.error('History API failed:', err);
//           return { data: { history: [], totalLifetimeDue: 0 } };
//         })
//       ]);
//       setCustomerPayments(paymentsRes.data || []);
//       setBillingHistory(historyRes.data?.history || []);

//       // Compute aggregate lifetime billing from history
//       const aggregate = (historyRes.data?.history || []).reduce((acc, b) => ({
//         totalAmountRs: acc.totalAmountRs + (b.totalAmountRs || 0),
//         paidAmountRs: acc.paidAmountRs + (b.paidAmountRs || 0),
//         balance: acc.balance + (b.balance || 0),
//       }), { totalAmountRs: 0, paidAmountRs: 0, balance: 0 });

//       // Set status for aggregate
//       let status = 'unpaid';
//       if (aggregate.balance <= 0 && aggregate.totalAmountRs > 0) status = 'paid';
//       else if (aggregate.paidAmountRs > 0) status = 'partial';
//       aggregate.status = status;

//       setCustomerBilling(aggregate);
//     } catch (error) {
//       console.error('Error fetching customer data:', error);
//       toast.error('Failed to load customer details');
//       setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
//       setCustomerPayments([]);
//       setBillingHistory([]);
//     } finally {
//       setIsLoadingCustomerData(false);
//     }
//   };

//   useEffect(() => {
//     if (selectedCustomer?.id) {
//       fetchCustomerData();
//     }
//   }, [selectedCustomer?.id]);

//   const handlePayment = async () => {
//     if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
//       toast.error('Invalid payment details');
//       return;
//     }
//     setIsMakingPayment(true);
//     try {
//       const now = new Date();
//       const monthParam = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
//       const parsedAmount = Math.max(0, parseFloat(paymentAmount));
//       const paymentData = {
//         customerId: selectedCustomer.id,
//         amount: parsedAmount.toFixed(2),
//         paymentMode: paymentMode || 'cash',
//         month: monthParam,
//         receivedBy: user?.name || 'System'
//       };
//       const response = await axios.post('/api/billing/payment', paymentData);
//       const receiptId = response.data?.receiptId;
      
//       await fetchCustomerData();
//       setPaymentAmount('');
//       toast.success(`Payment recorded! Receipt: ${receiptId}`);
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Payment failed');
//     } finally {
//       setIsMakingPayment(false);
//     }
//   };

//   const printBill = async (customerId, month) => {
//     try {
//       const monthParam = month ? month : `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
//       const response = await axios.get(`/api/billing?customerId=${customerId}&month=${monthParam}`);
//       const data = response.data;
//       const customer = await axios.get(`/api/customers/${customerId}`).catch(err => {
//         console.error('Customer API failed:', err);
//         return { data: { name: 'Unknown', houseNo: 'N/A', block: 'N/A' } };
//       }).then(res => res.data);
      
//       const printWindow = window.open('', '_blank');
//       const monthName = new Date(monthParam + '-01').toLocaleString('default', { month: 'long' });
//       const year = paymentMonth.getFullYear();
//       const loggedInUsername = user?.name || 'Admin';
      
//       printWindow.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//           <title>Milk Bill - ${customer.name} - ${monthName} ${year}</title>
//           <style>
//             body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//             .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//             .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//             .subtitle { font-size: 14px; margin-bottom: 5px; }
//             .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//             .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//             .bill-period { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 5px; background: #e9e9e9; }
//             .summary { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//             .summary-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//             .details { margin-top: 10px; }
//             .details-title { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 3px; background: #f0f0f0; }
//             .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 4px 0; }
//             .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//             .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//             .highlight { font-weight: bold; color: #d32f2f; }
//             @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .summary-item { font-size: 13px; } } }
//           </style>
//         </head>
//         <body>
//           <div class="header">
//             <div class="title">M Milk Shop</div>
//             <div class="subtitle">${new Date().toLocaleDateString()}</div>
//           </div>
          
//           ${data.receiptId ? `<div class="receipt-id">Receipt #: ${data.receiptId}</div>` : ''}
          
//           <div class="customer-info">
//             <div><strong>Customer:</strong> ${customer.name}</div>
//             <div><strong>Block:</strong> ${customer.block}</div>
//             <div><strong>House No:</strong> ${customer.houseNo}</div>
//           </div>
          
//           <div class="bill-period">
//             <strong>Bill Period:</strong> ${monthName} ${year}
//           </div>
          
//           <div class="summary">
//             <div class="summary-item">
//               <span>Total Amount:</span>
//               <span>Rs ${data.totalAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item">
//               <span>Paid Amount:</span>
//               <span>Rs ${data.paidAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item highlight">
//               <span>Balance Due:</span>
//               <span>Rs ${data.balance?.toFixed(2) || '0.00'}</span>
//             </div>
//           </div>
          
//           <div class="details">
//             <div class="details-title">Daily Records</div>
//             ${data.records?.map(record => `
//               <div class="details-row">
//                 <span>${new Date(record.date).toLocaleDateString()}</span>
//                 <span>${record.quantityLtr}L</span>
//                 <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//               </div>
//             `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
//           </div>
          
//           <div class="received-by">
//             Received by: ${loggedInUsername}
//           </div>
          
//           <div class="footer">
//             Thank you for your business!<br>
//             Contact: +91 9876543210
//           </div>
          
//           <script>
//             window.onload = function() {
//               setTimeout(function() {
//                 window.print();
//                 setTimeout(() => window.close(), 300);
//               }, 200);
//             };
//           </script>
//         </body>
//         </html>
//       `);
//       printWindow.document.close();
//     } catch (error) {
//       toast.error('Failed to generate bill');
//     }
//   };

//   // Mobile: Customer cards (lifetime balance, highlight if due)
//   const renderCustomersMobile = () => (
//     <div className="space-y-3 p-1">
//       {filteredCustomers.map((customer, index) => {
//         const balance = customer.balance || 0;
//         return (
//           <motion.div
//             key={customer.id}
//             initial={{ opacity: 0, y: 10 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.2, delay: index * 0.05 }}
//             className={`bg-white rounded-xl p-3 shadow-sm border ${balance > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
//           >
//             <div className="flex justify-between items-start mb-2">
//               <div>
//                 <h4 className="font-semibold text-gray-900 text-sm">{customer.name}</h4>
//                 <p className="text-xs text-gray-600">{customer.houseNo} - {customer.block}</p>
//               </div>
//               {balance > 0 && (
//                 <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
//                   Due Rs. {balance.toFixed(2)}
//                 </span>
//               )}
//             </div>
            
//             <div className="grid grid-cols-2 gap-2 text-xs mb-3">
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Total</div>
//                 <div className="font-medium">Rs. {customer.totalAmount?.toFixed(2) || '0.00'}</div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Paid</div>
//                 <div className="font-medium text-green-600">Rs. {customer.paidAmount?.toFixed(2) || '0.00'}</div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Balance</div>
//                 <div className={`font-medium ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
//                   Rs. {balance.toFixed(2)}
//                 </div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Status</div>
//                 <span className={`text-xs font-medium ${
//                   customer.paymentStatus === 'paid' ? 'text-green-600' :
//                   customer.paymentStatus === 'partial' ? 'text-yellow-600' :
//                   'text-red-600'
//                 }`}>
//                   {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                 </span>
//               </div>
//             </div>
            
//             <button
//               onClick={() => setSelectedCustomer(customer)}
//               className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-3 rounded-lg text-xs font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm"
//             >
//               View Details
//             </button>
//           </motion.div>
//         );
//       })}
//     </div>
//   );

//   // Desktop: Table (lifetime balance, highlight if due)
//   const renderCustomersDesktop = () => (
//     <div className="overflow-x-auto rounded-lg border border-gray-200">
//       <table className="min-w-full divide-y divide-gray-200">
//         <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
//           <tr>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">House No</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Block</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Billed</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Paid</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Balance</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
//           </tr>
//         </thead>
//         <tbody className="bg-white divide-y divide-gray-200">
//           {filteredCustomers.map((customer, index) => {
//             const balance = customer.balance || 0;
//             return (
//               <motion.tr
//                 key={customer.id}
//                 initial={{ opacity: 0, y: 5 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.2, delay: index * 0.03 }}
//                 whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
//                 className={`${balance > 0 ? 'bg-red-50/30' : ''} hover:bg-blue-50/50 transition-colors`}
//               >
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
//                   <div className="font-semibold">{customer.houseNo}</div>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <div className="text-sm font-semibold text-gray-900">{customer.name}</div>
//                   {balance > 0 && (
//                     <div className="text-xs text-red-600 mt-1 font-medium">Due: Rs. {balance.toFixed(2)}</div>
//                   )}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{customer.block}</td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
//                   Rs. {customer.totalAmount?.toFixed(2) || '0.00'}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
//                   Rs. {customer.paidAmount?.toFixed(2) || '0.00'}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <span className={`text-sm font-semibold px-2 py-1 rounded-full ${
//                     balance > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
//                   }`}>
//                     Rs. {balance.toFixed(2)}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                     customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                     customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                     'bg-red-100 text-red-800'
//                   }`}>
//                     {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm">
//                   <button 
//                     onClick={() => setSelectedCustomer(customer)}
//                     className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm"
//                   >
//                     View Details
//                   </button>
//                 </td>
//               </motion.tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-3 sm:p-4 md:p-6">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <motion.div 
//           initial={{ opacity: 0, y: -20 }} 
//           animate={{ opacity: 1, y: 0 }} 
//           transition={{ duration: 0.5 }}
//           className="mb-6 sm:mb-8"
//         >
//           <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2 text-center">
//             Milk Shop Billing System
//           </h1>
//           <p className="text-gray-600 text-sm sm:text-base text-center max-w-2xl mx-auto">
//             Manage billing and monthly payments for all customers
//           </p>
//         </motion.div>

//         {/* Filters */}
//         <motion.div 
//           initial={{ opacity: 0 }} 
//           animate={{ opacity: 1 }} 
//           transition={{ delay: 0.2 }}
//           className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 border border-gray-100"
//         >
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={e => setSelectedBlock(e.target.value)}
//                 className="w-full p-3 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => (
//                   <option key={block} value={block}>{block}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-2">Search Customers</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Search by name or house number..."
//                   value={searchTerm}
//                   onChange={e => setSearchTerm(e.target.value)}
//                   className="w-full p-3 pl-10 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 />
//                 <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers List */}
//         <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 mb-8">
//           {isLoading ? (
//             <div className="p-12 text-center">
//               <div className="inline-flex items-center justify-center">
//                 <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-4"></div>
//               </div>
//               <p className="text-gray-600">Loading customer data...</p>
//             </div>
//           ) : (
//             <>
//               <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Customers ({filteredCustomers.length})
//                 </h2>
//                 <p className="text-sm text-gray-600 mt-1">
//                   Showing all customers with balance overview
//                 </p>
//               </div>
              
//               <div className="p-1 sm:p-2">
//                 {/* Mobile View */}
//                 <div className={`${isMobileView ? 'block' : 'hidden'}`}>
//                   {renderCustomersMobile()}
//                 </div>
                
//                 {/* Desktop View */}
//                 <div className={`${isMobileView ? 'hidden' : 'block'}`}>
//                   {renderCustomersDesktop()}
//                 </div>
//               </div>
//             </>
//           )}
//         </div>

//         {/* Modal: Customer Details */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <>
//               {/* Backdrop */}
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 onClick={() => setSelectedCustomer(null)}
//                 className="fixed inset-0 bg-black bg-opacity-50 z-40"
//               />
              
//               {/* Modal Content */}
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                 transition={{ type: "spring", damping: 25, stiffness: 300 }}
//                 className="fixed inset-0 z-50 overflow-hidden"
//               >
//                 <div className="flex items-center justify-center min-h-full p-2 sm:p-4">
//                   <div className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl ${
//                     isMobileView ? 'h-[90vh]' : 'max-h-[90vh]'
//                   } overflow-hidden flex flex-col`}>
                    
//                     {/* Header */}
//                     <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-700 p-4 sm:p-6">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <h3 className="text-xl sm:text-2xl font-bold text-white">
//                             {selectedCustomer.name}
//                           </h3>
//                           <p className="text-blue-100 text-sm mt-1">
//                             {selectedCustomer.houseNo} • {selectedCustomer.block}
//                             {selectedCustomer.contact && ` • ${selectedCustomer.contact}`}
//                           </p>
//                         </div>
//                         <button
//                           onClick={() => setSelectedCustomer(null)}
//                           className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
//                           aria-label="Close"
//                         >
//                           <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                           </svg>
//                         </button>
//                       </div>
//                     </div>

//                     {/* Scrollable Content */}
//                     <div className="flex-1 overflow-y-auto p-4 sm:p-6">
//                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
//                         {/* Left Column */}
//                         <div className="space-y-4 sm:space-y-6">
//                           {/* Customer Info */}
//                           <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
//                             <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
//                               <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                               </svg>
//                               Customer Information
//                             </h4>
//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">House Number</div>
//                                 <div className="font-medium">{selectedCustomer.houseNo}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Block</div>
//                                 <div className="font-medium">{selectedCustomer.block}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Contact</div>
//                                 <div className="font-medium">{selectedCustomer.contact || 'N/A'}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Billing Months</div>
//                                 <div className="font-medium">{selectedCustomer.billingMonthsCount || 0}</div>
//                               </div>
//                             </div>
//                           </div>

//                           {/* Aggregate Lifetime Summary */}
//                           {isLoadingCustomerData ? (
//                             <div className="flex justify-center items-center h-40">
//                               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
//                             </div>
//                           ) : customerBilling && <BillingSummary billing={customerBilling} />}

//                           {/* Month-Wise History */}
//                           {!isLoadingCustomerData && (
//                             <BillingHistory 
//                               history={billingHistory} 
//                               totalLifetimeDue={customerBilling?.totalAmountRs || 0} 
//                             />
//                           )}
//                         </div>

//                         {/* Right Column */}
//                         <div className="space-y-4 sm:space-y-6">
//                           {/* Payment Form */}
//                           <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
//                             <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
//                               <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                               </svg>
//                               Record New Payment
//                             </h4>
//                             <div className="space-y-4">
//                               <div>
//                                 <label className="block text-xs font-medium text-gray-700 mb-1">Amount (Rs.)</label>
//                                 <input
//                                   type="text"
//                                   value={paymentAmount}
//                                   onChange={e => {
//                                     const value = e.target.value;
//                                     if (/^\d*\.?\d*$/.test(value)) {
//                                       setPaymentAmount(value);
//                                     }
//                                   }}
//                                   placeholder="0.00"
//                                   className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
//                                 />
//                               </div>
//                               <div>
//                                 <label className="block text-xs font-medium text-gray-700 mb-1">Payment Mode</label>
//                                 <select
//                                   value={paymentMode}
//                                   onChange={e => setPaymentMode(e.target.value)}
//                                   className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
//                                 >
//                                   <option value="cash">Cash</option>
//                                   <option value="bank">Jazz Cash</option>
//                                   <option value="card">Card</option>
//                                 </select>
//                               </div>
//                               <button
//                                 onClick={handlePayment}
//                                 disabled={isMakingPayment || !paymentAmount}
//                                 className={`w-full py-3 px-4 rounded-lg shadow-sm flex items-center justify-center text-sm font-semibold ${
//                                   isMakingPayment ? 'bg-green-400 cursor-not-allowed' : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
//                                 } text-white transition-all duration-200`}
//                               >
//                                 {isMakingPayment ? (
//                                   <>
//                                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
//                                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                                     </svg>
//                                     Processing...
//                                   </>
//                                 ) : (
//                                   'Record Payment'
//                                 )}
//                               </button>
//                             </div>
//                           </div>

//                           {/* Payment History */}
//                           {!isLoadingCustomerData && (
//                             <CustomerPaymentHistory 
//                               payments={customerPayments} 
//                               billingHistory={billingHistory} 
//                               customer={selectedCustomer} 
//                             />
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </motion.div>
//             </>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };

// export default MilkBillingSystem;
















































































// import { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// // Utility function to format numbers with commas
// const formatPrice = (amount) => {
//   if (amount === null || amount === undefined || isNaN(amount)) return '0.00';
//   return parseFloat(amount).toLocaleString('en-PK', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2
//   });
// };

// // Billing Summary Component - Shows last payment info
// const BillingSummary = ({ lastPayment, className = '' }) => {
//   if (!lastPayment) {
//     return (
//       <motion.div
//         initial={{ opacity: 0, y: 10 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.3 }}
//         className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 shadow-sm border border-blue-100 ${className}`}
//       >
//         <h3 className="text-sm sm:text-base font-semibold text-blue-800 mb-2 sm:mb-3 border-b pb-1.5 sm:pb-2 border-blue-200">
//           Billing Summary
//         </h3>
//         <div className="text-center text-gray-500 text-xs sm:text-sm py-4">
//           No payment history available
//         </div>
//       </motion.div>
//     );
//   }

//   const balanceAfter = lastPayment.balanceAfter || 0;
//   const status = balanceAfter <= 0 ? 'paid' : balanceAfter < lastPayment.balanceBefore ? 'partial' : 'unpaid';

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.3 }}
//       className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 shadow-sm border border-blue-100 ${className}`}
//     >
//       <h3 className="text-sm sm:text-base font-semibold text-blue-800 mb-2 sm:mb-3 border-b pb-1.5 sm:pb-2 border-blue-200">
//         Billing Summary (Last Payment)
//       </h3>
//       <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
//         <div className="flex justify-between items-center">
//           <span className="text-gray-600">Balance Before:</span>
//           <span className="font-medium text-gray-900">Rs. {formatPrice(lastPayment.balanceBefore)}</span>
//         </div>
//         <div className="flex justify-between items-center">
//           <span className="text-gray-600">Last Paid:</span>
//           <span className="font-medium text-green-600">Rs. {formatPrice(lastPayment.paid)}</span>
//         </div>
//         <div className="flex justify-between items-center">
//           <span className="text-gray-600">Payment Date:</span>
//           <span className="font-medium text-gray-700 text-xs">
//             {new Date(lastPayment.paymentDate).toLocaleDateString('en-IN')}
//           </span>
//         </div>
//         <div className="flex justify-between items-center font-medium">
//           <span className="text-gray-700">Balance After:</span>
//           <span className={`px-1.5 py-0.5 rounded text-xs sm:text-sm ${
//             balanceAfter > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
//           }`}>
//             Rs. {formatPrice(Math.abs(balanceAfter))} {balanceAfter > 0 ? 'Due' : '(Paid)'}
//           </span>
//         </div>
//         <div className="flex justify-between items-center">
//           <span className="text-gray-600">Status:</span>
//           <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
//             status === 'paid' ? 'bg-green-100 text-green-800' :
//             status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//             'bg-red-100 text-red-800'
//           }`}>
//             {status.toUpperCase()}
//           </span>
//         </div>
//       </div>
//     </motion.div>
//   );
// };

// // Updated CustomerPaymentHistory Component (Lifetime Balance) - WITH printPaymentReceipt
// const CustomerPaymentHistory = ({ payments, billingHistory, customer }) => {
//   const [isMobileView, setIsMobileView] = useState(false);
  
//   useEffect(() => {
//     const checkMobile = () => setIsMobileView(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // Payments already have balanceBefore, paid, and balanceAfter calculated
//   // Just reverse for display (most recent first)
//   const displayPayments = [...payments].reverse();

//   // 5. Print payment receipt function
//   const printPaymentReceipt = (payment) => {
//     if (!customer) return;
//     const printWindow = window.open('', '_blank');
//     const paymentDate = new Date(payment.paymentDate).toLocaleDateString('en-IN');
//     const loggedInUsername = 'Admin';
    
//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>Payment Receipt - ${customer.name} - ${paymentDate}</title>
//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//           .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//           .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//           .subtitle { font-size: 14px; margin-bottom: 5px; }
//           .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//           .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//           .payment-details { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//           .details-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//           .highlight { font-weight: bold; color: #d32f2f; }
//           .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//           .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//           @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">M Milk Shop</div>
//           <div class="subtitle">${new Date().toLocaleDateString()}</div>
//         </div>
        
//         ${payment.receiptId ? `<div class="receipt-id">Receipt #: ${payment.receiptId}</div>` : ''}
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${customer.name}</div>
//           <div><strong>Block:</strong> ${customer.block}</div>
//           <div><strong>House No:</strong> ${customer.houseNo}</div>
//         </div>
        
//         <div class="payment-details">
//           <div class="details-item">
//             <span>Payment Date:</span>
//             <span>${paymentDate}</span>
//           </div>
//           <div class="details-item">
//             <span>Lifetime Balance Before:</span>
//             <span>Rs ${(payment.balanceBefore || 0).toFixed(2)}</span>
//           </div>
//           <div class="details-item">
//             <span>Paid Amount:</span>
//             <span>Rs ${(payment.paid || payment.amount || 0).toFixed(2)}</span>
//           </div>
//           <div class="details-item highlight">
//             <span>Lifetime Balance After:</span>
//             <span>Rs ${(payment.balanceAfter || 0).toFixed(2)}</span>
//           </div>
//           <div class="details-item">
//             <span>Payment Mode:</span>
//             <span>${payment.paymentMode?.toUpperCase() || 'N/A'}</span>
//           </div>
//           ${payment.receiptId ? `<div class="details-item"><span>Receipt ID:</span><span>${payment.receiptId}</span></div>` : ''}
//         </div>
        
//         <div class="received-by">
//           Received by: ${loggedInUsername}
//         </div>
        
//         <div class="footer">
//           Thank you for your payment!<br>
//           Contact: +92 3001234567
//         </div>
        
//         <script>
//           window.onload = function() {
//             setTimeout(function() {
//               window.print();
//               setTimeout(() => window.close(), 300);
//             }, 200);
//           };
//         </script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full">
//       <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600">
//         <h3 className="text-sm sm:text-base font-semibold text-white">
//           Payment History
//         </h3>
//         <p className="text-xs text-blue-100 mt-1">
//           Shows lifetime running balance
//         </p>
//       </div>
      
//       {displayPayments.length === 0 ? (
//         <div className="p-4 text-center text-gray-500 text-sm">No payment records found</div>
//       ) : (
//         <>
//           {/* Mobile Cards */}
//           <div className={`${isMobileView ? 'block' : 'hidden'} space-y-2 p-2 max-h-[300px] overflow-y-auto`}>
//             {displayPayments.map((payment, index) => (
//               <motion.div 
//                 key={payment.id} 
//                 initial={{ opacity: 0, y: 5 }} 
//                 animate={{ opacity: 1, y: 0 }} 
//                 transition={{ duration: 0.2, delay: index * 0.05 }}
//                 className="bg-gray-50 p-3 rounded-lg border border-gray-200"
//               >
//                 <div className="flex justify-between items-center mb-2">
//                   <span className="text-xs font-medium text-gray-900">
//                     {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                   </span>
//                   <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
//                     Rs. {formatPrice(payment.paid)}
//                   </span>
//                 </div>
//                 <div className="space-y-1.5 text-xs">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Balance Before:</span>
//                     <span className="font-medium">Rs. {formatPrice(payment.balanceBefore)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Paid:</span>
//                     <span className="text-green-600 font-medium">Rs. {formatPrice(payment.paid)}</span>
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-gray-600">Balance After:</span>
//                     <span className={`font-medium px-2 py-1 rounded ${payment.balanceAfter > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
//                       Rs. {formatPrice(payment.balanceAfter)}
//                     </span>
//                   </div>
//                 </div>
//                 {payment.receiptId && (
//                   <div className="mt-2 text-xs text-blue-600 flex justify-between items-center">
//                     <span>Receipt: {payment.receiptId}</span>
//                     <button
//                       onClick={() => printPaymentReceipt(payment)}
//                       className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
//                     >
//                       Print
//                     </button>
//                   </div>
//                 )}
//                 {!payment.receiptId && (
//                   <button
//                     onClick={() => printPaymentReceipt(payment)}
//                     className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white py-1.5 px-2 rounded text-xs font-medium transition-colors"
//                   >
//                     Print Receipt
//                   </button>
//                 )}
//               </motion.div>
//             ))}
//           </div>
          
//           {/* Desktop Table */}
//           <div className={`${isMobileView ? 'hidden' : 'block'} max-h-[300px] overflow-y-auto`}>
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50 sticky top-0">
//                 <tr>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Date
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Before
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Paid
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     After
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Method
//                   </th>
//                   <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {displayPayments.map((payment) => (
//                   <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
//                     <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
//                       {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
//                       Rs. {formatPrice(payment.balanceBefore)}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-green-600">
//                       Rs. {formatPrice(payment.paid)}
//                     </td>
//                     <td className={`px-3 py-2 whitespace-nowrap text-xs font-medium ${
//                       payment.balanceAfter > 0 ? 'text-red-600' : 'text-green-600'
//                     }`}>
//                       Rs. {formatPrice(payment.balanceAfter)}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
//                       {payment.paymentMode}
//                     </td>
//                     <td className="px-3 py-2 whitespace-nowrap text-xs">
//                       <button
//                         onClick={() => printPaymentReceipt(payment)}
//                         className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
//                       >
//                         Print
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// // Updated Billing History Component - Shows current month separately
// const BillingHistory = ({ history, currentMonthBill }) => {
//   const now = new Date();
//   const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
//   // Filter out current month from history (it should be shown separately)
//   const pastMonths = history.filter(bill => bill.month !== currentMonth);
  
//   return (
//     <motion.div
//       initial={{ opacity: 0, height: 0 }}
//       animate={{ opacity: 1, height: 'auto' }}
//       transition={{ duration: 0.3 }}
//       className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
//     >
//       <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600">
//         <h3 className="text-sm font-semibold text-white">Month-Wise Billing</h3>
//       </div>
//       <div className="p-3 space-y-2 max-h-[250px] overflow-y-auto">
//         {/* Current Month Running Bill */}
//         {currentMonthBill && currentMonthBill.totalAmountRs > 0 && (
//           <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-3 rounded-lg border-l-4 border-amber-400 shadow-sm">
//             <div className="flex justify-between items-center mb-1">
//               <span className="font-semibold text-sm text-amber-900">Current Month (Running)</span>
//               <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full font-medium">Live</span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-xs text-gray-600">{currentMonthBill.month}</span>
//               <span className="text-sm font-bold text-amber-700">Rs. {formatPrice(currentMonthBill.totalAmountRs)}</span>
//             </div>
//           </div>
//         )}
        
//         {/* Past Months */}
//         {pastMonths.length === 0 ? (
//           <p className="text-center text-gray-500 py-3 text-sm">No past billing history</p>
//         ) : (
//           pastMonths.map((bill) => (
//             <div key={bill.month} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400 hover:bg-gray-100 transition-colors">
//               <div className="flex justify-between items-center">
//                 <span className="font-medium text-sm text-gray-700">{bill.month}</span>
//                 <span className="text-sm font-semibold text-blue-600">Rs. {formatPrice(bill.totalAmountRs)}</span>
//               </div>
//             </div>
//           ))
//         )}
//       </div>
//     </motion.div>
//   );
// };

// const MilkBillingSystem = () => {
//   const [customers, setCustomers] = useState([]);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedBlock, setSelectedBlock] = useState('all');
//   const [blocks, setBlocks] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMakingPayment, setIsMakingPayment] = useState(false);
//   const [user, setUser] = useState({ name: 'Admin' });
//   const [customerBilling, setCustomerBilling] = useState(null);
//   const [customerPayments, setCustomerPayments] = useState([]);
//   const [billingHistory, setBillingHistory] = useState([]);
//   const [currentMonthBill, setCurrentMonthBill] = useState(null);
//   const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);
//   const [paymentMonth, setPaymentMonth] = useState(new Date());
//   const [paymentAmount, setPaymentAmount] = useState('');
//   const [paymentMode, setPaymentMode] = useState('cash');
//   const [isMobileView, setIsMobileView] = useState(false);
//   const [isSettlingCurrentMonth, setIsSettlingCurrentMonth] = useState(false);

//   // Check mobile view
//   useEffect(() => {
//     const checkMobile = () => setIsMobileView(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // Fetch customers and blocks (lifetime, no month)
//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);
//       try {
//         const [customersRes, blocksRes] = await Promise.all([
//           axios.get(`/api/billing/customers?block=${selectedBlock}&search=${searchTerm}`).catch(err => {
//             console.error('Customers API failed:', err);
//             return { data: [] };
//           }),
//           axios.get('/api/billing/blocks').catch(err => {
//             console.error('Blocks API failed:', err);
//             return { data: [] };
//           })
//         ]);
       
//         setCustomers(customersRes.data);
//         setFilteredCustomers(customersRes.data);
//         setBlocks(blocksRes.data);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         toast.error('Failed to load data. Check backend APIs.');
//       } finally {
//         setIsLoading(false);
//       }
//     };
   
//     fetchData();
//   }, [selectedBlock, searchTerm]);



//   // Fetch customer data (all months history + payments + current month)
//   // const fetchCustomerData = async () => {
//   //   if (!selectedCustomer?.id) return;
//   //   setIsLoadingCustomerData(true);
//   //   try {
//   //     const now = new Date();
//   //     const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
//   //     const [paymentsRes, historyRes, currentMonthRes] = await Promise.all([
//   //       axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
//   //         console.error('Payments API failed:', err);
//   //         return { data: [] };
//   //       }),
//   //       axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
//   //         console.error('History API failed:', err);
//   //         return { data: { history: [], totalLifetimeDue: 0 } };
//   //       }),
//   //       axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${currentMonth}`).catch(err => {
//   //         console.error('Current month API failed:', err);
//   //         return { data: null };
//   //       })
//   //     ]);
      
//   //     // Get raw payments data
//   //     const rawPayments = paymentsRes.data || [];
      
//   //     // Calculate lifetime balance for payments
//   //     const lifetimeTotalBilled = (historyRes.data?.history || []).reduce((total, bill) => 
//   //       total + (bill.totalAmountRs || 0), 0
//   //     );
      
//   //     // Sort payments by date (oldest first)
//   //     const sortedPayments = [...rawPayments].sort((a, b) => 
//   //       new Date(a.paymentDate) - new Date(b.paymentDate)
//   //     );
      
//   //     // Calculate running balance for each payment
//   //     const paymentsWithBalance = [];
//   //     let runningBalance = lifetimeTotalBilled;
      
//   //     sortedPayments.forEach((payment) => {
//   //       const balanceBefore = runningBalance;
//   //       runningBalance -= payment.amount;
//   //       const balanceAfter = runningBalance;
        
//   //       paymentsWithBalance.push({
//   //         ...payment,
//   //         balanceBefore,
//   //         paid: payment.amount,
//   //         balanceAfter
//   //       });
//   //     });
      
//   //     setCustomerPayments(paymentsWithBalance);
//   //     setBillingHistory(historyRes.data?.history || []);
//   //     setCurrentMonthBill(currentMonthRes.data || null);

//   //     // Compute aggregate lifetime billing from history (excluding current month if not yet finalized)
//   //     const aggregate = (historyRes.data?.history || []).reduce((acc, b) => ({
//   //       totalAmountRs: acc.totalAmountRs + (b.totalAmountRs || 0),
//   //       paidAmountRs: acc.paidAmountRs + (b.paidAmountRs || 0),
//   //       balance: acc.balance + (b.balance || 0),
//   //     }), { totalAmountRs: 0, paidAmountRs: 0, balance: 0 });

//   //     // Set status for aggregate
//   //     let status = 'unpaid';
//   //     if (aggregate.balance <= 0 && aggregate.totalAmountRs > 0) status = 'paid';
//   //     else if (aggregate.paidAmountRs > 0) status = 'partial';
//   //     aggregate.status = status;

//   //     setCustomerBilling(aggregate);
//   //   } catch (error) {
//   //     console.error('Error fetching customer data:', error);
//   //     toast.error('Failed to load customer details');
//   //     setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
//   //     setCustomerPayments([]);
//   //     setBillingHistory([]);
//   //     setCurrentMonthBill(null);
//   //   } finally {
//   //     setIsLoadingCustomerData(false);
//   //   }
//   // };








//   // Fetch customer data (all months history + payments + current month)
//   const fetchCustomerData = async () => {
//     if (!selectedCustomer?.id) return;
//     setIsLoadingCustomerData(true);
//     try {
//       const now = new Date();
//       const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
//       const [paymentsRes, historyRes, currentMonthRes] = await Promise.all([
//         axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
//           console.error('Payments API failed:', err);
//           return { data: [] };
//         }),
//         axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
//           console.error('History API failed:', err);
//           return { data: { history: [], totalLifetimeDue: 0 } };
//         }),
//         axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${currentMonth}`).catch(err => {
//           console.error('Current month API failed:', err);
//           return { data: null };
//         })
//       ]);
      
//       // Get raw payments data
//       const rawPayments = paymentsRes.data || [];
//       const allHistory = historyRes.data?.history || [];
      
//       // CRITICAL: Filter out current running month from finalized history
//       // Only finalized/past months should count toward "Balance Before"
//       const finalizedHistory = allHistory.filter(bill => bill.month !== currentMonth);
      
//       // Calculate lifetime balance ONLY from finalized months (excluding current running month)
//       const lifetimeTotalBilled = finalizedHistory.reduce((total, bill) => 
//         total + (bill.totalAmountRs || 0), 0
//       );
      
//       // Sort payments by date (oldest first)
//       const sortedPayments = [...rawPayments].sort((a, b) => 
//         new Date(a.paymentDate) - new Date(b.paymentDate)
//       );
      
//       // Calculate running balance for each payment (based on finalized months only)
//       const paymentsWithBalance = [];
//       let runningBalance = lifetimeTotalBilled;
      
//       sortedPayments.forEach((payment) => {
//         const balanceBefore = runningBalance;
//         runningBalance -= payment.amount;
//         const balanceAfter = runningBalance;
        
//         paymentsWithBalance.push({
//           ...payment,
//           balanceBefore,
//           paid: payment.amount,
//           balanceAfter
//         });
//       });
      
//       setCustomerPayments(paymentsWithBalance);
//       setBillingHistory(allHistory); // Keep all history for display
//       setCurrentMonthBill(currentMonthRes.data || null);

//       // Compute aggregate lifetime billing from FINALIZED history only (excluding current month)
//       const totalPaid = sortedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
//       const currentBalance = lifetimeTotalBilled - totalPaid;
      
//       const aggregate = {
//         totalAmountRs: lifetimeTotalBilled, // Only finalized months
//         paidAmountRs: totalPaid,
//         balance: currentBalance,
//         status: currentBalance <= 0 && lifetimeTotalBilled > 0 ? 'paid' : 
//                 totalPaid > 0 ? 'partial' : 'unpaid'
//       };

//       setCustomerBilling(aggregate);
//     } catch (error) {
//       console.error('Error fetching customer data:', error);
//       toast.error('Failed to load customer details');
//       setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
//       setCustomerPayments([]);
//       setBillingHistory([]);
//       setCurrentMonthBill(null);
//     } finally {
//       setIsLoadingCustomerData(false);
//     }
//   };


//   useEffect(() => {
//     if (selectedCustomer?.id) {
//       fetchCustomerData();
//     }
//   }, [selectedCustomer?.id]);

//   const handlePayment = async () => {
//     if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
//       toast.error('Invalid payment details');
//       return;
//     }
    
//     const parsedAmount = parseFloat(paymentAmount);
//     if (parsedAmount <= 0) {
//       toast.error('Payment amount must be greater than zero');
//       return;
//     }

//     // Check if there's any balance to pay
//     const lastPayment = customerPayments.length > 0 
//       ? [...customerPayments].sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
//       : null;
    
//     const currentBalance = lastPayment ? lastPayment.balanceAfter : (customerBilling?.balance || 0);
    
//     if (currentBalance <= 0) {
//       toast.error('No outstanding balance. All bills are paid!');
//       return;
//     }

//     setIsMakingPayment(true);
//     try {
//       const now = new Date();
//       const monthParam = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
//       const paymentData = {
//         customerId: selectedCustomer.id,
//         amount: parsedAmount.toFixed(2),
//         paymentMode: paymentMode || 'cash',
//         month: monthParam,
//         receivedBy: user?.name || 'System'
//       };
//       const response = await axios.post('/api/billing/payment', paymentData);
//       const receiptId = response.data?.receiptId;
      
//       await fetchCustomerData();
//       setPaymentAmount('');
//       toast.success(`Payment recorded! Receipt: ${receiptId}`);
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Payment failed');
//     } finally {
//       setIsMakingPayment(false);
//     }
//   };

//   // Handle current month bill settlement
//   const handleCurrentMonthSettlement = async () => {
//     if (!selectedCustomer?.id || !currentMonthBill || currentMonthBill.totalAmountRs <= 0) {
//       toast.error('No current month bill to settle');
//       return;
//     }

//     if (window.confirm(`Generate bill for current month (Rs. ${currentMonthBill.totalAmountRs.toFixed(2)})? This will finalize the bill and allow customer to pay.`)) {
//       setIsSettlingCurrentMonth(true);
//       try {
//         const now = new Date();
//         const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
//         // Generate bill for current month
//         await printBill(selectedCustomer.id, currentMonth);
//         toast.success('Current month bill generated successfully!');
//         await fetchCustomerData();
//       } catch (error) {
//         toast.error('Failed to generate current month bill');
//       } finally {
//         setIsSettlingCurrentMonth(false);
//       }
//     }
//   };

//   const printBill = async (customerId, month) => {
//     try {
//       const monthParam = month ? month : `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
//       const response = await axios.get(`/api/billing?customerId=${customerId}&month=${monthParam}`);
//       const data = response.data;
//       const customer = await axios.get(`/api/customers/${customerId}`).catch(err => {
//         console.error('Customer API failed:', err);
//         return { data: { name: 'Unknown', houseNo: 'N/A', block: 'N/A' } };
//       }).then(res => res.data);
      
//       const printWindow = window.open('', '_blank');
//       const monthName = new Date(monthParam + '-01').toLocaleString('default', { month: 'long' });
//       const year = paymentMonth.getFullYear();
//       const loggedInUsername = user?.name || 'Admin';
      
//       printWindow.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//           <title>Milk Bill - ${customer.name} - ${monthName} ${year}</title>
//           <style>
//             body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
//             .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
//             .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
//             .subtitle { font-size: 14px; margin-bottom: 5px; }
//             .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
//             .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
//             .bill-period { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 5px; background: #e9e9e9; }
//             .summary { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
//             .summary-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
//             .details { margin-top: 10px; }
//             .details-title { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 3px; background: #f0f0f0; }
//             .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 4px 0; }
//             .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
//             .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
//             .highlight { font-weight: bold; color: #d32f2f; }
//             @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .summary-item { font-size: 13px; } } }
//           </style>
//         </head>
//         <body>
//           <div class="header">
//             <div class="title">M Milk Shop</div>
//             <div class="subtitle">${new Date().toLocaleDateString()}</div>
//           </div>
          
//           ${data.receiptId ? `<div class="receipt-id">Receipt #: ${data.receiptId}</div>` : ''}
          
//           <div class="customer-info">
//             <div><strong>Customer:</strong> ${customer.name}</div>
//             <div><strong>Block:</strong> ${customer.block}</div>
//             <div><strong>House No:</strong> ${customer.houseNo}</div>
//           </div>
          
//           <div class="bill-period">
//             <strong>Bill Period:</strong> ${monthName} ${year}
//           </div>
          
//           <div class="summary">
//             <div class="summary-item">
//               <span>Total Amount:</span>
//               <span>Rs ${data.totalAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item">
//               <span>Paid Amount:</span>
//               <span>Rs ${data.paidAmountRs?.toFixed(2) || '0.00'}</span>
//             </div>
//             <div class="summary-item highlight">
//               <span>Balance Due:</span>
//               <span>Rs ${data.balance?.toFixed(2) || '0.00'}</span>
//             </div>
//           </div>
          
//           <div class="details">
//             <div class="details-title">Daily Records</div>
//             ${data.records?.map(record => `
//               <div class="details-row">
//                 <span>${new Date(record.date).toLocaleDateString()}</span>
//                 <span>${record.quantityLtr}L</span>
//                 <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
//               </div>
//             `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
//           </div>
          
//           <div class="received-by">
//             Received by: ${loggedInUsername}
//           </div>
          
//           <div class="footer">
//             Thank you for your business!<br>
//             Contact: +92 3001234567
//           </div>
          
//           <script>
//             window.onload = function() {
//               setTimeout(function() {
//                 window.print();
//                 setTimeout(() => window.close(), 300);
//               }, 200);
//             };
//           </script>
//         </body>
//         </html>
//       `);
//       printWindow.document.close();
//     } catch (error) {
//       toast.error('Failed to generate bill');
//     }
//   };

//   // Mobile: Customer cards (lifetime balance, highlight if due)
//   const renderCustomersMobile = () => (
//     <div className="space-y-3 p-1">
//       {filteredCustomers.map((customer, index) => {
//         const balance = customer.balance || 0;
//         return (
//           <motion.div
//             key={customer.id}
//             initial={{ opacity: 0, y: 10 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.2, delay: index * 0.05 }}
//             className={`bg-white rounded-xl p-3 shadow-sm border ${balance > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
//           >
//             <div className="flex justify-between items-start mb-2">
//               <div>
//                 <h4 className="font-semibold text-gray-900 text-sm">{customer.name}</h4>
//                 <p className="text-xs text-gray-600">{customer.houseNo} - {customer.block}</p>
//               </div>
//               {balance > 0 && (
//                 <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
//                   Due Rs. {formatPrice(balance)}
//                 </span>
//               )}
//             </div>
            
//             <div className="grid grid-cols-2 gap-2 text-xs mb-3">
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Total</div>
//                 <div className="font-medium">Rs. {formatPrice(customer.totalAmount)}</div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Paid</div>
//                 <div className="font-medium text-green-600">Rs. {formatPrice(customer.paidAmount)}</div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Balance</div>
//                 <div className={`font-medium ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
//                   Rs. {formatPrice(balance)}
//                 </div>
//               </div>
//               <div className="bg-gray-50 p-2 rounded">
//                 <div className="text-gray-500">Status</div>
//                 <span className={`text-xs font-medium ${
//                   customer.paymentStatus === 'paid' ? 'text-green-600' :
//                   customer.paymentStatus === 'partial' ? 'text-yellow-600' :
//                   'text-red-600'
//                 }`}>
//                   {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                 </span>
//               </div>
//             </div>
            
//             <button
//               onClick={() => setSelectedCustomer(customer)}
//               className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-3 rounded-lg text-xs font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm"
//             >
//               View Details
//             </button>
//           </motion.div>
//         );
//       })}
//     </div>
//   );

//   // Desktop: Table (lifetime balance, highlight if due)
//   const renderCustomersDesktop = () => (
//     <div className="overflow-x-auto rounded-lg border border-gray-200">
//       <table className="min-w-full divide-y divide-gray-200">
//         <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
//           <tr>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">House No</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Block</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Billed</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Paid</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Balance</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
//             <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
//           </tr>
//         </thead>
//         <tbody className="bg-white divide-y divide-gray-200">
//           {filteredCustomers.map((customer, index) => {
//             const balance = customer.balance || 0;
//             return (
//               <motion.tr
//                 key={customer.id}
//                 initial={{ opacity: 0, y: 5 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.2, delay: index * 0.03 }}
//                 whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
//                 className={`${balance > 0 ? 'bg-red-50/30' : ''} hover:bg-blue-50/50 transition-colors`}
//               >
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
//                   <div className="font-semibold">{customer.houseNo}</div>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <div className="text-sm font-semibold text-gray-900">{customer.name}</div>
//                   {balance > 0 && (
//                     <div className="text-xs text-red-600 mt-1 font-medium">Due: Rs. {formatPrice(balance)}</div>
//                   )}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{customer.block}</td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
//                   Rs. {formatPrice(customer.totalAmount)}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
//                   Rs. {formatPrice(customer.paidAmount)}
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <span className={`text-sm font-semibold px-2 py-1 rounded-full ${
//                     balance > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
//                   }`}>
//                     Rs. {formatPrice(balance)}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                     customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
//                     customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
//                     'bg-red-100 text-red-800'
//                   }`}>
//                     {customer.paymentStatus?.toUpperCase() || 'UNPAID'}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3 whitespace-nowrap text-sm">
//                   <button 
//                     onClick={() => setSelectedCustomer(customer)}
//                     className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm"
//                   >
//                     View Details
//                   </button>
//                 </td>
//               </motion.tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-3 sm:p-4 md:p-6">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <motion.div 
//           initial={{ opacity: 0, y: -20 }} 
//           animate={{ opacity: 1, y: 0 }} 
//           transition={{ duration: 0.5 }}
//           className="mb-6 sm:mb-8"
//         >
//           <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2 text-center">
//             Milk Shop Billing System
//           </h1>
//           <p className="text-gray-600 text-sm sm:text-base text-center max-w-2xl mx-auto">
//             Manage billing and monthly payments for all customers
//           </p>
//         </motion.div>

//         {/* Filters */}
//         <motion.div 
//           initial={{ opacity: 0 }} 
//           animate={{ opacity: 1 }} 
//           transition={{ delay: 0.2 }}
//           className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 border border-gray-100"
//         >
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Block</label>
//               <select
//                 value={selectedBlock}
//                 onChange={e => setSelectedBlock(e.target.value)}
//                 className="w-full p-3 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
//               >
//                 <option value="all">All Blocks</option>
//                 {blocks.map(block => (
//                   <option key={block} value={block}>{block}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-2">Search Customers</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Search by name or house number..."
//                   value={searchTerm}
//                   onChange={e => setSearchTerm(e.target.value)}
//                   className="w-full p-3 pl-10 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 />
//                 <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Customers List */}
//         <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 mb-8">
//           {isLoading ? (
//             <div className="p-12 text-center">
//               <div className="inline-flex items-center justify-center">
//                 <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-4"></div>
//               </div>
//               <p className="text-gray-600">Loading customer data...</p>
//             </div>
//           ) : (
//             <>
//               <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Customers ({filteredCustomers.length})
//                 </h2>
//                 <p className="text-sm text-gray-600 mt-1">
//                   Showing all customers with balance overview
//                 </p>
//               </div>
              
//               <div className="p-1 sm:p-2">
//                 {/* Mobile View */}
//                 <div className={`${isMobileView ? 'block' : 'hidden'}`}>
//                   {renderCustomersMobile()}
//                 </div>
                
//                 {/* Desktop View */}
//                 <div className={`${isMobileView ? 'hidden' : 'block'}`}>
//                   {renderCustomersDesktop()}
//                 </div>
//               </div>
//             </>
//           )}
//         </div>

//         {/* Modal: Customer Details */}
//         <AnimatePresence>
//           {selectedCustomer && (
//             <>
//               {/* Backdrop */}
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 onClick={() => setSelectedCustomer(null)}
//                 className="fixed inset-0 bg-black bg-opacity-50 z-40"
//               />
              
//               {/* Modal Content */}
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                 transition={{ type: "spring", damping: 25, stiffness: 300 }}
//                 className="fixed inset-0 z-50 overflow-hidden"
//               >
//                 <div className="flex items-center justify-center min-h-full p-2 sm:p-4">
//                   <div className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl ${
//                     isMobileView ? 'h-[90vh]' : 'max-h-[90vh]'
//                   } overflow-hidden flex flex-col`}>
                    
//                     {/* Header */}
//                     <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-700 p-4 sm:p-6">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <h3 className="text-xl sm:text-2xl font-bold text-white">
//                             {selectedCustomer.name}
//                           </h3>
//                           <p className="text-blue-100 text-sm mt-1">
//                             {selectedCustomer.houseNo} • {selectedCustomer.block}
//                             {selectedCustomer.contact && ` • ${selectedCustomer.contact}`}
//                           </p>
//                         </div>
//                         <button
//                           onClick={() => setSelectedCustomer(null)}
//                           className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
//                           aria-label="Close"
//                         >
//                           <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                           </svg>
//                         </button>
//                       </div>
//                     </div>

//                     {/* Scrollable Content */}
//                     <div className="flex-1 overflow-y-auto p-4 sm:p-6">
//                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
//                         {/* Left Column */}
//                         <div className="space-y-4 sm:space-y-6">
//                           {/* Customer Info */}
//                           <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
//                             <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
//                               <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                               </svg>
//                               Customer Information
//                             </h4>
//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">House Number</div>
//                                 <div className="font-medium">{selectedCustomer.houseNo}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Block</div>
//                                 <div className="font-medium">{selectedCustomer.block}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Contact</div>
//                                 <div className="font-medium">{selectedCustomer.contact || 'N/A'}</div>
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="text-gray-500">Billing Months</div>
//                                 <div className="font-medium">{selectedCustomer.billingMonthsCount || 0}</div>
//                               </div>
//                             </div>
//                           </div>

//                           {/* Aggregate Lifetime Summary - Show last payment */}
//                           {isLoadingCustomerData ? (
//                             <div className="flex justify-center items-center h-40">
//                               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
//                             </div>
//                           ) : (
//                             <BillingSummary 
//                               lastPayment={customerPayments.length > 0 
//                                 ? [...customerPayments].sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
//                                 : null
//                               }
//                             />
//                           )}

//                           {/* Month-Wise History with Current Month */}
//                           {!isLoadingCustomerData && (
//                             <>
//                               <BillingHistory 
//                                 history={billingHistory}
//                                 currentMonthBill={currentMonthBill}
//                               />
                              
//                               {/* Current Month Settlement Button */}
//                               {currentMonthBill && currentMonthBill.totalAmountRs > 0 && (
//                                 <motion.div
//                                   initial={{ opacity: 0, y: 10 }}
//                                   animate={{ opacity: 1, y: 0 }}
//                                   className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-3 sm:p-4 shadow-sm"
//                                 >
//                                   <h4 className="text-sm font-semibold text-amber-900 mb-2 flex items-center">
//                                     <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                     </svg>
//                                     Mid-Month Settlement
//                                   </h4>
//                                   <p className="text-xs text-gray-600 mb-3">
//                                     Generate bill for current running month (Rs. {formatPrice(currentMonthBill.totalAmountRs)})
//                                   </p>
//                                   <button
//                                     onClick={handleCurrentMonthSettlement}
//                                     disabled={isSettlingCurrentMonth}
//                                     className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm disabled:opacity-50"
//                                   >
//                                     {isSettlingCurrentMonth ? 'Generating...' : 'Generate Current Month Bill'}
//                                   </button>
//                                 </motion.div>
//                               )}
//                             </>
//                           )}
//                         </div>

//                         {/* Right Column */}
//                         <div className="space-y-4 sm:space-y-6">
//                           {/* Payment Form */}
//                           <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
//                             <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
//                               <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                               </svg>
//                               Record New Payment
//                             </h4>
//                             <div className="space-y-4">
//                               <div>
//                                 <label className="block text-xs font-medium text-gray-700 mb-1">Amount (Rs.)</label>
//                                 <input
//                                   type="text"
//                                   value={paymentAmount}
//                                   onChange={e => {
//                                     const value = e.target.value;
//                                     if (/^\d*\.?\d*$/.test(value)) {
//                                       setPaymentAmount(value);
//                                     }
//                                   }}
//                                   placeholder="0.00"
//                                   className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
//                                 />
//                                 {customerPayments.length > 0 && (
//                                   <p className="text-xs text-gray-500 mt-1">
//                                     Current Balance: Rs. {formatPrice(
//                                       (customerPayments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]?.balanceAfter || 0)
//                                     )}
//                                   </p>
//                                 )}
//                               </div>
//                               <div>
//                                 <label className="block text-xs font-medium text-gray-700 mb-1">Payment Mode</label>
//                                 <select
//                                   value={paymentMode}
//                                   onChange={e => setPaymentMode(e.target.value)}
//                                   className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
//                                 >
//                                   <option value="cash">Cash</option>
//                                   <option value="bank">Jazz Cash</option>
//                                   <option value="card">Card</option>
//                                 </select>
//                               </div>
//                               <button
//                                 onClick={handlePayment}
//                                 disabled={isMakingPayment || !paymentAmount || parseFloat(paymentAmount) <= 0}
//                                 className={`w-full py-3 px-4 rounded-lg shadow-sm flex items-center justify-center text-sm font-semibold ${
//                                   isMakingPayment || !paymentAmount || parseFloat(paymentAmount) <= 0
//                                     ? 'bg-gray-400 cursor-not-allowed' 
//                                     : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
//                                 } text-white transition-all duration-200`}
//                               >
//                                 {isMakingPayment ? (
//                                   <>
//                                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
//                                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                                     </svg>
//                                     Processing...
//                                   </>
//                                 ) : (
//                                   'Record Payment'
//                                 )}
//                               </button>
//                             </div>
//                           </div>

//                           {/* Payment History */}
//                           {!isLoadingCustomerData && (
//                             <CustomerPaymentHistory 
//                               payments={customerPayments} 
//                               billingHistory={billingHistory} 
//                               customer={selectedCustomer} 
//                             />
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </motion.div>
//             </>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };

// export default MilkBillingSystem;





















// Billing Summary Component - Shows last payment info or lifetime summary if no payments 









import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Utility function to format numbers with commas
const formatPrice = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00';
  return parseFloat(amount).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

// Billing Summary Component - Shows last payment info or lifetime summary if no payments
const BillingSummary = ({ lastPayment, aggregate, className = '' }) => {
  if (!lastPayment && (!aggregate || aggregate.totalAmountRs === 0)) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 shadow-sm border border-blue-100 ${className}`}
      >
        <h3 className="text-sm sm:text-base font-semibold text-blue-800 mb-2 sm:mb-3 border-b pb-1.5 sm:pb-2 border-blue-200">
          Billing Summary
        </h3>
        <div className="text-center text-gray-500 text-xs sm:text-sm py-4">
          No billing history available
        </div>
      </motion.div>
    );
  }

  let balanceAfter, status, balanceBefore, paid, paymentDateStr, title;

  if (lastPayment) {
    balanceAfter = lastPayment.balanceAfter || 0;
    status = balanceAfter <= 0 ? 'paid' : balanceAfter < lastPayment.balanceBefore ? 'partial' : 'unpaid';
    balanceBefore = lastPayment.balanceBefore || 0;
    paid = lastPayment.paid || 0;
    paymentDateStr = new Date(lastPayment.paymentDate).toLocaleDateString('en-IN');
    title = 'Billing Summary (Last Payment)';
  } else {
    // No payments: Use aggregate (lifetime billed from finalized months)
    balanceAfter = aggregate.balance || 0;
    status = 'unpaid';
    balanceBefore = aggregate.totalAmountRs || 0;
    paid = 0;
    paymentDateStr = 'N/A';
    title = 'Billing Summary (Lifetime - No Payments)';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 shadow-sm border border-blue-100 ${className}`}
    >
      <h3 className="text-sm sm:text-base font-semibold text-blue-800 mb-2 sm:mb-3 border-b pb-1.5 sm:pb-2 border-blue-200">
        {title}
      </h3>
      <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Balance Before:</span>
          <span className="font-medium text-gray-900">Rs. {formatPrice(balanceBefore)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Last Paid:</span>
          <span className="font-medium text-green-600">Rs. {formatPrice(paid)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Payment Date:</span>
          <span className="font-medium text-gray-700 text-xs">
            {paymentDateStr}
          </span>
        </div>
        <div className="flex justify-between items-center font-medium">
          <span className="text-gray-700">Balance After:</span>
          <span className={`px-1.5 py-0.5 rounded text-xs sm:text-sm ${
            balanceAfter > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
          }`}>
            Rs. {formatPrice(Math.abs(balanceAfter))} {balanceAfter > 0 ? 'Due' : '(Paid)'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Status:</span>
          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
            status === 'paid' ? 'bg-green-100 text-green-800' :
            status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {status.toUpperCase()}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

// Updated CustomerPaymentHistory Component (Lifetime Balance) - WITH printPaymentReceipt
const CustomerPaymentHistory = ({ payments, billingHistory, customer }) => {
  const [isMobileView, setIsMobileView] = useState(false);
 
  useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  // Payments already have balanceBefore, paid, and balanceAfter calculated
  // Just reverse for display (most recent first)
  const displayPayments = [...payments].reverse();
  // 5. Print payment receipt function
  const printPaymentReceipt = (payment) => {
    if (!customer) return;
    const printWindow = window.open('', '_blank');
    const paymentDate = new Date(payment.paymentDate).toLocaleDateString('en-IN');
    const loggedInUsername = 'Admin';
   
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Receipt - ${customer.name} - ${paymentDate}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
          .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
          .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
          .subtitle { font-size: 14px; margin-bottom: 5px; }
          .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
          .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
          .payment-details { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
          .details-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
          .highlight { font-weight: bold; color: #d32f2f; }
          .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
          .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
          @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">M Milk Shop</div>
          <div class="subtitle">${new Date().toLocaleDateString()}</div>
        </div>
       
        ${payment.receiptId ? `<div class="receipt-id">Receipt #: ${payment.receiptId}</div>` : ''}
       
        <div class="customer-info">
          <div><strong>Customer:</strong> ${customer.name}</div>
          <div><strong>Block:</strong> ${customer.block}</div>
          <div><strong>House No:</strong> ${customer.houseNo}</div>
        </div>
       
        <div class="payment-details">
          <div class="details-item">
            <span>Payment Date:</span>
            <span>${paymentDate}</span>
          </div>
          <div class="details-item">
            <span>Lifetime Balance Before:</span>
            <span>Rs ${(payment.balanceBefore || 0).toFixed(2)}</span>
          </div>
          <div class="details-item">
            <span>Paid Amount:</span>
            <span>Rs ${(payment.paid || payment.amount || 0).toFixed(2)}</span>
          </div>
          <div class="details-item highlight">
            <span>Lifetime Balance After:</span>
            <span>Rs ${(payment.balanceAfter || 0).toFixed(2)}</span>
          </div>
          <div class="details-item">
            <span>Payment Mode:</span>
            <span>${payment.paymentMode?.toUpperCase() || 'N/A'}</span>
          </div>
          ${payment.receiptId ? `<div class="details-item"><span>Receipt ID:</span><span>${payment.receiptId}</span></div>` : ''}
        </div>
       
        <div class="received-by">
          Received by: ${loggedInUsername}
        </div>
       
        <div class="footer">
          Thank you for your payment!<br>
          Contact: +92 3001234567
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
  return (
    <div className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full">
      <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600">
        <h3 className="text-sm sm:text-base font-semibold text-white">
          Payment History
        </h3>
        <p className="text-xs text-blue-100 mt-1">
          Shows lifetime running balance
        </p>
      </div>
     
      {displayPayments.length === 0 ? (
        <div className="p-4 text-center text-gray-500 text-sm">No payment records found</div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className={`${isMobileView ? 'block' : 'hidden'} space-y-2 p-2 max-h-[300px] overflow-y-auto`}>
            {displayPayments.map((payment, index) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="bg-gray-50 p-3 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-medium text-gray-900">
                    {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
                  </span>
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                    Rs. {formatPrice(payment.paid)}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Balance Before:</span>
                    <span className="font-medium">Rs. {formatPrice(payment.balanceBefore)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Paid:</span>
                    <span className="text-green-600 font-medium">Rs. {formatPrice(payment.paid)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Balance After:</span>
                    <span className={`font-medium px-2 py-1 rounded ${payment.balanceAfter > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      Rs. {formatPrice(payment.balanceAfter)}
                    </span>
                  </div>
                </div>
                {payment.receiptId && (
                  <div className="mt-2 text-xs text-blue-600 flex justify-between items-center">
                    <span>Receipt: {payment.receiptId}</span>
                    <button
                      onClick={() => printPaymentReceipt(payment)}
                      className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
                    >
                      Print
                    </button>
                  </div>
                )}
                {!payment.receiptId && (
                  <button
                    onClick={() => printPaymentReceipt(payment)}
                    className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white py-1.5 px-2 rounded text-xs font-medium transition-colors"
                  >
                    Print Receipt
                  </button>
                )}
              </motion.div>
            ))}
          </div>
         
          {/* Desktop Table */}
          <div className={`${isMobileView ? 'hidden' : 'block'} max-h-[300px] overflow-y-auto`}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Before
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    After
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {displayPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
                      {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                      Rs. {formatPrice(payment.balanceBefore)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-green-600">
                      Rs. {formatPrice(payment.paid)}
                    </td>
                    <td className={`px-3 py-2 whitespace-nowrap text-xs font-medium ${
                      payment.balanceAfter > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      Rs. {formatPrice(payment.balanceAfter)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                      {payment.paymentMode}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs">
                      <button
                        onClick={() => printPaymentReceipt(payment)}
                        className="bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded text-xs font-medium transition-colors"
                      >
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

// Updated Billing History Component - Shows current month separately
const BillingHistory = ({ history, currentMonthBill }) => {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
 
  // Filter out current month from history (it should be shown separately)
  const pastMonths = history.filter(bill => bill.month !== currentMonth);
 
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      transition={{ duration: 0.3 }}
      className="mt-3 sm:mt-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
    >
      <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600">
        <h3 className="text-sm font-semibold text-white">Month-Wise Billing</h3>
      </div>
      <div className="p-3 space-y-2 max-h-[250px] overflow-y-auto">
        {/* Current Month Running Bill */}
        {currentMonthBill && currentMonthBill.totalAmountRs > 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-3 rounded-lg border-l-4 border-amber-400 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="font-semibold text-sm text-amber-900">Current Month (Running)</span>
              <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full font-medium">Live</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">{currentMonthBill.month}</span>
              <span className="text-sm font-bold text-amber-700">Rs. {formatPrice(currentMonthBill.totalAmountRs)}</span>
            </div>
          </div>
        )}
       
        {/* Past Months */}
        {pastMonths.length === 0 ? (
          <p className="text-center text-gray-500 py-3 text-sm">No past billing history</p>
        ) : (
          pastMonths.map((bill) => (
            <div key={bill.month} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400 hover:bg-gray-100 transition-colors">
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm text-gray-700">{bill.month}</span>
                <span className="text-sm font-semibold text-blue-600">Rs. {formatPrice(bill.totalAmountRs)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

const MilkBillingSystem = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [blocks, setBlocks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMakingPayment, setIsMakingPayment] = useState(false);
  const [user, setUser] = useState({ name: 'Admin' });
  const [customerBilling, setCustomerBilling] = useState(null);
  const [customerPayments, setCustomerPayments] = useState([]);
  const [billingHistory, setBillingHistory] = useState([]);
  const [currentMonthBill, setCurrentMonthBill] = useState(null);
  const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);
  const [paymentMonth, setPaymentMonth] = useState(new Date());
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [isMobileView, setIsMobileView] = useState(false);
  const [isSettlingCurrentMonth, setIsSettlingCurrentMonth] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // New state to force refresh of main list

  // Check mobile view
  useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch customers and blocks (lifetime, no month)
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [customersRes, blocksRes] = await Promise.all([
        axios.get(`/api/billing/customers?block=${selectedBlock}&search=${searchTerm}`).catch(err => {
          console.error('Customers API failed:', err);
          return { data: [] };
        }),
        axios.get('/api/billing/blocks').catch(err => {
          console.error('Blocks API failed:', err);
          return { data: [] };
        })
      ]);
    
      setCustomers(customersRes.data);
      setFilteredCustomers(customersRes.data);
      setBlocks(blocksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data. Check backend APIs.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedBlock, searchTerm, refreshTrigger]); // Added refreshTrigger to dependencies for forced refresh

  // Auto-refresh main list when refreshTrigger changes
  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTrigger]);

  // Fetch customer data (all months history + payments + current month)
  const fetchCustomerData = async () => {
    if (!selectedCustomer?.id) return;
    setIsLoadingCustomerData(true);
    try {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
     
      const [paymentsRes, historyRes, currentMonthRes] = await Promise.all([
        axios.get(`/api/billing/payments?customerId=${selectedCustomer.id}`).catch(err => {
          console.error('Payments API failed:', err);
          return { data: [] };
        }),
        axios.get(`/api/billing/history?customerId=${selectedCustomer.id}`).catch(err => {
          console.error('History API failed:', err);
          return { data: { history: [], totalLifetimeDue: 0 } };
        }),
        axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${currentMonth}`).catch(err => {
          console.error('Current month API failed:', err);
          return { data: null };
        })
      ]);
     
      // Get raw payments data
      const rawPayments = paymentsRes.data || [];
      const allHistory = historyRes.data?.history || [];
     
      // CRITICAL: Filter out current running month from finalized history
      // Only finalized/past months should count toward "Balance Before"
      const finalizedHistory = allHistory.filter(bill => bill.month !== currentMonth);
     
      // Calculate lifetime balance ONLY from finalized months (excluding current running month)
      const lifetimeTotalBilled = finalizedHistory.reduce((total, bill) =>
        total + (bill.totalAmountRs || 0), 0
      );
     
      // Sort payments by date (oldest first)
      const sortedPayments = [...rawPayments].sort((a, b) =>
        new Date(a.paymentDate) - new Date(b.paymentDate)
      );
     
      // Calculate running balance for each payment (based on finalized months only)
      const paymentsWithBalance = [];
      let runningBalance = lifetimeTotalBilled;
     
      sortedPayments.forEach((payment) => {
        const balanceBefore = runningBalance;
        runningBalance -= payment.amount;
        const balanceAfter = runningBalance;
       
        paymentsWithBalance.push({
          ...payment,
          balanceBefore,
          paid: payment.amount,
          balanceAfter
        });
      });
     
      setCustomerPayments(paymentsWithBalance);
      setBillingHistory(allHistory); // Keep all history for display
      setCurrentMonthBill(currentMonthRes.data || null);
      // Compute aggregate lifetime billing from FINALIZED history only (excluding current month)
      const totalPaid = sortedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const currentBalance = lifetimeTotalBilled - totalPaid;
     
      const aggregate = {
        totalAmountRs: lifetimeTotalBilled, // Only finalized months
        paidAmountRs: totalPaid,
        balance: currentBalance,
        status: currentBalance <= 0 && lifetimeTotalBilled > 0 ? 'paid' :
                totalPaid > 0 ? 'partial' : 'unpaid'
      };
      setCustomerBilling(aggregate);
    } catch (error) {
      console.error('Error fetching customer data:', error);
      toast.error('Failed to load customer details');
      setCustomerBilling({ totalAmountRs: 0, paidAmountRs: 0, balance: 0, status: 'unpaid' });
      setCustomerPayments([]);
      setBillingHistory([]);
      setCurrentMonthBill(null);
    } finally {
      setIsLoadingCustomerData(false);
    }
  };

  useEffect(() => {
    if (selectedCustomer?.id) {
      fetchCustomerData();
    }
  }, [selectedCustomer?.id]);

  const handlePayment = async () => {
    if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
      toast.error('Invalid payment details');
      return;
    }
   
    const parsedAmount = parseFloat(paymentAmount);
    if (parsedAmount <= 0) {
      toast.error('Payment amount must be greater than zero');
      return;
    }
    // Check if there's any balance to pay
    const lastPayment = customerPayments.length > 0
      ? [...customerPayments].sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
      : null;
   
    const currentBalance = lastPayment ? lastPayment.balanceAfter : (customerBilling?.balance || 0);
   
    if (currentBalance <= 0) {
      toast.error('No outstanding balance. All bills are paid!');
      return;
    }
    setIsMakingPayment(true);
    try {
      const now = new Date();
      const monthParam = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const paymentData = {
        customerId: selectedCustomer.id,
        amount: parsedAmount.toFixed(2),
        paymentMode: paymentMode || 'cash',
        month: monthParam,
        receivedBy: user?.name || 'System'
      };
      const response = await axios.post('/api/billing/payment', paymentData);
      const receiptId = response.data?.receiptId;
     
      await fetchCustomerData();
      setRefreshTrigger(prev => prev + 1); // Trigger main list refresh
      setPaymentAmount('');
      toast.success(`Payment recorded! Receipt: ${receiptId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setIsMakingPayment(false);
    }
  };

  // Handle current month bill settlement
  const handleCurrentMonthSettlement = async () => {
    if (!selectedCustomer?.id || !currentMonthBill || currentMonthBill.totalAmountRs <= 0) {
      toast.error('No current month bill to settle');
      return;
    }
    if (window.confirm(`Generate bill for current month (Rs. ${currentMonthBill.totalAmountRs.toFixed(2)})? This will finalize the bill and allow customer to pay.`)) {
      setIsSettlingCurrentMonth(true);
      try {
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
       
        // Finalize the current month bill (assume API endpoint for finalization)
        await axios.post('/api/billing/finalize-month', {
          customerId: selectedCustomer.id,
          month: currentMonth
        });
       
        // Generate and print the finalized bill
        await printBill(selectedCustomer.id, currentMonth);
        toast.success('Current month bill generated successfully!');
        await fetchCustomerData();
        setRefreshTrigger(prev => prev + 1); // Trigger main list refresh
      } catch (error) {
        toast.error('Failed to generate current month bill');
      } finally {
        setIsSettlingCurrentMonth(false);
      }
    }
  };

  const printBill = async (customerId, month) => {
    try {
      const monthParam = month ? month : `${paymentMonth.getFullYear()}-${String(paymentMonth.getMonth() + 1).padStart(2, '0')}`;
      const response = await axios.get(`/api/billing?customerId=${customerId}&month=${monthParam}`);
      const data = response.data;
      const customer = await axios.get(`/api/customers/${customerId}`).catch(err => {
        console.error('Customer API failed:', err);
        return { data: { name: 'Unknown', houseNo: 'N/A', block: 'N/A' } };
      }).then(res => res.data);
     
      const printWindow = window.open('', '_blank');
      const monthName = new Date(monthParam + '-01').toLocaleString('default', { month: 'long' });
      const year = paymentMonth.getFullYear();
      const loggedInUsername = user?.name || 'Admin';
     
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Milk Bill - ${customer.name} - ${monthName} ${year}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 10px; width: 80mm; font-size: 14px; }
            .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
            .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
            .subtitle { font-size: 14px; margin-bottom: 5px; }
            .receipt-id { font-size: 14px; margin: 5px 0; text-align: left; font-weight: bold; }
            .customer-info { margin-bottom: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
            .bill-period { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 5px; background: #e9e9e9; }
            .summary { margin: 10px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 8px 0; }
            .summary-item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 15px; }
            .details { margin-top: 10px; }
            .details-title { font-weight: bold; margin-bottom: 5px; text-align: center; padding: 3px; background: #f0f0f0; }
            .details-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 4px 0; }
            .footer { margin-top: 15px; text-align: center; font-size: 12px; font-style: italic; }
            .received-by { margin-top: 15px; text-align: right; font-style: italic; border-top: 1px solid #000; padding-top: 5px; }
            .highlight { font-weight: bold; color: #d32f2f; }
            @media print { body { width: 80mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } button { display: none; } @media (max-width: 480px) { body { width: 100% !important; font-size: 12px; padding: 5px; } .summary-item { font-size: 13px; } } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">M Milk Shop</div>
            <div class="subtitle">${new Date().toLocaleDateString()}</div>
          </div>
         
          ${data.receiptId ? `<div class="receipt-id">Receipt #: ${data.receiptId}</div>` : ''}
         
          <div class="customer-info">
            <div><strong>Customer:</strong> ${customer.name}</div>
            <div><strong>Block:</strong> ${customer.block}</div>
            <div><strong>House No:</strong> ${customer.houseNo}</div>
          </div>
         
          <div class="bill-period">
            <strong>Bill Period:</strong> ${monthName} ${year}
          </div>
         
          <div class="summary">
            <div class="summary-item">
              <span>Total Amount:</span>
              <span>Rs ${data.totalAmountRs?.toFixed(2) || '0.00'}</span>
            </div>
            <div class="summary-item">
              <span>Paid Amount:</span>
              <span>Rs ${data.paidAmountRs?.toFixed(2) || '0.00'}</span>
            </div>
            <div class="summary-item highlight">
              <span>Balance Due:</span>
              <span>Rs ${data.balance?.toFixed(2) || '0.00'}</span>
            </div>
          </div>
         
          <div class="details">
            <div class="details-title">Daily Records</div>
            ${data.records?.map(record => `
              <div class="details-row">
                <span>${new Date(record.date).toLocaleDateString()}</span>
                <span>${record.quantityLtr}L</span>
                <span>Rs ${record.totalRs?.toFixed(2) || '0.00'}</span>
              </div>
            `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
          </div>
         
          <div class="received-by">
            Received by: ${loggedInUsername}
          </div>
         
          <div class="footer">
            Thank you for your business!<br>
            Contact: +92 3001234567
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
    } catch (error) {
      toast.error('Failed to generate bill');
    }
  };

  // Mobile: Customer cards (lifetime balance, highlight if due) - UPDATED
  const renderCustomersMobile = () => (
    <div className="space-y-3 p-1">
      {filteredCustomers.map((customer, index) => {
        const balance = customer.balance || 0;
        return (
          <motion.div
            key={customer.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className={`bg-white rounded-xl p-4 shadow-sm border ${balance > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
          >
            {/* Customer Info Section */}
            <div className="mb-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-bold text-gray-900 text-base">{customer.name}</h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-800 text-xs font-medium">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      House {customer.houseNo}
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-md bg-green-100 text-green-800 text-xs font-medium">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                       {customer.block}
                    </span>
                  </div>
                  {customer.contact && (
                    <div className="mt-2 flex items-center text-xs text-gray-600">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {customer.contact}
                    </div>
                  )}
                </div>
                {balance > 0 && (
                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-semibold">
                    Due
                  </span>
                )}
              </div>
            </div>
           
            {/* Balance & Status Section */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className={`rounded-lg p-3 text-center ${balance > 0 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                <div className="text-xs text-gray-600 mb-1">Current Balance</div>
                <div className={`text-lg font-bold ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  Rs. {formatPrice(balance)}
                </div>
              </div>
              <div className="rounded-lg p-3 text-center bg-gray-50 border border-gray-200">
                <div className="text-xs text-gray-600 mb-1">Status</div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                  customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {customer.paymentStatus?.toUpperCase()}
                </span>
              </div>
            </div>
           
            <button
              onClick={() => setSelectedCustomer(customer)}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2.5 px-3 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm flex items-center justify-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View Details
            </button>
          </motion.div>
        );
      })}
    </div>
  );

  // Desktop: Table with merged customer info column - UPDATED
  const renderCustomersDesktop = () => (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Customer Details
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Balance
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredCustomers.map((customer, index) => {
            const balance = customer.balance || 0;
            
            return (
              <motion.tr
                key={customer.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
                className={`${balance > 0 ? 'bg-red-50/20' : ''} hover:bg-blue-50/30 transition-colors`}
              >
                {/* Merged Customer Details Column */}
                <td className="px-6 py-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center mr-3">
                      <span className="text-blue-600 font-bold text-sm">
                        {customer.name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-gray-900 truncate">
                          {customer.name}
                        </h4>
                        {balance > 0 && (
                          <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Payment Due
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <div className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                          House {customer.houseNo}
                        </div>
                        <div className="inline-flex items-center px-2 py-1 rounded-md bg-green-50 text-green-700 text-xs">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                           {customer.block}
                        </div>
                      </div>
                      {customer.contact && (
                        <div className="mt-2 flex items-center text-xs text-gray-500">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {customer.contact}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                
                {/* Balance Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-xl font-bold ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    Rs. {formatPrice(balance)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {balance > 0 ? 'Outstanding balance' : 'All bills paid'}
                  </div>
                </td>
                
                {/* Status Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                    customer.paymentStatus === 'paid' 
                      ? 'bg-green-100 text-green-800' :
                    customer.paymentStatus === 'partial' 
                      ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                  }`}>
                    {customer.paymentStatus?.toUpperCase()}
                  </span>
                  {balance > 0 && (
                    <div className="text-xs text-red-500 mt-2">
                      Requires attention
                    </div>
                  )}
                </td>
                
                {/* Actions Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => setSelectedCustomer(customer)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    View Details
                  </button>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2 text-center">
            Milk Shop Billing System
          </h1>
          <p className="text-gray-600 text-sm sm:text-base text-center max-w-2xl mx-auto">
            Manage billing and monthly payments for all customers
          </p>
        </motion.div>
        {/* Filters - UNCHANGED */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 border border-gray-100"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Block</label>
              <select
                value={selectedBlock}
                onChange={e => setSelectedBlock(e.target.value)}
                className="w-full p-3 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Blocks</option>
                {blocks.map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Customers</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name or house number..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full p-3 pl-10 text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
        {/* Customers List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 mb-8">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-4"></div>
              </div>
              <p className="text-gray-600">Loading customer data...</p>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      Customers ({filteredCustomers.length})
                    </h2>
                    <p className="text-sm text-gray-600 mt-1">
                      Showing all customers with current balance overview
                    </p>
                  </div>
                  <div className="mt-2 sm:mt-0 text-xs text-gray-500">
                    <span className="inline-flex items-center">
                      <span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>
                      Red highlight = Outstanding balance
                    </span>
                  </div>
                </div>
              </div>
             
              <div className="p-1 sm:p-2">
                {/* Mobile View */}
                <div className={`${isMobileView ? 'block' : 'hidden'}`}>
                  {renderCustomersMobile()}
                </div>
               
                {/* Desktop View */}
                <div className={`${isMobileView ? 'hidden' : 'block'}`}>
                  {renderCustomersDesktop()}
                </div>
              </div>
            </>
          )}
        </div>
        {/* Modal: Customer Details - UNCHANGED */}
        <AnimatePresence>
          {selectedCustomer && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedCustomer(null)}
                className="fixed inset-0 bg-black bg-opacity-50 z-40"
              />
             
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed inset-0 z-50 overflow-hidden"
              >
                <div className="flex items-center justify-center min-h-full p-2 sm:p-4">
                  <div className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl ${
                    isMobileView ? 'h-[90vh]' : 'max-h-[90vh]'
                  } overflow-hidden flex flex-col`}>
                   
                    {/* Header */}
                    <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-700 p-4 sm:p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-xl sm:text-2xl font-bold text-white">
                            {selectedCustomer.name}
                          </h3>
                          <p className="text-blue-100 text-sm mt-1">
                            {selectedCustomer.houseNo} • {selectedCustomer.block}
                            {selectedCustomer.contact && ` • ${selectedCustomer.contact}`}
                          </p>
                        </div>
                        <button
                          onClick={() => setSelectedCustomer(null)}
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                          aria-label="Close"
                        >
                          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        {/* Left Column */}
                        <div className="space-y-4 sm:space-y-6">
                          {/* Customer Info */}
                          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                            <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Customer Information
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                              <div className="space-y-1">
                                <div className="text-gray-500">House Number</div>
                                <div className="font-medium">{selectedCustomer.houseNo}</div>
                              </div>
                              <div className="space-y-1">
                                <div className="text-gray-500">Block</div>
                                <div className="font-medium">{selectedCustomer.block}</div>
                              </div>
                              <div className="space-y-1">
                                <div className="text-gray-500">Contact</div>
                                <div className="font-medium">{selectedCustomer.contact || 'N/A'}</div>
                              </div>
                              <div className="space-y-1">
                                <div className="text-gray-500">Billing Months</div>
                                <div className="font-medium">{selectedCustomer.billingMonthsCount || 0}</div>
                              </div>
                            </div>
                          </div>
                          {/* Aggregate Lifetime Summary - Show last payment or lifetime if no payments */}
                          {isLoadingCustomerData ? (
                            <div className="flex justify-center items-center h-40">
                              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                            </div>
                          ) : (
                            <BillingSummary
                              lastPayment={customerPayments.length > 0
                                ? [...customerPayments].sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
                                : null
                              }
                              aggregate={customerBilling}
                            />
                          )}
                          {/* Month-Wise History with Current Month */}
                          {!isLoadingCustomerData && (
                            <>
                              <BillingHistory
                                history={billingHistory}
                                currentMonthBill={currentMonthBill}
                              />
                             
                              {/* Current Month Settlement Button */}
                              {currentMonthBill && currentMonthBill.totalAmountRs > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-3 sm:p-4 shadow-sm"
                                >
                                  <h4 className="text-sm font-semibold text-amber-900 mb-2 flex items-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Mid-Month Settlement
                                  </h4>
                                  <p className="text-xs text-gray-600 mb-3">
                                    Generate bill for current running month (Rs. {formatPrice(currentMonthBill.totalAmountRs)})
                                  </p>
                                  <button
                                    onClick={handleCurrentMonthSettlement}
                                    disabled={isSettlingCurrentMonth}
                                    className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm disabled:opacity-50"
                                  >
                                    {isSettlingCurrentMonth ? 'Generating...' : 'Generate Current Month Bill'}
                                  </button>
                                </motion.div>
                              )}
                            </>
                          )}
                        </div>
                        {/* Right Column */}
                        <div className="space-y-4 sm:space-y-6">
                          {/* Payment Form */}
                          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                            <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Record New Payment
                            </h4>
                            <div className="space-y-4">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Amount (Rs.)</label>
                                <input
                                  type="text"
                                  value={paymentAmount}
                                  onChange={e => {
                                    const value = e.target.value;
                                    if (/^\d*\.?\d*$/.test(value)) {
                                      setPaymentAmount(value);
                                    }
                                  }}
                                  placeholder="0.00"
                                  className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                                {customerPayments.length > 0 && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Current Balance: Rs. {formatPrice(
                                      (customerPayments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]?.balanceAfter || 0)
                                    )}
                                  </p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Payment Mode</label>
                                <select
                                  value={paymentMode}
                                  onChange={e => setPaymentMode(e.target.value)}
                                  className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                >
                                  <option value="cash">Cash</option>
                                  <option value="bank">Jazz Cash</option>
                                  <option value="card">Card</option>
                                </select>
                              </div>
                              <button
                                onClick={handlePayment}
                                disabled={isMakingPayment || !paymentAmount || parseFloat(paymentAmount) <= 0}
                                className={`w-full py-3 px-4 rounded-lg shadow-sm flex items-center justify-center text-sm font-semibold ${
                                  isMakingPayment || !paymentAmount || parseFloat(paymentAmount) <= 0
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                                } text-white transition-all duration-200`}
                              >
                                {isMakingPayment ? (
                                  <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                  </>
                                ) : (
                                  'Record Payment'
                                )}
                              </button>
                            </div>
                          </div>
                          {/* Payment History */}
                          {!isLoadingCustomerData && (
                            <CustomerPaymentHistory
                              payments={customerPayments}
                              billingHistory={billingHistory}
                              customer={selectedCustomer}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MilkBillingSystem;