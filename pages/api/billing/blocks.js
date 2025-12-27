// import prisma from '../../../lib/prisma';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const blocks = await prisma.customer.findMany({
//       where: { isActive: true },
//       select: { block: true },
//       distinct: ['block'],
//       orderBy: { block: 'asc' }
//     });

//     const blockNames = blocks.map(b => b.block).filter(b => b);
//     return res.status(200).json(['all', ...blockNames]);
//   } catch (error) {
//     console.error('Error fetching blocks:', error);
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: error.message 
//     });
//   }
// }



// pages/api/billing/blocks.js
import { db } from '../../../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // Query active customers
    const customersQuery = query(
      collection(db, 'customers'),
      where('isActive', '==', true)
    );
    
    const customersSnapshot = await getDocs(customersQuery);
    
    // Extract unique blocks
    const blockSet = new Set();
    customersSnapshot.forEach((doc) => {
      const customer = doc.data();
      if (customer.block) {
        blockSet.add(customer.block);
      }
    });
    
    // Convert to array and sort
    const blockNames = Array.from(blockSet).sort();
    
    // Add 'all' option at the beginning
    return res.status(200).json(['all', ...blockNames]);
    
  } catch (error) {
    console.error('Error fetching blocks:', error);
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: error.message 
    });
  }
}