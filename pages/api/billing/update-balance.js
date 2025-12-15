import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const { customerId, month } = req.body;

    // Calculate start and end date for the month
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0); // Last day of the month

    // Fetch all attendances for the customer in the given month
    const attendances = await prisma.attendance.findMany({
      where: {
        customerId: Number(customerId),
        date: {
          gte: startDate,
          lte: endDate
        }
      }
    });

    // Calculate the total amount from attendance records
    const totalAmount = attendances.reduce((sum, a) => sum + (a.totalRs || 0), 0);

    // Upsert billing record (create or update)
    const billing = await prisma.billing.upsert({
      where: { customerId_month: { customerId: Number(customerId), month } },
      update: { totalAmountRs: totalAmount },
      create: {
        month,
        customerId: Number(customerId),
        totalAmountRs: totalAmount,
        paidAmountRs: 0,
        balance: totalAmount
      }
    });

    return res.status(200).json(billing);
  } catch (error) {
    console.error('Balance update error:', error);
    return res.status(500).json({ error: 'Failed to update balance' });
  }
}
