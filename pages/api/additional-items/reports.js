import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  getDoc,
  doc,
  orderBy,
  Timestamp 
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { customerId, month } = req.query; // Expects month as "2025-12"
    if (!customerId || !month) return res.status(400).json({ error: 'Missing params' });

    // 1. Calculate Date Range for the month
    const year = parseInt(month.split('-')[0]);
    const monthIndex = parseInt(month.split('-')[1]) - 1;
    const startDate = new Date(year, monthIndex, 1);
    const endDate = new Date(year, monthIndex + 1, 0); // Last day of month

    const startTimestamp = Timestamp.fromDate(startDate);
    const endTimestamp = Timestamp.fromDate(new Date(endDate.getTime() + 86400000 - 1));

    // 2. Fetch Daily Milk Attendance (Same logic as your customerReportAPI)
    const attendanceQuery = query(
      collection(db, 'attendances'),
      where('customerId', '==', customerId),
      where('date', '>=', startTimestamp),
      where('date', '<=', endTimestamp),
      orderBy('date', 'asc')
    );
    const attendanceSnapshot = await getDocs(attendanceQuery);
    
    const dailyMilkRecords = [];
    let milkAmount = 0;

    attendanceSnapshot.forEach(docSnap => {
      const data = docSnap.data();
      milkAmount += data.totalRs || 0;
      dailyMilkRecords.push({
        date: data.date.toDate().toISOString(),
        present: (data.quantityLtr || 0) > 0,
        litres: data.quantityLtr || 0,
        totalRs: data.totalRs || 0
      });
    });

    // 3. Fetch Additional Items Transactions
    const itemsQuery = query(
      collection(db, 'additionalTransactions'),
      where('customerId', '==', customerId),
      where('month', '==', month)
    );
    const itemsSnapshot = await getDocs(itemsQuery);
    
    const itemSummary = {};
    const itemTransactions = [];

    itemsSnapshot.forEach(docSnap => {
      const data = docSnap.data();
      data.transactions.forEach(t => {
        itemTransactions.push({ ...t, date: data.date.toDate() });
        if (!itemSummary[t.itemName]) {
          itemSummary[t.itemName] = { totalQuantity: 0, totalAmount: 0, unit: t.itemType === 'weight' ? 'kg' : 'units' };
        }
        itemSummary[t.itemName].totalQuantity += t.quantity;
        itemSummary[t.itemName].totalAmount += t.amount;
      });
    });

    const additionalItemsTotal = Object.values(itemSummary).reduce((sum, i) => sum + i.totalAmount, 0);

    res.status(200).json({
      customerId,
      month,
      milkAmount,
      dailyMilkRecords, // This was missing!
      additionalItems: {
        summary: itemSummary,
        total: additionalItemsTotal
      },
      grandTotal: milkAmount + additionalItemsTotal
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}