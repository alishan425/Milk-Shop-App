// import prisma from '../../lib/prisma';

// export default async function handler(req, res) {
//   switch (req.method) {
//     /* ---------- GET ---------- */
//     case 'GET':
//       try {
//         const customers = await prisma.customer.findMany();
//         return res.status(200).json(customers);
//       } catch (err) {
//         console.error('GET error:', err);
//         return res.status(500).json({ error: 'Failed to fetch customers' });
//       }

//     /* ---------- POST ---------- */
//     case 'POST':
//       try {
//         const {
//           name,
//           contact,
//           houseNo,
//           block,
//           milkType,
//           shift,
//           litres,
//         } = req.body;

//         const created = await prisma.customer.create({
//           data: {
//             name,
//             contact,
//             houseNo,
//             block,
//             milkType,
//             shift,
//             litres: parseInt(litres, 10),  // ensure Int
//             isActive: true,
//           },
//         });
//         return res.status(201).json(created);
//       } catch (err) {
//         console.error('POST error:', err);
//         return res.status(500).json({ error: 'Failed to create customer' });
//       }

//     /* ---------- PUT ---------- */
//     case 'PUT':
//       try {
//         const { id, litres, ...rest } = req.body;
//         const updated = await prisma.customer.update({
//           where: { id: Number(id) },
//           data: {
//             ...rest,
//             ...(litres !== undefined && { litres: parseInt(litres, 10) }),
//           },
//         });
//         return res.status(200).json(updated);
//       } catch (err) {
//         console.error('PUT error:', err);
//         return res.status(500).json({ error: 'Failed to update customer' });
//       }

//     /* ---------- DELETE ---------- */
//     case 'DELETE':
//       try {
//         const { id } = req.query;
//         if (!id) return res.status(400).json({ error: 'Missing id' });

//         await prisma.customer.delete({
//           where: { id: Number(id) },
//         });
//         return res.status(200).json({ success: true });
//       } catch (err) {
//         console.error('DELETE error:', err);
//         return res.status(500).json({ error: 'Failed to delete customer' });
//       }

//     default:
//       res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
//       return res.status(405).end(`Method ${req.method} Not Allowed`);
//   }
// }


import prisma from '../../lib/prisma';

export default async function handler(req, res) {
  switch (req.method) {
    /* ---------- GET ---------- */
    case 'GET':
      try {
        const customers = await prisma.customer.findMany();
        return res.status(200).json(customers);
      } catch (err) {
        console.error('GET error:', err);
        return res.status(500).json({ error: 'Failed to fetch customers' });
      }

    /* ---------- POST ---------- */
    case 'POST':
      try {
        // Handle customer check request
        if (req.body?.check === true) {
          const { contact, block, houseNo } = req.body;
          
          if (!contact && !(block && houseNo)) {
            return res.status(400).json({ 
              error: 'Provide either contact or address details',
              code: 'MISSING_FIELDS'
            });
          }

          const existing = await prisma.customer.findFirst({
            where: {
              OR: [
                { contact },
                { AND: [{ block }, { houseNo }] }
              ]
            },
            select: {
              id: true,
              name: true,
              contact: true,
              block: true,
              houseNo: true
            }
          });

          return res.status(200).json({ 
            exists: !!existing,
            customer: existing || null
          });
        }

        // Handle regular customer creation
        const {
          name,
          contact,
          houseNo,
          block,
          milkType,
          shift,
          litres,
        } = req.body;

        // Validate required fields
        if (!name || !contact || !houseNo || !block) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate contact format (Pakistani number)
        if (!/^03\d{9}$/.test(contact)) {
          return res.status(400).json({ error: 'Invalid contact format. Use 03XXXXXXXXX' });
        }

        // Check for existing customer using composite check
        const existingCustomer = await prisma.customer.findFirst({
          where: {
            OR: [
              { contact },
              {
                AND: [
                  { block },
                  { houseNo }
                ]
              }
            ]
          }
        });

        if (existingCustomer) {
          let errorMessage = 'Customer already exists';
          if (existingCustomer.contact === contact) {
            errorMessage = 'Contact number already registered';
          } else if (existingCustomer.block === block && existingCustomer.houseNo === houseNo) {
            errorMessage = 'This address already has a registered customer';
          }
          return res.status(409).json({ error: errorMessage });
        }

        const created = await prisma.customer.create({
          data: {
            name,
            contact,
            houseNo,
            block,
            milkType: milkType || 'Majah',
            shift: shift || 'Morning',
            litres: parseInt(litres, 10) || 1,
            isActive: true,
          },
        });
        
        return res.status(201).json(created);
      } catch (err) {
        console.error('POST error:', {
          message: err.message,
          code: err.code,
          meta: err.meta,
          stack: err.stack
        });
        
        if (err.code === 'P2002') {
          return res.status(409).json({ error: 'Duplicate customer data' });
        }
        return res.status(500).json({ error: 'Failed to create customer' });
      }

    /* ---------- PUT ---------- */
    case 'PUT':
      try {
        const { id, litres, ...rest } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Missing customer ID' });
        }

        const updated = await prisma.customer.update({
          where: { id: Number(id) },
          data: {
            ...rest,
            ...(litres !== undefined && { litres: parseInt(litres, 10) }),
          },
        });
        return res.status(200).json(updated);
      } catch (err) {
        console.error('PUT error:', err);
        
        if (err.code === 'P2025') {
          return res.status(404).json({ error: 'Customer not found' });
        }
        return res.status(500).json({ error: 'Failed to update customer' });
      }

    /* ---------- DELETE ---------- */
    case 'DELETE':
      try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: 'Missing id' });

        await prisma.customer.delete({
          where: { id: Number(id) },
        });
        return res.status(200).json({ success: true });
      } catch (err) {
        console.error('DELETE error:', err);
        
        if (err.code === 'P2025') {
          return res.status(404).json({ error: 'Customer not found' });
        }
        return res.status(500).json({ error: 'Failed to delete customer' });
      }

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}