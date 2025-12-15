import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Billing Summary Component
const BillingSummary = ({ billing }) => {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 shadow-sm border border-blue-100">
      <h3 className="text-lg font-semibold text-blue-800 mb-4 border-b pb-2 border-blue-200">
        Billing Summary
      </h3>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total Amount:</span>
          <span className="font-medium text-gray-900">
             Rs. {billing.totalAmountRs?.toFixed(2) || '0.00'} 
          
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Paid Amount:</span>
          <span className="font-medium text-green-600">
            Rs. {billing.paidAmountRs?.toFixed(2) || '0.00'}
          </span>
        </div>
        <div className="flex justify-between items-center font-medium">
          <span className="text-gray-700">Balance:</span>
          <span className={`px-2 py-1 rounded-md ${
            billing.balance > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
          }`}>
            Rs. {Math.abs(billing.balance)?.toFixed(2) || '0.00'} 
            {billing.balance > 0 ? ' Due' : ' (Paid)'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Status:</span>
          <span className={`px-2 py-1 rounded-md text-xs font-medium ${
            billing.status === 'paid' ? 'bg-green-100 text-green-800' :
            billing.status === 'partial' ? 'bg-yellow-100 text-yellow-800' : 
            'bg-red-100 text-red-800'
          }`}>
            {billing.status?.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
};




// Customer Payment History Component
const CustomerPaymentHistory = ({ payments }) => {
  return (
    <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600">
        <h3 className="text-lg font-semibold text-white">Payment History</h3>
      </div>
      <div className="overflow-x-auto">
        {payments.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No payment records found for this customer
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receipt</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-blue-50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                    {new Date(payment.paymentDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
                    Rs. {payment.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
                    {payment.paymentMode}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-blue-600 font-medium">
                    {payment.receiptId || 'N/A'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {payment.month}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const MilkBillingSystem = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [blocks, setBlocks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [isMakingPayment, setIsMakingPayment] = useState(false);
  const [selectedDays, setSelectedDays] = useState([]);
  const [user, setUser] = useState({ name: 'Admin' });
  const [customerBilling, setCustomerBilling] = useState(null);
  const [customerPayments, setCustomerPayments] = useState([]);
  const [isLoadingCustomerData, setIsLoadingCustomerData] = useState(false);

  // Fetch customers and blocks
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const monthParam = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`;
        const [customersRes, blocksRes] = await Promise.all([
          axios.get(`/api/billing/customers?month=${monthParam}`),
          axios.get('/api/billing/blocks')
        ]);
        
        setCustomers(customersRes.data);
        setFilteredCustomers(customersRes.data);
        setBlocks(blocksRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load customer data');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [selectedMonth]);

  // Filter customers based on search, block, and month
  useEffect(() => {
    let results = [...customers];
    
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

  // Fetch customer billing and payment history when selected
  useEffect(() => {
    if (!selectedCustomer) return;

// In MilkBillingSystem.js - Update the fetchCustomerData function
const fetchCustomerData = async () => {
  setIsLoadingCustomerData(true);
  try {
    const monthParam = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`;
    const [billingRes, paymentsRes] = await Promise.all([
      axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${monthParam}`),
      axios.get(`/api/customers/${selectedCustomer.id}/payments`)
    ]);

    setCustomerBilling(billingRes.data || {
      totalAmountRs: 0,
      paidAmountRs: 0,
      balance: 0,
      status: 'unpaid'
    });
    setCustomerPayments(paymentsRes.data);
  } catch (error) {
    console.error('Error fetching customer data:', error);
    toast.error('Failed to load customer details');
    setCustomerBilling({
      totalAmountRs: 0,
      paidAmountRs: 0,
      balance: 0,
      status: 'unpaid'
    });
    setCustomerPayments([]);
  } finally {
    setIsLoadingCustomerData(false);
  }
};



// const fetchCustomerData = async () => {
//   if (!selectedCustomer?.id) return;

//   setIsLoadingCustomerData(true);
  
//   try {
//     const monthParam = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`;
    
//     const [billingRes, paymentsRes] = await Promise.all([
//       axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${monthParam}`),
//       axios.get(`/api/customers/${selectedCustomer.id}/payments`)
//     ]);

//     const billingData = billingRes.data || {};
//     const paymentsData = Array.isArray(paymentsRes.data) ? paymentsRes.data : [];

//     setCustomerBilling({
//       totalAmountRs: Number(billingData.totalAmountRs) || 0,
//       paidAmountRs: Number(billingData.paidAmountRs) || 0,
//       balance: Number(billingData.balance) || 0,
//       status: billingData.status || 'unpaid',
//       month: billingData.month || monthParam
//     });

//     setCustomerPayments(paymentsData);
    
//     // Safely update selectedCustomer with null checks
//     setSelectedCustomer(prev => {
//       const baseCustomer = prev || {};
//       return {
//         ...baseCustomer,
//         lastPaymentDate: paymentsData[0]?.paymentDate || baseCustomer.lastPaymentDate || null,
//         contact: baseCustomer.contact || 'N/A',
//         totalAmount: Number(billingData.totalAmountRs) || 0,
//         paidAmount: Number(billingData.paidAmountRs) || 0,
//         paymentStatus: billingData.status || 'unpaid'
//       }
//     });

//   } catch (error) {
//     console.error('Error:', error);
//     toast.error('Failed to load data');
    
//     setCustomerBilling({
//       totalAmountRs: 0,
//       paidAmountRs: 0,
//       balance: 0,
//       status: 'unpaid',
//       month: `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`
//     });
//     setCustomerPayments([]);
//   } finally {
//     setIsLoadingCustomerData(false);
//   }
// };

    fetchCustomerData();
  }, [selectedCustomer, selectedMonth]);

  const calculateOverdueMonths = (customer, currentMonth, currentYear) => {
    if (!customer.billingHistory) return 0;
    
    const sortedHistory = [...customer.billingHistory].sort((a, b) => 
      new Date(a.month) - new Date(b.month)
    );
    
    let overdue = 0;
    const today = new Date();
    
    for (const bill of sortedHistory) {
      const billDate = new Date(bill.month);
      const billMonth = billDate.getMonth();
      const billYear = billDate.getFullYear();
      
      if (billYear > currentYear || (billYear === currentYear && billMonth > currentMonth)) {
        continue;
      }
      
      if (bill.paymentStatus !== 'paid' && 
          (billYear < currentYear || (billYear === currentYear && billMonth < currentMonth))) {
        overdue++;
      }
    }
    
    return overdue;
  };

  const handlePayment = async () => {
  // Input validation
  if (!selectedCustomer?.id || !paymentAmount || isNaN(parseFloat(paymentAmount))) {
    const errorMsg = !selectedCustomer?.id
      ? 'No customer selected'
      : !paymentAmount
        ? 'Payment amount required'
        : 'Invalid payment amount';
    toast.error(`Payment failed: ${errorMsg}`);
    return;
  }

  setIsMakingPayment(true);

  try {
    const monthParam = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`;

    const parsedAmount = Math.max(0, parseFloat(paymentAmount));
    const paymentData = {
      customerId: Number(selectedCustomer.id),
      amount: parsedAmount.toFixed(2),
      paymentMode: paymentMode || 'cash',
      month: monthParam,
      selectedDays: Array.isArray(selectedDays) ? selectedDays.map(Number) : [],
      receivedBy: user?.name || 'System'
    };

    // Send payment request
    const response = await axios.post('/api/billing/payment', paymentData);
    const receiptId = response.data?.receiptId;

    // Optimistically update customer state
    setCustomers(prevCustomers =>
      prevCustomers.map(c => {
        if (c.id === selectedCustomer.id) {
          const totalAmount = c.totalAmount || 0;
          const newPaidAmount = (c.paidAmount || 0) + parsedAmount;
          const newBalance = totalAmount - newPaidAmount;

          return {
            ...c,
            paidAmount: parseFloat(newPaidAmount.toFixed(2)),
            balance: parseFloat(newBalance.toFixed(2)),
            paymentStatus:
              newPaidAmount >= totalAmount
                ? 'paid'
                : newPaidAmount > 0
                  ? 'partial'
                  : 'unpaid',
            receiptId,
            lastPaymentDate: new Date().toISOString()
          };
        }
        return c;
      })
    );

    // Refresh related data
    const [billingRes, paymentsRes] = await Promise.all([
      axios.get(`/api/billing?customerId=${selectedCustomer.id}&month=${monthParam}`),
      axios.get(`/api/customers/${selectedCustomer.id}/payments`)
    ]);

    setCustomerBilling(billingRes.data);
    setCustomerPayments(paymentsRes.data);

    // Reset form
    setPaymentAmount('');
    setSelectedDays([]);

    toast.success(`Payment recorded! Receipt #: ${receiptId}`);
  } catch (error) {
    console.error('Payment error:', error);
    toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
  } finally {
    setIsMakingPayment(false);
  }
};

const printBill = (customer) => {
    const printWindow = window.open('', '_blank');
    const monthName = selectedMonth.toLocaleString('default', { month: 'long' });
    const year = selectedMonth.getFullYear();
    const loggedInUsername = user?.username || 'Admin';
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Milk Bill - ${customer.name}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 10px; 
            width: 80mm;
            font-size: 14px;
          }
          .header { 
            text-align: center; 
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
          }
          .title { 
            font-size: 18px; 
            font-weight: bold; 
            margin-bottom: 5px; 
          }
          .subtitle { 
            font-size: 14px; 
            margin-bottom: 5px; 
          }
          .receipt-id { 
            font-size: 14px; 
            margin: 5px 0;
            text-align: left;
            font-weight: bold;
          }
          .customer-info { 
            margin-bottom: 10px;
            padding: 8px;
            background: #f5f5f5;
            border-radius: 4px;
          }
          .bill-period { 
            font-weight: bold; 
            margin-bottom: 5px;
            text-align: center;
            padding: 5px;
            background: #e9e9e9;
          }
          .summary { 
            margin: 10px 0; 
            border-top: 2px dashed #000; 
            border-bottom: 2px dashed #000; 
            padding: 8px 0; 
          }
          .summary-item { 
            display: flex; 
            justify-content: space-between; 
            margin: 5px 0;
            font-size: 15px;
          }
          .details { 
            margin-top: 10px;
          }
          .details-title { 
            font-weight: bold; 
            margin-bottom: 5px;
            text-align: center;
            padding: 3px;
            background: #f0f0f0;
          }
          .details-row { 
            display: flex; 
            justify-content: space-between; 
            border-bottom: 1px dotted #ccc; 
            padding: 4px 0;
          }
          .footer { 
            margin-top: 15px; 
            text-align: center; 
            font-size: 12px;
            font-style: italic;
          }
          .received-by { 
            margin-top: 15px; 
            text-align: right; 
            font-style: italic;
            border-top: 1px solid #000;
            padding-top: 5px;
          }
          .highlight {
            font-weight: bold;
            color: #d32f2f;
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
          <div class="subtitle">${new Date().toLocaleDateString()}</div>
        </div>
        
        ${customer.receiptId ? `<div class="receipt-id">Receipt #: ${customer.receiptId}</div>` : ''}
        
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
            <span>Rs ${customer.totalAmount?.toFixed(2) || '0.00'}</span>
          </div>
          <div class="summary-item">
            <span>Paid Amount:</span>
            <span>Rs ${customer.paidAmount?.toFixed(2) || '0.00'}</span>
          </div>
          <div class="summary-item highlight">
            <span>Balance Due:</span>
            <span>Rs ${(customer.totalAmount - customer.paidAmount)?.toFixed(2) || '0.00'}</span>
          </div>
        </div>
        
        <div class="details">
          <div class="details-title">Daily Records</div>
          ${customer.days?.map(day => `
            <div class="details-row">
              <span>${new Date(day.date).toLocaleDateString()}</span>
              <span>${day.litres}L</span>
              <span>Rs ${day.amount?.toFixed(2) || '0.00'}</span>
            </div>
          `).join('') || '<div style="text-align:center;padding:5px;">No records found</div>'}
        </div>
        
<div class="received-by">
  Received by: ${loggedInUsername}
</div>
        
        <div class="footer">
          Thank you for your business!<br>
          Contact: +91 9876543210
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
            Milk Shop Billing System
          </h1>
          <p className="text-gray-600">
            Manage customer billing and payments efficiently
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
              <DatePicker
                selected={selectedMonth}
                onChange={date => setSelectedMonth(date)}
                dateFormat="MM/yyyy"
                showMonthYearPicker
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Block</label>
              <select
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Blocks</option>
                {blocks.map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Search Customer</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name or house number"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 pl-10 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading customer data...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-blue-600 to-indigo-600">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">House No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Customer Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Block</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Total Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Paid Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Balance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCustomers.map((customer) => {
                    const overdueMonths = calculateOverdueMonths(
                      customer,
                      selectedMonth.getMonth(),
                      selectedMonth.getFullYear()
                    );
                    
                    return (
                      <motion.tr 
                        key={customer.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        whileHover={{ backgroundColor: 'rgba(239, 246, 255, 0.5)' }}
                        className={`${overdueMonths > 0 ? 'bg-red-50' : ''}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {customer.houseNo}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {customer.name}
                          {overdueMonths > 0 && (
                            <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                              {overdueMonths} month(s) overdue
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {customer.block}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          Rs. {customer.totalAmount?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                          Rs. {customer.paidAmount?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium ${
                          (customer.totalAmount - customer.paidAmount) > 0 ? 'text-red-600' : 'text-green-600'
                        }">
                          Rs. {Math.abs(customer.totalAmount - customer.paidAmount)?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            customer.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                            customer.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {customer.paymentStatus === 'paid' ? 'Paid' : 
                             customer.paymentStatus === 'partial' ? 'Partial' : 'Unpaid'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                          >
                            Manage
                          </button>
                          <button
                            onClick={() => printBill(customer)}
                            className="text-green-600 hover:text-green-800 font-medium"
                          >
                            Print
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <AnimatePresence>
          {selectedCustomer && (
            <motion.div 
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">
                      Customer Management - {selectedCustomer.name}
                    </h3>
                    <button
                      onClick={() => {
                        setSelectedCustomer(null);
                        setPaymentAmount('');
                        setSelectedDays([]);
                      }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Customer Information</h4>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">House No</p>
                              <p className="font-medium">{selectedCustomer.houseNo}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Block</p>
                              <p className="font-medium">{selectedCustomer.block}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Phone</p>
                              <p className="font-medium">{selectedCustomer.contact || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Last Payment</p>
                              <p className="font-medium">
                                {selectedCustomer.lastPaymentDate ? 
                                  new Date(selectedCustomer.lastPaymentDate).toLocaleDateString() : 
                                  'Never'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {isLoadingCustomerData ? (
                        <div className="flex justify-center items-center h-40">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      ) : (
                        customerBilling && (
                          <div className="mb-6">
                            <BillingSummary billing={customerBilling} />
                          </div>
                        )
                      )}

                      <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Record Payment</h4>
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount (Rs. )</label>
                              <input
                                type="number"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                placeholder="Enter amount"
                                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                              <select
                                value={paymentMode}
                                onChange={(e) => setPaymentMode(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="cash">Cash</option>
                                <option value="bank">Bank Transfer</option>
                                <option value="upi">UPI</option>
                                <option value="other">Other</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-col md:flex-row gap-3">
                            <button
                              onClick={handlePayment}
                              disabled={isMakingPayment || !paymentAmount}
                              className={`flex-1 py-3 px-4 rounded-lg shadow-sm flex items-center justify-center ${
                                isMakingPayment ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
                              } text-white font-medium`}
                            >
                              {isMakingPayment ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Processing...
                                </>
                              ) : 'Record Payment'}
                            </button>
                            
                            <button
                              onClick={() => printBill(selectedCustomer)}
                              className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm flex items-center justify-center font-medium"
                            >
                              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                              Print Bill
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      {isLoadingCustomerData ? (
                        <div className="flex justify-center items-center h-40">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      ) : (
                        <CustomerPaymentHistory payments={customerPayments} />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MilkBillingSystem;