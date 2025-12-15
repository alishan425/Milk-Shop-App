// import prisma from '../../../lib/prisma';
import prisma from '../../lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  try {
    const { customerId, amount, paymentMode, month, receivedBy } = req.body;

    // Validate input
    if (!customerId || !amount || !paymentMode || !month || !receivedBy) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount)) {  // <-- Fixed here: added closing parenthesis
      return res.status(400).json({ message: 'Invalid payment amount' });
    }

    const receiptId = `PYMT-${uuidv4().substring(0, 8).toUpperCase()}`;

    // Process payment in transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Get current billing
      const billing = await tx.billing.findUnique({
        where: { customerId_month: { customerId: Number(customerId), month } }
      });

      if (!billing) {
        throw new Error('No billing record found for this customer/month');
      }

      // 2. Create payment record
      const payment = await tx.payment.create({
        data: {
          amount: paymentAmount,
          paymentMode,
          receivedBy,
          customerId: Number(customerId),
          billingId: billing.id,
          month,
          receiptId,
          paymentDate: new Date()
        }
      });

      // 3. Update billing record
      const updatedBilling = await tx.billing.update({
        where: { id: billing.id },
        data: { 
          paidAmountRs: { increment: paymentAmount },
          balance: { decrement: paymentAmount },
          status: paymentAmount >= billing.totalAmountRs ? 'paid' : 
                paymentAmount > 0 ? 'partial' : 'unpaid'
        }
      });

      return { payment, billing: updatedBilling };
    });

    return res.status(201).json({
      success: true,
      receiptId: result.payment.receiptId,
      payment: result.payment,
      billing: result.billing
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    return res.status(500).json({
      message: 'Payment processing failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
