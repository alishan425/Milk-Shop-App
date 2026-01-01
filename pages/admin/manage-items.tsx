// import { useState, useEffect } from 'react';
// import ProtectedRoute from '../../components/Auth/ProtectedRoute';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// type Item = {
//   id: string;
//   name: string;
//   type: 'weight' | 'unit';
//   unit: string;
//   pricePerUnit: number;
// };

// export default function ManageItemsPage() {
//   const [items, setItems] = useState<Item[]>([]);
//   const [loading, setLoading] = useState(true);

//   // add item state
//   const [isAdding, setIsAdding] = useState(false);
//   const [newItem, setNewItem] = useState({
//     name: '',
//     type: 'weight' as 'weight' | 'unit',
//     pricePerUnit: ''
//   });

//   // edit item state
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [editData, setEditData] = useState({
//     name: '',
//     pricePerUnit: ''
//   });

//   useEffect(() => {
//     fetchItems();
//   }, []);

//   const fetchItems = async () => {
//     try {
//       const res = await axios.get('/api/additional-items/items');
//       setItems(res.data);
//     } catch {
//       toast.error('Failed to load items');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleAddItem = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if(!newItem.name || !newItem.pricePerUnit) return toast.error("Fill all fields");
    
//     setIsAdding(true);
//     try {
//       await axios.post('/api/additional-items/items', {
//         name: newItem.name,
//         type: newItem.type,
//         pricePerUnit: parseFloat(newItem.pricePerUnit),
//         unit: newItem.type === 'weight' ? 'kg' : 'bottle',
//         _serverRequest: true
//       });
//       toast.success('Item added');
//       setNewItem({ name: '', type: 'weight', pricePerUnit: '' });
//       fetchItems();
//     } catch {
//       toast.error('Add failed');
//     } finally {
//       setIsAdding(false);
//     }
//   };

//   const handleUpdateItem = async (id: string) => {
//     try {
//       // Note: Make sure your API updates both name and price
//       await axios.put('/api/additional-items/items', {
//         id,
//         name: editData.name,
//         pricePerUnit: parseFloat(editData.pricePerUnit),
//         _serverRequest: true
//       });
//       toast.success('Item updated');
//       setEditingId(null);
//       fetchItems();
//     } catch {
//       toast.error('Update failed');
//     }
//   };

//   const handleDelete = async (id: string) => {
//     if (!confirm('Delete this item?')) return;
//     try {
//       await axios.delete('/api/additional-items/items', { data: { id } });
//       toast.success('Item deleted');
//       fetchItems();
//     } catch {
//       toast.error('Delete failed');
//     }
//   };

//   return (
//     <ProtectedRoute role="ADMIN">
//       <div className="min-h-screen p-6 pt-24 bg-gray-50">
//         <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

//           {/* ADD ITEM FORM */}
//           <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-300 h-fit sticky top-24">
//             <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-2">Add New Item</h2>

//             <form onSubmit={handleAddItem} className="space-y-4">
//               <div>
//                 <label className="block text-sm font-bold text-gray-900 mb-1">Item Name</label>
//                 <input
//                   required
//                   placeholder="e.g. Desi Ghee"
//                   className="w-full p-3 border border-gray-400 rounded-lg font-bold text-gray-900 focus:ring-2 focus:ring-blue-500"
//                   value={newItem.name}
//                   onChange={e => setNewItem({ ...newItem, name: e.target.value })}
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-bold text-gray-900 mb-1">Selling Unit</label>
//                 <div className="flex gap-2">
//                   <button
//                     type="button"
//                     onClick={() => setNewItem({ ...newItem, type: 'weight' })}
//                     className={`flex-1 p-3 rounded-lg font-bold border-2 transition-all ${
//                       newItem.type === 'weight'
//                         ? 'bg-blue-600 border-blue-700 text-white shadow-md'
//                         : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
//                     }`}
//                   >
//                     Per KG
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setNewItem({ ...newItem, type: 'unit' })}
//                     className={`flex-1 p-3 rounded-lg font-bold border-2 transition-all ${
//                       newItem.type === 'unit'
//                         ? 'bg-blue-600 border-blue-700 text-white shadow-md'
//                         : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
//                     }`}
//                   >
//                     Per Bottle
//                   </button>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-bold text-gray-900 mb-1">Price per {newItem.type === 'weight' ? 'kg' : 'bottle'}</label>
//                 <input
//                   required
//                   type="number"
//                   placeholder="0.00"
//                   className="w-full p-3 border border-gray-400 rounded-lg font-bold text-gray-900 focus:ring-2 focus:ring-blue-500"
//                   value={newItem.pricePerUnit}
//                   onChange={e => setNewItem({ ...newItem, pricePerUnit: e.target.value })}
//                 />
//               </div>

//               <button
//                 disabled={isAdding}
//                 className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg transition-colors mt-4"
//               >
//                 {isAdding ? 'Saving Item...' : 'Save Item to Catalog'}
//               </button>
//             </form>
//           </div>

//           {/* ITEM LIST TABLE */}
//           <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-300 overflow-hidden">
//             <div className="bg-gray-100 p-4 border-b border-gray-300">
//                 <h2 className="text-xl font-bold text-gray-900">Items Catalog ({items.length})</h2>
//             </div>
            
//             {loading ? (
//               <div className="p-10 text-center font-bold text-gray-600">Loading Catalog...</div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left">
//                   <thead className="bg-gray-50 font-bold text-gray-900 border-b-2 border-gray-300">
//                     <tr>
//                       <th className="p-4">Item Name</th>
//                       <th className="p-4">Price</th>
//                       <th className="p-4 text-center">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200">
//                     {items.map(item => (
//                       <tr key={item.id} className="hover:bg-blue-50 transition-colors">
//                         {editingId === item.id ? (
//                           <>
//                             <td className="p-4">
//                               <input
//                                 className="border-2 border-blue-400 p-2 w-full rounded font-bold text-gray-900"
//                                 value={editData.name}
//                                 onChange={e => setEditData({ ...editData, name: e.target.value })}
//                               />
//                             </td>
//                             <td className="p-4">
//                               <div className="flex items-center gap-1">
//                                 <span className="font-bold">Rs.</span>
//                                 <input
//                                   type="number"
//                                   className="border-2 border-blue-400 p-2 w-24 rounded font-bold text-gray-900"
//                                   value={editData.pricePerUnit}
//                                   onChange={e => setEditData({ ...editData, pricePerUnit: e.target.value })}
//                                 />
//                               </div>
//                             </td>
//                             <td className="p-4">
//                               <div className="flex gap-2 justify-center">
//                                 <button
//                                   onClick={() => handleUpdateItem(item.id)}
//                                   className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold shadow hover:bg-green-700"
//                                 >
//                                   Save
//                                 </button>
//                                 <button
//                                   onClick={() => setEditingId(null)}
//                                   className="bg-gray-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-600"
//                                 >
//                                   Cancel
//                                 </button>
//                               </div>
//                             </td>
//                           </>
//                         ) : (
//                           <>
//                             <td className="p-4 font-bold text-gray-900 text-lg">
//                               {item.name} <span className="text-sm font-medium text-gray-500 ml-1">({item.unit})</span>
//                             </td>
//                             <td className="p-4 font-extrabold text-blue-700 text-lg">
//                               Rs. {item.pricePerUnit.toFixed(2)}
//                             </td>
//                             <td className="p-4">
//                               <div className="flex gap-3 justify-center">
//                                 <button
//                                   className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold shadow-md transition-all flex items-center gap-1"
//                                   onClick={() => {
//   setEditingId(item.id);
//   setEditData({
//     name: item.name,
//     pricePerUnit: String(item.pricePerUnit)
//   });
// }}
//                                 >
//                                   <span>Update</span>
//                                 </button>
//                                 <button
//                                   className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold border border-red-200 transition-all"
//                                   onClick={() => handleDelete(item.id)}
//                                 >
//                                   Delete
//                                 </button>
//                               </div>
//                             </td>
//                           </>
//                         )}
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





import { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Item {
  id: string;
  name: string;
  type: 'weight' | 'unit';
  pricePerUnit: number;
  unit?: string;
  createdAt?: Date;
  updatedAt?: Date | null;
  isActive?: boolean;
}

interface NewItemState {
  name: string;
  type: 'weight' | 'unit';
  pricePerUnit: string;
}

interface EditDataState {
  name: string;
  pricePerUnit: string;
  type: 'weight' | 'unit';
}

export default function ManageItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // States for Adding
  const [newItem, setNewItem] = useState<NewItemState>({ 
    name: '', 
    type: 'weight', 
    pricePerUnit: '' 
  });
  
  // States for Editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<EditDataState>({ 
    name: '', 
    pricePerUnit: '',
    type: 'weight'
  });

  useEffect(() => { 
    fetchItems(); 
  }, []);

  const fetchItems = async (): Promise<void> => {
    try {
      setLoading(true);
      const res = await axios.get<Item[]>('/api/additional-items/items');
      setItems(res.data);
    } catch (error) { 
      console.error('Fetch items error:', error);
      toast.error('Failed to load items'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleUpdateItem = async (id: string): Promise<void> => {
    console.log("=== UPDATE FUNCTION CALLED ===");
    console.log("Item ID:", id);
    console.log("Edit Data State:", editData);
    
    // Enhanced validation
    if (!editData.name || !editData.name.trim()) {
      toast.error("Item name cannot be empty");
      return;
    }
    
    if (!editData.pricePerUnit || editData.pricePerUnit.trim() === '') {
      toast.error("Price cannot be empty");
      return;
    }
    
    const price = parseFloat(editData.pricePerUnit);
    if (isNaN(price) || price < 0) {
      toast.error("Please enter a valid price");
      return;
    }

    try {
      setIsUpdating(true);
      
      const payload = {
        id: id,
        name: editData.name.trim(),
        pricePerUnit: price,
        type: editData.type
      };

      console.log("FRONTEND PAYLOAD BEING SENT:", payload);

      const response = await axios.put('/api/additional-items/items', payload);
      
      toast.success(response.data.message || 'Item updated successfully');
      setEditingId(null);
      setEditData({ name: '', pricePerUnit: '', type: 'weight' });
      fetchItems();
    } catch (error: any) {
      console.error('Update error:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Update failed';
      toast.error(errorMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    // Validation
    if (!newItem.name.trim()) {
      toast.error("Item name is required");
      return;
    }
    
    if (!newItem.pricePerUnit || newItem.pricePerUnit.trim() === '') {
      toast.error("Price is required");
      return;
    }
    
    const price = parseFloat(newItem.pricePerUnit);
    if (isNaN(price) || price < 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setIsAdding(true);
    try {
      const payload = {
        ...newItem,
        pricePerUnit: price
      };

      const response = await axios.post('/api/additional-items/items', payload);
      
      toast.success(response.data.message || 'Item added successfully');
      setNewItem({ name: '', type: 'weight', pricePerUnit: '' });
      fetchItems();
    } catch (error: any) {
      console.error('Add error:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Failed to add item';
      toast.error(errorMsg);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteItem = async (id: string, name: string): Promise<void> => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      const response = await axios.delete('/api/additional-items/items', {
        data: { id: id }
      });
      
      toast.success(response.data.message || 'Item deleted successfully');
      fetchItems();
    } catch (error: any) {
      console.error('Delete error:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Failed to delete item';
      toast.error(errorMsg);
    }
  };

  const startEditing = (item: Item): void => {
    console.log("=== STARTING EDIT ===");
    console.log("Item being edited:", item);
    
    const newEditData: EditDataState = { 
      name: item.name || '', 
      pricePerUnit: item.pricePerUnit ? String(item.pricePerUnit) : '',
      type: item.type || 'weight'
    };
    
    console.log("Setting editData to:", newEditData);
    
    setEditingId(item.id);
    setEditData(newEditData);
  };

  const cancelEditing = (): void => {
    setEditingId(null);
    setEditData({ name: '', pricePerUnit: '', type: 'weight' });
  };

  return (
    <ProtectedRoute role="ADMIN">
      <div className="min-h-screen p-4 md:p-6 pt-20 md:pt-24 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            Manage Additional Items
          </h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ADD FORM */}
            <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg border border-gray-200 h-fit lg:sticky lg:top-24">
              <h2 className="text-xl font-bold mb-4 text-gray-900 border-b pb-2">
                Add New Item
              </h2>
              <form onSubmit={handleAddItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Item Name *
                  </label>
                  <input 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-900" 
                    placeholder="Enter item name"
                    value={newItem.name} 
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})} 
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pricing Type *
                  </label>
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => setNewItem({...newItem, type:'weight'})} 
                      className={`flex-1 p-3 rounded-lg font-bold border transition-colors ${
                        newItem.type === 'weight' 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Per KG
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setNewItem({...newItem, type:'unit'})} 
                      className={`flex-1 p-3 rounded-lg font-bold border transition-colors ${
                        newItem.type === 'unit' 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Per Unit
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (Rs) *
                  </label>
                  <input 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-900" 
                    placeholder="Enter price"
                    type="number" 
                    step="0.01"
                    min="0"
                    value={newItem.pricePerUnit} 
                    onChange={(e) => setNewItem({...newItem, pricePerUnit: e.target.value})} 
                    required
                  />
                </div>
                
                <button 
                  type="submit"
                  disabled={isAdding}
                  className={`w-full py-3 rounded-lg font-bold transition-colors ${
                    isAdding 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {isAdding ? 'Adding...' : 'Add New Item'}
                </button>
              </form>
            </div>

            {/* ITEMS TABLE */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold text-gray-900">
                  All Items ({items.length})
                </h2>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600">Loading items...</p>
                </div>
              ) : items.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-600">No items found. Add your first item!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="p-4 text-left font-bold text-gray-900">Item Name</th>
                        <th className="p-4 text-left font-bold text-gray-900">Price (Rs)</th>
                        <th className="p-4 text-left font-bold text-gray-900 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr 
                          key={item.id} 
                          className="border-b hover:bg-gray-50 transition-colors"
                        >
                          {editingId === item.id ? (
                            <>
                              <td className="p-4">
                                <input 
                                  className="w-full p-2 border-2 border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-300 font-medium text-gray-900" 
                                  value={editData.name} 
                                  onChange={(e) => {
                                    console.log("Name input changed to:", e.target.value);
                                    setEditData({ ...editData, name: e.target.value });
                                  }} 
                                  autoFocus
                                />
                              </td>
                              <td className="p-4">
                                <input 
                                  className="w-full p-2 border-2 border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-300 font-medium text-gray-900" 
                                  type="number" 
                                  step="0.01"
                                  min="0"
                                  value={editData.pricePerUnit} 
                                  onChange={(e) => {
                                    console.log("Price input changed to:", e.target.value);
                                    setEditData({ ...editData, pricePerUnit: e.target.value });
                                  }} 
                                />
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2 justify-center">
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      console.log("Save button clicked");
                                      handleUpdateItem(item.id);
                                    }}
                                    disabled={isUpdating}
                                    className={`px-4 py-2 rounded font-bold text-white transition-colors ${
                                      isUpdating 
                                        ? 'bg-green-400 cursor-not-allowed' 
                                        : 'bg-green-600 hover:bg-green-700'
                                    }`}
                                  >
                                    {isUpdating ? 'Saving...' : 'Save'}
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      cancelEditing();
                                    }}
                                    className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded font-bold transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="p-4">
                                <div className="font-bold text-gray-900 text-lg">
                                  {item.name}
                                  <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    {item.type === 'weight' ? 'per kg' : 'per unit'}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="font-bold text-blue-700 text-lg">
                                  Rs. {parseFloat(String(item.pricePerUnit)).toFixed(2)}
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2 justify-center">
                                  <button 
                                    type="button"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-sm"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      startEditing(item);
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    type="button"
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-sm"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleDeleteItem(item.id, item.name);
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}