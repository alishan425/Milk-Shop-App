import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  // Extract and validate date from query params (GET) or body (POST)
  const dateParam = req.method === 'GET' ? req.query.date : req.body.date || req.query.date;
  
  if (!dateParam || isNaN(new Date(dateParam).getTime())) {
    return res.status(400).json({ error: 'Valid date parameter is required' });
  }

  const targetDate = new Date(dateParam);

  if (req.method === 'GET') {
    try {
      const { shift = 'Morning', block = 'all', milkType = 'all' } = req.query;
      console.log('📅 Fetching attendance for:', { date: dateParam, shift, block, milkType });

      // Build customer filter
      const customerFilter = {
        isActive: true,
        shift: shift,
        ...(block !== 'all' && { block }),
        ...(milkType !== 'all' && { milkType }),
      };

      const [customers, attendanceRecords] = await Promise.all([
        prisma.customer.findMany({
          where: customerFilter,
          select: {
            id: true,
            name: true,
            houseNo: true,
            block: true,
            milkType: true,
            shift: true,
            litres: true,
          },
        }),
        prisma.attendance.findMany({
          where: {
            date: targetDate,
            shift: shift,
          },
        }),
      ]);

      const result = customers.map(customer => {
        const record = attendanceRecords.find(a => a.customerId === customer.id);
        return {
          customer: {
            ...customer,
            _id: customer.id,
            shifts: [customer.shift],
          },
          attendance: record
            ? {
                present: record.quantityLtr > 0,
                litres: record.quantityLtr,
              }
            : {
                present: true,
                litres: customer.litres || 1,
              },
          recordId: record?.id || null,
        };
      });

      console.log(`✅ Found ${result.length} attendance records`);
      return res.status(200).json(result);
    } catch (error) {
      console.error('❌ GET Error:', error);
      return res.status(500).json({ error: 'Failed to fetch attendance data' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { updates, shift: bodyShift = req.query.shift } = req.body;

      if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({ error: 'Updates array is required' });
      }

      const normalizedShift = 
        bodyShift.charAt(0).toUpperCase() + bodyShift.slice(1).toLowerCase();

      if (!['Morning', 'Evening'].includes(normalizedShift)) {
        return res.status(400).json({ error: 'Shift must be Morning or Evening' });
      }

      const targetDateEnd = new Date(targetDate);
      targetDateEnd.setHours(23, 59, 59, 999);

      const milkPrice = await prisma.milkPrice.findFirst({
        where: {
          dateFrom: {
            lte: targetDateEnd,
          },
        },
        orderBy: {
          dateFrom: 'desc',
        },
      });

      if (!milkPrice) {
        return res.status(400).json({
          error: 'Milk price not found for this date',
          details: `No price record found for or before ${targetDate.toISOString().split('T')[0]}`,
        });
      }

      const results = await prisma.$transaction(
        updates.map(update => {
          const customerId = Number(update.customerId || update._id);
          if (!customerId) throw new Error(`Invalid customer ID: ${update.customerId}`);

          const quantityLtr = update.status ? Number(update.litres) || 0 : 0;
          const pricePerLitre = 
            update.milkType === 'Majah' ? milkPrice.priceMajah : milkPrice.priceGoka;

          return prisma.attendance.upsert({
            where: {
              customerId_date_shift: {
                customerId,
                date: targetDate,
                shift: normalizedShift,
              },
            },
            update: {
              quantityLtr,
              totalRs: quantityLtr * pricePerLitre,
            },
            create: {
              customerId,
              date: targetDate,
              shift: normalizedShift,
              quantityLtr,
              totalRs: quantityLtr * pricePerLitre,
            },
          });
        })
      );

      return res.status(200).json({
        success: true,
        savedRecords: results.length,
        date: targetDate.toISOString().split('T')[0],
        shift: normalizedShift,
      });
    } catch (error) {
      console.error('POST Error:', {
        message: error.message,
        stack: error.stack,
        request: { body: req.body, query: req.query },
      });

      return res.status(500).json({
        error: 'Failed to save attendance',
        details: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}