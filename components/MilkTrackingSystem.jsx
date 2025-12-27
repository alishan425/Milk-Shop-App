import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const MilkTrackingSystem = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [shift, setShift] = useState('Morning');
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [selectedMilkType, setSelectedMilkType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [milkTypes, setMilkTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch blocks independently


  useEffect(() => {
  const fetchAllBlocks = async () => {
    try {
      const response = await axios.get('/api/customers/customer_for_bill', {
        params: { fetch: 'blocks' }
      });
      // Sort blocks alphabetically (case-insensitive)
      const sortedBlocks = response.data.sort((a, b) => 
        a.toLowerCase().localeCompare(b.toLowerCase())
      );
      setBlocks(sortedBlocks);
    } catch (error) {
      console.error('Error fetching blocks:', error);
    }
  };
  fetchAllBlocks();
}, []);

  // Fetch customers and attendance when filters change
  useEffect(() => {
    fetchCustomers();
    fetchAttendance();
  }, [selectedDate, shift, selectedBlock, selectedMilkType]);

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('/api/customers/customer_for_bill', {
        params: { 
          block: selectedBlock, 
          milkType: selectedMilkType,
          shift
        }
      });
      
      setCustomers(response.data);
      
      // Extract milk types from the response
      const uniqueMilkTypes = [...new Set(response.data.map(c => c.milkType))];
      setMilkTypes(uniqueMilkTypes);
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  // const fetchAttendance = async () => {
  //   setIsLoading(true);
  //   try {
  //     const dateStr = selectedDate.toLocaleDateString('en-CA');
  //     const response = await axios.get(`/api/attendance/${dateStr}`, {
  //       params: { 
  //         shift,
  //         block: selectedBlock,
  //         milkType: selectedMilkType
  //       }
  //     });
      
  //     const transformedData = response.data.map(item => ({
  //       customer: item.customer,
  //       attendance: item.attendance,
  //       recordId: item.recordId,
  //       originalLitres: item.attendance.litres
  //     }));
      
  //     setAttendance(transformedData);
  //   } catch (error) {
  //     console.error('Error fetching attendance:', error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };


  const fetchAttendance = async () => {
  setIsLoading(true);
  try {
    const dateStr = selectedDate.toLocaleDateString('en-CA');
    const response = await axios.get('/api/attendance/date', {
      params: { 
        date: dateStr,
        shift,
        block: selectedBlock,
        milkType: selectedMilkType
      }
    });
    
    // Maintain the same data transformation as before
    const transformedData = response.data.map(item => ({
      customer: item.customer,
      attendance: item.attendance,
      recordId: item.recordId,
      originalLitres: item.attendance.litres
    }));
    
    setAttendance(transformedData);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    // Optionally add error handling (e.g., show toast notification)
  } finally {
    setIsLoading(false);
  }
};

  const handleQuantityChange = (customerId, newLitres) => {
    setAttendance(prev => 
      prev.map(item => 
        item.customer._id === customerId 
          ? { 
              ...item, 
              attendance: {
                present: newLitres > 0,
                litres: newLitres
              }
            } 
          : item
      )
    );
  };

  const handleStatusToggle = (customerId) => {
    setAttendance(prev => 
      prev.map(item => {
        if (item.customer._id === customerId) {
          const newStatus = !item.attendance.present;
          return { 
            ...item, 
            attendance: {
              present: newStatus,
              litres: newStatus ? (item.attendance.litres || 1) : 0
            }
          };
        }
        return item;
      })
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const dateStr = selectedDate.toLocaleDateString('en-CA');
      const updates = attendance.map(item => ({
        customerId: Number(item.customer.id),
        _id: Number(item.customer.id),
        status: Boolean(item.attendance.present),
        litres: parseFloat(item.attendance.litres) || 0,
        milkType: String(item.customer.milkType || 'Goka')
      }));

      const normalizedShift = shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();

      // await axios.post(`/api/attendance/${dateStr}`, {
      //   updates,
      //   shift: normalizedShift
      // });

      await axios.post('/api/attendance/date', {
  date: dateStr,  // Include date in the request body
  updates,
  shift: normalizedShift
});

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await Promise.all([fetchCustomers(), fetchAttendance()]);
    } catch (error) {
      console.error('Save Failed:', error);
      alert(`Save failed: ${error.response?.data?.error || error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // const filteredCustomers = customers
  //   .filter(customer => customer.shifts.includes(shift))
  //   .filter(customer => {
  //     if (!searchTerm) return true;
  //     const term = searchTerm.toLowerCase();
  //     return (
  //       customer.name.toLowerCase().includes(term) ||
  //       (customer.contact && customer.contact.toString().includes(term))
  //     );
  //   });

const filteredCustomers = customers
  .filter(customer => customer.shifts.includes(shift))
  .filter(customer => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      customer.name.toLowerCase().includes(term) ||
      (customer.houseNo && customer.houseNo.toString().toLowerCase().includes(term))
    );
  });

  const totalLitres = attendance.reduce((sum, item) => sum + (item.attendance.present ? item.attendance.litres : 0), 0);
  const presentCustomers = attendance.filter(item => item.attendance.present).length;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Milk Delivery Tracking</h1>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <DatePicker
                selected={selectedDate}
                onChange={date => setSelectedDate(date)}
                maxDate={new Date()}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
              <div className="flex rounded-md shadow-sm">
                <button
                  onClick={() => setShift('Morning')}
                  className={`flex-1 py-2 px-4 rounded-l-md ${shift === 'Morning' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                >
                  Morning
                </button>
                <button
                  onClick={() => setShift('Evening')}
                  className={`flex-1 py-2 px-4 rounded-r-md ${shift === 'Evening' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
                >
                  Evening
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
            <select
              value={selectedBlock}
              onChange={(e) => setSelectedBlock(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
            >
              <option value="all">All Blocks</option>
              {blocks.map(block => (
                <option key={block} value={block}>{block}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Milk Type</label>
            <select
              value={selectedMilkType}
              onChange={(e) => setSelectedMilkType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
            >
              <option value="all">All Types</option>
              {milkTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Name or House No"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm pl-10"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md shadow-sm flex items-center justify-center"
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : 'Save Day'}
            </button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-700">Total Litres</h3>
            <p className="text-3xl font-bold text-blue-600">{totalLitres.toFixed(1)} L</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-700">Customers Present</h3>
            <p className="text-3xl font-bold text-green-600">{presentCustomers}/{filteredCustomers.length}</p>
          </div>
        </motion.div>

        {/* Save Success Notification */}
        <AnimatePresence>
          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50"
            >
              Data saved successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Customer Table */}
        <motion.div 
          className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <div className="p-8 flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">House No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Block</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Milk Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litres</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <AnimatePresence>
                    {filteredCustomers.map((customer, index) => {
                      const attendanceRecord = attendance.find(item => item.customer._id === customer._id)?.attendance || {
                        present: true,
                        litres: 1
                      };
                      return (
                        <motion.tr
                          key={customer._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.houseNo}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.block}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.contact || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.milkType}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button
                              onClick={() => handleStatusToggle(customer._id)}
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                attendanceRecord.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {attendanceRecord.present ? 'Present' : 'Absent'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleQuantityChange(customer._id, Math.max(0, attendanceRecord.litres - 0.5))}
                                disabled={!attendanceRecord.present}
                                className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                              >
                                -
                              </button>
                              <motion.span
                                key={`litres-${customer._id}-${attendanceRecord.litres}`}
                                initial={{ scale: 1.2 }}
                                animate={{ scale: 1 }}
                                className="w-12 text-center"
                              >
                                {attendanceRecord.litres.toFixed(1)}
                              </motion.span>
                              <button
                                onClick={() => handleQuantityChange(customer._id, attendanceRecord.litres + 0.5)}
                                disabled={!attendanceRecord.present}
                                className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button className="text-blue-600 hover:text-blue-800">Details</button>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default MilkTrackingSystem;