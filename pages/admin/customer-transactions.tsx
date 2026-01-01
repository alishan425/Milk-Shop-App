// // pages/admin/customer-transactions.tsx
// import { useState, useEffect } from 'react';
// import { motion } from 'framer-motion';
// import ProtectedRoute from '../../components/Auth/ProtectedRoute';
// import Head from 'next/head';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';

// export default function CustomerTransactionsPage() {
//   const [customers, setCustomers] = useState([]);
//   const [items, setItems] = useState([]);
//   const [selectedCustomer, setSelectedCustomer] = useState('');
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [transactions, setTransactions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   useEffect(() => {
//     fetchInitialData();
//   }, []);

//   const fetchInitialData = async () => {
//     try {
//       const [customersRes, itemsRes] = await Promise.all([
//         axios.get('/api/customers?isActive=true'),
//         axios.get('/api/additional-items/items')
//       ]);
//       setCustomers(customersRes.data);
//       setItems(itemsRes.data.filter(item => item.isActive));
//     } catch (error) {
//       toast.error('Failed to load data');
//     }
//   };

//   const fetchCustomerTransactions = async (customerId, date) => {
//     if (!customerId) return;
    
//     setLoading(true);
//     try {
//       const dateStr = date.toISOString().split('T')[0];
//       const response = await axios.get('/api/additional-items/transactions', {
//         params: { customerId, date: dateStr }
//       });
//       setTransactions(response.data);
//     } catch (error) {
//       toast.error('Failed to load transactions');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCustomerChange = (customerId) => {
//     setSelectedCustomer(customerId);
//     if (customerId) {
//       fetchCustomerTransactions(customerId, selectedDate);
//     } else {
//       setTransactions([]);
//     }
//   };

//   const handleDateChange = (date) => {
//     setSelectedDate(date);
//     if (selectedCustomer) {
//       fetchCustomerTransactions(selectedCustomer, date);
//     }
//   };

//   const handleAddTransaction = async (transactionData) => {
//     if (!selectedCustomer) {
//       toast.error('Please select a customer first');
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       await axios.post('/api/additional-items/transactions', {
//         customerId: selectedCustomer,
//         date: selectedDate.toISOString().split('T')[0],
//         transactions: [transactionData]
//       });
      
//       toast.success('Transaction added successfully');
//       fetchCustomerTransactions(selectedCustomer, selectedDate);
//     } catch (error) {
//       toast.error('Failed to add transaction');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleDeleteTransaction = async (transactionId) => {
//     if (window.confirm('Are you sure you want to delete this transaction?')) {
//       try {
//         await axios.delete(`/api/additional-items/transactions/${transactionId}`);
//         toast.success('Transaction deleted successfully');
//         fetchCustomerTransactions(selectedCustomer, selectedDate);
//       } catch (error) {
//         toast.error('Failed to delete transaction');
//       }
//     }
//   };

//   const calculateDailyTotal = () => {
//     return transactions.reduce((total, t) => total + t.totalAmount, 0);
//   };

//   return (
//     <ProtectedRoute role="admin">
//       <Head>
//         <title>Customer Transactions | Additional Items</title>
//       </Head>
      
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6 pt-24">
//         <div className="max-w-7xl mx-auto">
//           {/* Header */}
//           <motion.div
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-8"
//           >
//             <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
//               Customer Transactions
//             </h1>
//             <p className="text-gray-600 mt-2">
//               View and manage daily transactions for additional items
//             </p>
//           </motion.div>

//           {/* Filters */}
//           <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Select Customer
//                 </label>
//                 <select
//                   value={selectedCustomer}
//                   onChange={(e) => handleCustomerChange(e.target.value)}
//                   className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 >
//                   <option value="">Select a customer</option>
//                   {customers.map(customer => (
//                     <option key={customer.id} value={customer.id}>
//                       {customer.name} - {customer.houseNo} ({customer.block})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Date
//                 </label>
//                 <DatePicker
//                   selected={selectedDate}
//                   onChange={handleDateChange}
//                   className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                   dateFormat="dd/MM/yyyy"
//                   maxDate={new Date()}
//                 />
//               </div>

//               <div className="flex items-end">
//                 <div className="w-full p-3 bg-gray-50 rounded-lg">
//                   <div className="text-sm text-gray-600">Daily Total</div>
//                   <div className="text-xl font-bold text-green-600">
//                     Rs. {calculateDailyTotal().toFixed(2)}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Quick Add Form */}
//           {selectedCustomer && (
//             <QuickAddForm 
//               items={items}
//               onAdd={handleAddTransaction}
//               isSubmitting={isSubmitting}
//               customerName={customers.find(c => c.id === selectedCustomer)?.name}
//             />
//           )}

//           {/* Transactions List */}
//           <div className="bg-white rounded-xl shadow-lg overflow-hidden">
//             <div className="p-4 border-b border-gray-200">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Transactions for {selectedDate.toLocaleDateString('en-IN')}
//                 {selectedCustomer && ` - ${customers.find(c => c.id === selectedCustomer)?.name}`}
//               </h2>
//             </div>
            
//             {loading ? (
//               <div className="p-8 text-center">
//                 <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
//                 <p className="mt-2 text-gray-600">Loading transactions...</p>
//               </div>
//             ) : transactions.length === 0 ? (
//               <div className="p-8 text-center text-gray-500">
//                 No transactions found for this date
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {transactions.map((transaction) => (
//                       <tr key={transaction.id} className="hover:bg-gray-50">
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
//                           {new Date(transaction.createdAt?.toDate?.() || transaction.createdAt).toLocaleTimeString('en-IN', {
//                             hour: '2-digit',
//                             minute: '2-digit'
//                           })}
//                         </td>
//                         <td className="px-4 py-3">
//                           <div className="space-y-1">
//                             {transaction.transactions?.map((item, index) => (
//                               <div key={index} className="text-sm">
//                                 <span className="font-medium">{item.itemName}</span>
//                                 <span className="text-gray-600 ml-2">
//                                   ({item.itemType === 'weight' ? 'per kg' : 'per unit'})
//                                 </span>
//                               </div>
//                             ))}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
//                           {transaction.transactions?.map((item, index) => (
//                             <div key={index}>
//                               {item.quantity} {item.itemType === 'weight' ? 'kg' : 'units'}
//                             </div>
//                           ))}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
//                           Rs. {transaction.totalAmount?.toFixed(2) || '0.00'}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-sm">
//                           <button
//                             onClick={() => handleDeleteTransaction(transaction.id)}
//                             className="text-red-600 hover:text-red-800 font-medium"
//                           >
//                             Delete
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </ProtectedRoute>
//   );
// }

// function QuickAddForm({ items, onAdd, isSubmitting, customerName }) {
//   const [formData, setFormData] = useState({
//     itemId: '',
//     quantity: '',
//     amount: '',
//     isWeightBased: false
//   });

//   const handleSubmit = (e) => {
//     e.preventDefault();
    
//     const selectedItem = items.find(item => item.id === formData.itemId);
//     if (!selectedItem) {
//       toast.error('Please select an item');
//       return;
//     }

//     let quantity, amount;
    
//     if (formData.isWeightBased) {
//       quantity = parseFloat(formData.quantity);
//       amount = quantity * selectedItem.pricePerUnit;
//     } else {
//       amount = parseFloat(formData.amount);
//       quantity = amount / selectedItem.pricePerUnit;
//     }

//     const transactionData = {
//       itemId: selectedItem.id,
//       itemName: selectedItem.name,
//       itemType: selectedItem.type,
//       quantity,
//       amount,
//       pricePerUnit: selectedItem.pricePerUnit
//     };

//     onAdd(transactionData);
    
//     // Reset form
//     setFormData({
//       itemId: '',
//       quantity: '',
//       amount: '',
//       isWeightBased: false
//     });
//   };

//   return (
//     <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6">
//       <h3 className="text-lg font-semibold text-gray-800 mb-4">
//         Quick Add Transaction for {customerName}
//       </h3>
      
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Item
//             </label>
//             <select
//               value={formData.itemId}
//               onChange={(e) => {
//                 const item = items.find(i => i.id === e.target.value);
//                 setFormData({
//                   ...formData,
//                   itemId: e.target.value,
//                   isWeightBased: item?.type === 'weight'
//                 });
//               }}
//               className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               required
//             >
//               <option value="">Select item</option>
//               {items.map(item => (
//                 <option key={item.id} value={item.id}>
//                   {item.name} ({item.type === 'weight' ? 'per kg' : 'per unit'})
//                 </option>
//               ))}
//             </select>
//           </div>

//           {formData.isWeightBased ? (
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Weight (kg)
//               </label>
//               <input
//                 type="number"
//                 step="0.01"
//                 value={formData.quantity}
//                 onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 placeholder="e.g., 0.5"
//                 required
//               />
//             </div>
//           ) : formData.itemId ? (
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Amount (Rs.)
//               </label>
//               <input
//                 type="number"
//                 step="0.01"
//                 value={formData.amount}
//                 onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 placeholder="e.g., 350"
//                 required
//               />
//             </div>
//           ) : null}

//           {formData.itemId && (
//             <div className="flex items-end">
//               <div className="w-full p-3 bg-blue-50 rounded-lg">
//                 <div className="text-sm text-blue-600">Unit Price:</div>
//                 <div className="font-bold">
//                   Rs. {items.find(i => i.id === formData.itemId)?.pricePerUnit.toFixed(2)}
//                 </div>
//               </div>
//             </div>
//           )}

//           <div className="flex items-end">
//             <button
//               type="submit"
//               disabled={isSubmitting || !formData.itemId}
//               className={`w-full py-3 px-4 rounded-lg font-medium ${
//                 isSubmitting || !formData.itemId
//                   ? 'bg-gray-400 cursor-not-allowed'
//                   : 'bg-green-600 hover:bg-green-700 text-white'
//               }`}
//             >
//               {isSubmitting ? 'Adding...' : 'Add Transaction'}
//             </button>
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// }














// pages/admin/customer-transactions.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Define types
interface Customer {
  id: string;
  name: string;
  houseNo: string;
  block: string;
  isActive: boolean;
}

interface Item {
  id: string;
  name: string;
  type: 'weight' | 'unit';
  pricePerUnit: number;
  isActive: boolean;
}

interface TransactionItem {
  itemId: string;
  itemName: string;
  itemType: 'weight' | 'unit';
  quantity: number;
  amount: number;
  pricePerUnit: number;
}

interface Transaction {
  id: string;
  customerId: string;
  date: string;
  transactions: TransactionItem[];
  totalAmount: number;
  createdAt: Date | string | { toDate: () => Date };
}

interface QuickAddFormData {
  itemId: string;
  quantity: string;
  amount: string;
  isWeightBased: boolean;
}

export default function CustomerTransactionsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [customersRes, itemsRes] = await Promise.all([
        axios.get<Customer[]>('/api/customers?isActive=true'),
        axios.get<Item[]>('/api/additional-items/items')
      ]);
      setCustomers(customersRes.data);
      setItems(itemsRes.data.filter((item: Item) => item.isActive));
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const fetchCustomerTransactions = async (customerId: string, date: Date) => {
    if (!customerId) return;
    
    setLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await axios.get<Transaction[]>('/api/additional-items/transactions', {
        params: { customerId, date: dateStr }
      });
      setTransactions(response.data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomer(customerId);
    if (customerId) {
      fetchCustomerTransactions(customerId, selectedDate);
    } else {
      setTransactions([]);
    }
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    if (selectedCustomer) {
      fetchCustomerTransactions(selectedCustomer, date);
    }
  };

  const handleAddTransaction = async (transactionData: TransactionItem) => {
    if (!selectedCustomer) {
      toast.error('Please select a customer first');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/api/additional-items/transactions', {
        customerId: selectedCustomer,
        date: selectedDate.toISOString().split('T')[0],
        transactions: [transactionData]
      });
      
      toast.success('Transaction added successfully');
      fetchCustomerTransactions(selectedCustomer, selectedDate);
    } catch (error) {
      toast.error('Failed to add transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await axios.delete(`/api/additional-items/transactions/${transactionId}`);
        toast.success('Transaction deleted successfully');
        fetchCustomerTransactions(selectedCustomer, selectedDate);
      } catch (error) {
        toast.error('Failed to delete transaction');
      }
    }
  };

  const calculateDailyTotal = (): number => {
    return transactions.reduce((total, t) => total + t.totalAmount, 0);
  };

  return (
    <ProtectedRoute role="admin">
      <Head>
        <title>Customer Transactions | Additional Items</title>
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6 pt-24">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              Customer Transactions
            </h1>
            <p className="text-gray-600 mt-2">
              View and manage daily transactions for additional items
            </p>
          </motion.div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Customer
                </label>
                <select
                  value={selectedCustomer}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a customer</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.houseNo} ({customer.block})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <DatePicker
                  selected={selectedDate}
                  onChange={handleDateChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  dateFormat="dd/MM/yyyy"
                  maxDate={new Date()}
                />
              </div>

              <div className="flex items-end">
                <div className="w-full p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Daily Total</div>
                  <div className="text-xl font-bold text-green-600">
                    Rs. {calculateDailyTotal().toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Add Form */}
          {selectedCustomer && (
            <QuickAddForm 
              items={items}
              onAdd={handleAddTransaction}
              isSubmitting={isSubmitting}
              customerName={customers.find(c => c.id === selectedCustomer)?.name || ''}
            />
          )}

          {/* Transactions List */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">
                Transactions for {selectedDate.toLocaleDateString('en-IN')}
                {selectedCustomer && ` - ${customers.find(c => c.id === selectedCustomer)?.name}`}
              </h2>
            </div>
            
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading transactions...</p>
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No transactions found for this date
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {new Date(
                            typeof transaction.createdAt === 'object' && transaction.createdAt !== null && 'toDate' in transaction.createdAt
                              ? transaction.createdAt.toDate()
                              : transaction.createdAt
                          ).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            {transaction.transactions?.map((item, index) => (
                              <div key={index} className="text-sm">
                                <span className="font-medium">{item.itemName}</span>
                                <span className="text-gray-600 ml-2">
                                  ({item.itemType === 'weight' ? 'per kg' : 'per unit'})
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {transaction.transactions?.map((item, index) => (
                            <div key={index}>
                              {item.quantity} {item.itemType === 'weight' ? 'kg' : 'units'}
                            </div>
                          ))}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                          Rs. {transaction.totalAmount?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

interface QuickAddFormProps {
  items: Item[];
  onAdd: (transactionData: TransactionItem) => void;
  isSubmitting: boolean;
  customerName: string;
}

function QuickAddForm({ items, onAdd, isSubmitting, customerName }: QuickAddFormProps) {
  const [formData, setFormData] = useState<QuickAddFormData>({
    itemId: '',
    quantity: '',
    amount: '',
    isWeightBased: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedItem = items.find(item => item.id === formData.itemId);
    if (!selectedItem) {
      toast.error('Please select an item');
      return;
    }

    let quantity: number, amount: number;
    
    if (formData.isWeightBased) {
      quantity = parseFloat(formData.quantity);
      amount = quantity * selectedItem.pricePerUnit;
    } else {
      amount = parseFloat(formData.amount);
      quantity = amount / selectedItem.pricePerUnit;
    }

    const transactionData: TransactionItem = {
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      itemType: selectedItem.type,
      quantity,
      amount,
      pricePerUnit: selectedItem.pricePerUnit
    };

    onAdd(transactionData);
    
    // Reset form
    setFormData({
      itemId: '',
      quantity: '',
      amount: '',
      isWeightBased: false
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Quick Add Transaction for {customerName}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Item
            </label>
            <select
              value={formData.itemId}
              onChange={(e) => {
                const item = items.find(i => i.id === e.target.value);
                setFormData({
                  ...formData,
                  itemId: e.target.value,
                  isWeightBased: item?.type === 'weight'
                });
              }}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select item</option>
              {items.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.type === 'weight' ? 'per kg' : 'per unit'})
                </option>
              ))}
            </select>
          </div>

          {formData.isWeightBased ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 0.5"
                required
              />
            </div>
          ) : formData.itemId ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (Rs.)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 350"
                required
              />
            </div>
          ) : null}

          {formData.itemId && (
            <div className="flex items-end">
              <div className="w-full p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-600">Unit Price:</div>
                <div className="font-bold">
                  Rs. {items.find(i => i.id === formData.itemId)?.pricePerUnit.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || !formData.itemId}
              className={`w-full py-3 px-4 rounded-lg font-medium ${
                isSubmitting || !formData.itemId
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isSubmitting ? 'Adding...' : 'Add Transaction'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}