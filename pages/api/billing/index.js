// // pages/api/billing/index.js
// import prisma from '../../../lib/prisma';

// export default async function handler(req, res) {
//   const { customerId, month } = req.query;

//   if (!customerId || !month) {
//     return res.status(400).json({ error: 'customerId and month are required' });
//   }

//   try {
//     // Get billing summary for the customer and month
//     const attendanceRecords = await prisma.attendance.findMany({
//       where: {
//         customerId: Number(customerId),
//         date: {
//           gte: new Date(`${month}-01`),
//           lt: new Date(new Date(`${month}-01`).setMonth(new Date(`${month}-01`).getMonth() + 1))
//         }
//       },
//       select: {
//         date: true,
//         quantityLtr: true,
//         totalRs: true
//       }
//     });

//     const payments = await prisma.payment.findMany({
//       where: {
//         customerId: Number(customerId),
//         month
//       },
//       select: {
//         amount: true
//       }
//     });

//     const totalAmount = attendanceRecords.reduce((sum, record) => sum + (record.totalRs || 0), 0);
//     const paidAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
//     const balance = totalAmount - paidAmount;

//     res.status(200).json({
//       totalAmountRs: totalAmount,
//       paidAmountRs: paidAmount,
//       balance,
//       status: balance <= 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
//       records: attendanceRecords
//     });
//   } catch (error) {
//     console.error('Error fetching billing data:', error);
//     res.status(500).json({ error: 'Failed to fetch billing data' });
//   }
// }




// // pages/api/billing/index.js
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   Timestamp 
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const { customerId, month } = req.query;

//   if (!customerId || !month) {
//     return res.status(400).json({ 
//       error: 'customerId and month are required',
//       example: '?customerId=abc123&month=2024-01' 
//     });
//   }

//   // Validate month format
//   if (!/^\d{4}-\d{2}$/.test(month)) {
//     return res.status(400).json({ 
//       error: 'Invalid month format',
//       correctFormat: 'YYYY-MM' 
//     });
//   }

//   try {
//     // Calculate date range for the month
//     const [year, monthNum] = month.split('-').map(Number);
//     const startDate = new Date(year, monthNum - 1, 1);
//     const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
    
//     const startTimestamp = Timestamp.fromDate(startDate);
//     const endTimestamp = Timestamp.fromDate(endDate);

//     // Fetch attendance records for the month
//     const attendanceQuery = query(
//       collection(db, 'customers', customerId, 'attendances'),
//       where('date', '>=', startTimestamp),
//       where('date', '<=', endTimestamp)
//     );
    
//     const attendanceSnapshot = await getDocs(attendanceQuery);

//     // Calculate total from attendance
//     const attendanceRecords = [];
//     let totalAmount = 0;
    
//     attendanceSnapshot.forEach((doc) => {
//       const data = doc.data();
//       const record = {
//         id: doc.id,
//         date: data.date?.toDate ? data.date.toDate().toISOString().split('T')[0] : new Date(data.date).toISOString().split('T')[0],
//         quantityLtr: data.quantityLtr || 0,
//         totalRs: data.totalRs || 0,
//         shift: data.shift || 'Morning',
//         milkType: data.milkType || 'Majah'
//       };
      
//       attendanceRecords.push(record);
//       totalAmount += record.totalRs;
//     });

//     // Sort attendance by date
//     attendanceRecords.sort((a, b) => new Date(a.date) - new Date(b.date));

//     // Fetch billing for this month to get payments
//     const billingQuery = query(
//       collection(db, 'customers', customerId, 'billings'),
//       where('month', '==', month)
//     );
    
//     const billingSnapshot = await getDocs(billingQuery);
//     let paidAmount = 0;
//     let billingId = null;

//     if (!billingSnapshot.empty) {
//       const billingDoc = billingSnapshot.docs[0];
//       const billingData = billingDoc.data();
//       billingId = billingDoc.id;
//       paidAmount = billingData.paidAmountRs || 0;

//       // If billing exists, we can also fetch detailed payments
//       const paymentsQuery = query(
//         collection(db, 'customers', customerId, 'billings', billingId, 'payments')
//       );
      
//       const paymentsSnapshot = await getDocs(paymentsQuery);
      
//       // Alternative: Use billing.paidAmountRs which should be accurate
//       // If you want to recalculate from payments:
//       // let recalculatedPaidAmount = 0;
//       // paymentsSnapshot.forEach((doc) => {
//       //   recalculatedPaidAmount += doc.data().amount || 0;
//       // });
//       // paidAmount = recalculatedPaidAmount;
//     }

//     // Calculate balance
//     const balance = totalAmount - paidAmount;

//     // Determine status
//     let status = 'unpaid';
//     if (balance <= 0 && totalAmount > 0) {
//       status = 'paid';
//     } else if (paidAmount > 0) {
//       status = 'partial';
//     }

//     res.status(200).json({
//       customerId,
//       month,
//       totalAmountRs: totalAmount,
//       paidAmountRs: paidAmount,
//       balance,
//       status,
//       billingExists: !billingSnapshot.empty,
//       billingId,
//       recordCount: attendanceRecords.length,
//       records: attendanceRecords,
//       summary: {
//         totalDays: attendanceRecords.length,
//         totalLitres: attendanceRecords.reduce((sum, r) => sum + (r.quantityLtr || 0), 0),
//         averageDaily: attendanceRecords.length > 0 ? 
//           totalAmount / attendanceRecords.length : 0
//       }
//     });
    
//   } catch (error) {
//     console.error('Error fetching billing data:', {
//       message: error.message,
//       code: error.code,
//       customerId,
//       month
//     });
    
//     // Check if customer exists
//     try {
//       const customerDoc = await getDoc(doc(db, 'customers', customerId));
//       if (!customerDoc.exists()) {
//         return res.status(404).json({ error: 'Customer not found' });
//       }
//     } catch (customerError) {
//       // Continue with general error
//     }
    
//     // Handle specific Firestore errors
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({ 
//         error: 'Database index required',
//         details: 'Please create an index for attendance date queries in Firebase Console'
//       });
//     }
    
//     res.status(500).json({ 
//       error: 'Failed to fetch billing data',
//       ...(process.env.NODE_ENV === 'development' && { details: error.message })
//     });
//   }
// }









// pages/api/billing/index.js (GET /api/billing?customerId=...&month=...)
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, // Added
  Timestamp 
} from 'firebase/firestore';

export default async function handler(req, res) {
  const { customerId, month } = req.query;

  if (!customerId || !month) {
    return res.status(400).json({ 
      error: 'customerId and month are required',
      example: '?customerId=abc123&month=2025-12' 
    });
  }

  // Validate month format
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ 
      error: 'Invalid month format',
      correctFormat: 'YYYY-MM' 
    });
  }

  try {
    // Check if customer exists
    const customerRef = doc(db, 'customers', customerId);
    const customerDoc = await getDoc(customerRef);
    if (!customerDoc.exists()) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Calculate date range for the month
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
    
    // Fetch attendance records for customer + month from FLAT collection (requires index on customerId+year+month)
    const attendanceQuery = query(
      collection(db, 'attendances'),
      where('customerId', '==', customerId),
      where('year', '==', year),
      where('month', '==', monthNum)
    );
    
    const attendanceSnapshot = await getDocs(attendanceQuery);

    // Calculate total from attendance
    const attendanceRecords = [];
    let totalAmount = 0;
    
    attendanceSnapshot.forEach((doc) => {
      const data = doc.data();
      const record = {
        id: doc.id,
        date: data.date?.toDate ? data.date.toDate().toISOString().split('T')[0] : new Date(data.date).toISOString().split('T')[0],
        quantityLtr: data.quantityLtr || 0,
        totalRs: data.totalRs || 0,
        shift: data.shift || 'Morning',
        milkType: data.milkType || 'Majah'
      };
      
      attendanceRecords.push(record);
      totalAmount += record.totalRs;
    });

    // Sort attendance by date
    attendanceRecords.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Fetch billing for this customer + month from FLAT collection
    const billingDocId = `${customerId}_${month}`;
    const billingRef = doc(db, 'billings', billingDocId);
    const billingDoc = await getDoc(billingRef);
    
    let paidAmount = 0;
    let billingId = null;

    if (billingDoc.exists()) {
      const billingData = billingDoc.data();
      billingId = billingDoc.id;
      paidAmount = billingData.paidAmountRs || 0;
    }

    // Calculate balance
    const balance = totalAmount - paidAmount;

    // Determine status
    let status = 'unpaid';
    if (balance <= 0 && totalAmount > 0) {
      status = 'paid';
    } else if (paidAmount > 0) {
      status = 'partial';
    }

    res.status(200).json({
      customerId,
      month,
      totalAmountRs: totalAmount,
      paidAmountRs: paidAmount,
      balance,
      status,
      billingExists: billingDoc.exists(),
      billingId,
      recordCount: attendanceRecords.length,
      records: attendanceRecords,
      summary: {
        totalDays: attendanceRecords.length,
        totalLitres: attendanceRecords.reduce((sum, r) => sum + (r.quantityLtr || 0), 0),
        averageDaily: attendanceRecords.length > 0 ? 
          totalAmount / attendanceRecords.length : 0
      }
    });
    
  } catch (error) {
    console.error('Error fetching billing data:', {
      message: error.message,
      code: error.code,
      customerId,
      month
    });
    
    // Handle specific Firestore errors
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        error: 'Database index required',
        details: 'Create composite index on attendances (customerId, year, month) in Firebase Console'
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to fetch billing data',
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
}