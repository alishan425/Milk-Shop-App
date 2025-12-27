// import prisma from '../../lib/prisma';

// export default async function handler(req, res) {
//   if (req.method === 'GET') {
//     try {
//       const prices = await prisma.milkPrice.findMany({
//         orderBy: {
//           dateFrom: 'desc',
//         },
//         take: 10,
//       });

//       // Format dates for frontend
//       const formattedPrices = prices.map(price => ({
//         ...price,
//         dateFrom: price.dateFrom.toISOString()
//       }));

//       res.status(200).json(formattedPrices);
//     } catch (error) {
//       console.error('Error fetching milk prices:', error);
//       res.status(500).json({ 
//         error: 'Failed to fetch milk prices',
//         details: error.message 
//       });
//     }
//   } 
  
//   else if (req.method === 'POST') {
//     try {
//       const { priceGoka, priceMajah } = req.body;
      
//       // Validate inputs
//       if (isNaN(priceGoka) || isNaN(priceMajah) || priceGoka <= 0 || priceMajah <= 0) {
//         return res.status(400).json({ 
//           error: 'Invalid price values',
//           message: 'Prices must be positive numbers'
//         });
//       }

//       // 👇 Store simple UTC date/time without timezone conversion
//       const now = new Date();

//       const newPrice = await prisma.milkPrice.create({
//         data: {
//           dateFrom: now,
//           priceGoka: parseFloat(priceGoka),
//           priceMajah: parseFloat(priceMajah),
//         },
//       });

//       // Format date for response
//       const response = {
//         ...newPrice,
//         dateFrom: newPrice.dateFrom.toISOString().split('T')[0]
//       };

//       res.status(201).json(response);
//     } catch (error) {
//       console.error('Error saving milk prices:', error);
//       res.status(500).json({ 
//         error: 'Failed to save milk prices',
//         details: error.message 
//       });
//     }
//   } 
  
//   else {
//     res.setHeader('Allow', ['GET', 'POST']);
//     res.status(405).json({ 
//       error: `Method ${req.method} Not Allowed`,
//       allowed: ['GET', 'POST']
//     });
//   }
// }



// pages/api/milk-prices.js
//import { db } from '../../lib/firebase';
import { db } from '../../../lib/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  Timestamp 
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Query milk prices sorted by dateFrom descending
      const pricesQuery = query(
        collection(db, 'milkPrices'),
        orderBy('dateFrom', 'desc'),
        limit(10)
      );
      
      const pricesSnapshot = await getDocs(pricesQuery);

      // Format dates for frontend
      const formattedPrices = [];
      pricesSnapshot.forEach((doc) => {
        const priceData = doc.data();
        
        // Convert Firestore Timestamp to JavaScript Date
        const dateFrom = priceData.dateFrom?.toDate 
          ? priceData.dateFrom.toDate() 
          : new Date(priceData.dateFrom);
        
        formattedPrices.push({
          id: doc.id,
          ...priceData,
          dateFrom: dateFrom.toISOString()
        });
      });

      res.status(200).json(formattedPrices);
    } catch (error) {
      console.error('Error fetching milk prices:', error);
      res.status(500).json({ 
        error: 'Failed to fetch milk prices',
        details: error.message 
      });
    }
  } 
  
  else if (req.method === 'POST') {
    try {
      const { priceGoka, priceMajah } = req.body;
      
      // Validate inputs
      if (isNaN(priceGoka) || isNaN(priceMajah) || priceGoka <= 0 || priceMajah <= 0) {
        return res.status(400).json({ 
          error: 'Invalid price values',
          message: 'Prices must be positive numbers'
        });
      }

      // Use current UTC time
      const now = new Date();
      const nowTimestamp = Timestamp.fromDate(now);

      const newPriceData = {
        dateFrom: nowTimestamp,
        priceGoka: parseFloat(priceGoka),
        priceMajah: parseFloat(priceMajah),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      // Add document to Firestore
      const docRef = await addDoc(collection(db, 'milkPrices'), newPriceData);

      // Format response
      const response = {
        id: docRef.id,
        ...newPriceData,
        dateFrom: now.toISOString().split('T')[0]
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error saving milk prices:', error);
      res.status(500).json({ 
        error: 'Failed to save milk prices',
        details: error.message 
      });
    }
  } 
  
  else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ 
      error: `Method ${req.method} Not Allowed`,
      allowed: ['GET', 'POST']
    });
  }
}