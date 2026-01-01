// // pages/api/customers/customerReportAPI.js - SIMPLIFIED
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
//   const { endpoint, customerId, fromDate, toDate } = req.query;

//   try {
//     // Get all blocks
//     if (endpoint === 'blocks') {
//       const customersSnapshot = await getDocs(
//         query(collection(db, 'customers'), where('isActive', '==', true))
//       );
      
//       const blocksSet = new Set();
//       customersSnapshot.forEach((doc) => {
//         const data = doc.data();
//         if (data.block) {
//           blocksSet.add(data.block);
//         }
//       });
      
//       const blocks = Array.from(blocksSet).sort((a, b) => 
//         a.toLowerCase().localeCompare(b.toLowerCase())
//       );
      
//       return res.status(200).json(blocks);
//     }

//     // Get all customers - ✅ SIMPLIFIED (no complex index needed)
//     if (endpoint === 'customers') {
//       const customersSnapshot = await getDocs(
//         query(
//           collection(db, 'customers'),
//           where('isActive', '==', true)
//           // ✅ Removed orderBy to avoid needing composite index
//         )
//       );
      
//       const customers = [];
//       customersSnapshot.forEach((doc) => {
//         const data = doc.data();
//         customers.push({
//           id: doc.id,
//           name: data.name,
//           houseNo: data.houseNo,
//           block: data.block,
//           contact: data.contact,
//           milkType: data.milkType,
//           shift: data.shift
//         });
//       });
      
//       // ✅ Sort in JavaScript instead of Firestore
//       customers.sort((a, b) => {
//         // First sort by block
//         const blockCompare = (a.block || '').localeCompare(b.block || '');
//         if (blockCompare !== 0) return blockCompare;
        
//         // Then by house number
//         const houseA = String(a.houseNo || '');
//         const houseB = String(b.houseNo || '');
//         return houseA.localeCompare(houseB, undefined, { numeric: true });
//       });
      
//       return res.status(200).json(customers);
//     }

//     // Generate attendance report
//     if (endpoint === 'report') {
//       if (!customerId || !fromDate || !toDate) {
//         return res.status(400).json({ 
//           error: 'Missing required parameters: customerId, fromDate, toDate' 
//         });
//       }

//       console.log('📊 Generating report for:', { customerId, fromDate, toDate });

//       // Parse dates
//       const startDate = new Date(fromDate);
//       const endDate = new Date(toDate);
      
//       // Validate dates
//       if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
//         return res.status(400).json({ error: 'Invalid date format' });
//       }

//       // Convert to Firestore timestamps
//       const startTimestamp = Timestamp.fromDate(startDate);
//       const endTimestamp = Timestamp.fromDate(new Date(endDate.getTime() + 86400000 - 1));

//       // Query from flat attendances collection
//       const attendanceQuery = query(
//         collection(db, 'attendances'),
//         where('customerId', '==', customerId),
//         where('date', '>=', startTimestamp),
//         where('date', '<=', endTimestamp),
//         orderBy('date', 'asc')
//       );

//       const attendanceSnapshot = await getDocs(attendanceQuery);

//       console.log(`✅ Found ${attendanceSnapshot.size} attendance records`);

//       // Create a map of attendance by date
//       const attendanceByDate = {};
//       attendanceSnapshot.forEach((doc) => {
//         const data = doc.data();
//         const dateKey = data.date.toDate().toISOString().split('T')[0];
        
//         // Combine Morning and Evening shifts for the same date
//         if (!attendanceByDate[dateKey]) {
//           attendanceByDate[dateKey] = {
//             date: data.date.toDate(),
//             litres: 0,
//             totalRs: 0,
//             shifts: []
//           };
//         }
        
//         attendanceByDate[dateKey].litres += data.quantityLtr || 0;
//         attendanceByDate[dateKey].totalRs += data.totalRs || 0;
//         attendanceByDate[dateKey].shifts.push(data.shift);
//       });

//       // Generate all dates in range
//       const dailyRecords = [];
//       const currentDate = new Date(startDate);
      
//       while (currentDate <= endDate) {
//         const dateKey = currentDate.toISOString().split('T')[0];
//         const attendance = attendanceByDate[dateKey];
        
//         dailyRecords.push({
//           date: dateKey,
//           present: attendance ? attendance.litres > 0 : false,
//           litres: attendance ? attendance.litres : 0,
//           totalRs: attendance ? attendance.totalRs : 0,
//           shifts: attendance ? attendance.shifts : []
//         });
        
//         currentDate.setDate(currentDate.getDate() + 1);
//       }

//       // Calculate summary
//       const totalDays = dailyRecords.length;
//       const presentCount = dailyRecords.filter(r => r.present).length;
//       const absentCount = totalDays - presentCount;
//       const attendancePercentage = totalDays > 0 
//         ? Math.round((presentCount / totalDays) * 100) 
//         : 0;

//       const totalLitres = dailyRecords.reduce((sum, r) => sum + r.litres, 0);
//       const totalAmount = dailyRecords.reduce((sum, r) => sum + r.totalRs, 0);

//       const reportData = {
//         customerId,
//         fromDate,
//         toDate,
//         totalDays,
//         presentCount,
//         absentCount,
//         attendancePercentage,
//         totalLitres: totalLitres.toFixed(1),
//         totalAmount: totalAmount.toFixed(2),
//         dailyRecords
//       };

//       console.log('📊 Report summary:', {
//         totalDays,
//         presentCount,
//         absentCount,
//         totalLitres: reportData.totalLitres,
//         totalAmount: reportData.totalAmount
//       });

//       return res.status(200).json(reportData);
//     }

//     return res.status(400).json({ error: 'Invalid endpoint' });

//   } catch (error) {
//     console.error('❌ API Error:', error);
//     return res.status(500).json({ 
//       error: 'Internal server error',
//       details: error.message,
//       code: error.code
//     });
//   }
// }











// pages/api/customers/customerReportAPI.js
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
  const { endpoint, customerId, fromDate, toDate } = req.query;

  try {
    // 1. Get all blocks (Unchanged)
    if (endpoint === 'blocks') {
      const customersSnapshot = await getDocs(query(collection(db, 'customers'), where('isActive', '==', true)));
      const blocksSet = new Set();
      customersSnapshot.forEach((doc) => { if (doc.data().block) blocksSet.add(doc.data().block); });
      const blocks = Array.from(blocksSet).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
      return res.status(200).json(blocks);
    }

    // 2. Get all customers (Unchanged)
    if (endpoint === 'customers') {
      const customersSnapshot = await getDocs(query(collection(db, 'customers'), where('isActive', '==', true)));
      const customers = [];
      customersSnapshot.forEach((doc) => {
        const data = doc.data();
        customers.push({ id: doc.id, ...data });
      });
      customers.sort((a, b) => {
        const blockCompare = (a.block || '').localeCompare(b.block || '');
        return blockCompare !== 0 ? blockCompare : String(a.houseNo || '').localeCompare(String(b.houseNo || ''), undefined, { numeric: true });
      });
      return res.status(200).json(customers);
    }

    // 3. Generate Mix-Aware attendance report
    if (endpoint === 'report') {
      if (!customerId || !fromDate || !toDate) {
        return res.status(400).json({ error: 'Missing parameters' });
      }

      const startDate = new Date(fromDate);
      const endDate = new Date(toDate);
      const startTimestamp = Timestamp.fromDate(startDate);
      const endTimestamp = Timestamp.fromDate(new Date(endDate.getTime() + 86400000 - 1));

      const attendanceQuery = query(
        collection(db, 'attendances'),
        where('customerId', '==', customerId),
        where('date', '>=', startTimestamp),
        where('date', '<=', endTimestamp),
        orderBy('date', 'asc')
      );

      const attendanceSnapshot = await getDocs(attendanceQuery);

      // --- NEW MIX LOGIC: Processing totals by type ---
      const attendanceByDate = {};
      let totalMajahLitres = 0;
      let totalGokaLitres = 0;

      attendanceSnapshot.forEach((doc) => {
        const data = doc.data();
        const dateKey = data.date.toDate().toISOString().split('T')[0];
        const mType = data.milkType || 'Majah'; // Default to Majah if not specified
        const qty = data.quantityLtr || 0;
        
        if (!attendanceByDate[dateKey]) {
          attendanceByDate[dateKey] = {
            date: data.date.toDate(),
            litres: 0,
            totalRs: 0,
            majahQty: 0,
            gokaQty: 0,
            shifts: []
          };
        }
        
        attendanceByDate[dateKey].litres += qty;
        attendanceByDate[dateKey].totalRs += data.totalRs || 0;
        attendanceByDate[dateKey].shifts.push(`${mType} (${data.shift})`);

        // Track specific types for the top summary
        if (mType === 'Majah') {
          attendanceByDate[dateKey].majahQty += qty;
          totalMajahLitres += qty;
        } else {
          attendanceByDate[dateKey].gokaQty += qty;
          totalGokaLitres += qty;
        }
      });

      const dailyRecords = [];
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dateKey = currentDate.toISOString().split('T')[0];
        const attendance = attendanceByDate[dateKey];
        
        dailyRecords.push({
          date: dateKey,
          present: attendance ? attendance.litres > 0 : false,
          litres: attendance ? attendance.litres : 0,
          majahLitres: attendance ? attendance.majahQty : 0,
          gokaLitres: attendance ? attendance.gokaQty : 0,
          totalRs: attendance ? attendance.totalRs : 0,
          details: attendance ? attendance.shifts.join(', ') : 'Absent'
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const totalDays = dailyRecords.length;
      const presentCount = dailyRecords.filter(r => r.present).length;
      const totalAmount = dailyRecords.reduce((sum, r) => sum + r.totalRs, 0);

      return res.status(200).json({
        customerId,
        fromDate,
        toDate,
        totalDays,
        presentCount,
        absentCount: totalDays - presentCount,
        attendancePercentage: totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0,
        // --- NEW FIELDS RETURNED ---
        totalMajahLitres: totalMajahLitres.toFixed(1),
        totalGokaLitres: totalGokaLitres.toFixed(1),
        totalLitres: (totalMajahLitres + totalGokaLitres).toFixed(1),
        totalAmount: totalAmount.toFixed(2),
        dailyRecords
      });
    }

    return res.status(400).json({ error: 'Invalid endpoint' });
  } catch (error) {
    console.error('❌ API Error:', error);
    return res.status(500).json({ error: error.message });
  }
}