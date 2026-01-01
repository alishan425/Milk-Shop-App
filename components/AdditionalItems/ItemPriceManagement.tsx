// // components/AdditionalItems/ItemPriceManagement.tsx
// import { useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// interface Item {
//   id: string;
//   name: string;
//   type: 'weight' | 'unit';
//   pricePerUnit: number;
//   unit: string;
// }

// interface ItemPriceManagementProps {
//   items: Item[];
//   refresh: () => void;
// }

// export default function ItemPriceManagement({ items, refresh }: ItemPriceManagementProps) {
//   const [newItem, setNewItem] = useState({
//     name: '',
//     type: 'weight' as 'weight' | 'unit',
//     pricePerUnit: '',
//     unit: 'kg'
//   });
  
//   const [editingItem, setEditingItem] = useState<string | null>(null);
//   const [isAdding, setIsAdding] = useState(false);

//   const handleAddItem = async () => {
//     if (!newItem.name || !newItem.pricePerUnit) {
//       toast.error('Please fill all fields');
//       return;
//     }

//     setIsAdding(true);
//     try {
//       await axios.post('/api/additional-items/items', {
//         name: newItem.name,
//         type: newItem.type,
//         pricePerUnit: parseFloat(newItem.pricePerUnit),
//         unit: newItem.type === 'weight' ? 'kg' : newItem.unit
//       });
      
//       toast.success('Item added successfully');
//       setNewItem({ name: '', type: 'weight', pricePerUnit: '', unit: 'kg' });
//       refresh();
//     } catch (error) {
//       toast.error('Failed to add item');
//     } finally {
//       setIsAdding(false);
//     }
//   };

//   // FIXED: Now includes name and type fields
//   const handleUpdatePrice = async (item: Item, newPrice: number) => {
//     try {
//       await axios.put('/api/additional-items/items', {
//         id: item.id,
//         name: item.name,  // Added name
//         type: item.type,  // Added type
//         pricePerUnit: newPrice
//       });
//       toast.success('Price updated successfully');
//       refresh();
//     } catch (error: any) {
//       console.error('Update error:', error);
//       const errorMsg = error.response?.data?.error || 'Failed to update price';
//       toast.error(errorMsg);
//     }
//   };

//   const handleDeleteItem = async (itemId: string) => {
//     if (window.confirm('Are you sure you want to delete this item?')) {
//       try {
//         await axios.delete('/api/additional-items/items', { data: { id: itemId } });
//         toast.success('Item deleted successfully');
//         refresh();
//       } catch (error) {
//         toast.error('Failed to delete item');
//       }
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <h2 className="text-2xl font-bold text-gray-800">Manage Items & Prices</h2>
      
//       {/* Add New Item Form */}
//       <div className="bg-gray-50 p-6 rounded-lg">
//         <h3 className="text-lg font-semibold mb-4">Add New Item</h3>
        
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <div>
//             <input
//               type="text"
//               value={newItem.name}
//               onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//               placeholder="Item name (e.g., Malai)"
//             />
//           </div>
          
//           <div>
//             <select
//               value={newItem.type}
//               onChange={(e) => setNewItem({ 
//                 ...newItem, 
//                 type: e.target.value as 'weight' | 'unit',
//                 unit: e.target.value === 'weight' ? 'kg' : 'unit'
//               })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//             >
//               <option value="weight">Weight-based (per kg)</option>
//               <option value="unit">Unit-based (per bottle/pack)</option>
//             </select>
//           </div>
          
//           <div>
//             <input
//               type="number"
//               step="0.01"
//               value={newItem.pricePerUnit}
//               onChange={(e) => setNewItem({ ...newItem, pricePerUnit: e.target.value })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//               placeholder={`Price per ${newItem.type === 'weight' ? 'kg' : 'unit'}`}
//             />
//           </div>
          
//           {newItem.type === 'unit' && (
//             <div>
//               <input
//                 type="text"
//                 value={newItem.unit}
//                 onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg"
//                 placeholder="Unit (e.g., bottle, pack)"
//               />
//             </div>
//           )}
//         </div>
        
//         <div className="mt-4">
//           <button
//             onClick={handleAddItem}
//             disabled={isAdding}
//             className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
//           >
//             {isAdding ? 'Adding...' : 'Add Item'}
//           </button>
//         </div>
//       </div>

//       {/* Items List */}
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item Name</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price per Unit</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Unit</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {items.map((item) => (
//               <tr key={item.id}>
//                 <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
//                 <td className="px-4 py-3 text-sm text-gray-700">
//                   <span className={`px-2 py-1 rounded-full text-xs ${
//                     item.type === 'weight' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
//                   }`}>
//                     {item.type === 'weight' ? 'Weight-based' : 'Unit-based'}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3">
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm">Rs.</span>
//                     {editingItem === item.id ? (
//                       <input
//                         type="number"
//                         step="0.01"
//                         defaultValue={item.pricePerUnit}
//                         onBlur={(e) => {
//                           const newPrice = parseFloat(e.target.value);
//                           if (!isNaN(newPrice) && newPrice >= 0) {
//                             handleUpdatePrice(item, newPrice);
//                           } else {
//                             toast.error('Please enter a valid price');
//                           }
//                           setEditingItem(null);
//                         }}
//                         onKeyDown={(e) => {
//                           if (e.key === 'Enter') {
//                             e.currentTarget.blur();
//                           } else if (e.key === 'Escape') {
//                             setEditingItem(null);
//                           }
//                         }}
//                         className="w-24 p-2 border border-gray-300 rounded"
//                         autoFocus
//                       />
//                     ) : (
//                       <span 
//                         className="cursor-pointer hover:text-blue-600"
//                         onClick={() => setEditingItem(item.id)}
//                       >
//                         {item.pricePerUnit.toFixed(2)}
//                       </span>
//                     )}
//                   </div>
//                 </td>
//                 <td className="px-4 py-3 text-sm text-gray-700">{item.unit}</td>
//                 <td className="px-4 py-3">
//                   <button
//                     onClick={() => handleDeleteItem(item.id)}
//                     className="text-red-600 hover:text-red-800 text-sm"
//                   >
//                     Delete
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }



//=============================================================================================================



// // components/AdditionalItems/ItemPriceManagement.tsx
// import { useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// interface Item {
//   id: string;
//   name: string;
//   type: 'weight' | 'unit';
//   pricePerUnit: number;
//   unit: string;
// }

// interface ItemPriceManagementProps {
//   items: Item[];
//   refresh: () => void;
// }

// export default function ItemPriceManagement({ items, refresh }: ItemPriceManagementProps) {
//   const [newItem, setNewItem] = useState({
//     name: '',
//     type: 'weight' as 'weight' | 'unit',
//     pricePerUnit: '',
//     unit: 'kg'
//   });
  
//   const [editingItem, setEditingItem] = useState<string | null>(null);
//   const [isAdding, setIsAdding] = useState(false);

//   const handleAddItem = async () => {
//     if (!newItem.name || !newItem.pricePerUnit) {
//       toast.error('Please fill all fields');
//       return;
//     }

//     setIsAdding(true);
//     try {
//       await axios.post('/api/additional-items/items', {
//         name: newItem.name,
//         type: newItem.type,
//         pricePerUnit: parseFloat(newItem.pricePerUnit),
//         unit: newItem.type === 'weight' ? 'kg' : newItem.unit
//       });
      
//       toast.success('Item added successfully');
//       setNewItem({ name: '', type: 'weight', pricePerUnit: '', unit: 'kg' });
//       refresh();
//     } catch (error) {
//       toast.error('Failed to add item');
//     } finally {
//       setIsAdding(false);
//     }
//   };

//   // FIXED: Now includes name and type fields
//   const handleUpdatePrice = async (item: Item, newPrice: number) => {
//     try {
//       await axios.put('/api/additional-items/items', {
//         id: item.id,
//         name: item.name,  // Added name
//         type: item.type,  // Added type
//         pricePerUnit: newPrice
//       });
//       toast.success('Price updated successfully');
//       refresh();
//     } catch (error: any) {
//       console.error('Update error:', error);
//       const errorMsg = error.response?.data?.error || 'Failed to update price';
//       toast.error(errorMsg);
//     }
//   };

//   const handleDeleteItem = async (itemId: string) => {
//     if (window.confirm('Are you sure you want to delete this item? If it\'s used in transactions, it will be marked as inactive instead.')) {
//       try {
//         const response = await axios.delete('/api/additional-items/items', { 
//           data: { id: itemId, permanent: false } // Use soft delete
//         });
        
//         if (response.data.itemUsedInTransactions) {
//           toast.warning(response.data.message || 'Item marked as inactive (used in transactions)');
//         } else {
//           toast.success(response.data.message || 'Item deleted successfully');
//         }
//         refresh();
//       } catch (error: any) {
//         console.error('Delete error:', error);
//         const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to delete item';
//         toast.error(errorMsg);
//       }
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <h2 className="text-2xl font-bold text-gray-800">Manage Items & Prices</h2>
      
//       {/* Add New Item Form */}
//       <div className="bg-gray-50 p-6 rounded-lg">
//         <h3 className="text-lg font-semibold mb-4">Add New Item</h3>
        
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <div>
//             <input
//               type="text"
//               value={newItem.name}
//               onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//               placeholder="Item name (e.g., Malai)"
//             />
//           </div>
          
//           <div>
//             <select
//               value={newItem.type}
//               onChange={(e) => setNewItem({ 
//                 ...newItem, 
//                 type: e.target.value as 'weight' | 'unit',
//                 unit: e.target.value === 'weight' ? 'kg' : 'unit'
//               })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//             >
//               <option value="weight">Weight-based (per kg)</option>
//               <option value="unit">Unit-based (per bottle/pack)</option>
//             </select>
//           </div>
          
//           <div>
//             <input
//               type="number"
//               step="0.01"
//               value={newItem.pricePerUnit}
//               onChange={(e) => setNewItem({ ...newItem, pricePerUnit: e.target.value })}
//               className="w-full p-3 border border-gray-300 rounded-lg"
//               placeholder={`Price per ${newItem.type === 'weight' ? 'kg' : 'unit'}`}
//             />
//           </div>
          
//           {newItem.type === 'unit' && (
//             <div>
//               <input
//                 type="text"
//                 value={newItem.unit}
//                 onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
//                 className="w-full p-3 border border-gray-300 rounded-lg"
//                 placeholder="Unit (e.g., bottle, pack)"
//               />
//             </div>
//           )}
//         </div>
        
//         <div className="mt-4">
//           <button
//             onClick={handleAddItem}
//             disabled={isAdding}
//             className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
//           >
//             {isAdding ? 'Adding...' : 'Add Item'}
//           </button>
//         </div>
//       </div>

//       {/* Items List */}
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item Name</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price per Unit</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Unit</th>
//               <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {items.map((item) => (
//               <tr key={item.id}>
//                 <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
//                 <td className="px-4 py-3 text-sm text-gray-700">
//                   <span className={`px-2 py-1 rounded-full text-xs ${
//                     item.type === 'weight' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
//                   }`}>
//                     {item.type === 'weight' ? 'Weight-based' : 'Unit-based'}
//                   </span>
//                 </td>
//                 <td className="px-4 py-3">
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm">Rs.</span>
//                     {editingItem === item.id ? (
//                       <input
//                         type="number"
//                         step="0.01"
//                         defaultValue={item.pricePerUnit}
//                         onBlur={(e) => {
//                           const newPrice = parseFloat(e.target.value);
//                           if (!isNaN(newPrice) && newPrice >= 0) {
//                             handleUpdatePrice(item, newPrice);
//                           } else {
//                             toast.error('Please enter a valid price');
//                           }
//                           setEditingItem(null);
//                         }}
//                         onKeyDown={(e) => {
//                           if (e.key === 'Enter') {
//                             e.currentTarget.blur();
//                           } else if (e.key === 'Escape') {
//                             setEditingItem(null);
//                           }
//                         }}
//                         className="w-24 p-2 border border-gray-300 rounded"
//                         autoFocus
//                       />
//                     ) : (
//                       <span 
//                         className="cursor-pointer hover:text-blue-600"
//                         onClick={() => setEditingItem(item.id)}
//                       >
//                         {item.pricePerUnit.toFixed(2)}
//                       </span>
//                     )}
//                   </div>
//                 </td>
//                 <td className="px-4 py-3 text-sm text-gray-700">{item.unit}</td>
//                 <td className="px-4 py-3">
//                   <button
//                     onClick={() => handleDeleteItem(item.id)}
//                     className="text-red-600 hover:text-red-800 text-sm"
//                   >
//                     Delete
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }



//=============================================================================================================



// components/AdditionalItems/ItemPriceManagement.tsx
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Item {
  id: string;
  name: string;
  type: 'weight' | 'unit';
  pricePerUnit: number;
  unit: string;
}

interface ItemPriceManagementProps {
  items: Item[];
  refresh: () => void;
}

export default function ItemPriceManagement({ items, refresh }: ItemPriceManagementProps) {
  const [newItem, setNewItem] = useState({
    name: '',
    type: 'weight' as 'weight' | 'unit',
    pricePerUnit: '',
    unit: 'kg'
  });
  
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.pricePerUnit) {
      toast.error('Please fill all fields');
      return;
    }

    setIsAdding(true);
    try {
      await axios.post('/api/additional-items/items', {
        name: newItem.name,
        type: newItem.type,
        pricePerUnit: parseFloat(newItem.pricePerUnit),
        unit: newItem.type === 'weight' ? 'kg' : newItem.unit
      });
      
      toast.success('Item added successfully');
      setNewItem({ name: '', type: 'weight', pricePerUnit: '', unit: 'kg' });
      refresh();
    } catch (error) {
      toast.error('Failed to add item');
    } finally {
      setIsAdding(false);
    }
  };

  // FIXED: Now includes name and type fields
  const handleUpdatePrice = async (item: Item, newPrice: number) => {
    try {
      await axios.put('/api/additional-items/items', {
        id: item.id,
        name: item.name,  // Added name
        type: item.type,  // Added type
        pricePerUnit: newPrice
      });
      toast.success('Price updated successfully');
      refresh();
    } catch (error: any) {
      console.error('Update error:', error);
      const errorMsg = error.response?.data?.error || 'Failed to update price';
      toast.error(errorMsg);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm('Are you sure you want to delete this item? If it\'s used in transactions, it will be marked as inactive instead.')) {
      try {
        console.log('Attempting to delete item:', itemId);
        
        const response = await axios.delete('/api/additional-items/items', { 
          data: { id: itemId, permanent: false } // Use soft delete
        });
        
        console.log('Delete response:', response.data);
        
        if (response.data.itemUsedInTransactions) {
          toast.warning(response.data.message || 'Item marked as inactive (used in transactions)');
        } else {
          toast.success(response.data.message || 'Item deleted successfully');
        }
        refresh();
      } catch (error: any) {
        console.error('=== DELETE ERROR ===');
        console.error('Full error:', error);
        console.error('Response data:', error.response?.data);
        console.error('Response status:', error.response?.status);
        console.error('Error message:', error.message);
        
        const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to delete item';
        const errorDetails = error.response?.data?.code ? ` (Code: ${error.response.data.code})` : '';
        
        toast.error(errorMsg + errorDetails);
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Manage Items & Prices</h2>
      
      {/* Add New Item Form */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Add New Item</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg"
              placeholder="Item name (e.g., Malai)"
            />
          </div>
          
          <div>
            <select
              value={newItem.type}
              onChange={(e) => setNewItem({ 
                ...newItem, 
                type: e.target.value as 'weight' | 'unit',
                unit: e.target.value === 'weight' ? 'kg' : 'unit'
              })}
              className="w-full p-3 border border-gray-300 rounded-lg"
            >
              <option value="weight">Weight-based (per kg)</option>
              <option value="unit">Unit-based (per bottle/pack)</option>
            </select>
          </div>
          
          <div>
            <input
              type="number"
              step="0.01"
              value={newItem.pricePerUnit}
              onChange={(e) => setNewItem({ ...newItem, pricePerUnit: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg"
              placeholder={`Price per ${newItem.type === 'weight' ? 'kg' : 'unit'}`}
            />
          </div>
          
          {newItem.type === 'unit' && (
            <div>
              <input
                type="text"
                value={newItem.unit}
                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg"
                placeholder="Unit (e.g., bottle, pack)"
              />
            </div>
          )}
        </div>
        
        <div className="mt-4">
          <button
            onClick={handleAddItem}
            disabled={isAdding}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          >
            {isAdding ? 'Adding...' : 'Add Item'}
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price per Unit</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Unit</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    item.type === 'weight' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {item.type === 'weight' ? 'Weight-based' : 'Unit-based'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Rs.</span>
                    {editingItem === item.id ? (
                      <input
                        type="number"
                        step="0.01"
                        defaultValue={item.pricePerUnit}
                        onBlur={(e) => {
                          const newPrice = parseFloat(e.target.value);
                          if (!isNaN(newPrice) && newPrice >= 0) {
                            handleUpdatePrice(item, newPrice);
                          } else {
                            toast.error('Please enter a valid price');
                          }
                          setEditingItem(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.currentTarget.blur();
                          } else if (e.key === 'Escape') {
                            setEditingItem(null);
                          }
                        }}
                        className="w-24 p-2 border border-gray-300 rounded"
                        autoFocus
                      />
                    ) : (
                      <span 
                        className="cursor-pointer hover:text-blue-600"
                        onClick={() => setEditingItem(item.id)}
                      >
                        {item.pricePerUnit.toFixed(2)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">{item.unit}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}