// pages/api/billing/finalize.js
import { db } from '../../../lib/firebase';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { customerId, month } = req.body;

    if (!customerId || !month) {
      return res.status(400).json({ 
        error: 'customerId and month are required' 
      });
    }

    // Get billing document from flat collection
    const billingDocId = `${customerId}_${month}`;
    const billingRef = doc(db, 'billings', billingDocId);
    const billingDoc = await getDoc(billingRef);

    if (!billingDoc.exists()) {
      return res.status(404).json({ 
        error: 'Billing record not found for this month' 
      });
    }

    const billingData = billingDoc.data();

    // Check if already finalized
    if (billingData.status === 'finalized') {
      return res.status(400).json({ 
        error: 'This month is already finalized' 
      });
    }

    // Update status to finalized
    await updateDoc(billingRef, {
      status: 'finalized',
      finalizedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      _serverRequest: true,
      _timestamp: Timestamp.now()
    });

    console.log(`✅ Month ${month} finalized for customer ${customerId}`);

    return res.status(200).json({
      success: true,
      message: 'Month finalized successfully',
      month: month,
      customerId: customerId,
      billingData: {
        totalAmountRs: billingData.totalAmountRs,
        paidAmountRs: billingData.paidAmountRs,
        balance: billingData.balance
      }
    });

  } catch (error) {
    console.error('Error finalizing month:', error);
    return res.status(500).json({
      error: 'Failed to finalize month',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}