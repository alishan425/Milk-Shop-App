// components/AdditionalItems/MonthlySummary.tsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Customer {
  id: string;
  name: string;
  houseNo: string;
  block?: string;
}

interface Transaction {
  id: string;
  transactions?: ItemTransaction[];
  date: Date;
  totalAmount: number;
}

interface ItemTransaction {
  itemId: string;
  itemName: string;
  itemType: 'weight' | 'unit';
  quantity: number;
  amount: number;
  pricePerUnit: number;
}

interface SummaryData {
  totalTransactions: number;
  totalItems: number;
  totalRevenue: number;
  averageTransaction: number;
  transactions: Transaction[];
  dailyTotals?: Record<string, number>;
}

interface ItemStat {
  name: string;
  quantity: number;
  amount: number;
  type: string;
  unit: string;
}

interface MonthlySummaryProps {
  customers: Customer[];
}

export default function MonthlySummary({ customers }: MonthlySummaryProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );
  const [selectedCustomer, setSelectedCustomer] = useState<string>('all');
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [itemStats, setItemStats] = useState<ItemStat[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // 🔍 Search state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showList, setShowList] = useState<boolean>(false);

  const filteredCustomers = customers
    .filter(c =>
      c.houseNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .slice(0, 5);

  useEffect(() => {
    if (selectedMonth) {
      fetchSummaryData();
    }
  }, [selectedMonth, selectedCustomer]);

  const fetchSummaryData = async (): Promise<void> => {
    setLoading(true);
    try {
      const params: Record<string, string> = { month: selectedMonth };
      if (selectedCustomer !== 'all') {
        params.customerId = selectedCustomer;
      }

      const res = await axios.get<SummaryData>(
        '/api/additional-items/monthly-summary',
        { params }
      );

      setSummaryData(res.data);
      calculateItemStats(res.data.transactions || []);
    } catch (err) {
      console.error('Failed to load summary:', err);
      toast.error('Failed to load summary data');
    } finally {
      setLoading(false);
    }
  };

  const calculateItemStats = (transactions: Transaction[]): void => {
    const itemMap: Record<string, ItemStat> = {};

    transactions.forEach(t => {
      t.transactions?.forEach(item => {
        if (!itemMap[item.itemName]) {
          itemMap[item.itemName] = {
            name: item.itemName,
            quantity: 0,
            amount: 0,
            type: item.itemType,
            unit: item.itemType === 'weight' ? 'kg' : 'units'
          };
        }

        itemMap[item.itemName].quantity += item.quantity;
        itemMap[item.itemName].amount += item.amount;
      });
    });

    setItemStats(Object.values(itemMap).sort((a, b) => b.amount - a.amount));
  };

  const formatCurrency = (amount: number): string => {
    return `Rs. ${amount.toLocaleString('en-PK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div>
          <h2 className="text-2xl font-bold">Monthly Summary</h2>
          <p className="text-gray-600">Additional items overview</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          {/* Month Picker */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Month
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="p-2 border rounded-lg"
            />
          </div>

          {/* 🔍 Customer Search */}
          <div className="relative w-full md:w-64">
            <label className="block text-sm font-medium mb-2">
              Search Customer
            </label>
            <input
              className="w-full p-2 border rounded-lg"
              placeholder="House No / Name"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowList(true);
              }}
              onFocus={() => setShowList(true)}
            />

            {showList && searchTerm && (
              <div className="absolute z-20 w-full bg-white border rounded-lg shadow mt-1">
                <div
                  className="p-2 font-semibold hover:bg-gray-100 cursor-pointer border-b"
                  onClick={() => {
                    setSelectedCustomer('all');
                    setSearchTerm('All Customers');
                    setShowList(false);
                  }}
                >
                  All Customers
                </div>

                {filteredCustomers.length ? (
                  filteredCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 hover:bg-blue-50 cursor-pointer border-b"
                      onClick={() => {
                        setSelectedCustomer(c.id);
                        setSearchTerm(`${c.houseNo} - ${c.name}`);
                        setShowList(false);
                      }}
                    >
                      {c.houseNo} - {c.name}
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-gray-500 text-sm">
                    No customers found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-8">Loading summary...</div>
      )}

      {/* Summary */}
      {!loading && summaryData && (
        <>
          {/* Single Card: Total Revenue */}
          <div className="flex justify-center md:justify-start">
            <div className="bg-white p-6 rounded-xl shadow border border-gray-100 w-full md:w-1/3">
              <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                Total Monthly Revenue
              </div>
              <div className="text-3xl font-extrabold mt-2 text-green-600">
                {formatCurrency(summaryData.totalRevenue)}
              </div>
            </div>
          </div>

          {/* Item Statistics Table */}
          {itemStats.length > 0 && (
            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">Item-wise Sales Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Quantity</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {itemStats.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 font-medium">
                          {item.quantity.toFixed(2)} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-green-600">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}