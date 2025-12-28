// pages/api/billing/generate.js (POST /api/billing/generate)
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, // Added
  Timestamp,
  writeBatch
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const { customerId, month } = req.body;

    if (!customerId || !month) {
      return res.status(400).json({ 
        error: 'customerId and month are required',
        example: { customerId: 'abc123', month: '2025-12' }
      });
    }

    // Validate month format
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ 
        error: 'Invalid month format',
        correctFormat: 'YYYY-MM' 
      });
    }

    // Check customer exists
    const customerRef = doc(db, 'customers', customerId);
    const customerDoc = await getDoc(customerRef);
    if (!customerDoc.exists()) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Calculate start and end for month
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999); // Last day
    
    // Fetch all attendances for customer + month from FLAT (index: customerId+year+month)
    const attendanceQuery = query(
      collection(db, 'attendances'),
      where('customerId', '==', customerId),
      where('year', '==', year),
      where('month', '==', monthNum)
    );
    
    const attendanceSnapshot = await getDocs(attendanceQuery);

    // Calculate totals
    let totalAmount = 0;
    let totalLitres = 0;
    const attendanceDetails = [];

    attendanceSnapshot.forEach((doc) => {
      const data = doc.data();
      const amount = data.totalRs || 0;
      const litres = data.quantityLtr || 0;
      
      totalAmount += amount;
      totalLitres += litres;
      
      attendanceDetails.push({
        id: doc.id,
        date: data.date?.toDate ? data.date.toDate().toISOString().split('T')[0] : new Date(data.date).toISOString().split('T')[0],
        shift: data.shift || 'Morning',
        quantityLtr: litres,
        totalRs: amount
      });
    });

    // Billing doc ID
    const billingDocId = `${customerId}_${month}`;
    const billingRef = doc(db, 'billings', billingDocId);

    // Fetch existing
    const existingBilling = await getDoc(billingRef);
    const batch = writeBatch(db);

    if (existingBilling.exists()) {
      // Update existing
      const existingData = existingBilling.data();
      const existingPaid = existingData.paidAmountRs || 0;
      const newBalance = totalAmount - existingPaid;
      let status = 'unpaid';
      if (existingPaid >= totalAmount && totalAmount > 0) status = 'paid';
      else if (existingPaid > 0) status = 'partial';

      batch.update(billingRef, {
        totalAmountRs: totalAmount,
        totalLitres,
        balance: newBalance,
        status,
        attendanceCount: attendanceDetails.length,
        updatedAt: Timestamp.now()
      });
    } else {
      // Create new
      batch.set(billingRef, {
        customerId,
        month,
        year,
        monthNum,
        totalAmountRs: totalAmount,
        totalLitres,
        paidAmountRs: 0,
        balance: totalAmount,
        status: totalAmount > 0 ? 'unpaid' : 'paid',
        attendanceCount: attendanceDetails.length,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    }

    await batch.commit();

    // Fetch updated
    const updatedBilling = await getDoc(billingRef);

    return res.status(200).json({
      success: true,
      billing: {
        id: updatedBilling.id,
        ...updatedBilling.data(),
        createdAt: updatedBilling.data().createdAt?.toDate().toISOString(),
        updatedAt: updatedBilling.data().updatedAt?.toDate().toISOString()
      },
      summary: {
        totalAmount,
        totalLitres,
        attendanceCount: attendanceDetails.length,
        daysWithAttendance: [...new Set(attendanceDetails.map(a => a.date))].length
      }
    });

  } catch (error) {
    console.error('Generate billing error:', error);
    if (error.code === 'failed-precondition') {
      return res.status(500).json({ 
        error: 'Database index required',
        details: 'Create index on attendances (customerId, year, month)'
      });
    }
    return res.status(500).json({ error: 'Failed to generate billing' });
  }
}