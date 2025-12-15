// import prisma from '../../lib/prisma';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   try {
//     const { block = 'all', milkType = 'all', shift = 'Morning' } = req.query;

//     console.log('📥 Query Params Received:', { block, milkType, shift });

//     // Build the where clause using singular 'shift'
//     const where = {
//       isActive: true,
//       shift: shift, // Using singular shift field
//       ...(block !== 'all' && { block }),
//       ...(milkType !== 'all' && { milkType })
//     };

//     console.log('🔍 Prisma WHERE:', where);

//     const customers = await prisma.customer.findMany({ 
//       where,
//       select: {
//         id: true,
//         name: true,
//         contact: true,
//         houseNo: true,
//         block: true,
//         milkType: true,
//         shift: true, // Selecting single shift value
//         litres: true,
//         isActive: true
//       }
//     });

//     // Transform for frontend - convert single shift to array
//     const transformed = customers.map(c => ({
//       ...c,
//       _id: c.id,
//       shifts: [c.shift] // Create array for frontend compatibility
//     }));

//     console.log(`✅ Found ${transformed.length} customers`);
//     return res.status(200).json(transformed);
//   } catch (err) {
//     console.error('❌ API Error:', {
//       message: err.message,
//       stack: err.stack,
//       code: err.code
//     });
//     return res.status(500).json({ 
//       message: 'Internal Server Error',
//       error: err.message 
//     });
//   }
// }





import prisma from '../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // New block to handle block-only requests
    if (req.query.fetch === 'blocks') {
      const blocks = await prisma.customer.findMany({
        select: {
          block: true
        },
        distinct: ['block'],
        where: {
          isActive: true
        }
      });
      return res.status(200).json(blocks.map(b => b.block));
    }

    // Original customer data fetching logic
    const { block = 'all', milkType = 'all', shift = 'Morning' } = req.query;

    console.log('📥 Query Params Received:', { block, milkType, shift });

    const where = {
      isActive: true,
      shift: shift,
      ...(block !== 'all' && { block }),
      ...(milkType !== 'all' && { milkType })
    };

    console.log('🔍 Prisma WHERE:', where);

    const customers = await prisma.customer.findMany({ 
      where,
      select: {
        id: true,
        name: true,
        contact: true,
        houseNo: true,
        block: true,
        milkType: true,
        shift: true,
        litres: true,
        isActive: true
      }
    });

    // Transform for frontend compatibility
    const transformed = customers.map(c => ({
      ...c,
      _id: c.id,
      shifts: [c.shift]
    }));

    console.log(`✅ Found ${transformed.length} customers`);
    return res.status(200).json(transformed);
    
  } catch (err) {
    console.error('❌ API Error:', {
      message: err.message,
      stack: err.stack,
      code: err.code
    });
    return res.status(500).json({ 
      message: 'Internal Server Error',
      error: err.message 
    });
  }
}