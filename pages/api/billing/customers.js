import prisma from '../../../lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { month, block = 'all', search = '' } = req.query;

    // Validate required parameters
    if (!month) {
      return res.status(400).json({ 
        message: 'Month parameter is required',
        example: '?month=2023-08' 
      });
    }

    // Validate month format (YYYY-MM)
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ 
        message: 'Invalid month format',
        correctFormat: 'YYYY-MM' 
      });
    }

    // Calculate date range for the month
    const startDate = new Date(month);
    const endDate = new Date(new Date(month).setMonth(startDate.getMonth() + 1) - 1);

    // Fetch customers with their related data
    const customers = await prisma.customer.findMany({
      where: {
        isActive: true,
        ...(block !== 'all' && { block }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { houseNo: { contains: search, mode: 'insensitive' } }
          ]
        })
      },
      include: {
        billings: {
          where: { month },
          take: 1
        },
        attendances: {
          where: {
            date: {
              gte: startDate,
              lte: endDate
            }
          }
        },
        payments: {
          where: {
            billing: { month }
          },
          orderBy: {
            paymentDate: 'desc'
          },
          take: 1
        }
      },
      orderBy: [
        { block: 'asc' },
        { houseNo: 'asc' }
      ]
    });

    // Transform customer data for response
    const transformedCustomers = customers.map(customer => {
      const billing = customer.billings[0] || null;
      const attendances = customer.attendances || [];
      const lastPayment = customer.payments[0] || null;
      
      // Calculate total amount from attendance records
      const totalAmount = attendances.reduce((sum, attendance) => sum + (attendance.totalRs || 0), 0);
      const paidAmount = billing?.paidAmountRs || 0;
      const balance = totalAmount - paidAmount;

      // Determine payment status
      let paymentStatus = 'unpaid';
      if (paidAmount >= totalAmount && totalAmount > 0) {
        paymentStatus = 'paid';
      } else if (paidAmount > 0) {
        paymentStatus = 'partial';
      }

      return {
        id: customer.id,
        name: customer.name,
        houseNo: customer.houseNo,
        block: customer.block,
        contact: customer.contact,
        milkType: customer.milkType,
        shift: customer.shift,
        totalAmount,
        paidAmount,
        balance,
        paymentStatus,
        attendanceCount: attendances.length,
        lastPaymentDate: billing?.lastPaymentDate,
        receiptId: lastPayment?.receiptId || null,
        days: attendances.map(attendance => ({
          date: attendance.date,
          litres: attendance.quantityLtr,
          amount: attendance.totalRs
        }))
      };
    });

    return res.status(200).json(transformedCustomers);
  } catch (error) {
    console.error('Error in /api/billing/customers:', error);
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Please try again later'
    });
  }
}