// pages/api/billing/index.js
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  const { customerId, month } = req.query;

  if (!customerId || !month) {
    return res.status(400).json({ error: 'customerId and month are required' });
  }

  try {
    // Get billing summary for the customer and month
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        customerId: Number(customerId),
        date: {
          gte: new Date(`${month}-01`),
          lt: new Date(new Date(`${month}-01`).setMonth(new Date(`${month}-01`).getMonth() + 1))
        }
      },
      select: {
        date: true,
        quantityLtr: true,
        totalRs: true
      }
    });

    const payments = await prisma.payment.findMany({
      where: {
        customerId: Number(customerId),
        month
      },
      select: {
        amount: true
      }
    });

    const totalAmount = attendanceRecords.reduce((sum, record) => sum + (record.totalRs || 0), 0);
    const paidAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
    const balance = totalAmount - paidAmount;

    res.status(200).json({
      totalAmountRs: totalAmount,
      paidAmountRs: paidAmount,
      balance,
      status: balance <= 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
      records: attendanceRecords
    });
  } catch (error) {
    console.error('Error fetching billing data:', error);
    res.status(500).json({ error: 'Failed to fetch billing data' });
  }
}
