// import { useState, useMemo } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';

// export default function TransactionEntryForm({ customers, items }) {
//   const [formData, setFormData] = useState({
//     customerId: '',
//     date: new Date(),
//     transactions: []
//   });
  
//   const [customerSearch, setCustomerSearch] = useState('');
//   const [showCustomerList, setShowCustomerList] = useState(false);
//   const [entryMode, setEntryMode] = useState<'weight' | 'amount'>('weight');
  
//   const [currentItem, setCurrentItem] = useState({
//     itemId: '',
//     inputValue: '', // This will hold either weight or amount
//   });
  
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // Search Logic
//   const filteredCustomers = useMemo(() => {
//     if (!customerSearch) return [];
//     return customers.filter(c => 
//       c.houseNo?.toLowerCase().includes(customerSearch.toLowerCase()) ||
//       c.name?.toLowerCase().includes(customerSearch.toLowerCase())
//     ).slice(0, 5);
//   }, [customerSearch, customers]);

//   const handleAddItem = () => {
//     const item = items.find(i => i.id === currentItem.itemId);
//     if (!item || !currentItem.inputValue) {
//       toast.error('Please select item and enter quantity/amount');
//       return;
//     }

//     let qty = 0;
//     let amt = 0;
//     const val = parseFloat(currentItem.inputValue);

//     if (item.unit === 'bottle') {
//       qty = val; // Bottles are always whole numbers/units
//       amt = val * item.pricePerUnit;
//     } else if (entryMode === 'weight') {
//       qty = val;
//       amt = val * item.pricePerUnit;
//     } else {
//       amt = val;
//       qty = val / item.pricePerUnit;
//     }

//     const transaction = {
//       itemId: item.id,
//       itemName: item.name,
//       itemType: item.type,
//       quantity: qty,
//       amount: amt,
//       pricePerUnit: item.pricePerUnit
//     };

//     setFormData(prev => ({ ...prev, transactions: [...prev.transactions, transaction] }));
//     setCurrentItem({ itemId: '', inputValue: '' });
//   };

//   const handleSubmit = async () => {
//     if (!formData.customerId || formData.transactions.length === 0) {
//       toast.error('Select customer and add items');
//       return;
//     }
//     setIsSubmitting(true);
//     try {
//       await axios.post('/api/additional-items/transactions', {
//         customerId: formData.customerId,
//         date: formData.date.toISOString().split('T')[0],
//         transactions: formData.transactions
//       });
//       toast.success('Transaction saved!');
//       setFormData({ customerId: '', date: new Date(), transactions: [] });
//       setCustomerSearch('');
//     } catch (error) {
//       toast.error('Failed to save');
//     } finally { setIsSubmitting(false); }
//   };

//   const selectedItemData = items.find(i => i.id === currentItem.itemId);

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Searchable Customer Input */}
//         <div className="relative">
//           <label className="block text-sm font-bold text-gray-900 mb-2">Search Customer (House No / Name)</label>
//           <input
//             type="text"
//             value={customerSearch}
//             onChange={(e) => {
//               setCustomerSearch(e.target.value);
//               setShowCustomerList(true);
//             }}
//             placeholder="Type House No (e.g. 124)..."
//             className="w-full p-3 border border-gray-400 rounded-lg text-gray-900 font-medium"
//           />
//           {showCustomerList && filteredCustomers.length > 0 && (
//             <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-b-lg shadow-xl">
//               {filteredCustomers.map(c => (
//                 <div 
//                   key={c.id}
//                   onClick={() => {
//                     setFormData({...formData, customerId: c.id});
//                     setCustomerSearch(`${c.houseNo} - ${c.name}`);
//                     setShowCustomerList(false);
//                   }}
//                   className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0 text-gray-900"
//                 >
//                   <span className="font-bold">{c.houseNo}</span> - {c.name} ({c.block})
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         <div>
//           <label className="block text-sm font-bold text-gray-900 mb-2">Transaction Date</label>
//           <DatePicker
//             selected={formData.date}
//             onChange={(date) => setFormData({ ...formData, date })}
//             className="w-full p-3 border border-gray-400 rounded-lg text-gray-900"
//             dateFormat="dd/MM/yyyy"
//           />
//         </div>
//       </div>

//       <div className="bg-gray-100 p-4 rounded-xl border border-gray-300">
//         <h3 className="font-bold text-gray-900 mb-4">Add Item</h3>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//           <select
//             value={currentItem.itemId}
//             onChange={(e) => setCurrentItem({ ...currentItem, itemId: e.target.value, inputValue: '' })}
//             className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
//           >
//             <option value="">Select Item</option>
//             {items.map(i => <option key={i.id} value={i.id}>{i.name} (Rs.{i.pricePerUnit}/{i.unit})</option>)}
//           </select>

//           {selectedItemData && (
//             <>
//               {selectedItemData.unit === 'kg' ? (
//                 <div className="flex flex-col gap-2">
//                   <div className="flex border border-gray-400 rounded-lg overflow-hidden">
//                     <button 
//                       onClick={() => setEntryMode('weight')}
//                       className={`flex-1 p-2 font-bold ${entryMode === 'weight' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
//                     >Weight (kg)</button>
//                     <button 
//                       onClick={() => setEntryMode('amount')}
//                       className={`flex-1 p-2 font-bold ${entryMode === 'amount' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
//                     >Amount (Rs.)</button>
//                   </div>
//                   <input
//                     type="number"
//                     value={currentItem.inputValue}
//                     onChange={(e) => setCurrentItem({ ...currentItem, inputValue: e.target.value })}
//                     placeholder={entryMode === 'weight' ? "Enter kg (e.g. 0.5)" : "Enter amount (e.g. 500)"}
//                     className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
//                   />
//                 </div>
//               ) : (
//                 <input
//                   type="number"
//                   value={currentItem.inputValue}
//                   onChange={(e) => setCurrentItem({ ...currentItem, inputValue: e.target.value })}
//                   placeholder="Number of Bottles"
//                   className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
//                 />
//               )}
//               <button onClick={handleAddItem} className="bg-green-600 text-white font-bold py-3 rounded-lg">Add to List</button>
//             </>
//           )}
//         </div>

//         {/* List of items added */}
//         {formData.transactions.length > 0 && (
//           <div className="mt-4 space-y-2">
//             {formData.transactions.map((t, i) => (
//               <div key={i} className="flex justify-between bg-white p-3 rounded border border-gray-300 text-gray-900 font-medium">
//                 <span>{t.itemName} - {t.quantity.toFixed(2)} {t.itemType === 'weight' ? 'kg' : 'bottle'}</span>
//                 <span className="font-bold">Rs. {t.amount.toFixed(2)}</span>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       <button
//         onClick={handleSubmit}
//         disabled={isSubmitting}
//         className="w-full bg-blue-700 text-white font-bold py-4 rounded-xl text-lg shadow-lg"
//       >
//         {isSubmitting ? 'Saving...' : 'Save Complete Transaction'}
//       </button>
//     </div>
//   );
// }












import { useState, useMemo, ChangeEvent } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Define interfaces
interface Customer {
  id: string;
  name: string;
  houseNo: string;
  block: string;
}

interface Item {
  id: string;
  name: string;
  type: 'weight' | 'unit';
  pricePerUnit: number;
  unit: 'kg' | 'bottle';
}

interface TransactionItem {
  itemId: string;
  itemName: string;
  itemType: 'weight' | 'unit';
  quantity: number;
  amount: number;
  pricePerUnit: number;
}

interface FormData {
  customerId: string;
  date: Date;
  transactions: TransactionItem[];
}

interface CurrentItem {
  itemId: string;
  inputValue: string;
}

interface TransactionEntryFormProps {
  customers: Customer[];
  items: Item[];
}

export default function TransactionEntryForm({ customers, items }: TransactionEntryFormProps) {
  const [formData, setFormData] = useState<FormData>({
    customerId: '',
    date: new Date(),
    transactions: []
  });
  
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerList, setShowCustomerList] = useState(false);
  const [entryMode, setEntryMode] = useState<'weight' | 'amount'>('weight');
  
  const [currentItem, setCurrentItem] = useState<CurrentItem>({
    itemId: '',
    inputValue: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search Logic
  const filteredCustomers = useMemo(() => {
    if (!customerSearch) return [];
    return customers.filter(c => 
      c.houseNo?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.name?.toLowerCase().includes(customerSearch.toLowerCase())
    ).slice(0, 5);
  }, [customerSearch, customers]);

  const handleAddItem = () => {
    const item = items.find(i => i.id === currentItem.itemId);
    if (!item || !currentItem.inputValue) {
      toast.error('Please select item and enter quantity/amount');
      return;
    }

    let qty = 0;
    let amt = 0;
    const val = parseFloat(currentItem.inputValue);

    if (item.unit === 'bottle') {
      qty = val; // Bottles are always whole numbers/units
      amt = val * item.pricePerUnit;
    } else if (entryMode === 'weight') {
      qty = val;
      amt = val * item.pricePerUnit;
    } else {
      amt = val;
      qty = val / item.pricePerUnit;
    }

    const transaction: TransactionItem = {
      itemId: item.id,
      itemName: item.name,
      itemType: item.type,
      quantity: qty,
      amount: amt,
      pricePerUnit: item.pricePerUnit
    };

    setFormData(prev => ({ 
      ...prev, 
      transactions: [...prev.transactions, transaction] 
    }));
    setCurrentItem({ itemId: '', inputValue: '' });
  };

  const handleSubmit = async () => {
    if (!formData.customerId || formData.transactions.length === 0) {
      toast.error('Select customer and add items');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await axios.post('/api/additional-items/transactions', {
        customerId: formData.customerId,
        date: formData.date.toISOString().split('T')[0],
        transactions: formData.transactions
      });
      toast.success('Transaction saved!');
      setFormData({ 
        customerId: '', 
        date: new Date(), 
        transactions: [] 
      });
      setCustomerSearch('');
    } catch (error) {
      toast.error('Failed to save');
    } finally { 
      setIsSubmitting(false); 
    }
  };

  const selectedItemData = items.find(i => i.id === currentItem.itemId);

  const handleCustomerSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCustomerSearch(e.target.value);
    setShowCustomerList(true);
  };

  const handleCustomerSelect = (customer: Customer) => {
    setFormData(prev => ({ ...prev, customerId: customer.id }));
    setCustomerSearch(`${customer.houseNo} - ${customer.name}`);
    setShowCustomerList(false);
  };

  const handleItemSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    setCurrentItem({ 
      ...currentItem, 
      itemId: e.target.value, 
      inputValue: '' 
    });
  };

  const handleInputValueChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCurrentItem({ 
      ...currentItem, 
      inputValue: e.target.value 
    });
  };

  const handleDateChange = (date: Date | null) => {
    if (date) {
      setFormData(prev => ({ ...prev, date }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Searchable Customer Input */}
        <div className="relative">
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Search Customer (House No / Name)
          </label>
          <input
            type="text"
            value={customerSearch}
            onChange={handleCustomerSearchChange}
            placeholder="Type House No (e.g. 124)..."
            className="w-full p-3 border border-gray-400 rounded-lg text-gray-900 font-medium"
          />
          {showCustomerList && filteredCustomers.length > 0 && (
            <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-b-lg shadow-xl">
              {filteredCustomers.map(c => (
                <div 
                  key={c.id}
                  onClick={() => handleCustomerSelect(c)}
                  className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0 text-gray-900"
                >
                  <span className="font-bold">{c.houseNo}</span> - {c.name} ({c.block})
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Transaction Date
          </label>
          <DatePicker
            selected={formData.date}
            onChange={handleDateChange}
            className="w-full p-3 border border-gray-400 rounded-lg text-gray-900"
            dateFormat="dd/MM/yyyy"
          />
        </div>
      </div>

      <div className="bg-gray-100 p-4 rounded-xl border border-gray-300">
        <h3 className="font-bold text-gray-900 mb-4">Add Item</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={currentItem.itemId}
            onChange={handleItemSelect}
            className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
          >
            <option value="">Select Item</option>
            {items.map(i => (
              <option key={i.id} value={i.id}>
                {i.name} (Rs.{i.pricePerUnit}/{i.unit})
              </option>
            ))}
          </select>

          {selectedItemData && (
            <>
              {selectedItemData.unit === 'kg' ? (
                <div className="flex flex-col gap-2">
                  <div className="flex border border-gray-400 rounded-lg overflow-hidden">
                    <button 
                      onClick={() => setEntryMode('weight')}
                      className={`flex-1 p-2 font-bold ${
                        entryMode === 'weight' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                      }`}
                    >
                      Weight (kg)
                    </button>
                    <button 
                      onClick={() => setEntryMode('amount')}
                      className={`flex-1 p-2 font-bold ${
                        entryMode === 'amount' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                      }`}
                    >
                      Amount (Rs.)
                    </button>
                  </div>
                  <input
                    type="number"
                    value={currentItem.inputValue}
                    onChange={handleInputValueChange}
                    placeholder={
                      entryMode === 'weight' 
                        ? "Enter kg (e.g. 0.5)" 
                        : "Enter amount (e.g. 500)"
                    }
                    className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
                    step="any"
                  />
                </div>
              ) : (
                <input
                  type="number"
                  value={currentItem.inputValue}
                  onChange={handleInputValueChange}
                  placeholder="Number of Bottles"
                  className="p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
                  min="0"
                  step="1"
                />
              )}
              <button 
                onClick={handleAddItem} 
                className="bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                Add to List
              </button>
            </>
          )}
        </div>

        {/* List of items added */}
        {formData.transactions.length > 0 && (
          <div className="mt-4 space-y-2">
            {formData.transactions.map((t, i) => (
              <div 
                key={i} 
                className="flex justify-between bg-white p-3 rounded border border-gray-300 text-gray-900 font-medium"
              >
                <span>
                  {t.itemName} - {t.quantity.toFixed(2)} {t.itemType === 'weight' ? 'kg' : 'bottle'}
                </span>
                <span className="font-bold">Rs. {t.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-blue-700 text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:bg-blue-800 disabled:bg-gray-400 transition-colors"
      >
        {isSubmitting ? 'Saving...' : 'Save Complete Transaction'}
      </button>
    </div>
  );
}