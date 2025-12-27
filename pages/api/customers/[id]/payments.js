// import prisma from '../../../../lib/prisma';

// export default async function handler(req, res) {
//   const { id } = req.query;

//   if (req.method !== 'GET') return res.status(405).end();

//   try {
//     const payments = await prisma.payment.findMany({
//       where: { customerId: Number(id) },
//       orderBy: { paymentDate: 'desc' },
//       include: {
//         billing: {
//           select: {
//             month: true,
//             totalAmountRs: true
//           }
//         }
//       }
//     });

//     return res.status(200).json(payments);
//   } catch (error) {
//     console.error('Payment history error:', error);
//     return res.status(500).json({ error: 'Failed to fetch payment history' });
//   }
// }



// pages/api/customers/[id]/payments.js
import { db } from '../../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy,
  Timestamp 
} from 'firebase/firestore';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'GET') return res.status(405).json({ 
    success: false, 
    message: 'Method not allowed' 
  });

  try {
    // 1. First, get all billings for this customer
    const billingsRef = collection(db, 'customers', id, 'billings');
    const billingsSnapshot = await getDocs(billingsRef);

    if (billingsSnapshot.empty) {
      return res.status(200).json({
        success: true,
        payments: [],
        summary: {
          totalPayments: 0,
          totalAmount: 0,
          latestPayment: null
        }
      });
    }

    // 2. Collect all payments from each billing
    const allPayments = [];
    const billingInfoMap = new Map(); // Store billing info for reference

    // Store billing information
    billingsSnapshot.forEach((billingDoc) => {
      const billingData = billingDoc.data();
      billingInfoMap.set(billingDoc.id, {
        month: billingData.month,
        totalAmountRs: billingData.totalAmountRs || 0,
        billingData: billingData
      });
    });

    // 3. Fetch payments from each billing's payments subcollection
    const paymentPromises = Array.from(billingInfoMap.keys()).map(async (billingId) => {
      const paymentsRef = collection(db, 'customers', id, 'billings', billingId, 'payments');
      const paymentsQuery = query(paymentsRef, orderBy('paymentDate', 'desc'));
      const paymentsSnapshot = await getDocs(paymentsQuery);
      
      const billingPayments = [];
      paymentsSnapshot.forEach((paymentDoc) => {
        const paymentData = paymentDoc.data();
        const billingInfo = billingInfoMap.get(billingId);
        
        billingPayments.push({
          id: paymentDoc.id,
          billingId: billingId,
          ...paymentData,
          billing: {
            month: billingInfo.month,
            totalAmountRs: billingInfo.totalAmountRs,
            // Add more billing fields if needed
            status: billingInfo.billingData.status || 'unpaid',
            balance: billingInfo.billingData.balance || 0
          },
          // Convert Timestamps for response
          paymentDate: paymentData.paymentDate?.toDate ? 
            paymentData.paymentDate.toDate().toISOString() : 
            new Date(paymentData.paymentDate).toISOString(),
          createdAt: paymentData.createdAt?.toDate ? 
            paymentData.createdAt.toDate().toISOString() : 
            new Date(paymentData.createdAt).toISOString()
        });
      });
      
      return billingPayments;
    });

    // 4. Wait for all payments to be fetched
    const paymentsArrays = await Promise.all(paymentPromises);
    
    // 5. Flatten and sort all payments by date
    paymentsArrays.forEach(payments => {
      allPayments.push(...payments);
    });

    // Sort by payment date (descending)
    allPayments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));

    // 6. Calculate summary
    const totalAmount = allPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
    const latestPayment = allPayments.length > 0 ? allPayments[0] : null;

    // 7. Group by month for easier frontend display
    const paymentsByMonth = {};
    allPayments.forEach(payment => {
      const month = payment.billing?.month || 'Unknown';
      if (!paymentsByMonth[month]) {
        paymentsByMonth[month] = [];
      }
      paymentsByMonth[month].push(payment);
    });

    return res.status(200).json({
      success: true,
      payments: allPayments,
      summary: {
        totalPayments: allPayments.length,
        totalAmount: totalAmount,
        latestPayment: latestPayment ? {
          date: latestPayment.paymentDate,
          amount: latestPayment.amount,
          receiptId: latestPayment.receiptId
        } : null,
        paymentsByMonth: paymentsByMonth,
        monthsWithPayments: Object.keys(paymentsByMonth).sort().reverse()
      },
      metadata: {
        customerId: id,
        fetchedAt: new Date().toISOString(),
        billingCount: billingsSnapshot.size
      }
    });

  } catch (error) {
    console.error('Payment history error:', {
      message: error.message,
      code: error.code,
      customerId: id,
      timestamp: new Date().toISOString()
    });

    // Handle specific Firestore errors
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        success: false,
        error: 'Database index required',
        details: 'Please create index for paymentDate ordering in Firebase Console'
      });
    }

    return res.status(500).json({ 
      success: false,
      error: 'Failed to fetch payment history',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}