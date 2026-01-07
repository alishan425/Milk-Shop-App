// // pages/api/billing/history.js (GET /api/billing/history?customerId=...)
// import { db } from '../../../lib/firebase';
// import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const { customerId } = req.query;

//   if (!customerId) return res.status(400).json({ error: 'customerId required' });

//   if (req.method !== 'GET') return res.status(405).json({ message: 'Method Not Allowed' });

//   try {
//     // Fetch all billings for customer from flat collection, sorted by month
//     const historyQuery = query(
//       collection(db, 'billings'),
//       where('customerId', '==', customerId),
//       orderBy('month', 'asc')
//     );
    
//     const historySnapshot = await getDocs(historyQuery);
    
//     const history = historySnapshot.docs.map(doc => ({
//       id: doc.id,
//       month: doc.data().month,
//       totalAmountRs: doc.data().totalAmountRs || 0,
//       paidAmountRs: doc.data().paidAmountRs || 0,
//       balance: doc.data().balance || 0,
//       status: doc.data().status || 'unpaid'
//     }));

//     // Lifetime due
//     const totalLifetimeDue = history.reduce((sum, b) => sum + (b.balance || 0), 0);

//     res.status(200).json({ history, totalLifetimeDue });
//   } catch (error) {
//     console.error('History fetch error:', error);
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({ 
//         error: 'Database index required',
//         details: 'Create composite index on billings (customerId, month) in Firebase Console'
//       });
//     }
//     res.status(500).json({ error: 'Failed to fetch history' });
//   }
// }









// pages/api/billing/history.js (GET /api/billing/history?customerId=...)
import { db } from '../../../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

export default async function handler(req, res) {
  const { customerId } = req.query;

  if (!customerId) return res.status(400).json({ error: 'customerId required' });

  if (req.method !== 'GET') return res.status(405).json({ message: 'Method Not Allowed' });

  try {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    // Fetch all billings for customer from flat collection, sorted by month
    const historyQuery = query(
      collection(db, 'billings'),
      where('customerId', '==', customerId),
      orderBy('month', 'asc')
    );
    
    const historySnapshot = await getDocs(historyQuery);
    
    const history = historySnapshot.docs.map(doc => {
      const data = doc.data();
      const month = data.month;
      
      // Mark as finalized if NOT current month OR has explicit finalized status
      const isFinalized = month !== currentMonth || data.status === 'finalized';
      
      return {
        id: doc.id,
        month: month,
        totalAmountRs: data.totalAmountRs || 0,
        paidAmountRs: data.paidAmountRs || 0,
        balance: data.balance || 0,
        status: data.status || 'unpaid',
        isFinalized: isFinalized
      };
    });

    // Calculate lifetime due ONLY from finalized months
    const finalizedHistory = history.filter(b => b.isFinalized);
    const totalLifetimeDue = finalizedHistory.reduce((sum, b) => sum + (b.balance || 0), 0);

    res.status(200).json({ 
      history, 
      totalLifetimeDue,
      finalizedCount: finalizedHistory.length,
      currentMonth: currentMonth
    });
  } catch (error) {
    console.error('History fetch error:', error);
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        error: 'Database index required',
        details: 'Create composite index on billings (customerId, month) in Firebase Console'
      });
    }
    res.status(500).json({ error: 'Failed to fetch history' });
  }
}