import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc, 
  getDoc,
  Timestamp,
  increment,
  updateDoc,
  orderBy 
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { customerId, date, transactions } = req.body;
      
      if (!customerId || !date || !transactions || !Array.isArray(transactions)) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const transactionDate = new Date(date);
      const monthKey = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
      const transactionId = `${customerId}_${date}_${Date.now()}`;

      // 1. Prepare Transaction Data
      const transactionData = {
        customerId,
        date: Timestamp.fromDate(transactionDate),
        month: monthKey,
        year: transactionDate.getFullYear(),
        monthNum: transactionDate.getMonth() + 1,
        transactions: transactions.map(t => ({
          ...t,
          amount: parseFloat(t.amount),
          quantity: parseFloat(t.quantity),
          pricePerUnit: parseFloat(t.pricePerUnit)
        })),
        totalAmount: transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        _serverRequest: true // <--- FLAG FOR SECURITY RULES
      };

      // WRITE 1: Save the transaction
      await setDoc(doc(db, 'additionalTransactions', transactionId), transactionData);

      // 2. Update Customer's Monthly Summary
      const monthlySummaryRef = doc(db, 'additionalMonthly', `${customerId}_${monthKey}`);
      const monthlyDoc = await getDoc(monthlySummaryRef);

      if (monthlyDoc.exists()) {
        // WRITE 2a: Update existing summary
        await updateDoc(monthlySummaryRef, {
          totalAmount: increment(transactionData.totalAmount),
          transactionCount: increment(1),
          updatedAt: Timestamp.now(),
          _serverRequest: true // <--- FLAG FOR SECURITY RULES
        });
      } else {
        // WRITE 2b: Create new summary
        await setDoc(monthlySummaryRef, {
          customerId,
          month: monthKey,
          year: transactionDate.getFullYear(),
          monthNum: transactionDate.getMonth() + 1,
          totalAmount: transactionData.totalAmount,
          transactionCount: 1,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          _serverRequest: true // <--- FLAG FOR SECURITY RULES
        });
      }

      res.status(201).json({ 
        success: true, 
        transactionId,
        ...transactionData 
      });
    } catch (error) {
      console.error('Transaction save error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'GET') {
    // ... GET logic stays the same ...
    try {
      const { customerId, month } = req.query;
      let q = query(collection(db, 'additionalTransactions'), orderBy('date', 'desc'));
      if (customerId) q = query(q, where('customerId', '==', customerId));
      if (month) q = query(q, where('month', '==', month));
      
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate()
      }));
      res.status(200).json(results);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}