// import prisma from '../../../../lib/prisma';

// export default async function handler(req, res) {
//   const { id } = req.query;

//   try {
//     const customer = await prisma.customer.findUnique({
//       where: { id: Number(id) },
//       include: {
//         payments: {
//           orderBy: { paymentDate: 'desc' },
//           take: 10
//         },
//         billings: {
//           orderBy: { month: 'desc' },
//           take: 12
//         }
//       }
//     });

//     if (!customer) {
//       return res.status(404).json({ message: 'Customer not found' });
//     }

//     return res.status(200).json({
//       ...customer,
//       phone: customer.contact || 'N/A'
//     });
//   } catch (error) {
//     console.error('Error:', error);
//     return res.status(500).json({ 
//       message: 'Server error',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// }



// pages/api/customers/[id]/index.js
import { db } from '../../../../lib/firebase';
import { 
  doc, 
  getDoc, 
  collection, 
  query, 
  orderBy, 
  limit, 
  getDocs 
} from 'firebase/firestore';

export default async function handler(req, res) {
  const { id } = req.query;

  try {
    // 1. Get customer details
    const customerRef = doc(db, 'customers', id);
    const customerDoc = await getDoc(customerRef);

    if (!customerDoc.exists()) {
      return res.status(404).json({ 
        success: false,
        message: 'Customer not found',
        customerId: id 
      });
    }

    const customerData = customerDoc.data();

    // 2. Fetch recent payments (from billing/payments subcollections)
    const recentPayments = await getRecentPayments(id);
    
    // 3. Fetch recent billings
    const recentBillings = await getRecentBillings(id);

    // 4. Calculate some summary stats
    const summary = await calculateCustomerSummary(id, customerData);

    return res.status(200).json({
      success: true,
      customer: {
        id: customerDoc.id,
        ...customerData,
        // Ensure backward compatibility
        phone: customerData.contact || 'N/A',
        contact: customerData.contact || 'N/A'
      },
      payments: recentPayments,
      billings: recentBillings,
      summary: summary
    });

  } catch (error) {
    console.error('Error fetching customer details:', {
      message: error.message,
      code: error.code,
      customerId: id
    });

    return res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Helper function to get recent payments
async function getRecentPayments(customerId) {
  try {
    // Get all billings first
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingsQuery = query(billingsRef, orderBy('month', 'desc'), limit(5));
    const billingsSnapshot = await getDocs(billingsQuery);

    const allPayments = [];
    
    // Get payments from each billing
    for (const billingDoc of billingsSnapshot.docs) {
      const paymentsRef = collection(db, 'customers', customerId, 'billings', billingDoc.id, 'payments');
      const paymentsQuery = query(paymentsRef, orderBy('paymentDate', 'desc'), limit(3));
      const paymentsSnapshot = await getDocs(paymentsQuery);
      
      paymentsSnapshot.forEach((paymentDoc) => {
        const paymentData = paymentDoc.data();
        allPayments.push({
          id: paymentDoc.id,
          billingId: billingDoc.id,
          month: billingDoc.data().month,
          ...paymentData,
          paymentDate: paymentData.paymentDate?.toDate ? 
            paymentData.paymentDate.toDate().toISOString() : 
            new Date(paymentData.paymentDate).toISOString()
        });
      });
    }

    // Sort by payment date and limit to 10
    return allPayments
      .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
      .slice(0, 10);

  } catch (error) {
    console.error('Error fetching payments:', error.message);
    return [];
  }
}

// Helper function to get recent billings
async function getRecentBillings(customerId) {
  try {
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingsQuery = query(billingsRef, orderBy('month', 'desc'), limit(12));
    const billingsSnapshot = await getDocs(billingsQuery);

    const billings = [];
    billingsSnapshot.forEach((doc) => {
      const data = doc.data();
      billings.push({
        id: doc.id,
        ...data,
        // Convert timestamps
        generatedAt: data.generatedAt?.toDate ? 
          data.generatedAt.toDate().toISOString() : 
          new Date(data.generatedAt).toISOString(),
        updatedAt: data.updatedAt?.toDate ? 
          data.updatedAt.toDate().toISOString() : 
          new Date(data.updatedAt).toISOString()
      });
    });

    return billings;
  } catch (error) {
    console.error('Error fetching billings:', error.message);
    return [];
  }
}

// Helper function to calculate customer summary
async function calculateCustomerSummary(customerId, customerData) {
  try {
    // Get all billings
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingsSnapshot = await getDocs(billingsRef);

    let totalAmount = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    let billingCount = 0;
    const billingMonths = [];

    billingsSnapshot.forEach((doc) => {
      const data = doc.data();
      totalAmount += data.totalAmountRs || 0;
      totalPaid += data.paidAmountRs || 0;
      totalBalance += data.balance || 0;
      billingCount++;
      billingMonths.push(data.month);
    });

    // Get attendance count for current month
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const [year, month] = currentMonth.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const attendanceQuery = query(
      collection(db, 'customers', customerId, 'attendances'),
      where('date', '>=', Timestamp.fromDate(startDate)),
      where('date', '<=', Timestamp.fromDate(endDate))
    );
    
    const attendanceSnapshot = await getDocs(attendanceQuery);
    const currentMonthAttendance = attendanceSnapshot.size;

    return {
      totalAmount,
      totalPaid,
      totalBalance,
      billingCount,
      billingMonths: billingMonths.sort().reverse(), // Latest first
      currentMonthAttendance,
      customerSince: customerData.createdAt || 'N/A',
      isActive: customerData.isActive !== false // Default to true if not set
    };
  } catch (error) {
    console.error('Error calculating summary:', error.message);
    return {
      totalAmount: 0,
      totalPaid: 0,
      totalBalance: 0,
      billingCount: 0,
      billingMonths: [],
      currentMonthAttendance: 0,
      customerSince: 'N/A',
      isActive: true
    };
  }
}