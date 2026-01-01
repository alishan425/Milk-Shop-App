// // pages/api/attendance/date.js - WITH INCREMENTAL BILLING AND FIXED FIRESTORE RULES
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

//           // Save attendance record - ADD _serverRequest: true HERE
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
//             updatedAt: Timestamp.now(),
//             _serverRequest: true // ⬅⬅⬅ ADD THIS LINE TO PASS FIRESTORE RULES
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
//                 updatedAt: Timestamp.now(),
//                 _serverRequest: true // ⬅⬅⬅ ADD THIS LINE FOR BILLING UPDATES TOO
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
//                 updatedAt: Timestamp.now(),
//                 _serverRequest: true // ⬅⬅⬅ ADD THIS LINE FOR NEW BILLINGS TOO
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
//         details: error.message,
//         stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
//       });
//     }
//   }

//   res.setHeader('Allow', ['GET', 'POST']);
//   return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
// }









// pages/api/attendance/date.js - WITH INCREMENTAL BILLING, FIXED FIRESTORE RULES, AND UPDATED MIX MILK LOGIC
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

      // Fetch all active customers
      const customersSnapshot = await getDocs(
        query(collection(db, 'customers'), where('isActive', '==', true))
      );

      // Build display list with updated Mix milk logic
      const displayList = [];
      
      customersSnapshot.forEach((docSnap) => {
        const customer = {
          id: docSnap.id,
          ...docSnap.data()
        };

        // Apply filters
        if (block !== 'all' && customer.block !== block) return;
        if (milkType !== 'all' && customer.milkType !== milkType && milkType !== 'Mix') return;

        if (customer.milkType === 'Mix') {
          // Logic for Mix: Add Majah row if quantity > 0 for this shift
          const majahQty = shift === 'Morning' 
            ? parseFloat(customer.majahMorning || 0) 
            : parseFloat(customer.majahEvening || 0);
          
          if (majahQty > 0) {
            displayList.push({
              ...customer,
              currentMilkType: 'Majah',
              currentLitres: majahQty,
              uniqueKey: `${customer.id}_Majah`
            });
          }

          // Add Goka row if quantity > 0 for this shift
          const gokaQty = shift === 'Morning' 
            ? parseFloat(customer.gokaMorning || 0) 
            : parseFloat(customer.gokaEvening || 0);
          
          if (gokaQty > 0) {
            displayList.push({
              ...customer,
              currentMilkType: 'Goka',
              currentLitres: gokaQty,
              uniqueKey: `${customer.id}_Goka`
            });
          }
        } else {
          // Normal Logic: Only add if standard shift matches
          if (customer.shift === shift) {
            // Apply milkType filter for non-Mix
            if (milkType !== 'all' && customer.milkType !== milkType) return;
            
            displayList.push({
              ...customer,
              currentMilkType: customer.milkType,
              currentLitres: parseFloat(customer.litres || 1),
              uniqueKey: customer.id
            });
          }
        }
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
        // Use customerId + milkType as key for Mix customers
        const key = data.customerId + (data.milkType ? `_${data.milkType}` : '');
        attendanceMap[key] = {
          ...data,
          recordId: docSnap.id
        };
      });

      // Map displayList to the result format
      const result = displayList.map((item) => {
        const attendanceKey = item.id + (item.currentMilkType ? `_${item.currentMilkType}` : '');
        const attendanceRecord = attendanceMap[attendanceKey];
        
        // For existing records, use recorded litres (including 0 for absent)
        // For new records, default to customer's litres (present by default)
        const litres = attendanceRecord ? attendanceRecord.quantityLtr : item.currentLitres;
        const present = attendanceRecord ? attendanceRecord.quantityLtr > 0 : true;

        return {
          customer: {
            ...item,
            _id: item.id,
            // Calculate shifts for Mix customers based on quantities
            shifts: item.milkType === 'Mix' ? 
              [
                parseFloat(item.majahMorning || 0) > 0 ? 'Morning' : null,
                parseFloat(item.majahEvening || 0) > 0 ? 'Evening' : null,
                parseFloat(item.gokaMorning || 0) > 0 ? 'Morning' : null,
                parseFloat(item.gokaEvening || 0) > 0 ? 'Evening' : null,
              ].filter(Boolean) : 
              [item.shift],
          },
          attendance: {
            present: present,
            litres: litres,
          },
          recordId: attendanceRecord?.recordId || null,
        };
      });

      console.log(`✅ Found ${result.length} customers for shift ${shift}, ${Object.keys(attendanceMap).length} with attendance`);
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

          // Determine milk type (for Mix customers, this comes from the update)
          const milkType = update.currentMilkType || update.milkType || 'Majah';
          const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
          const pricePerLitre = milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;
          const todayAmount = quantityLtr * pricePerLitre;

          // Create document ID - include milkType for all customers
          const dateStr = targetDate.toISOString().split('T')[0];
          const attendanceId = `${customerId}_${milkType}_${dateStr}_${normalizedShift}`;
          
          // ✅ CHECK: Get previous attendance for this day/shift (if editing)
          const attendanceRef = doc(db, 'attendances', attendanceId);
          const existingAttendance = await getDoc(attendanceRef);
          const previousAmount = existingAttendance.exists() 
            ? existingAttendance.data().totalRs || 0 
            : 0;

          // Calculate the DELTA (difference from previous)
          const amountDelta = todayAmount - previousAmount;

          // Save attendance record
          const attendanceData = {
            customerId: customerId,
            date: targetDateTimestamp,
            year: year,
            month: month,
            shift: normalizedShift,
            quantityLtr: quantityLtr,
            totalRs: todayAmount,
            milkType: milkType,
            createdAt: existingAttendance.exists() 
              ? existingAttendance.data().createdAt 
              : Timestamp.now(),
            updatedAt: Timestamp.now(),
            _serverRequest: true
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
                balance: increment(amountDelta),
                updatedAt: Timestamp.now(),
                _serverRequest: true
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
                _serverRequest: true
              });

              console.log(`💳 Created new billing for ${customerId}: ${todayAmount.toFixed(2)} Rs`);
            }
          } catch (billingError) {
            console.error(`⚠️ Billing update failed for ${customerId}:`, billingError);
            // Don't fail the whole operation, just log it
          }

          console.log(`📝 Saved attendance for customer ${customerId}:`, {
            id: attendanceId,
            milkType: milkType,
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