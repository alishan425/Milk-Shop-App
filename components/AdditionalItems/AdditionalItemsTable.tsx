// // components/AdditionalItems/AdditionalItemsTable.tsx
// import { useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// export default function AdditionalItemsTable({ 
//   transactions, 
//   onRefresh,
//   showCustomer = true 
// }) {
//   const [expandedRows, setExpandedRows] = useState([]);
//   const [deletingId, setDeletingId] = useState(null);

//   const toggleRow = (id) => {
//     setExpandedRows(prev =>
//       prev.includes(id)
//         ? prev.filter(rowId => rowId !== id)
//         : [...prev, id]
//     );
//   };

//   const handleDeleteTransaction = async (transactionId) => {
//     if (window.confirm('Are you sure you want to delete this transaction?')) {
//       setDeletingId(transactionId);
//       try {
//         await axios.delete(`/api/additional-items/transactions/${transactionId}`);
//         toast.success('Transaction deleted successfully');
//         onRefresh?.();
//       } catch (error) {
//         toast.error('Failed to delete transaction');
//       } finally {
//         setDeletingId(null);
//       }
//     }
//   };

//   const formatDate = (date) => {
//     if (!date) return 'N/A';
//     const d = date.toDate ? date.toDate() : new Date(date);
//     return d.toLocaleDateString('en-IN', {
//       day: 'numeric',
//       month: 'short',
//       year: 'numeric'
//     });
//   };

//   const formatTime = (date) => {
//     if (!date) return '';
//     const d = date.toDate ? date.toDate() : new Date(date);
//     return d.toLocaleTimeString('en-IN', {
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   const calculateTransactionTotal = (transaction) => {
//     return transaction.transactions?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;
//   };

//   if (!transactions || transactions.length === 0) {
//     return (
//       <div className="text-center py-8 text-gray-500">
//         No transactions found
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto">
//       <table className="min-w-full divide-y divide-gray-200">
//         <thead className="bg-gray-50">
//           <tr>
//             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Date & Time
//             </th>
//             {showCustomer && (
//               <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Customer
//               </th>
//             )}
//             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Items
//             </th>
//             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Total
//             </th>
//             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Actions
//             </th>
//           </tr>
//         </thead>
//         <tbody className="bg-white divide-y divide-gray-200">
//           {transactions.map((transaction) => (
//             <>
//               <tr 
//                 key={transaction.id}
//                 className="hover:bg-gray-50 cursor-pointer"
//                 onClick={() => toggleRow(transaction.id)}
//               >
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <div className="text-sm font-medium text-gray-900">
//                     {formatDate(transaction.date)}
//                   </div>
//                   <div className="text-xs text-gray-500">
//                     {formatTime(transaction.createdAt)}
//                   </div>
//                 </td>
                
//                 {showCustomer && (
//                   <td className="px-4 py-3">
//                     <div className="text-sm text-gray-900">
//                       {transaction.customerName || `Customer ${transaction.customerId?.substring(0, 8)}`}
//                     </div>
//                     {transaction.customerHouseNo && (
//                       <div className="text-xs text-gray-500">
//                         {transaction.customerHouseNo} • {transaction.customerBlock}
//                       </div>
//                     )}
//                   </td>
//                 )}
                
//                 <td className="px-4 py-3">
//                   <div className="flex items-center">
//                     <div>
//                       <div className="text-sm text-gray-900">
//                         {transaction.transactions?.length || 0} items
//                       </div>
//                       <div className="text-xs text-gray-500">
//                         Click to {expandedRows.includes(transaction.id) ? 'collapse' : 'expand'}
//                       </div>
//                     </div>
//                     <div className="ml-2">
//                       <svg
//                         className={`h-5 w-5 text-gray-400 transform transition-transform ${
//                           expandedRows.includes(transaction.id) ? 'rotate-180' : ''
//                         }`}
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                       </svg>
//                     </div>
//                   </div>
//                 </td>
                
//                 <td className="px-4 py-3 whitespace-nowrap">
//                   <div className="text-sm font-bold text-green-600">
//                     Rs. {calculateTransactionTotal(transaction).toFixed(2)}
//                   </div>
//                 </td>
                
//                 <td className="px-4 py-3 whitespace-nowrap text-sm">
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleDeleteTransaction(transaction.id);
//                     }}
//                     disabled={deletingId === transaction.id}
//                     className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
//                   >
//                     {deletingId === transaction.id ? 'Deleting...' : 'Delete'}
//                   </button>
//                 </td>
//               </tr>
              
//               {expandedRows.includes(transaction.id) && (
//                 <tr className="bg-blue-50">
//                   <td colSpan={showCustomer ? 5 : 4} className="px-4 py-3">
//                     <div className="space-y-2">
//                       {transaction.transactions?.map((item, index) => (
//                         <div 
//                           key={index} 
//                           className="flex justify-between items-center bg-white p-3 rounded-lg border"
//                         >
//                           <div>
//                             <div className="font-medium">{item.itemName}</div>
//                             <div className="text-sm text-gray-600">
//                               {item.itemType === 'weight' 
//                                 ? `${item.quantity} kg @ Rs.${item.pricePerUnit}/kg`
//                                 : `${item.quantity} units @ Rs.${item.pricePerUnit}/unit`
//                               }
//                             </div>
//                           </div>
//                           <div className="font-bold text-blue-600">
//                             Rs. {item.amount?.toFixed(2) || '0.00'}
//                           </div>
//                         </div>
//                       ))}
                      
//                       <div className="flex justify-between items-center pt-3 border-t">
//                         <div className="font-bold">Transaction Total</div>
//                         <div className="font-bold text-xl text-green-600">
//                           Rs. {calculateTransactionTotal(transaction).toFixed(2)}
//                         </div>
//                       </div>
//                     </div>
//                   </td>
//                 </tr>
//               )}
//             </>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }










// components/AdditionalItems/AdditionalItemsTable.tsx
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

// Define TypeScript interfaces
interface AdditionalItem {
  itemName: string;
  itemType: 'weight' | 'unit';
  quantity: number;
  pricePerUnit: number;
  amount?: number;
}

interface Transaction {
  id: string;
  date: Date | { toDate: () => Date } | string;
  createdAt: Date | { toDate: () => Date } | string;
  customerId?: string;
  customerName?: string;
  customerHouseNo?: string;
  customerBlock?: string;
  transactions?: AdditionalItem[];
}

interface AdditionalItemsTableProps {
  transactions: Transaction[];
  onRefresh?: () => void;
  showCustomer?: boolean;
}

export default function AdditionalItemsTable({ 
  transactions, 
  onRefresh,
  showCustomer = true 
}: AdditionalItemsTableProps) {
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const toggleRow = (id: string) => {
    setExpandedRows(prev =>
      prev.includes(id)
        ? prev.filter(rowId => rowId !== id)
        : [...prev, id]
    );
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setDeletingId(transactionId);
      try {
        await axios.delete(`/api/additional-items/transactions/${transactionId}`);
        toast.success('Transaction deleted successfully');
        onRefresh?.();
      } catch (error) {
        toast.error('Failed to delete transaction');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const formatDate = (date: Date | { toDate: () => Date } | string): string => {
    if (!date) return 'N/A';
    const d = typeof date === 'object' && 'toDate' in date ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date | { toDate: () => Date } | string): string => {
    if (!date) return '';
    const d = typeof date === 'object' && 'toDate' in date ? date.toDate() : new Date(date);
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateTransactionTotal = (transaction: Transaction): number => {
    return transaction.transactions?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No transactions found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date & Time
            </th>
            {showCustomer && (
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Items
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Total
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <>
              <tr 
                key={transaction.id}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleRow(transaction.id)}
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {formatDate(transaction.date)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatTime(transaction.createdAt)}
                  </div>
                </td>
                
                {showCustomer && (
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900">
                      {transaction.customerName || `Customer ${transaction.customerId?.substring(0, 8)}`}
                    </div>
                    {transaction.customerHouseNo && (
                      <div className="text-xs text-gray-500">
                        {transaction.customerHouseNo} • {transaction.customerBlock}
                      </div>
                    )}
                  </td>
                )}
                
                <td className="px-4 py-3">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm text-gray-900">
                        {transaction.transactions?.length || 0} items
                      </div>
                      <div className="text-xs text-gray-500">
                        Click to {expandedRows.includes(transaction.id) ? 'collapse' : 'expand'}
                      </div>
                    </div>
                    <div className="ml-2">
                      <svg
                        className={`h-5 w-5 text-gray-400 transform transition-transform ${
                          expandedRows.includes(transaction.id) ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </td>
                
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm font-bold text-green-600">
                    Rs. {calculateTransactionTotal(transaction).toFixed(2)}
                  </div>
                </td>
                
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTransaction(transaction.id);
                    }}
                    disabled={deletingId === transaction.id}
                    className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                  >
                    {deletingId === transaction.id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
              
              {expandedRows.includes(transaction.id) && (
                <tr className="bg-blue-50">
                  <td colSpan={showCustomer ? 5 : 4} className="px-4 py-3">
                    <div className="space-y-2">
                      {transaction.transactions?.map((item, index) => (
                        <div 
                          key={index} 
                          className="flex justify-between items-center bg-white p-3 rounded-lg border"
                        >
                          <div>
                            <div className="font-medium">{item.itemName}</div>
                            <div className="text-sm text-gray-600">
                              {item.itemType === 'weight' 
                                ? `${item.quantity} kg @ Rs.${item.pricePerUnit}/kg`
                                : `${item.quantity} units @ Rs.${item.pricePerUnit}/unit`
                              }
                            </div>
                          </div>
                          <div className="font-bold text-blue-600">
                            Rs. {item.amount?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                      ))}
                      
                      <div className="flex justify-between items-center pt-3 border-t">
                        <div className="font-bold">Transaction Total</div>
                        <div className="font-bold text-xl text-green-600">
                          Rs. {calculateTransactionTotal(transaction).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}