// import prisma from '../../../lib/prisma';
// import { v4 as uuidv4 } from 'uuid';

// export default async function handler(req, res) {
//   if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

//   try {
//     const { customerId, amount, paymentMode, month, receivedBy } = req.body;

//     // Validate input
//     if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
//       return res.status(400).json({ message: 'Missing required fields' });
//     }

//     const paymentAmount = parseFloat(amount);
//     if (isNaN(paymentAmount)) {  // <-- Fixed here: added closing parenthesis
//       return res.status(400).json({ message: 'Invalid payment amount' });
//     }

//     const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

//     // Process payment in transaction
//     const result = await prisma.$transaction(async (tx) => {
//       // 1. Get current billing
//       const billing = await tx.billing.findUnique({
//         where: { customerId_month: { customerId: Number(customerId), month } }
//       });

//       if (!billing) {
//         throw new Error('No billing record found for this customer/month');
//       }

//       // 2. Create payment record
//       const payment = await tx.payment.create({
//         data: {
//           amount: paymentAmount,
//           paymentMode,
//           receivedBy,
//           customerId: Number(customerId),
//           billingId: billing.id,
//           month,
//           receiptId,
//           paymentDate: new Date()
//         }
//       });

//       // 3. Update billing record
//       const updatedBilling = await tx.billing.update({
//         where: { id: billing.id },
//         data: { 
//           paidAmountRs: { increment: paymentAmount },
//           balance: { decrement: paymentAmount },
//           status: paymentAmount >= billing.totalAmountRs ? 'paid' : 
//                 paymentAmount > 0 ? 'partial' : 'unpaid'
//         }
//       });

//       return { payment, billing: updatedBilling };
//     });

//     return res.status(201).json({
//       success: true,
//       receiptId: result.payment.receiptId,
//       payment: result.payment,
//       billing: result.billing
//     });

//   } catch (error) {
//     console.error('Payment processing error:', error);
//     return res.status(500).json({
//       message: 'Payment processing failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// }



// pages/api/billing/payment.js
import { db } from '../../../lib/firebase';
import { 
  doc, 
  getDoc, 
  addDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  try {
    const { customerId, amount, paymentMode, month, receivedBy } = req.body;

    // Validate input
    if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
      return res.status(400).json({ 
        message: 'Missing required fields',
        required: ['customerId', 'amount', 'paymentMode', 'month', 'receivedBy']
      });
    }

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ message: 'Invalid payment amount' });
    }

    const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

    // Firestore batch for atomic operations
    const batch = writeBatch(db);

    // 1. Get current billing from customer's billings subcollection
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingQuery = query(billingsRef, where('month', '==', month));
    const billingSnapshot = await getDocs(billingQuery);

    if (billingSnapshot.empty) {
      // Option 1: Create billing if it doesn't exist
      // You need to calculate totalAmount first
      return res.status(404).json({ 
        message: 'No billing record found for this customer/month',
        suggestion: 'Create billing record first or generate from attendance'
      });
      
      // Option 2: Auto-create billing (requires totalAmount calculation)
      // const billingRef = doc(billingsRef);
      // const totalAmount = await calculateTotalFromAttendance(customerId, month);
      // batch.set(billingRef, {
      //   month,
      //   totalAmountRs: totalAmount,
      //   paidAmountRs: paymentAmount,
      //   balance: totalAmount - paymentAmount,
      //   status: paymentAmount >= totalAmount ? 'paid' : 'partial',
      //   customerId,
      //   generatedAt: Timestamp.now(),
      //   updatedAt: Timestamp.now()
      // });
      // billingId = billingRef.id;
    }

    const billingDoc = billingSnapshot.docs[0];
    const billingData = billingDoc.data();
    const billingId = billingDoc.id;

    // 2. Create payment in payments subcollection under the billing
    const paymentsRef = collection(db, 'customers', customerId, 'billings', billingId, 'payments');
    const paymentData = {
      amount: paymentAmount,
      paymentMode,
      receivedBy,
      customerId: customerId,
      billingId: billingId,
      month,
      receiptId,
      paymentDate: Timestamp.now(),
      createdAt: Timestamp.now()
    };

    // Create payment document reference
    const paymentRef = doc(paymentsRef); // Firestore will generate ID
    batch.set(paymentRef, paymentData);

    // 3. Update billing record
    const newPaidAmount = (billingData.paidAmountRs || 0) + paymentAmount;
    const newBalance = (billingData.totalAmountRs || 0) - newPaidAmount;
    
    let newStatus = 'unpaid';
    if (newPaidAmount >= (billingData.totalAmountRs || 0) && (billingData.totalAmountRs || 0) > 0) {
      newStatus = 'paid';
    } else if (newPaidAmount > 0) {
      newStatus = 'partial';
    }

    const billingUpdate = {
      paidAmountRs: newPaidAmount,
      balance: newBalance,
      status: newStatus,
      updatedAt: Timestamp.now()
    };

    const billingRef = doc(db, 'customers', customerId, 'billings', billingId);
    batch.update(billingRef, billingUpdate);

    // 4. Commit the batch (atomic operation)
    await batch.commit();

    // Fetch updated documents for response
    const [updatedBillingDoc, createdPaymentDoc] = await Promise.all([
      getDoc(billingRef),
      getDoc(paymentRef)
    ]);

    return res.status(201).json({
      success: true,
      receiptId: receiptId,
      payment: {
        id: createdPaymentDoc.id,
        ...createdPaymentDoc.data(),
        // Convert Timestamps for frontend
        paymentDate: createdPaymentDoc.data().paymentDate?.toDate ? 
          createdPaymentDoc.data().paymentDate.toDate().toISOString() : 
          new Date(createdPaymentDoc.data().paymentDate).toISOString()
      },
      billing: {
        id: updatedBillingDoc.id,
        ...updatedBillingDoc.data(),
        // Convert Timestamps for frontend
        updatedAt: updatedBillingDoc.data().updatedAt?.toDate ? 
          updatedBillingDoc.data().updatedAt.toDate().toISOString() : 
          new Date(updatedBillingDoc.data().updatedAt).toISOString()
      }
    });

  } catch (error) {
    console.error('Payment processing error:', {
      message: error.message,
      code: error.code,
      customerId: req.body?.customerId,
      month: req.body?.month,
      timestamp: new Date().toISOString()
    });
    
    // Handle specific Firestore errors
    if (error.code === 'failed-precondition') {
      return res.status(500).json({
        message: 'Database index required',
        details: 'Please create an index for billing month queries in Firebase Console'
      });
    }
    
    return res.status(500).json({
      message: 'Payment processing failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}