// // components/AdditionalItems/ReceiptGenerator.tsx
// import { useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';

// export default function ReceiptGenerator({ customers }) {
//   const [selectedCustomer, setSelectedCustomer] = useState('');
//   const [selectedMonth, setSelectedMonth] = useState(
//     new Date().toISOString().slice(0, 7) // YYYY-MM
//   );
//   const [reportData, setReportData] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const generateReport = async () => {
//     if (!selectedCustomer) {
//       toast.error('Please select a customer');
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await axios.get('/api/additional-items/reports', {
//         params: { customerId: selectedCustomer, month: selectedMonth }
//       });
//       setReportData(response.data);
//     } catch (error) {
//       toast.error('Failed to generate report');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const printReceipt = () => {
//     if (!reportData) return;
    
//     const printWindow = window.open('', '_blank');
//     const customer = customers.find(c => c.id === selectedCustomer);
    
//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>Receipt - ${customer?.name} - ${selectedMonth}</title>
//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 20px; max-width: 400px; }
//           .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
//           .title { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
//           .customer-info { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
//           .transaction { margin-bottom: 15px; padding: 10px; border-bottom: 1px dashed #ccc; }
//           .item-summary { margin: 20px 0; padding: 15px; background: #e8f4f8; border-radius: 5px; }
//           .total-section { margin-top: 30px; padding-top: 20px; border-top: 3px double #000; }
//           .highlight { font-weight: bold; color: #d32f2f; }
//           .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
//           @media print { body { width: 80mm !important; } }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">Mohammadi Milk Shop</div>
//           <div>Monthly Receipt - ${selectedMonth}</div>
//         </div>
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${customer?.name}</div>
//           <div><strong>House No:</strong> ${customer?.houseNo}</div>
//           <div><strong>Block:</strong> ${customer?.block}</div>
//           <div><strong>Month:</strong> ${selectedMonth}</div>
//         </div>
        
//         ${reportData.hasMilk ? `
//           <div class="transaction">
//             <h3>Milk Billing:</h3>
//             <div>Total Milk Amount: <strong>Rs. ${reportData.milkAmount.toFixed(2)}</strong></div>
//           </div>
//         ` : ''}
        
//         ${reportData.hasAdditionalItems ? `
//           <h3>Additional Items:</h3>
//           ${reportData.additionalItems.transactions.map(t => `
//             <div class="transaction">
//               <div>${t.date.getDate()}th ${t.date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
//               <div>${t.quantity} ${t.type === 'weight' ? 'kg' : 'units'} of ${t.itemName}</div>
//               <div><strong>Rs. ${t.amount.toFixed(2)}</strong></div>
//             </div>
//           `).join('')}
          
//           <div style="border-top: 2px solid #000; margin: 20px 0; padding-top: 20px;">
//             <h3>Item-wise Summary:</h3>
//             ${Object.entries(reportData.additionalItems.summary).map(([itemName, data]) => `
//               <div class="item-summary">
//                 <div><strong>Total ${itemName}:</strong></div>
//                 <div>${data.totalQuantity.toFixed(2)} ${data.unit}</div>
//                 <div><strong>Rs. ${data.totalAmount.toFixed(2)}</strong></div>
//               </div>
//             `).join('')}
//           </div>
          
//           <div class="total-section">
//             <div>Additional Items Total: <strong>Rs. ${reportData.additionalItems.total.toFixed(2)}</strong></div>
//           </div>
//         ` : ''}
        
//         ${reportData.hasMilk && reportData.hasAdditionalItems ? `
//           <div class="total-section highlight">
//             <div>Grand Total:</div>
//             <div style="font-size: 24px;">Rs. ${reportData.grandTotal.toFixed(2)}</div>
//           </div>
//         ` : ''}
        
//         <div class="footer">
//           <div>Thank you for your business!</div>
//           <div>Generated on: ${new Date().toLocaleDateString()}</div>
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
//     <div className="space-y-6">
//       <h2 className="text-2xl font-bold text-gray-800">Generate Receipt</h2>
      
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Select Customer
//           </label>
//           <select
//             value={selectedCustomer}
//             onChange={(e) => setSelectedCustomer(e.target.value)}
//             className="w-full p-3 border border-gray-300 rounded-lg"
//           >
//             <option value="">Select customer</option>
//             {customers.map(customer => (
//               <option key={customer.id} value={customer.id}>
//                 {customer.name} - {customer.houseNo}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Select Month
//           </label>
//           <input
//             type="month"
//             value={selectedMonth}
//             onChange={(e) => setSelectedMonth(e.target.value)}
//             className="w-full p-3 border border-gray-300 rounded-lg"
//           />
//         </div>
//       </div>

//       <div className="flex gap-4">
//         <button
//           onClick={generateReport}
//           disabled={loading || !selectedCustomer}
//           className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
//         >
//           {loading ? 'Generating...' : 'Generate Report'}
//         </button>
        
//         {reportData && (
//           <button
//             onClick={printReceipt}
//             className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
//           >
//             Print Receipt
//           </button>
//         )}
//       </div>

//       {reportData && (
//         <div className="mt-6 p-6 bg-gray-50 rounded-lg">
//           <h3 className="text-xl font-bold mb-4">Preview</h3>
          
//           {reportData.hasMilk && (
//             <div className="mb-4 p-4 bg-white rounded-lg">
//               <h4 className="font-bold">Milk Amount:</h4>
//               <p className="text-lg">Rs. {reportData.milkAmount.toFixed(2)}</p>
//             </div>
//           )}
          
//           {reportData.hasAdditionalItems && (
//             <div className="mb-4 p-4 bg-white rounded-lg">
//               <h4 className="font-bold">Additional Items:</h4>
//               <p className="text-lg">Rs. {reportData.additionalItems.total.toFixed(2)}</p>
//               <div className="mt-2 text-sm text-gray-600">
//                 {Object.entries(reportData.additionalItems.summary).map(([item, data]) => (
//                   <div key={item}>
//                     {item}: {data.totalQuantity} {data.unit} = Rs. {data.totalAmount.toFixed(2)}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
          
//           <div className="p-4 bg-blue-50 rounded-lg">
//             <h4 className="font-bold text-lg">Grand Total:</h4>
//             <p className="text-2xl font-bold text-green-600">
//               Rs. {reportData.grandTotal.toFixed(2)}
//             </p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }









// // components/AdditionalItems/ReceiptGenerator.tsx
// import { useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// export default function ReceiptGenerator({ customers }) {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
//   const [reportData, setReportData] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const filteredCustomers = customers.filter(c => 
//     c.houseNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     c.name?.toLowerCase().includes(searchTerm.toLowerCase())
//   ).slice(0, 5);

//   const generateReport = async () => {
//     if (!selectedCustomer) return toast.error('Select customer');
//     setLoading(true);
//     try {
//       const response = await axios.get('/api/additional-items/reports', {
//         params: { customerId: selectedCustomer.id, month: selectedMonth }
//       });
//       setReportData(response.data);
//     } catch (error) { toast.error('Failed'); } finally { setLoading(false); }
//   };

//   const printReceipt = () => {
//     if (!reportData) return;
//     const printWindow = window.open('', '_blank');
    
//     printWindow.document.write(`
//       <html>
//       <head>
//         <style>
//           body { font-family: Arial; width: 80mm; padding: 5px; font-size: 12px; }
//           .header { text-align: center; border-bottom: 2px solid #000; margin-bottom: 10px; }
//           .customer-info { margin-bottom: 10px; }
//           .section-title { font-weight: bold; background: #eee; padding: 3px; margin: 10px 0; text-align: center; }
//           .row { display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px dotted #ccc; }
//           .total-row { font-weight: bold; font-size: 14px; border-top: 2px solid #000; margin-top: 10px; padding-top: 5px; }
//           .grand-total { font-size: 18px; border-top: 2px double #000; margin-top: 10px; padding: 10px 0; text-align: right; }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div style="font-size: 18px; font-weight: bold;">M Milk Shop</div>
//           <div>Monthly Receipt: ${selectedMonth}</div>
//         </div>
        
//         <div class="customer-info">
//           <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
//           <div><strong>House No:</strong> ${selectedCustomer.houseNo} (${selectedCustomer.block})</div>
//         </div>

//         <!-- 1. MILK ATTENDANCE SECTION -->
//         <div class="section-title">Daily Milk Records</div>
//         <div class="row" style="font-weight: bold; border-bottom: 1px solid #000;">
//           <span>Date</span><span>Status</span><span>Amount</span>
//         </div>
//         ${reportData.dailyMilkRecords ? reportData.dailyMilkRecords.map(r => `
//           <div class="row">
//             <span>${new Date(r.date).getDate()} / ${new Date(r.date).getMonth() + 1}</span>
//             <span>${r.present ? 'Present' : 'Absent'}</span>
//             <span>Rs. ${r.totalRs?.toFixed(2) || '0.00'}</span>
//           </div>
//         `).join('') : '<div class="row">No milk records found</div>'}
        
//         <div class="total-row flex justify-between">
//           <span>Milk Total:</span>
//           <span>Rs. ${reportData.milkAmount.toFixed(2)}</span>
//         </div>

//         <!-- 2. ADDITIONAL ITEMS SECTION -->
//         <div class="section-title">Additional Items Summary</div>
//         ${Object.entries(reportData.additionalItems.summary).map(([name, data]) => `
//           <div class="row">
//             <span>${name} (${data.totalQuantity} ${data.unit})</span>
//             <span>Rs. ${data.totalAmount.toFixed(2)}</span>
//           </div>
//         `).join('')}
        
//         <div class="total-row flex justify-between">
//           <span>Items Total:</span>
//           <span>Rs. ${reportData.additionalItems.total.toFixed(2)}</span>
//         </div>

//         <!-- 3. GRAND TOTAL -->
//         <div class="grand-total">
//           <div style="font-size: 12px; font-weight: normal;">Milk (${reportData.milkAmount}) + Items (${reportData.additionalItems.total})</div>
//           <strong>GRAND TOTAL: Rs. ${reportData.grandTotal.toFixed(2)}</strong>
//         </div>

//         <div style="text-align: center; margin-top: 20px; font-size: 10px;">
//           Thank you! Contact: +92 323 550 8867
//         </div>

//         <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 500); }</script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="space-y-6 bg-white p-6 rounded-xl shadow border">
//       <h2 className="text-2xl font-bold">Generate Receipt</h2>
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <div className="relative">
//           <label className="font-bold">Search Customer (House No)</label>
//           <input 
//             className="w-full p-3 border border-gray-400 rounded-lg"
//             placeholder="Search house no..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//           {searchTerm && !selectedCustomer && (
//             <div className="absolute z-10 w-full bg-white border shadow-xl">
//               {filteredCustomers.map(c => (
//                 <div key={c.id} className="p-3 hover:bg-blue-50 cursor-pointer border-b" onClick={() => { setSelectedCustomer(c); setSearchTerm(`${c.houseNo} - ${c.name}`); }}>
//                   {c.houseNo} - {c.name}
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//         <div>
//           <label className="font-bold">Select Month</label>
//           <input type="month" className="w-full p-3 border border-gray-400 rounded-lg" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} />
//         </div>
//       </div>
      
//       <button onClick={generateReport} disabled={loading} className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold">
//         {loading ? 'Processing...' : 'Generate Report'}
//       </button>

//       {reportData && (
//         <button onClick={printReceipt} className="ml-4 bg-green-600 text-white px-8 py-3 rounded-lg font-bold">
//           Print 80mm Receipt
//         </button>
//       )}
//     </div>
//   );
// }
















import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export default function ReceiptGenerator({ customers }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const filteredCustomers = customers.filter(c => 
    c.houseNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  const generateReport = async () => {
    if (!selectedCustomer) return toast.error('Select customer');
    setLoading(true);
    try {
      const response = await axios.get('/api/additional-items/reports', {
        params: { customerId: selectedCustomer.id, month: selectedMonth }
      });
      setReportData(response.data);
    } catch (error) { toast.error('Failed to generate'); } finally { setLoading(false); }
  };

  const printReceipt = () => {
    if (!reportData) return;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <html>
      <head>
        <title>Receipt - ${selectedCustomer.name}</title>
        <style>
          body { font-family: Arial, sans-serif; width: 80mm; padding: 10px; font-size: 12px; line-height: 1.4; }
          .header { text-align: center; border-bottom: 2px solid #000; margin-bottom: 10px; padding-bottom: 5px; }
          .title { font-size: 18px; font-weight: bold; }
          .section-title { font-weight: bold; text-align: center; background: #f0f0f0; padding: 4px; margin: 10px 0 5px 0; border: 1px solid #000; }
          .row { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dotted #999; }
          .bold { font-weight: bold; }
          .total-box { border-top: 2px solid #000; margin-top: 10px; padding-top: 5px; }
          .grand-total { font-size: 16px; border: 2px solid #000; padding: 8px; margin-top: 15px; text-align: center; }
          .footer { text-align: center; margin-top: 15px; font-size: 10px; font-style: italic; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">M Milk Shop</div>
          <div>Monthly Receipt: ${reportData.month}</div>
        </div>
        
        <div style="margin-bottom: 10px;">
          <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
          <div><strong>House:</strong> ${selectedCustomer.houseNo} (${selectedCustomer.block})</div>
        </div>

        <div class="section-title">DAILY MILK RECORDS</div>
        <div class="row bold" style="border-bottom: 1px solid #000;">
          <span>Date</span><span>Status</span><span>Amount</span>
        </div>
        ${reportData.dailyMilkRecords && reportData.dailyMilkRecords.length > 0 ? 
          reportData.dailyMilkRecords.map(r => `
          <div class="row">
            <span>${new Date(r.date).getDate().toString().padStart(2, '0')}/${new Date(r.date).getMonth()+1}</span>
            <span>${r.present ? 'Present' : 'Absent'}</span>
            <span>Rs ${r.totalRs.toFixed(0)}</span>
          </div>
        `).join('') : '<div style="text-align:center; padding:10px;">No milk records found</div>'}

        <div class="total-box row bold">
          <span>MILK TOTAL:</span>
          <span>Rs ${reportData.milkAmount.toFixed(2)}</span>
        </div>

        <div class="section-title">ADDITIONAL ITEMS SUMMARY</div>
        ${Object.entries(reportData.additionalItems.summary).map(([name, data]) => `
          <div class="row">
            <span>${name} (${data.totalQuantity.toFixed(2)} ${data.unit})</span>
            <span>Rs ${data.totalAmount.toFixed(2)}</span>
          </div>
        `).join('')}
        
        <div class="total-box row bold">
          <span>ITEMS TOTAL:</span>
          <span>Rs ${reportData.additionalItems.total.toFixed(2)}</span>
        </div>

        <div class="grand-total">
          <div style="font-size: 11px; margin-bottom: 5px;">
            Milk (${reportData.milkAmount.toFixed(0)}) + Items (${reportData.additionalItems.total.toFixed(0)})
          </div>
          <strong>GRAND TOTAL: Rs ${reportData.grandTotal.toFixed(2)}</strong>
        </div>

        <div class="footer">
          Thank you for your business!<br>
          Contact: +92 323 550 8867
        </div>

        <script>
          window.onload = () => {
            window.print();
            setTimeout(() => window.close(), 500);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow border border-gray-300">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Generate Combined Receipt</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="relative">
          <label className="block text-sm font-bold text-gray-900 mb-2">Search Customer (House No)</label>
          <input 
            className="w-full p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
            placeholder="Type House No..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setSelectedCustomer(null); }}
          />
          {searchTerm && !selectedCustomer && (
            <div className="absolute z-20 w-full bg-white border border-gray-300 rounded-b-lg shadow-2xl max-h-60 overflow-y-auto">
              {filteredCustomers.map(c => (
                <div 
                  key={c.id} 
                  className="p-3 hover:bg-blue-50 cursor-pointer border-b font-bold text-gray-900"
                  onClick={() => { setSelectedCustomer(c); setSearchTerm(`${c.houseNo} - ${c.name}`); }}
                >
                  {c.houseNo} - {c.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">Select Month</label>
          <input 
            type="month" 
            className="w-full p-3 border border-gray-400 rounded-lg font-bold"
            value={selectedMonth} 
            onChange={e => setSelectedMonth(e.target.value)} 
          />
        </div>
      </div>
      
      <div className="flex gap-4">
        <button 
          onClick={generateReport} 
          disabled={loading || !selectedCustomer}
          className="flex-1 bg-blue-700 text-white font-bold py-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-400"
        >
          {loading ? 'Fetching Data...' : 'Generate Report Data'}
        </button>

        {reportData && (
          <button 
            onClick={printReceipt}
            className="flex-1 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700"
          >
            Print Thermal Receipt
          </button>
        )}
      </div>
    </div>
  );
}