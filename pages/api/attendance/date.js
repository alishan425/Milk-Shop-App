// import prisma from '../../../lib/prisma';

// export default async function handler(req, res) {
//   // Extract and validate date from query params (GET) or body (POST)
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       // Build customer filter
//       const customerFilter = {
//         isActive: true,
//         shift: shift,
//         ...(block !== 'all' && { block }),
//         ...(milkType !== 'all' && { milkType }),
//       };

//       const [customers, attendanceRecords] = await Promise.all([
//         prisma.customer.findMany({
//           where: customerFilter,
//           select: {
//             id: true,
//             name: true,
//             houseNo: true,
//             block: true,
//             milkType: true,
//             shift: true,
//             litres: true,
//           },
//         }),
//         prisma.attendance.findMany({
//           where: {
//             date: targetDate,
//             shift: shift,
//           },
//         }),
//       ]);

//       const result = customers.map(customer => {
//         const record = attendanceRecords.find(a => a.customerId === customer.id);
//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: record
//             ? {
//                 present: record.quantityLtr > 0,
//                 litres: record.quantityLtr,
//               }
//             : {
//                 present: true,
//                 litres: customer.litres || 1,
//               },
//           recordId: record?.id || null,
//         };
//       });

//       console.log(`✅ Found ${result.length} attendance records`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ error: 'Failed to fetch attendance data' });
//     }
//   }

//   if (req.method === 'POST') {
//     try {
//       const { updates, shift: bodyShift = req.query.shift } = req.body;

//       if (!updates || !Array.isArray(updates)) {
//         return res.status(400).json({ error: 'Updates array is required' });
//       }

//       const normalizedShift = 
//         bodyShift.charAt(0).toUpperCase() + bodyShift.slice(1).toLowerCase();

//       if (!['Morning', 'Evening'].includes(normalizedShift)) {
//         return res.status(400).json({ error: 'Shift must be Morning or Evening' });
//       }

//       const targetDateEnd = new Date(targetDate);
//       targetDateEnd.setHours(23, 59, 59, 999);

//       const milkPrice = await prisma.milkPrice.findFirst({
//         where: {
//           dateFrom: {
//             lte: targetDateEnd,
//           },
//         },
//         orderBy: {
//           dateFrom: 'desc',
//         },
//       });

//       if (!milkPrice) {
//         return res.status(400).json({
//           error: 'Milk price not found for this date',
//           details: `No price record found for or before ${targetDate.toISOString().split('T')[0]}`,
//         });
//       }

//       const results = await prisma.$transaction(
//         updates.map(update => {
//           const customerId = Number(update.customerId || update._id);
//           if (!customerId) throw new Error(`Invalid customer ID: ${update.customerId}`);

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

//           return prisma.attendance.upsert({
//             where: {
//               customerId_date_shift: {
//                 customerId,
//                 date: targetDate,
//                 shift: normalizedShift,
//               },
//             },
//             update: {
//               quantityLtr,
//               totalRs: quantityLtr * pricePerLitre,
//             },
//             create: {
//               customerId,
//               date: targetDate,
//               shift: normalizedShift,
//               quantityLtr,
//               totalRs: quantityLtr * pricePerLitre,
//             },
//           });
//         })
//       );

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//       });
//     } catch (error) {
//       console.error('POST Error:', {
//         message: error.message,
//         stack: error.stack,
//         request: { body: req.body, query: req.query },
//       });

//       return res.status(500).json({
//         error: 'Failed to save attendance',
//         details: error.message,
//         stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }



// pages/api/attendance/date.js
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc,
  getDoc,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';

export default async function handler(req, res) {
  // Extract and validate date from query params (GET) or body (POST)
  const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
  if (!dateParam || isNaN(new Date(dateParam).getTime())) {
    return res.status(400).json({ error: 'Valid date parameter is required' });
  }

  const targetDate = new Date(dateParam);
  const targetDateTimestamp = Timestamp.fromDate(targetDate);

  if (req.method === 'GET') {
    try {
      const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
      console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

      // Build customer filter conditions
      let customerConditions = [
        where('isActive', '==', true),
        where('shift', '==', shift)
      ];
      
      if (block !== 'all') {
        customerConditions.push(where('block', '==', block));
      }
      
      if (milkType !== 'all') {
        customerConditions.push(where('milkType', '==', milkType));
      }

      // Fetch customers and attendance in parallel
      const [customersSnapshot, milkPriceSnapshot] = await Promise.all([
        getDocs(query(collection(db, 'customers'), ...customerConditions)),
        getDocs(query(
          collection(db, 'milkPrices'),
          where('dateFrom', '<=', targetDateTimestamp),
          orderBy('dateFrom', 'desc'),
          limit(1)
        ))
      ]);

      // Process customers and get their attendance records
      const customers = [];
      const attendancePromises = [];

      customersSnapshot.forEach((doc) => {
        const customer = doc.data();
        customers.push({
          id: doc.id,
          ...customer
        });
        
        // Create promise to fetch each customer's attendance
        attendancePromises.push(
          getDoc(doc(collection(db, 'customers', doc.id, 'attendances'), 
            `${targetDate.toISOString().split('T')[0]}_${shift}`))
        );
      });

      const attendanceDocs = await Promise.all(attendancePromises);
      const milkPrice = milkPriceSnapshot.empty ? null : milkPriceSnapshot.docs[0].data();

      const result = customers.map((customer, index) => {
        const attendanceDoc = attendanceDocs[index];
        const hasAttendance = attendanceDoc?.exists();
        const attendanceData = hasAttendance ? attendanceDoc.data() : null;
        
        let litres = 0;
        if (hasAttendance && attendanceData?.quantityLtr > 0) {
          litres = attendanceData.quantityLtr;
        } else {
          litres = customer.litres || 1; // Default if no attendance
        }

        return {
          customer: {
            ...customer,
            _id: customer.id,
            shifts: [customer.shift],
          },
          attendance: {
            present: litres > 0,
            litres: litres,
          },
          recordId: hasAttendance ? attendanceDoc.id : null,
        };
      });

      console.log(`✅ Found ${result.length} attendance records`);
      return res.status(200).json(result);
    } catch (error) {
      console.error('❌ GET Error:', error);
      return res.status(500).json({ error: 'Failed to fetch attendance data' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { updates, shift: bodyShift = req.query.shift } = req.body;

      if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({ error: 'Updates array is required' });
      }

      const normalizedShift = 
        bodyShift.charAt(0).toUpperCase() + bodyShift.slice(1).toLowerCase();

      if (!['Morning', 'Evening'].includes(normalizedShift)) {
        return res.status(400).json({ error: 'Shift must be Morning or Evening' });
      }

      // Get milk price for this date
      const milkPriceQuery = query(
        collection(db, 'milkPrices'),
        where('dateFrom', '<=', targetDateTimestamp),
        orderBy('dateFrom', 'desc'),
        limit(1)
      );
      
      const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
      if (milkPriceSnapshot.empty) {
        return res.status(400).json({
          error: 'Milk price not found for this date',
          details: `No price record found for or before ${targetDate.toISOString().split('T')[0]}`,
        });
      }

      const milkPrice = milkPriceSnapshot.docs[0].data();

      // Process all updates
      const results = await Promise.all(
        updates.map(async (update) => {
          const customerId = update.customerId || update._id;
          if (!customerId) throw new Error(`Invalid customer ID: ${update.customerId}`);

          const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
          const pricePerLitre = 
            update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

          // Create attendance record ID (date_shift format)
          const attendanceId = `${targetDate.toISOString().split('T')[0]}_${normalizedShift}`;
          const attendanceRef = doc(collection(db, 'customers', customerId, 'attendances'), attendanceId);

          const attendanceData = {
            customerId: customerId,
            date: targetDateTimestamp,
            shift: normalizedShift,
            quantityLtr: quantityLtr,
            totalRs: quantityLtr * pricePerLitre,
            milkType: update.milkType || 'Majah',
            updatedAt: Timestamp.now()
          };

          // Use setDoc with merge to upsert
          await setDoc(attendanceRef, attendanceData, { merge: true });

          return {
            id: attendanceId,
            ...attendanceData
          };
        })
      );

      return res.status(200).json({
        success: true,
        savedRecords: results.length,
        date: targetDate.toISOString().split('T')[0],
        shift: normalizedShift,
        results: results
      });
    } catch (error) {
      console.error('POST Error:', {
        message: error.message,
        stack: error.stack,
        request: { body: req.body, query: req.query },
      });

      return res.status(500).json({
        error: 'Failed to save attendance',
        details: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}