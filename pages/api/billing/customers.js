// // pages/api/billing/customers.js 
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   orderBy
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const { block = 'all', search = '' } = req.query;

//     console.log('📅 Fetching lifetime billing for all customers (active + inactive with dues):', { block, search });

//     // Fetch ALL customers (active + inactive, no filter)
//     const customersQuery = query(
//       collection(db, 'customers'),
//       orderBy('block', 'asc'),
//       orderBy('houseNo', 'asc')
//     );
    
//     const customersSnapshot = await getDocs(customersQuery);

//     // Fetch ALL billings (flat collection, no month filter for lifetime)
//     const billingQuery = query(collection(db, 'billings'));
//     const billingSnapshot = await getDocs(billingQuery);

//     // Group billing by customerId for lifetime totals
//     const billingByCustomer = {};
//     billingSnapshot.forEach((docSnap) => {
//       const data = docSnap.data();
//       const customerId = data.customerId;
      
//       if (!billingByCustomer[customerId]) {
//         billingByCustomer[customerId] = {
//           totalAmountRs: 0,
//           paidAmountRs: 0,
//           balance: 0,
//           count: 0 // number of months
//         };
//       }
      
//       billingByCustomer[customerId].totalAmountRs += data.totalAmountRs || 0;
//       billingByCustomer[customerId].paidAmountRs += data.paidAmountRs || 0;
//       billingByCustomer[customerId].balance += data.balance || 0;
//       billingByCustomer[customerId].count += 1;
//     });

//     console.log(`✅ Found ${Object.keys(billingByCustomer).length} customers with billing history`);

//     // Transform customer data
//     const transformedCustomers = [];
    
//     customersSnapshot.forEach((docSnap) => {
//       const customer = docSnap.data();
//       const customerId = docSnap.id;
      
//       // Apply search filter
//       if (search) {
//         const searchLower = search.toLowerCase();
//         const nameMatch = customer.name?.toLowerCase().includes(searchLower);
//         const houseNoMatch = customer.houseNo?.toString().toLowerCase().includes(searchLower);
        
//         if (!nameMatch && !houseNoMatch) return;
//       }

//       const lifetimeBilling = billingByCustomer[customerId] || {
//         totalAmountRs: 0,
//         paidAmountRs: 0,
//         balance: 0,
//         count: 0
//       };
      
//       // Determine lifetime payment status
//       let paymentStatus = 'unpaid';
//       if (lifetimeBilling.balance <= 0 && lifetimeBilling.totalAmountRs > 0) {
//         paymentStatus = 'paid';
//       } else if (lifetimeBilling.paidAmountRs > 0) {
//         paymentStatus = 'partial';
//       }

//       // Include if active OR (inactive and has pending balance)
//       const hasPendingBalance = lifetimeBilling.balance > 0;
//       const isActive = customer.isActive === true;
//       if (!isActive && !hasPendingBalance) {
//         return; // Skip inactive with zero balance
//       }

//       transformedCustomers.push({
//         id: customerId,
//         name: customer.name,
//         houseNo: customer.houseNo,
//         block: customer.block,
//         contact: customer.contact,
//         milkType: customer.milkType,
//         shift: customer.shift,
//         totalAmount: lifetimeBilling.totalAmountRs, // Lifetime total billed
//         paidAmount: lifetimeBilling.paidAmountRs,   // Lifetime total paid
//         balance: lifetimeBilling.balance,           // Lifetime total due
//         paymentStatus,
//         billingMonthsCount: lifetimeBilling.count,
//         isActive, // NEW: Expose for UI if needed (e.g., badge for inactive)
//         hasPendingBalance // NEW: For UI highlighting
//       });
//     });

//     // Apply block filter post-transformation (server-side for efficiency)
//     let finalCustomers = transformedCustomers;
//     if (block !== 'all') {
//       finalCustomers = finalCustomers.filter(c => c.block === block);
//     }

//     console.log(`✅ Returning ${finalCustomers.length} customers (active + inactive with dues)`);
//     return res.status(200).json(finalCustomers);
    
//   } catch (error) {
//     console.error('❌ Error in /api/billing/customers:', error);
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Try again later'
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
//   orderBy
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const { block = 'all', search = '' } = req.query;
    
//     const now = new Date();
//     const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

//     console.log('📅 Fetching lifetime billing for all customers (finalized months only):', { block, search, currentMonth });

//     // Fetch ALL customers
//     const customersQuery = query(
//       collection(db, 'customers'),
//       orderBy('block', 'asc'),
//       orderBy('houseNo', 'asc')
//     );
    
//     const customersSnapshot = await getDocs(customersQuery);

//     // Fetch ALL billings
//     const billingQuery = query(collection(db, 'billings'));
//     const billingSnapshot = await getDocs(billingQuery);

//     // Group billing by customerId - ONLY FINALIZED MONTHS
//     const billingByCustomer = {};
//     billingSnapshot.forEach((docSnap) => {
//       const data = docSnap.data();
//       const customerId = data.customerId;
//       const month = data.month;
      
//       // CRITICAL: Skip current running month from balance calculations
//       if (month === currentMonth && data.status !== 'finalized') {
//         console.log(`⏭️ Skipping current running month ${month} for customer ${customerId}`);
//         return; // Skip this billing
//       }
      
//       if (!billingByCustomer[customerId]) {
//         billingByCustomer[customerId] = {
//           totalAmountRs: 0,
//           paidAmountRs: 0,
//           balance: 0,
//           count: 0
//         };
//       }
      
//       billingByCustomer[customerId].totalAmountRs += data.totalAmountRs || 0;
//       billingByCustomer[customerId].paidAmountRs += data.paidAmountRs || 0;
//       billingByCustomer[customerId].balance += data.balance || 0;
//       billingByCustomer[customerId].count += 1;
//     });

//     console.log(`✅ Found ${Object.keys(billingByCustomer).length} customers with finalized billing history`);

//     // Transform customer data
//     const transformedCustomers = [];
    
//     customersSnapshot.forEach((docSnap) => {
//       const customer = docSnap.data();
//       const customerId = docSnap.id;
      
//       // Apply search filter
//       if (search) {
//         const searchLower = search.toLowerCase();
//         const nameMatch = customer.name?.toLowerCase().includes(searchLower);
//         const houseNoMatch = customer.houseNo?.toString().toLowerCase().includes(searchLower);
        
//         if (!nameMatch && !houseNoMatch) return;
//       }

//       const lifetimeBilling = billingByCustomer[customerId] || {
//         totalAmountRs: 0,
//         paidAmountRs: 0,
//         balance: 0,
//         count: 0
//       };
      
//       // Determine lifetime payment status
//       let paymentStatus = 'unpaid';
//       if (lifetimeBilling.balance <= 0 && lifetimeBilling.totalAmountRs > 0) {
//         paymentStatus = 'paid';
//       } else if (lifetimeBilling.paidAmountRs > 0) {
//         paymentStatus = 'partial';
//       }

//       // Include if active OR has pending balance
//       const hasPendingBalance = lifetimeBilling.balance > 0;
//       const isActive = customer.isActive === true;
//       if (!isActive && !hasPendingBalance) {
//         return;
//       }

//       transformedCustomers.push({
//         id: customerId,
//         name: customer.name,
//         houseNo: customer.houseNo,
//         block: customer.block,
//         contact: customer.contact,
//         milkType: customer.milkType,
//         shift: customer.shift,
//         totalAmount: lifetimeBilling.totalAmountRs, // Only finalized months
//         paidAmount: lifetimeBilling.paidAmountRs,
//         balance: lifetimeBilling.balance, // Only from finalized months
//         paymentStatus,
//         billingMonthsCount: lifetimeBilling.count,
//         isActive,
//         hasPendingBalance
//       });
//     });

//     // Apply block filter
//     let finalCustomers = transformedCustomers;
//     if (block !== 'all') {
//       finalCustomers = finalCustomers.filter(c => c.block === block);
//     }

//     console.log(`✅ Returning ${finalCustomers.length} customers (finalized months only)`);
//     return res.status(200).json(finalCustomers);
    
//   } catch (error) {
//     console.error('❌ Error in /api/billing/customers:', error);
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Try again later'
//     });
//   }
// }










// pages/api/billing/customers.js 
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy,
  getDoc,
  doc
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { block = 'all', search = '' } = req.query;
    
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    console.log('📅 Fetching lifetime billing for all customers (finalized months only):', { block, search, currentMonth });

    // Fetch ALL customers
    const customersQuery = query(
      collection(db, 'customers'),
      orderBy('block', 'asc'),
      orderBy('houseNo', 'asc')
    );
    
    const customersSnapshot = await getDocs(customersQuery);

    // Fetch ALL billings
    const billingQuery = query(collection(db, 'billings'));
    const billingSnapshot = await getDocs(billingQuery);

    // Fetch ALL payments
    const paymentsQuery = query(collection(db, 'payments'));
    const paymentsSnapshot = await getDocs(paymentsQuery);

    // Group payments by customerId
    const paymentsByCustomer = {};
    paymentsSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const customerId = data.customerId;
      
      if (!paymentsByCustomer[customerId]) {
        paymentsByCustomer[customerId] = 0;
      }
      
      paymentsByCustomer[customerId] += parseFloat(data.amount) || 0;
    });

    console.log(`💰 Found payments for ${Object.keys(paymentsByCustomer).length} customers`);

    // Group billing by customerId - ONLY FINALIZED MONTHS
    const billingByCustomer = {};
    billingSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const customerId = data.customerId;
      const month = data.month;
      
      // CRITICAL: Skip current running month from balance calculations
      if (month === currentMonth && data.status !== 'finalized') {
        console.log(`⏭️ Skipping current running month ${month} for customer ${customerId}`);
        return; // Skip this billing
      }
      
      if (!billingByCustomer[customerId]) {
        billingByCustomer[customerId] = {
          totalAmountRs: 0,
          count: 0
        };
      }
      
      billingByCustomer[customerId].totalAmountRs += data.totalAmountRs || 0;
      billingByCustomer[customerId].count += 1;
    });

    console.log(`✅ Found ${Object.keys(billingByCustomer).length} customers with finalized billing history`);

    // Transform customer data
    const transformedCustomers = [];
    
    customersSnapshot.forEach((docSnap) => {
      const customer = docSnap.data();
      const customerId = docSnap.id;
      
      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const nameMatch = customer.name?.toLowerCase().includes(searchLower);
        const houseNoMatch = customer.houseNo?.toString().toLowerCase().includes(searchLower);
        
        if (!nameMatch && !houseNoMatch) return;
      }

      const lifetimeBilling = billingByCustomer[customerId] || {
        totalAmountRs: 0,
        count: 0
      };

      const totalPayments = paymentsByCustomer[customerId] || 0;
      const totalAmount = lifetimeBilling.totalAmountRs;
      const balance = totalAmount - totalPayments;
      
      // Determine lifetime payment status
      let paymentStatus = 'unpaid';
      if (balance <= 0 && totalAmount > 0) {
        paymentStatus = 'paid';
      } else if (totalPayments > 0) {
        paymentStatus = 'partial';
      }

      // Include if active OR has pending balance
      const hasPendingBalance = balance > 0;
      const isActive = customer.isActive === true;
      if (!isActive && !hasPendingBalance) {
        return;
      }

      transformedCustomers.push({
        id: customerId,
        name: customer.name,
        houseNo: customer.houseNo,
        block: customer.block,
        contact: customer.contact,
        milkType: customer.milkType,
        shift: customer.shift,
        totalAmount: totalAmount, // Only finalized months
        paidAmount: totalPayments, // Sum of all payments
        balance: balance, // totalAmount - totalPayments
        paymentStatus,
        billingMonthsCount: lifetimeBilling.count,
        isActive,
        hasPendingBalance
      });
    });

    // Apply block filter
    let finalCustomers = transformedCustomers;
    if (block !== 'all') {
      finalCustomers = finalCustomers.filter(c => c.block === block);
    }

    console.log(`✅ Returning ${finalCustomers.length} customers`);
    console.log('Sample customer data:', finalCustomers[0] || 'No customers found');
    
    return res.status(200).json(finalCustomers);
    
  } catch (error) {
    console.error('❌ Error in /api/billing/customers:', error);
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Try again later'
    });
  }
}