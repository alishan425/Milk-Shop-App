// import prisma from '../../../lib/prisma';
// import { v4 as uuidv4 } from 'uuid';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const { month, block = 'all', search = '' } = req.query;

//     // Validate required parameters
//     if (!month) {
//       return res.status(400).json({ 
//         message: 'Month parameter is required',
//         example: '?month=2023-08' 
//       });
//     }

//     // Validate month format (YYYY-MM)
//     if (!/^\d{4}-\d{2}$/.test(month)) {
//       return res.status(400).json({ 
//         message: 'Invalid month format',
//         correctFormat: 'YYYY-MM' 
//       });
//     }

//     // Calculate date range for the month
//     const startDate = new Date(month);
//     const endDate = new Date(new Date(month).setMonth(startDate.getMonth() + 1) - 1);

//     // Fetch customers with their related data
//     const customers = await prisma.customer.findMany({
//       where: {
//         isActive: true,
//         ...(block !== 'all' && { block }),
//         ...(search && {
//           OR: [
//             { name: { contains: search, mode: 'insensitive' } },
//             { houseNo: { contains: search, mode: 'insensitive' } }
//           ]
//         })
//       },
//       include: {
//         billings: {
//           where: { month },
//           take: 1
//         },
//         attendances: {
//           where: {
//             date: {
//               gte: startDate,
//               lte: endDate
//             }
//           }
//         },
//         payments: {
//           where: {
//             billing: { month }
//           },
//           orderBy: {
//             paymentDate: 'desc'
//           },
//           take: 1
//         }
//       },
//       orderBy: [
//         { block: 'asc' },
//         { houseNo: 'asc' }
//       ]
//     });

//     // Transform customer data for response
//     const transformedCustomers = customers.map(customer => {
//       const billing = customer.billings[0] || null;
//       const attendances = customer.attendances || [];
//       const lastPayment = customer.payments[0] || null;
      
//       // Calculate total amount from attendance records
//       const totalAmount = attendances.reduce((sum, attendance) => sum + (attendance.totalRs || 0), 0);
//       const paidAmount = billing?.paidAmountRs || 0;
//       const balance = totalAmount - paidAmount;

//       // Determine payment status
//       let paymentStatus = 'unpaid';
//       if (paidAmount >= totalAmount && totalAmount > 0) {
//         paymentStatus = 'paid';
//       } else if (paidAmount > 0) {
//         paymentStatus = 'partial';
//       }

//       return {
//         id: customer.id,
//         name: customer.name,
//         houseNo: customer.houseNo,
//         block: customer.block,
//         contact: customer.contact,
//         milkType: customer.milkType,
//         shift: customer.shift,
//         totalAmount,
//         paidAmount,
//         balance,
//         paymentStatus,
//         attendanceCount: attendances.length,
//         lastPaymentDate: billing?.lastPaymentDate,
//         receiptId: lastPayment?.receiptId || null,
//         days: attendances.map(attendance => ({
//           date: attendance.date,
//           litres: attendance.quantityLtr,
//           amount: attendance.totalRs
//         }))
//       };
//     });

//     return res.status(200).json(transformedCustomers);
//   } catch (error) {
//     console.error('Error in /api/billing/customers:', error);
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Please try again later'
//     });
//   }
// }







// // pages/api/billing/customers.js
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   orderBy,
//   Timestamp
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const { month, block = 'all', search = '' } = req.query;

//     // Validate required parameters
//     if (!month) {
//       return res.status(400).json({ 
//         message: 'Month parameter is required',
//         example: '?month=2024-01' 
//       });
//     }

//     // Validate month format (YYYY-MM)
//     if (!/^\d{4}-\d{2}$/.test(month)) {
//       return res.status(400).json({ 
//         message: 'Invalid month format',
//         correctFormat: 'YYYY-MM' 
//       });
//     }

//     // Calculate date range for the month
//     const [year, monthNum] = month.split('-').map(Number);
//     const startDate = new Date(year, monthNum - 1, 1);
//     const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
    
//     const startTimestamp = Timestamp.fromDate(startDate);
//     const endTimestamp = Timestamp.fromDate(endDate);

//     // Build customer query conditions
//     let customerConditions = [
//       where('isActive', '==', true)
//     ];
    
//     if (block !== 'all') {
//       customerConditions.push(where('block', '==', block));
//     }
    
//     // Note: Firestore doesn't support OR queries with different fields easily
//     // We'll filter in JavaScript for search

//     // Fetch customers
//     const customersQuery = query(
//       collection(db, 'customers'),
//       ...customerConditions,
//       orderBy('block', 'asc'),
//       orderBy('houseNo', 'asc')
//     );
    
//     const customersSnapshot = await getDocs(customersQuery);

//     // Process each customer in parallel
//     const customerPromises = [];
//     const customerDocs = [];

//     customersSnapshot.forEach((doc) => {
//       const customer = doc.data();
      
//       // Apply search filter in JavaScript
//       if (search) {
//         const searchLower = search.toLowerCase();
//         const nameMatch = customer.name?.toLowerCase().includes(searchLower);
//         const houseNoMatch = customer.houseNo?.toLowerCase().includes(searchLower);
        
//         if (!nameMatch && !houseNoMatch) {
//           return; // Skip this customer
//         }
//       }

//       customerDocs.push({
//         id: doc.id,
//         ...customer
//       });

//       // Create promise for each customer's related data
//       customerPromises.push(
//         Promise.all([
//           // Fetch billing for this month
//           getDocs(query(
//             collection(db, 'customers', doc.id, 'billings'),
//             where('month', '==', month)
//           )),
          
//           // Fetch attendance for this month
//           getDocs(query(
//             collection(db, 'customers', doc.id, 'attendances'),
//             where('date', '>=', startTimestamp),
//             where('date', '<=', endTimestamp),
//             orderBy('date', 'asc')
//           )),
          
//           // Fetch latest payment for this billing
//           getDocs(query(
//             collection(db, 'customers', doc.id, 'billings'),
//             where('month', '==', month)
//           )).then(billingSnapshot => {
//             if (billingSnapshot.empty) return Promise.resolve([]);
//             const billingId = billingSnapshot.docs[0].id;
//             return getDocs(query(
//               collection(db, 'customers', doc.id, 'billings', billingId, 'payments'),
//               orderBy('paymentDate', 'desc'),
//               limit(1)
//             ));
//           })
//         ])
//       );
//     });

//     // Wait for all data to be fetched
//     const allCustomerData = await Promise.all(customerPromises);
    
//     // Transform customer data for response
//     const transformedCustomers = customerDocs.map((customer, index) => {
//       const [billingSnapshot, attendanceSnapshot, paymentSnapshot] = allCustomerData[index];
//       const billing = billingSnapshot.empty ? null : billingSnapshot.docs[0].data();
//       const attendances = attendanceSnapshot.docs.map(doc => ({
//         id: doc.id,
//         ...doc.data(),
//         date: doc.data().date?.toDate ? doc.data().date.toDate() : new Date(doc.data().date)
//       }));
      
//       const lastPayment = paymentSnapshot.empty ? null : paymentSnapshot.docs[0]?.data();
      
//       // Calculate total amount from attendance records
//       const totalAmount = attendances.reduce((sum, attendance) => sum + (attendance.totalRs || 0), 0);
//       const paidAmount = billing?.paidAmountRs || 0;
//       const balance = totalAmount - paidAmount;

//       // Determine payment status
//       let paymentStatus = 'unpaid';
//       if (paidAmount >= totalAmount && totalAmount > 0) {
//         paymentStatus = 'paid';
//       } else if (paidAmount > 0) {
//         paymentStatus = 'partial';
//       }

//       return {
//         id: customer.id,
//         name: customer.name,
//         houseNo: customer.houseNo,
//         block: customer.block,
//         contact: customer.contact,
//         milkType: customer.milkType,
//         shift: customer.shift,
//         totalAmount,
//         paidAmount,
//         balance,
//         paymentStatus,
//         attendanceCount: attendances.length,
//         lastPaymentDate: billing?.lastPaymentDate,
//         receiptId: lastPayment?.receiptId || null,
//         days: attendances.map(attendance => ({
//           date: attendance.date,
//           litres: attendance.quantityLtr,
//           amount: attendance.totalRs
//         })),
//         billingId: billingSnapshot.empty ? null : billingSnapshot.docs[0].id
//       };
//     });

//     return res.status(200).json(transformedCustomers);
    
//   } catch (error) {
//     console.error('Error in /api/billing/customers:', error);
    
//     // Handle Firestore index errors
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({ 
//         message: 'Database index required. Please check Firebase console.',
//         error: 'Index missing for query'
//       });
//     }
    
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Please try again later'
//     });
//   }
// }



// pages/api/billing/customers.js - UPDATED FOR FLAT STRUCTURE
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy,
  Timestamp
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { month, block = 'all', search = '' } = req.query;

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ 
        message: 'Invalid month format. Use YYYY-MM',
        example: '?month=2025-01'
      });
    }

    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
    
    const startTimestamp = Timestamp.fromDate(startDate);
    const endTimestamp = Timestamp.fromDate(endDate);

    console.log('📅 Fetching billing for:', { month, year, monthNum });

    // Build customer query
    let customerConditions = [where('isActive', '==', true)];
    
    if (block !== 'all') {
      customerConditions.push(where('block', '==', block));
    }

    // Fetch customers
    const customersQuery = query(
      collection(db, 'customers'),
      ...customerConditions,
      orderBy('block', 'asc'),
      orderBy('houseNo', 'asc')
    );
    
    const customersSnapshot = await getDocs(customersQuery);

    // Fetch ALL attendance for this month from flat collection
    const attendanceQuery = query(
      collection(db, 'attendances'),
      where('year', '==', year),
      where('month', '==', monthNum)
    );

    const attendanceSnapshot = await getDocs(attendanceQuery);

    // Group attendance by customerId
    const attendanceByCustomer = {};
    attendanceSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const customerId = data.customerId;
      
      if (!attendanceByCustomer[customerId]) {
        attendanceByCustomer[customerId] = [];
      }
      
      attendanceByCustomer[customerId].push({
        id: docSnap.id,
        ...data,
        date: data.date?.toDate ? data.date.toDate() : new Date(data.date)
      });
    });

    console.log(`✅ Found ${Object.keys(attendanceByCustomer).length} customers with attendance`);

    // Fetch billing records
    const billingQuery = query(
      collection(db, 'billings'),
      where('month', '==', month)
    );
    const billingSnapshot = await getDocs(billingQuery);

    // Group billing by customerId
    const billingByCustomer = {};
    billingSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      billingByCustomer[data.customerId] = {
        id: docSnap.id,
        ...data
      };
    });

    // Transform customer data
    const transformedCustomers = [];
    
    customersSnapshot.forEach((docSnap) => {
      const customer = docSnap.data();
      const customerId = docSnap.id;
      
      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const nameMatch = customer.name?.toLowerCase().includes(searchLower);
        const houseNoMatch = customer.houseNo?.toLowerCase().includes(searchLower);
        
        if (!nameMatch && !houseNoMatch) return;
      }

      const attendances = attendanceByCustomer[customerId] || [];
      const billing = billingByCustomer[customerId] || {};
      
      // Calculate totals
      const totalAmount = attendances.reduce((sum, att) => sum + (att.totalRs || 0), 0);
      const paidAmount = billing.paidAmountRs || 0;
      const balance = totalAmount - paidAmount;

      // Determine payment status
      let paymentStatus = 'unpaid';
      if (paidAmount >= totalAmount && totalAmount > 0) {
        paymentStatus = 'paid';
      } else if (paidAmount > 0) {
        paymentStatus = 'partial';
      }

      transformedCustomers.push({
        id: customerId,
        name: customer.name,
        houseNo: customer.houseNo,
        block: customer.block,
        contact: customer.contact,
        milkType: customer.milkType,
        shift: customer.shift,
        totalAmount,
        paidAmount,
        balance,
        paymentStatus,
        attendanceCount: attendances.length,
        lastPaymentDate: billing.lastPaymentDate || null,
        receiptId: billing.receiptId || null,
        days: attendances.map(att => ({
          date: att.date,
          litres: att.quantityLtr,
          amount: att.totalRs,
          shift: att.shift
        })),
        billingId: billing.id || null
      });
    });

    console.log(`✅ Returning ${transformedCustomers.length} customers`);
    return res.status(200).json(transformedCustomers);
    
  } catch (error) {
    console.error('❌ Error in /api/billing/customers:', error);
    
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        message: 'Database index required',
        error: 'Index missing for query'
      });
    }
    
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Try again later'
    });
  }
}