// pages/admin/additional-items.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'react-toastify';
import TransactionEntryForm from '../../components/AdditionalItems/TransactionEntryForm';
import ItemPriceManagement from '../../components/AdditionalItems/ItemPriceManagement';
import MonthlySummary from '../../components/AdditionalItems/MonthlySummary';
import ReceiptGenerator from '../../components/AdditionalItems/ReceiptGenerator';

export default function AdditionalItemsPage() {
  const [activeTab, setActiveTab] = useState('transactions');
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, itemsRes] = await Promise.all([
        axios.get('/api/customers'),
        axios.get('/api/additional-items/items')
      ]);
      setCustomers(customersRes.data);
      setItems(itemsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'transactions', name: 'Record Transactions', icon: '📝' },
    { id: 'items', name: 'Manage Items', icon: '🛒' },
    { id: 'reports', name: 'View Reports', icon: '📊' },
    { id: 'receipts', name: 'Generate Receipts', icon: '🧾' }
  ];

  return (
    <ProtectedRoute role="ADMIN">
      <Head>
        <title>Additional Items Management</title>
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
              Additional Items Management
            </h1>
            <p className="text-gray-600 mt-2">
              Track desi ghee, kheer, yogurt, and other items
            </p>
          </motion.div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="font-medium">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
            {activeTab === 'transactions' && (
              <TransactionEntryForm customers={customers} items={items} />
            )}
            
            {activeTab === 'items' && (
              <ItemPriceManagement items={items} refresh={fetchData} />
            )}
            
            {activeTab === 'reports' && (
              <MonthlySummary customers={customers} />
            )}
            
            {activeTab === 'receipts' && (
              <ReceiptGenerator customers={customers} />
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

