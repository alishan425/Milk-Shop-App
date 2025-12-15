import prisma from '../../../../lib/prisma';

export default async function handler(req, res) {
  const { id } = req.query;

  try {
    const customer = await prisma.customer.findUnique({
      where: { id: Number(id) },
      include: {
        payments: {
          orderBy: { paymentDate: 'desc' },
          take: 10
        },
        billings: {
          orderBy: { month: 'desc' },
          take: 12
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    return res.status(200).json({
      ...customer,
      phone: customer.contact || 'N/A'
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
