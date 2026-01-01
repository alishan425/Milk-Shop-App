// pages/api/additional-items/monthly-summary.js
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  getDoc,
  doc,
  orderBy 
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { month, customerId } = req.query;
      
      if (!month) {
        return res.status(400).json({ error: 'Month parameter is required' });
      }

      // Build query
      let q = query(
        collection(db, 'additionalTransactions'),
        where('month', '==', month),
        orderBy('date', 'asc')
      );

      // Add customer filter if specified
      if (customerId && customerId !== 'all') {
        q = query(q, where('customerId', '==', customerId));
      }

      const snapshot = await getDocs(q);
      
      const transactions = [];
      const dailyTotals = {};
      const customerTotals = {};
      let totalItems = 0;
      let totalRevenue = 0;

      // Process transactions
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const date = data.date.toDate();
        const dateKey = date.toISOString().split('T')[0];
        
        // Add to transactions
        transactions.push({
          id: docSnap.id,
          ...data,
          date
        });

        // Calculate daily totals
        if (!dailyTotals[dateKey]) {
          dailyTotals[dateKey] = 0;
        }
        dailyTotals[dateKey] += data.totalAmount || 0;

        // Calculate customer totals
        if (!customerTotals[data.customerId]) {
          customerTotals[data.customerId] = {
            total: 0,
            transactions: 0
          };
        }
        customerTotals[data.customerId].total += data.totalAmount || 0;
        customerTotals[data.customerId].transactions += 1;

        // Count items
        totalItems += data.transactions?.length || 0;
        totalRevenue += data.totalAmount || 0;
      });

      // Get customer details for top customers
      const topCustomers = [];
      if (customerId === 'all') {
        for (const [custId, data] of Object.entries(customerTotals)) {
          try {
            const customerDoc = await getDoc(doc(db, 'customers', custId));
            if (customerDoc.exists()) {
              const customerData = customerDoc.data();
              topCustomers.push({
                id: custId,
                name: customerData.name,
                houseNo: customerData.houseNo,
                block: customerData.block,
                total: data.total,
                transactions: data.transactions
              });
            }
          } catch (error) {
            console.error(`Error fetching customer ${custId}:`, error);
          }
        }
        
        // Sort by total revenue (descending)
        topCustomers.sort((a, b) => b.total - a.total);
      }

      res.status(200).json({
        month,
        totalTransactions: transactions.length,
        totalItems,
        totalRevenue,
        averageTransaction: transactions.length > 0 ? totalRevenue / transactions.length : 0,
        dailyTotals,
        topCustomers: topCustomers.slice(0, 10), // Top 10 customers
        transactions,
        summary: {
          byCustomer: customerTotals,
          byDate: dailyTotals
        }
      });
    } catch (error) {
      console.error('Monthly summary error:', error);
      res.status(500).json({ error: error.message });
    }
  }
}