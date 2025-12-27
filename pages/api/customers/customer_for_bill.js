// import prisma from '../../lib/prisma';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     // New block to handle block-only requests
//     if (req.query.fetch === 'blocks') {
//       const blocks = await prisma.customer.findMany({
//         select: {
//           block: true
//         },
//         distinct: ['block'],
//         where: {
//           isActive: true
//         }
//       });
//       return res.status(200).json(blocks.map(b => b.block));
//     }

//     // Original customer data fetching logic
//     const { block = 'all', milkType = 'all', shift = 'Morning' } = req.query;

//     console.log('📥 Query Params Received:', { block, milkType, shift });

//     const where = {
//       isActive: true,
//       shift: shift,
//       ...(block !== 'all' && { block }),
//       ...(milkType !== 'all' && { milkType })
//     };

//     console.log('🔍 Prisma WHERE:', where);

//     const customers = await prisma.customer.findMany({ 
//       where,
//       select: {
//         id: true,
//         name: true,
//         contact: true,
//         houseNo: true,
//         block: true,
//         milkType: true,
//         shift: true,
//         litres: true,
//         isActive: true
//       }
//     });

//     // Transform for frontend compatibility
//     const transformed = customers.map(c => ({
//       ...c,
//       _id: c.id,
//       shifts: [c.shift]
//     }));

//     console.log(`✅ Found ${transformed.length} customers`);
//     return res.status(200).json(transformed);
    
//   } catch (err) {
//     console.error('❌ API Error:', {
//       message: err.message,
//       stack: err.stack,
//       code: err.code
//     });
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: err.message 
//     });
//   }
// }



// pages/api/customers.js
// import { db } from '../../../lib/firebase';
// import { collection, query, where, getDocs } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const customersRef = collection(db, 'customers');
    
//     // New block to handle block-only requests
//     if (req.query.fetch === 'blocks') {
//       const querySnapshot = await getDocs(
//         query(customersRef, where('isActive', '==', true))
//       );
      
//       // Get unique blocks
//       const blocksSet = new Set();
//       querySnapshot.forEach((doc) => {
//         const data = doc.data();
//         if (data.block) {
//           blocksSet.add(data.block);
//         }
//       });
      
//       const blocks = Array.from(blocksSet);
//       return res.status(200).json(blocks);
//     }

//     // Original customer data fetching logic
//     const { block = 'all', milkType = 'all', shift = 'Morning' } = req.query;

//     console.log('📥 Query Params Received:', { block, milkType, shift });

//     // Build the query conditions
//     let conditions = [where('isActive', '==', true), where('shift', '==', shift)];
    
//     if (block !== 'all') {
//       conditions.push(where('block', '==', block));
//     }
    
//     if (milkType !== 'all') {
//       conditions.push(where('milkType', '==', milkType));
//     }

//     console.log('🔍 Firestore WHERE conditions:', conditions);

//     const q = query(customersRef, ...conditions);
//     const querySnapshot = await getDocs(q);

//     // Transform the data
//     const customers = [];
//     querySnapshot.forEach((doc) => {
//       const data = doc.data();
//       customers.push({
//         id: doc.id, // Firestore document ID
//         _id: doc.id, // For frontend compatibility
//         name: data.name || '',
//         contact: data.contact || '',
//         houseNo: data.houseNo || '',
//         block: data.block || '',
//         milkType: data.milkType || 'Majah',
//         shift: data.shift || 'Morning',
//         litres: data.litres || 0,
//         isActive: data.isActive !== undefined ? data.isActive : true,
//         shifts: [data.shift || 'Morning'] // For frontend compatibility
//       });
//     });

//     console.log(`✅ Found ${customers.length} customers`);
//     return res.status(200).json(customers);
    
//   } catch (err) {
//     console.error('❌ API Error:', {
//       message: err.message,
//       stack: err.stack,
//       code: err.code
//     });
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: err.message 
//     });
//   }
// }



// pages/api/customers/customer_for_bill.js
// ✅ CORRECT: Go up 3 levels from pages/api/customers/ to root, then into lib/


import { db } from '../../../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    console.log('🔥 API called with params:', req.query);
    
    const customersRef = collection(db, 'customers');
    
    // Handle block-only requests
    if (req.query.fetch === 'blocks') {
      console.log('📦 Fetching blocks...');
      
      const querySnapshot = await getDocs(
        query(customersRef, where('isActive', '==', true))
      );
      
      // Get unique blocks
      const blocksSet = new Set();
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.block) {
          blocksSet.add(data.block);
        }
      });
      
      const blocks = Array.from(blocksSet).sort((a, b) => 
        a.toLowerCase().localeCompare(b.toLowerCase())
      );
      
      console.log(`✅ Found ${blocks.length} blocks:`, blocks);
      return res.status(200).json(blocks);
    }

    // Original customer data fetching logic
    const { block = 'all', milkType = 'all', shift = 'Morning' } = req.query;

    console.log('📥 Query Params:', { block, milkType, shift });

    // Build query conditions
    let conditions = [where('isActive', '==', true), where('shift', '==', shift)];
    
    if (block !== 'all') {
      conditions.push(where('block', '==', block));
    }
    
    if (milkType !== 'all') {
      conditions.push(where('milkType', '==', milkType));
    }

    console.log('🔍 Firestore WHERE conditions:', conditions.length);

    const q = query(customersRef, ...conditions);
    const querySnapshot = await getDocs(q);

    // Transform data
    const customers = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      customers.push({
        id: doc.id,
        _id: doc.id,
        name: data.name || '',
        contact: data.contact || '',
        houseNo: data.houseNo || '',
        block: data.block || '',
        milkType: data.milkType || 'Majah',
        shift: data.shift || 'Morning',
        litres: data.litres || 1,
        isActive: data.isActive !== undefined ? data.isActive : true,
        shifts: [data.shift || 'Morning']
      });
    });

    console.log(`✅ Found ${customers.length} customers`);
    return res.status(200).json(customers);
    
  } catch (err) {
    console.error('❌ API Error:', {
      message: err.message,
      stack: err.stack,
      code: err.code
    });
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: err.message,
      code: err.code
    });
  }
}




