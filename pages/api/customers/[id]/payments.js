// import prisma from '../../../../lib/prisma';


// export default async function handler(req, res) {
//   const { id } = req.query;

//   if (req.method !== 'GET') return res.status(405).end();

//   try {
//     const payments = await prisma.payment.findMany({
//       where: { customerId: Number(id) },
//       orderBy: { paymentDate: 'desc' },
//       include: {
//         billing: {
//           select: {
//             month: true,
//             totalAmountRs: true
//           }
//         }
//       }
//     });

//     return res.status(200).json(payments);
//   } catch (error) {
//     console.error('Payment history error:', error);
//     return res.status(500).json({ error: 'Failed to fetch payment history' });
//   }
// }




import prisma from '../../../../lib/prisma';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'GET') return res.status(405).end();

  try {
    const payments = await prisma.payment.findMany({
      where: { customerId: Number(id) },
      orderBy: { paymentDate: 'desc' },
      include: {
        billing: {
          select: {
            month: true,
            totalAmountRs: true
          }
        }
      }
    });

    return res.status(200).json(payments);
  } catch (error) {
    console.error('Payment history error:', error);
    return res.status(500).json({ error: 'Failed to fetch payment history' });
  }
}