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
//   ).slice(0, 8);

//   const generateReport = async () => {
//     if (!selectedCustomer) return toast.error('Select customer');
//     setLoading(true);
//     try {
//       const response = await axios.get('/api/additional-items/reports', {
//         params: { customerId: selectedCustomer.id, month: selectedMonth }
//       });
//       setReportData(response.data);
//     } catch (error) { toast.error('Failed to generate'); } finally { setLoading(false); }
//   };

//   const printReceipt = () => {
//     if (!reportData) return;
//     const printWindow = window.open('', '_blank');
    
//     printWindow.document.write(`
//       <html>
//       <head>
//         <title>Receipt - ${selectedCustomer.name}</title>
//         <style>
//           body { font-family: Arial, sans-serif; width: 80mm; padding: 10px; font-size: 12px; line-height: 1.4; }
//           .header { text-align: center; border-bottom: 2px solid #000; margin-bottom: 10px; padding-bottom: 5px; }
//           .title { font-size: 18px; font-weight: bold; }
//           .section-title { font-weight: bold; text-align: center; background: #f0f0f0; padding: 4px; margin: 10px 0 5px 0; border: 1px solid #000; }
//           .row { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dotted #999; }
//           .bold { font-weight: bold; }
//           .total-box { border-top: 2px solid #000; margin-top: 10px; padding-top: 5px; }
//           .grand-total { font-size: 16px; border: 2px solid #000; padding: 8px; margin-top: 15px; text-align: center; }
//           .footer { text-align: center; margin-top: 15px; font-size: 10px; font-style: italic; }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="title">M Milk Shop</div>
//           <div>Monthly Receipt: ${reportData.month}</div>
//         </div>
        
//         <div style="margin-bottom: 10px;">
//           <div><strong>Customer:</strong> ${selectedCustomer.name}</div>
//           <div><strong>House:</strong> ${selectedCustomer.houseNo} (${selectedCustomer.block})</div>
//         </div>

//         <div class="section-title">DAILY MILK RECORDS</div>
//         <div class="row bold" style="border-bottom: 1px solid #000;">
//           <span>Date</span><span>Status</span><span>Amount</span>
//         </div>
//         ${reportData.dailyMilkRecords && reportData.dailyMilkRecords.length > 0 ? 
//           reportData.dailyMilkRecords.map(r => `
//           <div class="row">
//             <span>${new Date(r.date).getDate().toString().padStart(2, '0')}/${new Date(r.date).getMonth()+1}</span>
//             <span>${r.present ? 'Present' : 'Absent'}</span>
//             <span>Rs ${r.totalRs.toFixed(0)}</span>
//           </div>
//         `).join('') : '<div style="text-align:center; padding:10px;">No milk records found</div>'}

//         <div class="total-box row bold">
//           <span>MILK TOTAL:</span>
//           <span>Rs ${reportData.milkAmount.toFixed(2)}</span>
//         </div>

//         <div class="section-title">ADDITIONAL ITEMS SUMMARY</div>
//         ${Object.entries(reportData.additionalItems.summary).map(([name, data]) => `
//           <div class="row">
//             <span>${name} (${data.totalQuantity.toFixed(2)} ${data.unit})</span>
//             <span>Rs ${data.totalAmount.toFixed(2)}</span>
//           </div>
//         `).join('')}
        
//         <div class="total-box row bold">
//           <span>ITEMS TOTAL:</span>
//           <span>Rs ${reportData.additionalItems.total.toFixed(2)}</span>
//         </div>

//         <div class="grand-total">
//           <div style="font-size: 11px; margin-bottom: 5px;">
//             Milk (${reportData.milkAmount.toFixed(0)}) + Items (${reportData.additionalItems.total.toFixed(0)})
//           </div>
//           <strong>GRAND TOTAL: Rs ${reportData.grandTotal.toFixed(2)}</strong>
//         </div>

//         <div class="footer">
//           Thank you for your business!<br>
//           Contact: +92 323 550 8867
//         </div>

//         <script>
//           window.onload = () => {
//             window.print();
//             setTimeout(() => window.close(), 500);
//           }
//         </script>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//   };

//   return (
//     <div className="p-6 bg-white rounded-xl shadow border border-gray-300">
//       <h2 className="text-2xl font-bold mb-6 text-gray-900">Generate Combined Receipt</h2>
      
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
//         <div className="relative">
//           <label className="block text-sm font-bold text-gray-900 mb-2">Search Customer (House No)</label>
//           <input 
//             className="w-full p-3 border border-gray-400 rounded-lg text-gray-900 font-bold"
//             placeholder="Type House No..."
//             value={searchTerm}
//             onChange={(e) => { setSearchTerm(e.target.value); setSelectedCustomer(null); }}
//           />
//           {searchTerm && !selectedCustomer && (
//             <div className="absolute z-20 w-full bg-white border border-gray-300 rounded-b-lg shadow-2xl max-h-60 overflow-y-auto">
//               {filteredCustomers.map(c => (
//                 <div 
//                   key={c.id} 
//                   className="p-3 hover:bg-blue-50 cursor-pointer border-b font-bold text-gray-900"
//                   onClick={() => { setSelectedCustomer(c); setSearchTerm(`${c.houseNo} - ${c.name}`); }}
//                 >
//                   {c.houseNo} - {c.name}
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         <div>
//           <label className="block text-sm font-bold text-gray-900 mb-2">Select Month</label>
//           <input 
//             type="month" 
//             className="w-full p-3 border border-gray-400 rounded-lg font-bold"
//             value={selectedMonth} 
//             onChange={e => setSelectedMonth(e.target.value)} 
//           />
//         </div>
//       </div>
      
//       <div className="flex gap-4">
//         <button 
//           onClick={generateReport} 
//           disabled={loading || !selectedCustomer}
//           className="flex-1 bg-blue-700 text-white font-bold py-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-400"
//         >
//           {loading ? 'Fetching Data...' : 'Generate Report Data'}
//         </button>

//         {reportData && (
//           <button 
//             onClick={printReceipt}
//             className="flex-1 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700"
//           >
//             Print Thermal Receipt
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }










import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

// Define interfaces for the data types
interface Customer {
  id: string;
  name: string;
  houseNo: string;
  block: string;
}

interface DailyMilkRecord {
  date: string;
  present: boolean;
  totalRs: number;
}

interface AdditionalItemSummary {
  [key: string]: {
    totalQuantity: number;
    unit: string;
    totalAmount: number;
  };
}

interface ReportData {
  month: string;
  dailyMilkRecords: DailyMilkRecord[];
  milkAmount: number;
  additionalItems: {
    summary: AdditionalItemSummary;
    total: number;
  };
  grandTotal: number;
}

interface ReceiptGeneratorProps {
  customers: Customer[];
}

export default function ReceiptGenerator({ customers }: ReceiptGeneratorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const filteredCustomers = customers.filter(c => 
    c.houseNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  const generateReport = async () => {
    if (!selectedCustomer) {
      toast.error('Select customer');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.get('/api/additional-items/reports', {
        params: { customerId: selectedCustomer.id, month: selectedMonth }
      });
      setReportData(response.data);
    } catch (error) { 
      toast.error('Failed to generate'); 
    } finally { 
      setLoading(false); 
    }
  };

  const printReceipt = () => {
    if (!reportData || !selectedCustomer) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow pop-ups to print receipt');
      return;
    }
    
    printWindow.document.write(`
      <html>
      <head>
        <title>Receipt - ${selectedCustomer.name}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            width: 80mm; 
            padding: 10px; 
            font-size: 12px; 
            line-height: 1.4; 
            margin: 0;
          }
          .header { 
            text-align: center; 
            border-bottom: 2px solid #000; 
            margin-bottom: 10px; 
            padding-bottom: 5px; 
          }
          .title { 
            font-size: 18px; 
            font-weight: bold; 
          }
          .section-title { 
            font-weight: bold; 
            text-align: center; 
            background: #f0f0f0; 
            padding: 4px; 
            margin: 10px 0 5px 0; 
            border: 1px solid #000; 
          }
          .row { 
            display: flex; 
            justify-content: space-between; 
            padding: 3px 0; 
            border-bottom: 1px dotted #999; 
          }
          .bold { 
            font-weight: bold; 
          }
          .total-box { 
            border-top: 2px solid #000; 
            margin-top: 10px; 
            padding-top: 5px; 
          }
          .grand-total { 
            font-size: 16px; 
            border: 2px solid #000; 
            padding: 8px; 
            margin-top: 15px; 
            text-align: center; 
          }
          .footer { 
            text-align: center; 
            margin-top: 15px; 
            font-size: 10px; 
            font-style: italic; 
          }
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
          <span>Date</span>
          <span>Status</span>
          <span>Amount</span>
        </div>
        ${reportData.dailyMilkRecords && reportData.dailyMilkRecords.length > 0 ? 
          reportData.dailyMilkRecords.map((r: DailyMilkRecord) => {
            const date = new Date(r.date);
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            return `
            <div class="row">
              <span>${day}/${month}</span>
              <span>${r.present ? 'Present' : 'Absent'}</span>
              <span>Rs ${r.totalRs.toFixed(0)}</span>
            </div>
          `}).join('') : '<div style="text-align:center; padding:10px;">No milk records found</div>'}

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
            onChange={(e) => { 
              setSearchTerm(e.target.value); 
              setSelectedCustomer(null); 
            }}
          />
          {searchTerm && !selectedCustomer && (
            <div className="absolute z-20 w-full bg-white border border-gray-300 rounded-b-lg shadow-2xl max-h-60 overflow-y-auto">
              {filteredCustomers.map((c: Customer) => (
                <div 
                  key={c.id} 
                  className="p-3 hover:bg-blue-50 cursor-pointer border-b font-bold text-gray-900"
                  onClick={() => { 
                    setSelectedCustomer(c); 
                    setSearchTerm(`${c.houseNo} - ${c.name}`); 
                  }}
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedMonth(e.target.value)} 
          />
        </div>
      </div>
      
      <div className="flex gap-4">
        <button 
          onClick={generateReport} 
          disabled={loading || !selectedCustomer}
          className="flex-1 bg-blue-700 text-white font-bold py-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-400 transition-colors"
        >
          {loading ? 'Fetching Data...' : 'Generate Report Data'}
        </button>

        {reportData && (
          <button 
            onClick={printReceipt}
            className="flex-1 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Print Thermal Receipt
          </button>
        )}
      </div>
    </div>
  );
}