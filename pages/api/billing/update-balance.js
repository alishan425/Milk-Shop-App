// import prisma from '../../../lib/prisma';

// export default async function handler(req, res) {
//   if (req.method !== 'POST') return res.status(405).end();

//   try {
//     const { customerId, month } = req.body;

//     // Calculate start and end date for the month
//     const startDate = new Date(`${month}-01`);
//     const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0); // Last day of the month

//     // Fetch all attendances for the customer in the given month
//     const attendances = await prisma.attendance.findMany({
//       where: {
//         customerId: Number(customerId),
//         date: {
//           gte: startDate,
//           lte: endDate
//         }
//       }
//     });

//     // Calculate the total amount from attendance records
//     const totalAmount = attendances.reduce((sum, a) => sum + (a.totalRs || 0), 0);

//     // Upsert billing record (create or update)
//     const billing = await prisma.billing.upsert({
//       where: { customerId_month: { customerId: Number(customerId), month } },
//       update: { totalAmountRs: totalAmount },
//       create: {
//         month,
//         customerId: Number(customerId),
//         totalAmountRs: totalAmount,
//         paidAmountRs: 0,
//         balance: totalAmount
//       }
//     });

//     return res.status(200).json(billing);
//   } catch (error) {
//     console.error('Balance update error:', error);
//     return res.status(500).json({ error: 'Failed to update balance' });
//   }
// }




// pages/api/billing/update-balance.js
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc,
  Timestamp,
  writeBatch
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const { customerId, month } = req.body;

    if (!customerId || !month) {
      return res.status(400).json({ 
        error: 'customerId and month are required',
        example: { customerId: 'abc123', month: '2024-01' }
      });
    }

    // Validate month format
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ 
        error: 'Invalid month format',
        correctFormat: 'YYYY-MM' 
      });
    }

    // Calculate start and end date for the month
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999); // Last day of month
    
    const startTimestamp = Timestamp.fromDate(startDate);
    const endTimestamp = Timestamp.fromDate(endDate);

    // 1. Fetch all attendances for the customer in the given month
    const attendanceQuery = query(
      collection(db, 'customers', customerId, 'attendances'),
      where('date', '>=', startTimestamp),
      where('date', '<=', endTimestamp)
    );
    
    const attendanceSnapshot = await getDocs(attendanceQuery);

    // Calculate the total amount from attendance records
    let totalAmount = 0;
    let totalLitres = 0;
    const attendanceDetails = [];

    attendanceSnapshot.forEach((doc) => {
      const data = doc.data();
      const amount = data.totalRs || 0;
      const litres = data.quantityLtr || 0;
      
      totalAmount += amount;
      totalLitres += litres;
      
      attendanceDetails.push({
        id: doc.id,
        date: data.date?.toDate ? data.date.toDate().toISOString().split('T')[0] : new Date(data.date).toISOString().split('T')[0],
        shift: data.shift || 'Morning',
        quantityLtr: litres,
        totalRs: amount
      });
    });

    // 2. Check if billing already exists
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingQuery = query(billingsRef, where('month', '==', month));
    const billingSnapshot = await getDocs(billingQuery);

    // Use batch for atomic operations
    const batch = writeBatch(db);

    let billingId;
    let existingPaidAmount = 0;
    let existingBalance = 0;

    if (!billingSnapshot.empty) {
      // Update existing billing
      const billingDoc = billingSnapshot.docs[0];
      billingId = billingDoc.id;
      const billingData = billingDoc.data();
      
      existingPaidAmount = billingData.paidAmountRs || 0;
      existingBalance = billingData.balance || 0;
      
      const newBalance = totalAmount - existingPaidAmount;
      let status = 'unpaid';
      if (existingPaidAmount >= totalAmount && totalAmount > 0) {
        status = 'paid';
      } else if (existingPaidAmount > 0) {
        status = 'partial';
      }

      const billingRef = doc(db, 'customers', customerId, 'billings', billingId);
      batch.update(billingRef, {
        totalAmountRs: totalAmount,
        totalLitres: totalLitres,
        balance: newBalance,
        status: status,
        attendanceCount: attendanceDetails.length,
        updatedAt: Timestamp.now()
      });

    } else {
      // Create new billing
      billingId = doc(billingsRef).id;
      const billingRef = doc(db, 'customers', customerId, 'billings', billingId);
      
      const billingData = {
        month,
        customerId,
        totalAmountRs: totalAmount,
        totalLitres: totalLitres,
        paidAmountRs: 0,
        balance: totalAmount,
        status: totalAmount > 0 ? 'unpaid' : 'paid',
        attendanceCount: attendanceDetails.length,
        generatedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      batch.set(billingRef, billingData);
    }

    // Commit the batch
    await batch.commit();

    // 3. Fetch the updated/created billing for response
    const updatedBillingRef = doc(db, 'customers', customerId, 'billings', billingId);
    const updatedBillingDoc = await getDoc(updatedBillingRef);

    return res.status(200).json({
      success: true,
      billing: {
        id: billingId,
        ...updatedBillingDoc.data(),
        // Convert Timestamps for response
        generatedAt: updatedBillingDoc.data().generatedAt?.toDate ? 
          updatedBillingDoc.data().generatedAt.toDate().toISOString() : 
          new Date(updatedBillingDoc.data().generatedAt).toISOString(),
        updatedAt: updatedBillingDoc.data().updatedAt?.toDate ? 
          updatedBillingDoc.data().updatedAt.toDate().toISOString() : 
          new Date(updatedBillingDoc.data().updatedAt).toISOString()
      },
      summary: {
        totalAmount,
        totalLitres,
        attendanceCount: attendanceDetails.length,
        daysWithAttendance: [...new Set(attendanceDetails.map(a => a.date))].length
      }
    });

  } catch (error) {
    console.error('Balance update error:', {
      message: error.message,
      code: error.code,
      customerId: req.body?.customerId,
      month: req.body?.month
    });

    // Handle index errors
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        error: 'Database index required',
        details: 'Please create index for attendance date queries in Firebase Console'
      });
    }

    // Check if customer exists
    if (req.body?.customerId) {
      try {
        const customerDoc = await getDoc(doc(db, 'customers', req.body.customerId));
        if (!customerDoc.exists()) {
          return res.status(404).json({ error: 'Customer not found' });
        }
      } catch (customerError) {
        // Continue with original error
      }
    }

    return res.status(500).json({ 
      error: 'Failed to update balance',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}