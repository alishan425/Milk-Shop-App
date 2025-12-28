// // pages/api/billing/payment.js
// import { db } from '../../../lib/firebase';
// import { 
//   doc, 
//   getDoc, 
//   addDoc, 
//   updateDoc, 
//   collection, 
//   query, 
//   where, 
//   getDocs,
//   Timestamp,
//   writeBatch
// } from 'firebase/firestore';
// import { v4 as uuidv4 } from 'uuid';

// export default async function handler(req, res) {
//   if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

//   try {
//     const { customerId, amount, paymentMode, month, receivedBy } = req.body;

//     // Validate input
//     if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
//       return res.status(400).json({ 
//         message: 'Missing required fields',
//         required: ['customerId', 'amount', 'paymentMode', 'month', 'receivedBy']
//       });
//     }

//     const paymentAmount = parseFloat(amount);
//     if (isNaN(paymentAmount) || paymentAmount <= 0) {
//       return res.status(400).json({ message: 'Invalid payment amount' });
//     }

//     const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

//     // Firestore batch for atomic operations
//     const batch = writeBatch(db);

//     // 1. Get current billing from customer's billings subcollection
//     const billingsRef = collection(db, 'customers', customerId, 'billings');
//     const billingQuery = query(billingsRef, where('month', '==', month));
//     const billingSnapshot = await getDocs(billingQuery);

//     if (billingSnapshot.empty) {
//       // Option 1: Create billing if it doesn't exist
//       // You need to calculate totalAmount first
//       return res.status(404).json({ 
//         message: 'No billing record found for this customer/month',
//         suggestion: 'Create billing record first or generate from attendance'
//       });
      
//       // Option 2: Auto-create billing (requires totalAmount calculation)
//       // const billingRef = doc(billingsRef);
//       // const totalAmount = await calculateTotalFromAttendance(customerId, month);
//       // batch.set(billingRef, {
//       //   month,
//       //   totalAmountRs: totalAmount,
//       //   paidAmountRs: paymentAmount,
//       //   balance: totalAmount - paymentAmount,
//       //   status: paymentAmount >= totalAmount ? 'paid' : 'partial',
//       //   customerId,
//       //   generatedAt: Timestamp.now(),
//       //   updatedAt: Timestamp.now()
//       // });
//       // billingId = billingRef.id;
//     }

//     const billingDoc = billingSnapshot.docs[0];
//     const billingData = billingDoc.data();
//     const billingId = billingDoc.id;

//     // 2. Create payment in payments subcollection under the billing
//     const paymentsRef = collection(db, 'customers', customerId, 'billings', billingId, 'payments');
//     const paymentData = {
//       amount: paymentAmount,
//       paymentMode,
//       receivedBy,
//       customerId: customerId,
//       billingId: billingId,
//       month,
//       receiptId,
//       paymentDate: Timestamp.now(),
//       createdAt: Timestamp.now()
//     };

//     // Create payment document reference
//     const paymentRef = doc(paymentsRef); // Firestore will generate ID
//     batch.set(paymentRef, paymentData);

//     // 3. Update billing record
//     const newPaidAmount = (billingData.paidAmountRs || 0) + paymentAmount;
//     const newBalance = (billingData.totalAmountRs || 0) - newPaidAmount;
    
//     let newStatus = 'unpaid';
//     if (newPaidAmount >= (billingData.totalAmountRs || 0) && (billingData.totalAmountRs || 0) > 0) {
//       newStatus = 'paid';
//     } else if (newPaidAmount > 0) {
//       newStatus = 'partial';
//     }

//     const billingUpdate = {
//       paidAmountRs: newPaidAmount,
//       balance: newBalance,
//       status: newStatus,
//       updatedAt: Timestamp.now()
//     };

//     const billingRef = doc(db, 'customers', customerId, 'billings', billingId);
//     batch.update(billingRef, billingUpdate);

//     // 4. Commit the batch (atomic operation)
//     await batch.commit();

//     // Fetch updated documents for response
//     const [updatedBillingDoc, createdPaymentDoc] = await Promise.all([
//       getDoc(billingRef),
//       getDoc(paymentRef)
//     ]);

//     return res.status(201).json({
//       success: true,
//       receiptId: receiptId,
//       payment: {
//         id: createdPaymentDoc.id,
//         ...createdPaymentDoc.data(),
//         // Convert Timestamps for frontend
//         paymentDate: createdPaymentDoc.data().paymentDate?.toDate ? 
//           createdPaymentDoc.data().paymentDate.toDate().toISOString() : 
//           new Date(createdPaymentDoc.data().paymentDate).toISOString()
//       },
//       billing: {
//         id: updatedBillingDoc.id,
//         ...updatedBillingDoc.data(),
//         // Convert Timestamps for frontend
//         updatedAt: updatedBillingDoc.data().updatedAt?.toDate ? 
//           updatedBillingDoc.data().updatedAt.toDate().toISOString() : 
//           new Date(updatedBillingDoc.data().updatedAt).toISOString()
//       }
//     });

//   } catch (error) {
//     console.error('Payment processing error:', {
//       message: error.message,
//       code: error.code,
//       customerId: req.body?.customerId,
//       month: req.body?.month,
//       timestamp: new Date().toISOString()
//     });
    
//     // Handle specific Firestore errors
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({
//         message: 'Database index required',
//         details: 'Please create an index for billing month queries in Firebase Console'
//       });
//     }
    
//     return res.status(500).json({
//       message: 'Payment processing failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// }





// // pages/api/billing/payment.js
// import { db } from '../../../lib/firebase';
// import { 
//   doc, 
//   getDoc, 
//   addDoc, 
//   updateDoc, 
//   collection, 
//   query, 
//   where, 
//   getDocs,
//   Timestamp,
//   writeBatch,
//   serverTimestamp
// } from 'firebase/firestore';
// import { v4 as uuidv4 } from 'uuid';

// // Helper function to calculate billing total from attendance
// async function calculateBillingTotal(customerId, month) {
//   try {
//     // Fetch attendance records for this customer and month
//     const attendanceRef = collection(db, 'attendance');
//     const attendanceQuery = query(
//       attendanceRef,
//       where('customerId', '==', customerId),
//       where('month', '==', month)
//     );
    
//     const attendanceSnapshot = await getDocs(attendanceQuery);
    
//     if (attendanceSnapshot.empty) {
//       console.log(`No attendance found for customer ${customerId}, month ${month}`);
//       return 0; // No attendance = no billing
//     }
    
//     // Calculate total from attendance records
//     let totalAmount = 0;
//     let totalLiters = 0;
    
//     attendanceSnapshot.forEach((doc) => {
//       const data = doc.data();
//       totalAmount += data.totalRs || 0;
//       totalLiters += data.quantityLtr || 0;
//     });
    
//     console.log(`Calculated billing: Rs. ${totalAmount} for ${totalLiters}L`);
//     return {
//       totalAmountRs: totalAmount,
//       totalLiters: totalLiters,
//       attendanceCount: attendanceSnapshot.size
//     };
    
//   } catch (error) {
//     console.error('Error calculating billing total:', error);
//     return { totalAmountRs: 0, totalLiters: 0, attendanceCount: 0 };
//   }
// }

// export default async function handler(req, res) {
//   if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

//   try {
//     const { customerId, amount, paymentMode, month, receivedBy } = req.body;

//     // Validate input
//     if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
//       return res.status(400).json({ 
//         message: 'Missing required fields',
//         required: ['customerId', 'amount', 'paymentMode', 'month', 'receivedBy']
//       });
//     }

//     const paymentAmount = parseFloat(amount);
//     if (isNaN(paymentAmount) || paymentAmount <= 0) {
//       return res.status(400).json({ message: 'Invalid payment amount' });
//     }

//     const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

//     // Firestore batch for atomic operations
//     const batch = writeBatch(db);

//     // 1. Check if billing exists for this customer/month
//     const billingsRef = collection(db, 'customers', customerId, 'billings');
//     const billingQuery = query(billingsRef, where('month', '==', month));
//     const billingSnapshot = await getDocs(billingQuery);

//     let billingDoc;
//     let billingData;
//     let billingId;
    
//     if (billingSnapshot.empty) {
//       // AUTO-CREATE BILLING RECORD IF IT DOESN'T EXIST
//       console.log(`Creating new billing for customer ${customerId}, month ${month}`);
      
//       // Calculate billing total from attendance
//       const billingCalculations = await calculateBillingTotal(customerId, month);
      
//       // Create new billing document
//       const newBillingRef = doc(billingsRef);
//       billingId = newBillingRef.id;
      
//       const newBillingData = {
//         id: billingId,
//         month: month,
//         totalAmountRs: billingCalculations.totalAmountRs || 0,
//         totalLiters: billingCalculations.totalLiters || 0,
//         attendanceCount: billingCalculations.attendanceCount || 0,
//         paidAmountRs: paymentAmount, // Start with this payment
//         balance: (billingCalculations.totalAmountRs || 0) - paymentAmount,
//         status: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial',
//         customerId: customerId,
//         generatedAt: Timestamp.now(),
//         updatedAt: Timestamp.now(),
//         // Additional fields for consistency with your frontend
//         records: [], // You might want to populate this from attendance
//         paymentStatus: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial'
//       };
      
//       batch.set(newBillingRef, newBillingData);
//       billingData = newBillingData;
      
//     } else {
//       // Billing already exists
//       billingDoc = billingSnapshot.docs[0];
//       billingData = billingDoc.data();
//       billingId = billingDoc.id;
//     }

//     // 2. Create payment in payments subcollection under the billing
//     const paymentsRef = collection(db, 'customers', customerId, 'billings', billingId, 'payments');
//     const paymentData = {
//       amount: paymentAmount,
//       paymentMode,
//       receivedBy,
//       customerId: customerId,
//       billingId: billingId,
//       month,
//       receiptId,
//       paymentDate: Timestamp.now(),
//       createdAt: Timestamp.now()
//     };

//     // Create payment document
//     const paymentRef = doc(paymentsRef);
//     batch.set(paymentRef, paymentData);

//     // 3. Update billing record with new payment
//     if (!billingSnapshot.empty) {
//       // Only update if billing already existed
//       const newPaidAmount = (billingData.paidAmountRs || 0) + paymentAmount;
//       const newBalance = (billingData.totalAmountRs || 0) - newPaidAmount;
      
//       let newStatus = 'unpaid';
//       if (newPaidAmount >= (billingData.totalAmountRs || 0) && (billingData.totalAmountRs || 0) > 0) {
//         newStatus = 'paid';
//       } else if (newPaidAmount > 0) {
//         newStatus = 'partial';
//       }

//       const billingUpdate = {
//         paidAmountRs: newPaidAmount,
//         balance: newBalance,
//         status: newStatus,
//         updatedAt: Timestamp.now(),
//         paymentStatus: newStatus
//       };

//       const billingRef = doc(db, 'customers', customerId, 'billings', billingId);
//       batch.update(billingRef, billingUpdate);
      
//       // Update billingData for response
//       billingData = {
//         ...billingData,
//         ...billingUpdate
//       };
//     }

//     // 4. Also update customer's main document with aggregate totals
//     const customerRef = doc(db, 'customers', customerId);
//     const customerDoc = await getDoc(customerRef);
    
//     if (customerDoc.exists()) {
//       const customerData = customerDoc.data();
//       const newCustomerPaid = (customerData.paidAmount || 0) + paymentAmount;
//       const newCustomerBalance = (customerData.totalAmount || 0) - newCustomerPaid;
      
//       let newCustomerStatus = 'unpaid';
//       if (newCustomerPaid >= (customerData.totalAmount || 0) && (customerData.totalAmount || 0) > 0) {
//         newCustomerStatus = 'paid';
//       } else if (newCustomerPaid > 0) {
//         newCustomerStatus = 'partial';
//       }
      
//       batch.update(customerRef, {
//         paidAmount: newCustomerPaid,
//         balance: newCustomerBalance,
//         paymentStatus: newCustomerStatus,
//         lastPaymentDate: Timestamp.now(),
//         lastPaymentAmount: paymentAmount,
//         updatedAt: Timestamp.now()
//       });
//     }

//     // 5. Commit the batch (atomic operation)
//     await batch.commit();

//     // Fetch updated documents for response
//     const [updatedBillingRef, createdPaymentDoc] = [
//       doc(db, 'customers', customerId, 'billings', billingId),
//       doc(paymentsRef, paymentRef.id)
//     ];
    
//     const [updatedBillingDoc, createdPaymentDocSnap] = await Promise.all([
//       getDoc(updatedBillingRef),
//       getDoc(createdPaymentDoc)
//     ]);

//     // Convert Timestamps for frontend response
//     const formatTimestamp = (timestamp) => {
//       if (!timestamp) return new Date().toISOString();
//       return timestamp.toDate ? timestamp.toDate().toISOString() : new Date(timestamp).toISOString();
//     };

//     return res.status(201).json({
//       success: true,
//       message: 'Payment recorded successfully',
//       receiptId: receiptId,
//       payment: {
//         id: createdPaymentDocSnap.id,
//         ...createdPaymentDocSnap.data(),
//         paymentDate: formatTimestamp(createdPaymentDocSnap.data().paymentDate)
//       },
//       billing: {
//         id: updatedBillingDoc.id,
//         ...updatedBillingDoc.data(),
//         generatedAt: formatTimestamp(updatedBillingDoc.data().generatedAt),
//         updatedAt: formatTimestamp(updatedBillingDoc.data().updatedAt)
//       },
//       billingCreated: billingSnapshot.empty // Indicates if billing was auto-created
//     });

//   } catch (error) {
//     console.error('Payment processing error:', {
//       message: error.message,
//       code: error.code,
//       stack: error.stack,
//       customerId: req.body?.customerId,
//       month: req.body?.month,
//       timestamp: new Date().toISOString()
//     });
    
//     // Handle specific Firestore errors
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({
//         message: 'Database index required. Please create a composite index for: customers/{customerId}/billings where month = month',
//         hint: 'In Firebase Console, go to Firestore > Indexes > Create composite index'
//       });
//     }
    
//     return res.status(500).json({
//       message: 'Payment processing failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
//     });
//   }
// }




// // pages/api/billing/payment.js
// import { db } from '../../../lib/firebase';
// import { 
//   doc, 
//   getDoc, 
//   updateDoc, 
//   collection, 
//   query, 
//   where, 
//   getDocs,
//   Timestamp,
//   writeBatch
// } from 'firebase/firestore';
// import { v4 as uuidv4 } from 'uuid';




// // Helper function to calculate billing total from attendance
// async function calculateBillingTotal(customerId, month) {
//   try {
//     // Fetch attendance records for this customer and month
//     const attendanceRef = collection(db, 'attendances');
//     const attendanceQuery = query(
//       attendanceRef,
//       where('customerId', '==', customerId),
//       where('month', '==', month)
//     );
    
//     const attendanceSnapshot = await getDocs(attendanceQuery);
    
//     if (attendanceSnapshot.empty) {
//       console.log(`No attendance found for customer ${customerId}, month ${month}`);
//       return { totalAmountRs: 0, totalLiters: 0, attendanceCount: 0 };
//     }
    
//     // Calculate total from attendance records
//     let totalAmount = 0;
//     let totalLiters = 0;
    
//     attendanceSnapshot.forEach((doc) => {
//       const data = doc.data();
//       totalAmount += data.totalRs || 0;
//       totalLiters += data.quantityLtr || 0;
//     });
    
//     console.log(`Calculated billing: Rs. ${totalAmount} for ${totalLiters}L`);
//     return {
//       totalAmountRs: totalAmount,
//       totalLiters: totalLiters,
//       attendanceCount: attendanceSnapshot.size
//     };
    
//   } catch (error) {
//     console.error('Error calculating billing total:', error);
//     return { totalAmountRs: 0, totalLiters: 0, attendanceCount: 0 };
//   }
// }

// export default async function handler(req, res) {
//   if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

//   try {
//     const { customerId, amount, paymentMode, month, receivedBy } = req.body;

//     // Validate input
//     if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
//       return res.status(400).json({ 
//         message: 'Missing required fields',
//         required: ['customerId', 'amount', 'paymentMode', 'month', 'receivedBy']
//       });
//     }

//     const paymentAmount = parseFloat(amount);
//     if (isNaN(paymentAmount) || paymentAmount <= 0) {
//       return res.status(400).json({ message: 'Invalid payment amount' });
//     }

//     const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

//     // Firestore batch for atomic operations
//     const batch = writeBatch(db);

//     // 1. Check if billing exists for this customer/month
//     const billingsRef = collection(db, 'customers', customerId, 'billings');
//     const billingQuery = query(billingsRef, where('month', '==', month));
//     const billingSnapshot = await getDocs(billingQuery);

//     let billingData;
//     let billingId;
//     let billingRef;
    
//     if (billingSnapshot.empty) {
//       // AUTO-CREATE BILLING RECORD IF IT DOESN'T EXIST
//       console.log(`Creating new billing for customer ${customerId}, month ${month}`);
      
//       // Calculate billing total from attendance
//       const billingCalculations = await calculateBillingTotal(customerId, month);
      
//       // Create new billing document
//       billingRef = doc(billingsRef);
//       billingId = billingRef.id;
      
//       billingData = {
//         id: billingId,
//         month: month,
//         totalAmountRs: billingCalculations.totalAmountRs || 0,
//         totalLiters: billingCalculations.totalLiters || 0,
//         attendanceCount: billingCalculations.attendanceCount || 0,
//         paidAmountRs: paymentAmount,
//         balance: (billingCalculations.totalAmountRs || 0) - paymentAmount,
//         status: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial',
//         customerId: customerId,
//         generatedAt: Timestamp.now(),
//         updatedAt: Timestamp.now(),
//         paymentStatus: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial',
//         // Server marker for security rules
//         _serverRequest: true,
//         _timestamp: Timestamp.now()
//       };
      
//       batch.set(billingRef, billingData);
      
//     } else {
//       // Billing already exists
//       const billingDoc = billingSnapshot.docs[0];
//       billingData = billingDoc.data();
//       billingId = billingDoc.id;
//       billingRef = doc(db, 'customers', customerId, 'billings', billingId);
//     }

//     // 2. Create payment in payments subcollection under the billing
//     const paymentsRef = collection(db, 'customers', customerId, 'billings', billingId, 'payments');
//     const paymentData = {
//       amount: paymentAmount,
//       paymentMode,
//       receivedBy,
//       customerId: customerId,
//       billingId: billingId,
//       month,
//       receiptId,
//       paymentDate: Timestamp.now(),
//       createdAt: Timestamp.now(),
//       // Server marker for security rules
//       _serverRequest: true,
//       _timestamp: Timestamp.now()
//     };

//     // Create payment document
//     const paymentRef = doc(paymentsRef);
//     batch.set(paymentRef, paymentData);

//     // 3. Update billing record with new payment (if it existed)
//     if (!billingSnapshot.empty) {
//       const newPaidAmount = (billingData.paidAmountRs || 0) + paymentAmount;
//       const newBalance = (billingData.totalAmountRs || 0) - newPaidAmount;
      
//       let newStatus = 'unpaid';
//       if (newPaidAmount >= (billingData.totalAmountRs || 0) && (billingData.totalAmountRs || 0) > 0) {
//         newStatus = 'paid';
//       } else if (newPaidAmount > 0) {
//         newStatus = 'partial';
//       }

//       const billingUpdate = {
//         paidAmountRs: newPaidAmount,
//         balance: newBalance,
//         status: newStatus,
//         updatedAt: Timestamp.now(),
//         paymentStatus: newStatus,
//         // Server marker
//         _serverRequest: true,
//         _timestamp: Timestamp.now()
//       };

//       batch.update(billingRef, billingUpdate);
      
//       // Update billingData for response
//       billingData = {
//         ...billingData,
//         ...billingUpdate
//       };
//     }

//     // 4. Also create a flat payment record for easy querying
//     // const flatPaymentsRef = collection(db, 'payments');
//     // const flatPaymentRef = doc(flatPaymentsRef);
//     // const flatPaymentData = {
//     //   id: flatPaymentRef.id,
//     //   amount: paymentAmount,
//     //   paymentMode,
//     //   receivedBy,
//     //   customerId: customerId,
//     //   billingId: billingId,
//     //   month,
//     //   receiptId,
//     //   paymentDate: Timestamp.now(),
//     //   createdAt: Timestamp.now(),
//     //   // Server marker
//     //   _serverRequest: true,
//     //   _timestamp: Timestamp.now()
//     // };


//     const flatPaymentData = {
//   id: flatPaymentRef.id,
//   amount: paymentAmount,
//   paymentMode,
//   receivedBy,
//   customerId: customerId,
//   billingId: billingId,
//   month, // Keep for reference, but not used for balance calculation
//   receiptId,
//   paymentDate: Timestamp.now(),
//   createdAt: Timestamp.now(),
//   // Server marker
//   _serverRequest: true,
//   _timestamp: Timestamp.now(),
//   // NEW: Store lifetime balance with this payment
//   lifetimeBalanceBefore: currentCustomerBalance, // Get from customer document
//   lifetimeBalanceAfter: newCustomerBalance, // Calculated new balance
//   isLifetimePayment: true // Flag to identify lifetime tracking
// };
    
//     batch.set(flatPaymentRef, flatPaymentData);

//     // 5. Update customer's main document with aggregate totals
//     const customerRef = doc(db, 'customers', customerId);
//     const customerDoc = await getDoc(customerRef);
    
//     if (customerDoc.exists()) {
//       const customerData = customerDoc.data();
//       const newCustomerPaid = (customerData.paidAmount || 0) + paymentAmount;
//       const newCustomerBalance = (customerData.totalAmount || 0) - newCustomerPaid;
      
//       let newCustomerStatus = 'unpaid';
//       if (newCustomerPaid >= (customerData.totalAmount || 0) && (customerData.totalAmount || 0) > 0) {
//         newCustomerStatus = 'paid';
//       } else if (newCustomerPaid > 0) {
//         newCustomerStatus = 'partial';
//       }
      
//       const customerUpdate = {
//         paidAmount: newCustomerPaid,
//         balance: newCustomerBalance,
//         paymentStatus: newCustomerStatus,
//         lastPaymentDate: Timestamp.now(),
//         lastPaymentAmount: paymentAmount,
//         updatedAt: Timestamp.now(),
//         // Server marker
//         _serverRequest: true,
//         _timestamp: Timestamp.now()
//       };
      
//       batch.update(customerRef, customerUpdate);
//     }

//     // 6. Commit the batch (atomic operation)
//     await batch.commit();

//     // Convert Timestamps for frontend response
//     const formatTimestamp = (timestamp) => {
//       if (!timestamp) return new Date().toISOString();
//       if (timestamp.toDate) {
//         return timestamp.toDate().toISOString();
//       } else if (timestamp._seconds) {
//         return new Date(timestamp._seconds * 1000).toISOString();
//       }
//       return new Date(timestamp).toISOString();
//     };

//     return res.status(201).json({
//       success: true,
//       message: 'Payment recorded successfully',
//       receiptId: receiptId,
//       billingCreated: billingSnapshot.empty,
//       payment: {
//         id: paymentRef.id,
//         amount: paymentAmount,
//         paymentMode,
//         receiptId,
//         month,
//         paymentDate: formatTimestamp(paymentData.paymentDate),
//         createdAt: formatTimestamp(paymentData.createdAt)
//       },
//       billing: {
//         id: billingId,
//         month: month,
//         totalAmountRs: billingData.totalAmountRs,
//         paidAmountRs: billingData.paidAmountRs,
//         balance: billingData.balance,
//         status: billingData.status,
//         updatedAt: formatTimestamp(billingData.updatedAt)
//       }
//     });

//   } catch (error) {
//     console.error('Payment processing error:', {
//       message: error.message,
//       code: error.code,
//       customerId: req.body?.customerId,
//       month: req.body?.month,
//       timestamp: new Date().toISOString()
//     });
    
//     // Handle specific Firestore errors
//     if (error.code === 'failed-precondition') {
//       return res.status(500).json({
//         message: 'Database index required',
//         details: 'Please create an index for billing month queries in Firebase Console',
//         hint: 'Collection: customers/{customerId}/billings, Fields: month Ascending'
//       });
//     }
    
//     if (error.code === 'permission-denied') {
//       return res.status(403).json({
//         message: 'Permission denied',
//         details: 'Firestore security rules are blocking this operation',
//         suggestion: 'Check if _serverRequest and _timestamp fields are included'
//       });
//     }
    
//     return res.status(500).json({
//       success: false,
//       message: 'Payment processing failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
//     });
//   }
// }








// pages/api/billing/payment.js
import { db } from '../../../lib/firebase';
import { 
  doc, 
  getDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Helper function to calculate billing total from attendance
async function calculateBillingTotal(customerId, month) {
  try {
    const attendanceRef = collection(db, 'attendances');
    const attendanceQuery = query(
      attendanceRef,
      where('customerId', '==', customerId),
      where('month', '==', month)
    );
    
    const attendanceSnapshot = await getDocs(attendanceQuery);
    
    if (attendanceSnapshot.empty) {
      console.log(`No attendance found for customer ${customerId}, month ${month}`);
      return { totalAmountRs: 0, totalLiters: 0, attendanceCount: 0 };
    }
    
    let totalAmount = 0;
    let totalLiters = 0;
    
    attendanceSnapshot.forEach((doc) => {
      const data = doc.data();
      totalAmount += data.totalRs || 0;
      totalLiters += data.quantityLtr || 0;
    });
    
    console.log(`Calculated billing: Rs. ${totalAmount} for ${totalLiters}L`);
    return {
      totalAmountRs: totalAmount,
      totalLiters: totalLiters,
      attendanceCount: attendanceSnapshot.size
    };
    
  } catch (error) {
    console.error('Error calculating billing total:', error);
    return { totalAmountRs: 0, totalLiters: 0, attendanceCount: 0 };
  }
}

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

    // 1. Check if billing exists for this customer/month
    const billingsRef = collection(db, 'customers', customerId, 'billings');
    const billingQuery = query(billingsRef, where('month', '==', month));
    const billingSnapshot = await getDocs(billingQuery);

    let billingData;
    let billingId;
    let billingRef;
    
    if (billingSnapshot.empty) {
      // AUTO-CREATE BILLING RECORD IF IT DOESN'T EXIST
      console.log(`Creating new billing for customer ${customerId}, month ${month}`);
      
      // Calculate billing total from attendance
      const billingCalculations = await calculateBillingTotal(customerId, month);
      
      // Create new billing document
      billingRef = doc(billingsRef);
      billingId = billingRef.id;
      
      billingData = {
        id: billingId,
        month: month,
        totalAmountRs: billingCalculations.totalAmountRs || 0,
        totalLiters: billingCalculations.totalLiters || 0,
        attendanceCount: billingCalculations.attendanceCount || 0,
        paidAmountRs: paymentAmount,
        balance: (billingCalculations.totalAmountRs || 0) - paymentAmount,
        status: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial',
        customerId: customerId,
        generatedAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        paymentStatus: paymentAmount >= (billingCalculations.totalAmountRs || 0) ? 'paid' : 'partial',
        _serverRequest: true,
        _timestamp: Timestamp.now()
      };
      
      batch.set(billingRef, billingData);
      
    } else {
      // Billing already exists
      const billingDoc = billingSnapshot.docs[0];
      billingData = billingDoc.data();
      billingId = billingDoc.id;
      billingRef = doc(db, 'customers', customerId, 'billings', billingId);
    }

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
      createdAt: Timestamp.now(),
      _serverRequest: true,
      _timestamp: Timestamp.now()
    };

    // Create payment document
    const paymentRef = doc(paymentsRef);
    batch.set(paymentRef, paymentData);

    // 3. Update billing record with new payment (if it existed)
    if (!billingSnapshot.empty) {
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
        updatedAt: Timestamp.now(),
        paymentStatus: newStatus,
        _serverRequest: true,
        _timestamp: Timestamp.now()
      };

      batch.update(billingRef, billingUpdate);
      
      // Update billingData for response
      billingData = {
        ...billingData,
        ...billingUpdate
      };
    }

    // 4. Get current customer data BEFORE updating
    const customerRef = doc(db, 'customers', customerId);
    const customerDoc = await getDoc(customerRef);
    let currentCustomerBalance = 0;
    let currentCustomerTotal = 0;
    
    if (customerDoc.exists()) {
      const customerData = customerDoc.data();
      currentCustomerBalance = customerData.balance || 0;
      currentCustomerTotal = customerData.totalAmount || 0;
      
      // Calculate new customer totals
      const newCustomerPaid = (customerData.paidAmount || 0) + paymentAmount;
      const newCustomerBalance = (customerData.totalAmount || 0) - newCustomerPaid;
      
      let newCustomerStatus = 'unpaid';
      if (newCustomerPaid >= (customerData.totalAmount || 0) && (customerData.totalAmount || 0) > 0) {
        newCustomerStatus = 'paid';
      } else if (newCustomerPaid > 0) {
        newCustomerStatus = 'partial';
      }
      
      const customerUpdate = {
        paidAmount: newCustomerPaid,
        balance: newCustomerBalance,
        paymentStatus: newCustomerStatus,
        lastPaymentDate: Timestamp.now(),
        lastPaymentAmount: paymentAmount,
        updatedAt: Timestamp.now(),
        _serverRequest: true,
        _timestamp: Timestamp.now()
      };
      
      batch.update(customerRef, customerUpdate);
    }

    // 5. Create a flat payment record with lifetime balance tracking
    const flatPaymentsRef = collection(db, 'payments');
    const flatPaymentRef = doc(flatPaymentsRef);
    const flatPaymentData = {
      id: flatPaymentRef.id,
      amount: paymentAmount,
      paymentMode,
      receivedBy,
      customerId: customerId,
      billingId: billingId,
      month,
      receiptId,
      paymentDate: Timestamp.now(),
      createdAt: Timestamp.now(),
      _serverRequest: true,
      _timestamp: Timestamp.now(),
      // Store lifetime balance with this payment
      lifetimeBalanceBefore: currentCustomerBalance,
      lifetimeBalanceAfter: currentCustomerBalance - paymentAmount,
      isLifetimePayment: true
    };
    
    batch.set(flatPaymentRef, flatPaymentData);

    // 6. Commit the batch (atomic operation)
    await batch.commit();

    // Convert Timestamps for frontend response
    const formatTimestamp = (timestamp) => {
      if (!timestamp) return new Date().toISOString();
      if (timestamp.toDate) {
        return timestamp.toDate().toISOString();
      } else if (timestamp._seconds) {
        return new Date(timestamp._seconds * 1000).toISOString();
      }
      return new Date(timestamp).toISOString();
    };

    return res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      receiptId: receiptId,
      billingCreated: billingSnapshot.empty,
      payment: {
        id: paymentRef.id,
        amount: paymentAmount,
        paymentMode,
        receiptId,
        month,
        paymentDate: formatTimestamp(paymentData.paymentDate),
        createdAt: formatTimestamp(paymentData.createdAt),
        lifetimeBalanceBefore: currentCustomerBalance,
        lifetimeBalanceAfter: currentCustomerBalance - paymentAmount
      },
      billing: {
        id: billingId,
        month: month,
        totalAmountRs: billingData.totalAmountRs,
        paidAmountRs: billingData.paidAmountRs,
        balance: billingData.balance,
        status: billingData.status,
        updatedAt: formatTimestamp(billingData.updatedAt)
      },
      customer: {
        balanceBefore: currentCustomerBalance,
        balanceAfter: currentCustomerBalance - paymentAmount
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
        details: 'Please create an index for billing month queries in Firebase Console',
        hint: 'Collection: customers/{customerId}/billings, Fields: month Ascending'
      });
    }
    
    if (error.code === 'permission-denied') {
      return res.status(403).json({
        message: 'Permission denied',
        details: 'Firestore security rules are blocking this operation',
        suggestion: 'Check if _serverRequest and _timestamp fields are included'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Payment processing failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}