

// pages/api/billing/payments.js (GET /api/billing/payments?customerId=...)
import { db } from '../../../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { customerId } = req.query;

  if (!customerId) {
    return res.status(400).json({ error: 'customerId required' });
  }

  try {
    // Fetch all payments for customer from flat collection, sorted by paymentDate desc
    const paymentsQuery = query(
      collection(db, 'payments'),
      where('customerId', '==', customerId),
      orderBy('paymentDate', 'desc')
    );
    
    const paymentsSnapshot = await getDocs(paymentsQuery);
    
    const payments = paymentsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      paymentDate: doc.data().paymentDate?.toDate().toISOString()
    }));

    res.status(200).json(payments);
  } catch (error) {
    console.error('Payments fetch error:', error);
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        error: 'Database index required',
        details: 'Create composite index on payments (customerId, paymentDate DESC) in Firebase Console'
      });
    }
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
}