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



// // pages/api/attendance/date.js
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   getDoc,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   // Extract and validate date from query params (GET) or body (POST)
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       // Build customer filter conditions
//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       // Fetch customers and attendance in parallel
//       const [customersSnapshot, milkPriceSnapshot] = await Promise.all([
//         getDocs(query(collection(db, 'customers'), ...customerConditions)),
//         getDocs(query(
//           collection(db, 'milkPrices'),
//           where('dateFrom', '<=', targetDateTimestamp),
//           orderBy('dateFrom', 'desc'),
//           limit(1)
//         ))
//       ]);

//       // Process customers and get their attendance records
//       const customers = [];
//       const attendancePromises = [];

//       customersSnapshot.forEach((doc) => {
//         const customer = doc.data();
//         customers.push({
//           id: doc.id,
//           ...customer
//         });
        
//         // Create promise to fetch each customer's attendance
//         attendancePromises.push(
//           getDoc(doc(collection(db, 'customers', doc.id, 'attendances'), 
//             `${targetDate.toISOString().split('T')[0]}_${shift}`))
//         );
//       });

//       const attendanceDocs = await Promise.all(attendancePromises);
//       const milkPrice = milkPriceSnapshot.empty ? null : milkPriceSnapshot.docs[0].data();

//       const result = customers.map((customer, index) => {
//         const attendanceDoc = attendanceDocs[index];
//         const hasAttendance = attendanceDoc?.exists();
//         const attendanceData = hasAttendance ? attendanceDoc.data() : null;
        
//         let litres = 0;
//         if (hasAttendance && attendanceData?.quantityLtr > 0) {
//           litres = attendanceData.quantityLtr;
//         } else {
//           litres = customer.litres || 1; // Default if no attendance
//         }

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: hasAttendance ? attendanceDoc.id : null,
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

//       // Get milk price for this date
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         where('dateFrom', '<=', targetDateTimestamp),
//         orderBy('dateFrom', 'desc'),
//         limit(1)
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         return res.status(400).json({
//           error: 'Milk price not found for this date',
//           details: `No price record found for or before ${targetDate.toISOString().split('T')[0]}`,
//         });
//       }

//       const milkPrice = milkPriceSnapshot.docs[0].data();

//       // Process all updates
//       const results = await Promise.all(
//         updates.map(async (update) => {
//           const customerId = update.customerId || update._id;
//           if (!customerId) throw new Error(`Invalid customer ID: ${update.customerId}`);

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

//           // Create attendance record ID (date_shift format)
//           const attendanceId = `${targetDate.toISOString().split('T')[0]}_${normalizedShift}`;
//           const attendanceRef = doc(collection(db, 'customers', customerId, 'attendances'), attendanceId);

//           const attendanceData = {
//             customerId: customerId,
//             date: targetDateTimestamp,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: quantityLtr * pricePerLitre,
//             milkType: update.milkType || 'Majah',
//             updatedAt: Timestamp.now()
//           };

//           // Use setDoc with merge to upsert
//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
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









// // pages/api/attendance/date.js - FIXED MILK PRICE QUERY
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   getDoc,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       // Build customer filter conditions
//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       // Fetch customers only
//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), ...customerConditions)
//       );

//       // Process customers and get their attendance records
//       const customers = [];
//       const attendancePromises = [];

//       customersSnapshot.forEach((docSnap) => {
//         const customer = docSnap.data();
//         customers.push({
//           id: docSnap.id,
//           ...customer
//         });
        
//         // Create promise to fetch each customer's attendance
//         const attendanceDocId = `${targetDate.toISOString().split('T')[0]}_${shift}`;
//         attendancePromises.push(
//           getDoc(doc(db, 'customers', docSnap.id, 'attendances', attendanceDocId))
//         );
//       });

//       const attendanceDocs = await Promise.all(attendancePromises);

//       const result = customers.map((customer, index) => {
//         const attendanceDoc = attendanceDocs[index];
//         const hasAttendance = attendanceDoc?.exists();
//         const attendanceData = hasAttendance ? attendanceDoc.data() : null;
        
//         let litres = 0;
//         if (hasAttendance && attendanceData?.quantityLtr > 0) {
//           litres = attendanceData.quantityLtr;
//         } else {
//           litres = customer.litres || 1;
//         }

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: hasAttendance ? attendanceDoc.id : null,
//         };
//       });

//       console.log(`✅ Found ${result.length} attendance records`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch attendance data',
//         details: error.message,
//         code: error.code
//       });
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

//       // ✅ FIXED: Simpler query - just get latest price, filter in code
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         orderBy('dateFrom', 'desc'),
//         limit(10) // Get last 10 prices
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         console.warn('⚠️ No milk prices found, using defaults');
//         return res.status(400).json({
//           error: 'No milk prices configured',
//           details: 'Please add milk prices in the system first'
//         });
//       }

//       // Find the most recent price that's <= target date
//       let milkPrice = null;
//       for (const priceDoc of milkPriceSnapshot.docs) {
//         const price = priceDoc.data();
//         const priceDate = price.dateFrom.toDate();
        
//         if (priceDate <= targetDate) {
//           milkPrice = price;
//           break; // Found the right price
//         }
//       }

//       // If no price found before target date, use the oldest one
//       if (!milkPrice) {
//         milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
//       }

//       console.log('💰 Using milk price:', {
//         priceGoka: milkPrice.priceGoka,
//         priceMajah: milkPrice.priceMajah,
//         dateFrom: milkPrice.dateFrom.toDate()
//       });

//       // Process all updates
//       const results = await Promise.all(
//         updates.map(async (update) => {
//           const customerId = String(update.customerId || update._id);
//           if (!customerId) throw new Error(`Invalid customer ID: ${update.customerId}`);

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

//           // Create attendance record ID (date_shift format)
//           const attendanceId = `${targetDate.toISOString().split('T')[0]}_${normalizedShift}`;
//           const attendanceRef = doc(db, 'customers', customerId, 'attendances', attendanceId);

//           const attendanceData = {
//             customerId: customerId,
//             date: targetDateTimestamp,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: quantityLtr * pricePerLitre,
//             milkType: update.milkType || 'Majah',
//             updatedAt: Timestamp.now()
//           };

//           // Use setDoc with merge to upsert
//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
//       });
//     } catch (error) {
//       console.error('❌ POST Error:', {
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








// // pages/api/attendance/date.js - FLAT COLLECTION STRUCTURE
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);
//   const year = targetDate.getFullYear();
//   const month = targetDate.getMonth() + 1; // 1-12

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       // Build customer filter conditions
//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       // Fetch customers
//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), ...customerConditions)
//       );

//       const customers = [];
//       customersSnapshot.forEach((docSnap) => {
//         customers.push({
//           id: docSnap.id,
//           ...docSnap.data()
//         });
//       });

//       // Fetch attendance for this specific date and shift from flat collection
//       const dateStr = targetDate.toISOString().split('T')[0];
//       const attendanceQuery = query(
//         collection(db, 'attendances'),
//         where('date', '==', targetDateTimestamp),
//         where('shift', '==', shift)
//       );

//       const attendanceSnapshot = await getDocs(attendanceQuery);
      
//       // Create a map of attendance records by customerId
//       const attendanceMap = {};
//       attendanceSnapshot.forEach((docSnap) => {
//         const data = docSnap.data();
//         attendanceMap[data.customerId] = {
//           ...data,
//           recordId: docSnap.id
//         };
//       });

//       // Combine customers with their attendance
//       const result = customers.map((customer) => {
//         const attendanceData = attendanceMap[customer.id];
//         const litres = attendanceData?.quantityLtr || customer.litres || 1;

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: attendanceData?.recordId || null,
//         };
//       });

//       console.log(`✅ Found ${result.length} customers, ${Object.keys(attendanceMap).length} with attendance`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch attendance data',
//         details: error.message,
//         code: error.code
//       });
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

//       // Get latest milk price
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         orderBy('dateFrom', 'desc'),
//         limit(10)
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         return res.status(400).json({
//           error: 'No milk prices configured',
//           details: 'Please add milk prices first'
//         });
//       }

//       // Find the right price for target date
//       let milkPrice = null;
//       for (const priceDoc of milkPriceSnapshot.docs) {
//         const price = priceDoc.data();
//         const priceDate = price.dateFrom.toDate();
        
//         if (priceDate <= targetDate) {
//           milkPrice = price;
//           break;
//         }
//       }

//       if (!milkPrice) {
//         milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
//       }

//       console.log('💰 Using milk price:', {
//         priceGoka: milkPrice.priceGoka,
//         priceMajah: milkPrice.priceMajah
//       });

//       // Process all updates - Save to FLAT attendances collection
//       const results = await Promise.all(
//         updates.map(async (update) => {
//           const customerId = String(update.customerId || update._id);
//           if (!customerId) throw new Error(`Invalid customer ID`);

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

//           // Create document ID: {customerId}_{date}_{shift}
//           const dateStr = targetDate.toISOString().split('T')[0];
//           const attendanceId = `${customerId}_${dateStr}_${normalizedShift}`;
          
//           // Reference to flat collection
//           const attendanceRef = doc(db, 'attendances', attendanceId);

//           const attendanceData = {
//             customerId: customerId,
//             date: targetDateTimestamp,
//             year: year,
//             month: month,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: quantityLtr * pricePerLitre,
//             milkType: update.milkType || 'Majah',
//             createdAt: Timestamp.now(),
//             updatedAt: Timestamp.now()
//           };

//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       console.log(`✅ Saved ${results.length} attendance records`);

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
//       });
//     } catch (error) {
//       console.error('❌ POST Error:', error);
//       return res.status(500).json({
//         error: 'Failed to save attendance',
//         details: error.message
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }















// // pages/api/attendance/date.js - FIXED CUSTOMER ID HANDLING
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);
//   const year = targetDate.getFullYear();
//   const month = targetDate.getMonth() + 1;

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), ...customerConditions)
//       );

//       const customers = [];
//       customersSnapshot.forEach((docSnap) => {
//         customers.push({
//           id: docSnap.id,
//           ...docSnap.data()
//         });
//       });

//       // Fetch attendance from flat collection
//       const dateStr = targetDate.toISOString().split('T')[0];
//       const attendanceQuery = query(
//         collection(db, 'attendances'),
//         where('date', '==', targetDateTimestamp),
//         where('shift', '==', shift)
//       );

//       const attendanceSnapshot = await getDocs(attendanceQuery);
      
//       const attendanceMap = {};
//       attendanceSnapshot.forEach((docSnap) => {
//         const data = docSnap.data();
//         attendanceMap[data.customerId] = {
//           ...data,
//           recordId: docSnap.id
//         };
//       });

//       const result = customers.map((customer) => {
//         const attendanceData = attendanceMap[customer.id];
//         const litres = attendanceData?.quantityLtr || customer.litres || 1;

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: attendanceData?.recordId || null,
//         };
//       });

//       console.log(`✅ Found ${result.length} customers, ${Object.keys(attendanceMap).length} with attendance`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch attendance data',
//         details: error.message
//       });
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

//       // Get milk price
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         orderBy('dateFrom', 'desc'),
//         limit(10)
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         return res.status(400).json({
//           error: 'No milk prices configured'
//         });
//       }

//       let milkPrice = null;
//       for (const priceDoc of milkPriceSnapshot.docs) {
//         const price = priceDoc.data();
//         const priceDate = price.dateFrom.toDate();
        
//         if (priceDate <= targetDate) {
//           milkPrice = price;
//           break;
//         }
//       }

//       if (!milkPrice) {
//         milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
//       }

//       console.log('💰 Using milk price:', {
//         priceGoka: milkPrice.priceGoka,
//         priceMajah: milkPrice.priceMajah
//       });

//       // ✅ FIX: Proper customer ID validation and extraction
//       const results = await Promise.all(
//         updates.map(async (update, index) => {
//           // ✅ CRITICAL FIX: Extract customer ID properly
//           let customerId = update.customerId || update._id;
          
//           // Convert to string and validate
//           if (!customerId || customerId === 'null' || customerId === 'undefined') {
//             console.error('❌ Invalid customer ID in update:', update);
//             throw new Error(`Invalid customer ID at index ${index}. Got: ${customerId}`);
//           }
          
//           customerId = String(customerId).trim();
          
//           // Additional validation
//           if (customerId.length === 0) {
//             throw new Error(`Empty customer ID at index ${index}`);
//           }

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

//           // Create document ID
//           const dateStr = targetDate.toISOString().split('T')[0];
//           const attendanceId = `${customerId}_${dateStr}_${normalizedShift}`;
          
//           const attendanceRef = doc(db, 'attendances', attendanceId);

//           const attendanceData = {
//             customerId: customerId, // ✅ Now guaranteed to be valid
//             date: targetDateTimestamp,
//             year: year,
//             month: month,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: quantityLtr * pricePerLitre,
//             milkType: update.milkType || 'Majah',
//             createdAt: Timestamp.now(),
//             updatedAt: Timestamp.now()
//           };

//           console.log(`📝 Saving attendance for customer ${customerId}:`, {
//             id: attendanceId,
//             litres: quantityLtr,
//             amount: attendanceData.totalRs
//           });

//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       console.log(`✅ Saved ${results.length} attendance records`);

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
//       });
//     } catch (error) {
//       console.error('❌ POST Error:', error);
//       return res.status(500).json({
//         error: 'Failed to save attendance',
//         details: error.message
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }
















// pages/api/attendance/date.js - WITH INCREMENTAL BILLING
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   getDoc,
//   updateDoc,
//   increment,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);
//   const year = targetDate.getFullYear();
//   const month = targetDate.getMonth() + 1;
//   const monthKey = `${year}-${String(month).padStart(2, '0')}`; // e.g., "2025-12"

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), ...customerConditions)
//       );

//       const customers = [];
//       customersSnapshot.forEach((docSnap) => {
//         customers.push({
//           id: docSnap.id,
//           ...docSnap.data()
//         });
//       });

//       // Fetch attendance from flat collection
//       const attendanceQuery = query(
//         collection(db, 'attendances'),
//         where('date', '==', targetDateTimestamp),
//         where('shift', '==', shift)
//       );

//       const attendanceSnapshot = await getDocs(attendanceQuery);
      
//       const attendanceMap = {};
//       attendanceSnapshot.forEach((docSnap) => {
//         const data = docSnap.data();
//         attendanceMap[data.customerId] = {
//           ...data,
//           recordId: docSnap.id
//         };
//       });

//       const result = customers.map((customer) => {
//         const attendanceData = attendanceMap[customer.id];
//         const litres = attendanceData?.quantityLtr || customer.litres || 1;

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: attendanceData?.recordId || null,
//         };
//       });

//       console.log(`✅ Found ${result.length} customers, ${Object.keys(attendanceMap).length} with attendance`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch attendance data',
//         details: error.message
//       });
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

//       // Get milk price
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         orderBy('dateFrom', 'desc'),
//         limit(10)
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         return res.status(400).json({
//           error: 'No milk prices configured'
//         });
//       }

//       let milkPrice = null;
//       for (const priceDoc of milkPriceSnapshot.docs) {
//         const price = priceDoc.data();
//         const priceDate = price.dateFrom.toDate();
        
//         if (priceDate <= targetDate) {
//           milkPrice = price;
//           break;
//         }
//       }

//       if (!milkPrice) {
//         milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
//       }

//       console.log('💰 Using milk price:', {
//         priceGoka: milkPrice.priceGoka,
//         priceMajah: milkPrice.priceMajah
//       });

//       // Process all updates with INCREMENTAL BILLING
//       const results = await Promise.all(
//         updates.map(async (update, index) => {
//           let customerId = update.customerId || update._id;
          
//           if (!customerId || customerId === 'null' || customerId === 'undefined') {
//             console.error('❌ Invalid customer ID in update:', update);
//             throw new Error(`Invalid customer ID at index ${index}. Got: ${customerId}`);
//           }
          
//           customerId = String(customerId).trim();
          
//           if (customerId.length === 0) {
//             throw new Error(`Empty customer ID at index ${index}`);
//           }

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;
//           const todayAmount = quantityLtr * pricePerLitre;

//           // Create document ID
//           const dateStr = targetDate.toISOString().split('T')[0];
//           const attendanceId = `${customerId}_${dateStr}_${normalizedShift}`;
          
//           // ✅ CHECK: Get previous attendance for this day/shift (if editing)
//           const attendanceRef = doc(db, 'attendances', attendanceId);
//           const existingAttendance = await getDoc(attendanceRef);
//           const previousAmount = existingAttendance.exists() 
//             ? existingAttendance.data().totalRs || 0 
//             : 0;

//           // Calculate the DELTA (difference from previous)
//           const amountDelta = todayAmount - previousAmount;

//           // Save attendance record
//           const attendanceData = {
//             customerId: customerId,
//             date: targetDateTimestamp,
//             year: year,
//             month: month,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: todayAmount,
//             milkType: update.milkType || 'Majah',
//             createdAt: existingAttendance.exists() 
//               ? existingAttendance.data().createdAt 
//               : Timestamp.now(),
//             updatedAt: Timestamp.now()
//           };

//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           // ✅ INCREMENTAL BILLING: Update monthly total
//           const billingDocId = `${customerId}_${monthKey}`;
//           const billingRef = doc(db, 'billings', billingDocId);

//           try {
//             const existingBilling = await getDoc(billingRef);

//             if (existingBilling.exists()) {
//               // Update existing billing - add the delta
//               await updateDoc(billingRef, {
//                 totalAmountRs: increment(amountDelta),
//                 balance: increment(amountDelta), // Also update balance
//                 updatedAt: Timestamp.now()
//               });

//               console.log(`💳 Updated billing for ${customerId}: +${amountDelta.toFixed(2)} Rs`);
//             } else {
//               // Create new billing document
//               await setDoc(billingRef, {
//                 customerId: customerId,
//                 month: monthKey,
//                 year: year,
//                 monthNum: month,
//                 totalAmountRs: todayAmount,
//                 paidAmountRs: 0,
//                 balance: todayAmount,
//                 status: 'unpaid',
//                 createdAt: Timestamp.now(),
//                 updatedAt: Timestamp.now()
//               });

//               console.log(`💳 Created new billing for ${customerId}: ${todayAmount.toFixed(2)} Rs`);
//             }
//           } catch (billingError) {
//             console.error(`⚠️ Billing update failed for ${customerId}:`, billingError);
//             // Don't fail the whole operation, just log it
//           }

//           console.log(`📝 Saved attendance for customer ${customerId}:`, {
//             id: attendanceId,
//             litres: quantityLtr,
//             amount: todayAmount,
//             delta: amountDelta
//           });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       console.log(`✅ Saved ${results.length} attendance records with incremental billing`);

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
//       });
//     } catch (error) {
//       console.error('❌ POST Error:', error);
//       return res.status(500).json({
//         error: 'Failed to save attendance',
//         details: error.message
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }









// // pages/api/attendance/date.js - WITH INCREMENTAL BILLING
// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   setDoc,
//   getDoc,
//   updateDoc,
//   increment,
//   Timestamp,
//   orderBy,
//   limit
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
//   if (!dateParam || isNaN(new Date(dateParam).getTime())) {
//     return res.status(400).json({ error: 'Valid date parameter is required' });
//   }

//   const targetDate = new Date(dateParam);
//   const targetDateTimestamp = Timestamp.fromDate(targetDate);
//   const year = targetDate.getFullYear();
//   const month = targetDate.getMonth() + 1;
//   const monthKey = `${year}-${String(month).padStart(2, '0')}`; // e.g., "2025-12"

//   if (req.method === 'GET') {
//     try {
//       const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
//       console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

//       let customerConditions = [
//         where('isActive', '==', true),
//         where('shift', '==', shift)
//       ];
      
//       if (block !== 'all') {
//         customerConditions.push(where('block', '==', block));
//       }
      
//       if (milkType !== 'all') {
//         customerConditions.push(where('milkType', '==', milkType));
//       }

//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), ...customerConditions)
//       );

//       const customers = [];
//       customersSnapshot.forEach((docSnap) => {
//         customers.push({
//           id: docSnap.id,
//           ...docSnap.data()
//         });
//       });

//       // Fetch attendance from flat collection
//       const attendanceQuery = query(
//         collection(db, 'attendances'),
//         where('date', '==', targetDateTimestamp),
//         where('shift', '==', shift)
//       );

//       const attendanceSnapshot = await getDocs(attendanceQuery);
      
//       const attendanceMap = {};
//       attendanceSnapshot.forEach((docSnap) => {
//         const data = docSnap.data();
//         attendanceMap[data.customerId] = {
//           ...data,
//           recordId: docSnap.id
//         };
//       });

//       const result = customers.map((customer) => {
//         const attendanceRecord = attendanceMap[customer.id];
//         // ✅ FIX: Use ternary to handle quantityLtr=0 correctly (don't fall back to default if record exists)
//         const litres = attendanceRecord ? attendanceRecord.quantityLtr : (customer.litres || 1);

//         return {
//           customer: {
//             ...customer,
//             _id: customer.id,
//             shifts: [customer.shift],
//           },
//           attendance: {
//             present: litres > 0,
//             litres: litres,
//           },
//           recordId: attendanceRecord?.recordId || null,
//         };
//       });

//       console.log(`✅ Found ${result.length} customers, ${Object.keys(attendanceMap).length} with attendance`);
//       return res.status(200).json(result);
//     } catch (error) {
//       console.error('❌ GET Error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch attendance data',
//         details: error.message
//       });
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

//       // Get milk price
//       const milkPriceQuery = query(
//         collection(db, 'milkPrices'),
//         orderBy('dateFrom', 'desc'),
//         limit(10)
//       );
      
//       const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
//       if (milkPriceSnapshot.empty) {
//         return res.status(400).json({
//           error: 'No milk prices configured'
//         });
//       }

//       let milkPrice = null;
//       for (const priceDoc of milkPriceSnapshot.docs) {
//         const price = priceDoc.data();
//         const priceDate = price.dateFrom.toDate();
        
//         if (priceDate <= targetDate) {
//           milkPrice = price;
//           break;
//         }
//       }

//       if (!milkPrice) {
//         milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
//       }

//       console.log('💰 Using milk price:', {
//         priceGoka: milkPrice.priceGoka,
//         priceMajah: milkPrice.priceMajah
//       });

//       // Process all updates with INCREMENTAL BILLING
//       const results = await Promise.all(
//         updates.map(async (update, index) => {
//           let customerId = update.customerId || update._id;
          
//           if (!customerId || customerId === 'null' || customerId === 'undefined') {
//             console.error('❌ Invalid customer ID in update:', update);
//             throw new Error(`Invalid customer ID at index ${index}. Got: ${customerId}`);
//           }
          
//           customerId = String(customerId).trim();
          
//           if (customerId.length === 0) {
//             throw new Error(`Empty customer ID at index ${index}`);
//           }

//           const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
//           const pricePerLitre = 
//             update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;
//           const todayAmount = quantityLtr * pricePerLitre;

//           // Create document ID
//           const dateStr = targetDate.toISOString().split('T')[0];
//           const attendanceId = `${customerId}_${dateStr}_${normalizedShift}`;
          
//           // ✅ CHECK: Get previous attendance for this day/shift (if editing)
//           const attendanceRef = doc(db, 'attendances', attendanceId);
//           const existingAttendance = await getDoc(attendanceRef);
//           const previousAmount = existingAttendance.exists() 
//             ? existingAttendance.data().totalRs || 0 
//             : 0;

//           // Calculate the DELTA (difference from previous)
//           const amountDelta = todayAmount - previousAmount;

//           // Save attendance record
//           const attendanceData = {
//             customerId: customerId,
//             date: targetDateTimestamp,
//             year: year,
//             month: month,
//             shift: normalizedShift,
//             quantityLtr: quantityLtr,
//             totalRs: todayAmount,
//             milkType: update.milkType || 'Majah',
//             createdAt: existingAttendance.exists() 
//               ? existingAttendance.data().createdAt 
//               : Timestamp.now(),
//             updatedAt: Timestamp.now()
//           };

//           await setDoc(attendanceRef, attendanceData, { merge: true });

//           // ✅ INCREMENTAL BILLING: Update monthly total
//           const billingDocId = `${customerId}_${monthKey}`;
//           const billingRef = doc(db, 'billings', billingDocId);

//           try {
//             const existingBilling = await getDoc(billingRef);

//             if (existingBilling.exists()) {
//               // Update existing billing - add the delta
//               await updateDoc(billingRef, {
//                 totalAmountRs: increment(amountDelta),
//                 balance: increment(amountDelta), // Also update balance
//                 updatedAt: Timestamp.now()
//               });

//               console.log(`💳 Updated billing for ${customerId}: +${amountDelta.toFixed(2)} Rs`);
//             } else {
//               // Create new billing document
//               await setDoc(billingRef, {
//                 customerId: customerId,
//                 month: monthKey,
//                 year: year,
//                 monthNum: month,
//                 totalAmountRs: todayAmount,
//                 paidAmountRs: 0,
//                 balance: todayAmount,
//                 status: 'unpaid',
//                 createdAt: Timestamp.now(),
//                 updatedAt: Timestamp.now()
//               });

//               console.log(`💳 Created new billing for ${customerId}: ${todayAmount.toFixed(2)} Rs`);
//             }
//           } catch (billingError) {
//             console.error(`⚠️ Billing update failed for ${customerId}:`, billingError);
//             // Don't fail the whole operation, just log it
//           }

//           console.log(`📝 Saved attendance for customer ${customerId}:`, {
//             id: attendanceId,
//             litres: quantityLtr,
//             amount: todayAmount,
//             delta: amountDelta
//           });

//           return {
//             id: attendanceId,
//             ...attendanceData
//           };
//         })
//       );

//       console.log(`✅ Saved ${results.length} attendance records with incremental billing`);

//       return res.status(200).json({
//         success: true,
//         savedRecords: results.length,
//         date: targetDate.toISOString().split('T')[0],
//         shift: normalizedShift,
//         results: results
//       });
//     } catch (error) {
//       console.error('❌ POST Error:', error);
//       return res.status(500).json({
//         error: 'Failed to save attendance',
//         details: error.message
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }







// pages/api/attendance/date.js - WITH INCREMENTAL BILLING AND FIXED FIRESTORE RULES
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc,
  getDoc,
  updateDoc,
  increment,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';

export default async function handler(req, res) {
  const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
  if (!dateParam || isNaN(new Date(dateParam).getTime())) {
    return res.status(400).json({ error: 'Valid date parameter is required' });
  }

  const targetDate = new Date(dateParam);
  const targetDateTimestamp = Timestamp.fromDate(targetDate);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const monthKey = `${year}-${String(month).padStart(2, '0')}`; // e.g., "2025-12"

  if (req.method === 'GET') {
    try {
      const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
      console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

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

      const customersSnapshot = await getDocs(
        query(collection(db, 'customers'), ...customerConditions)
      );

      const customers = [];
      customersSnapshot.forEach((docSnap) => {
        customers.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });

      // Fetch attendance from flat collection
      const attendanceQuery = query(
        collection(db, 'attendances'),
        where('date', '==', targetDateTimestamp),
        where('shift', '==', shift)
      );

      const attendanceSnapshot = await getDocs(attendanceQuery);
      
      const attendanceMap = {};
      attendanceSnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        attendanceMap[data.customerId] = {
          ...data,
          recordId: docSnap.id
        };
      });

      const result = customers.map((customer) => {
        const attendanceRecord = attendanceMap[customer.id];
        // ✅ FIX: Use ternary to handle quantityLtr=0 correctly (don't fall back to default if record exists)
        const litres = attendanceRecord ? attendanceRecord.quantityLtr : (customer.litres || 1);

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
          recordId: attendanceRecord?.recordId || null,
        };
      });

      console.log(`✅ Found ${result.length} customers, ${Object.keys(attendanceMap).length} with attendance`);
      return res.status(200).json(result);
    } catch (error) {
      console.error('❌ GET Error:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch attendance data',
        details: error.message
      });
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

      // Get milk price
      const milkPriceQuery = query(
        collection(db, 'milkPrices'),
        orderBy('dateFrom', 'desc'),
        limit(10)
      );
      
      const milkPriceSnapshot = await getDocs(milkPriceQuery);
      
      if (milkPriceSnapshot.empty) {
        return res.status(400).json({
          error: 'No milk prices configured'
        });
      }

      let milkPrice = null;
      for (const priceDoc of milkPriceSnapshot.docs) {
        const price = priceDoc.data();
        const priceDate = price.dateFrom.toDate();
        
        if (priceDate <= targetDate) {
          milkPrice = price;
          break;
        }
      }

      if (!milkPrice) {
        milkPrice = milkPriceSnapshot.docs[milkPriceSnapshot.docs.length - 1].data();
      }

      console.log('💰 Using milk price:', {
        priceGoka: milkPrice.priceGoka,
        priceMajah: milkPrice.priceMajah
      });

      // Process all updates with INCREMENTAL BILLING
      const results = await Promise.all(
        updates.map(async (update, index) => {
          let customerId = update.customerId || update._id;
          
          if (!customerId || customerId === 'null' || customerId === 'undefined') {
            console.error('❌ Invalid customer ID in update:', update);
            throw new Error(`Invalid customer ID at index ${index}. Got: ${customerId}`);
          }
          
          customerId = String(customerId).trim();
          
          if (customerId.length === 0) {
            throw new Error(`Empty customer ID at index ${index}`);
          }

          const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
          const pricePerLitre = 
            update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;
          const todayAmount = quantityLtr * pricePerLitre;

          // Create document ID
          const dateStr = targetDate.toISOString().split('T')[0];
          const attendanceId = `${customerId}_${dateStr}_${normalizedShift}`;
          
          // ✅ CHECK: Get previous attendance for this day/shift (if editing)
          const attendanceRef = doc(db, 'attendances', attendanceId);
          const existingAttendance = await getDoc(attendanceRef);
          const previousAmount = existingAttendance.exists() 
            ? existingAttendance.data().totalRs || 0 
            : 0;

          // Calculate the DELTA (difference from previous)
          const amountDelta = todayAmount - previousAmount;

          // Save attendance record - ADD _serverRequest: true HERE
          const attendanceData = {
            customerId: customerId,
            date: targetDateTimestamp,
            year: year,
            month: month,
            shift: normalizedShift,
            quantityLtr: quantityLtr,
            totalRs: todayAmount,
            milkType: update.milkType || 'Majah',
            createdAt: existingAttendance.exists() 
              ? existingAttendance.data().createdAt 
              : Timestamp.now(),
            updatedAt: Timestamp.now(),
            _serverRequest: true // ⬅⬅⬅ ADD THIS LINE TO PASS FIRESTORE RULES
          };

          await setDoc(attendanceRef, attendanceData, { merge: true });

          // ✅ INCREMENTAL BILLING: Update monthly total
          const billingDocId = `${customerId}_${monthKey}`;
          const billingRef = doc(db, 'billings', billingDocId);

          try {
            const existingBilling = await getDoc(billingRef);

            if (existingBilling.exists()) {
              // Update existing billing - add the delta
              await updateDoc(billingRef, {
                totalAmountRs: increment(amountDelta),
                balance: increment(amountDelta), // Also update balance
                updatedAt: Timestamp.now(),
                _serverRequest: true // ⬅⬅⬅ ADD THIS LINE FOR BILLING UPDATES TOO
              });

              console.log(`💳 Updated billing for ${customerId}: +${amountDelta.toFixed(2)} Rs`);
            } else {
              // Create new billing document
              await setDoc(billingRef, {
                customerId: customerId,
                month: monthKey,
                year: year,
                monthNum: month,
                totalAmountRs: todayAmount,
                paidAmountRs: 0,
                balance: todayAmount,
                status: 'unpaid',
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
                _serverRequest: true // ⬅⬅⬅ ADD THIS LINE FOR NEW BILLINGS TOO
              });

              console.log(`💳 Created new billing for ${customerId}: ${todayAmount.toFixed(2)} Rs`);
            }
          } catch (billingError) {
            console.error(`⚠️ Billing update failed for ${customerId}:`, billingError);
            // Don't fail the whole operation, just log it
          }

          console.log(`📝 Saved attendance for customer ${customerId}:`, {
            id: attendanceId,
            litres: quantityLtr,
            amount: todayAmount,
            delta: amountDelta
          });

          return {
            id: attendanceId,
            ...attendanceData
          };
        })
      );

      console.log(`✅ Saved ${results.length} attendance records with incremental billing`);

      return res.status(200).json({
        success: true,
        savedRecords: results.length,
        date: targetDate.toISOString().split('T')[0],
        shift: normalizedShift,
        results: results
      });
    } catch (error) {
      console.error('❌ POST Error:', error);
      return res.status(500).json({
        error: 'Failed to save attendance',
        details: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}