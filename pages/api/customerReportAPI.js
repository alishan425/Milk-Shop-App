// pages/api/customerReportAPI.js
import prisma from '../../lib/prisma';
import { eachDayOfInterval, format } from 'date-fns';

export default async function handler(req, res) {
  try {
    switch (req.method) {
      case 'GET':
        if (req.query.endpoint === 'blocks') {
          // Get all distinct blocks using Prisma
          const blocks = await prisma.customer.findMany({
            select: {
              block: true
            },
            distinct: ['block']
          });
          return res.status(200).json(blocks.map(b => b.block));

        } else if (req.query.endpoint === 'customers') {
          // Get all customers with selected fields using Prisma
          const customers = await prisma.customer.findMany({
            select: {
              id: true,
              name: true,
              block: true,
              houseNo: true,
              contact: true,
              milkType: true,
              shift: true
            }
          });
          return res.status(200).json(customers);

        } else if (req.query.endpoint === 'report') {
          // Generate attendance report using Prisma
          const { customerId, fromDate, toDate } = req.query;

          // Validate query parameters
          if (!customerId || !fromDate || !toDate) {
            return res.status(400).json({ error: 'Missing required query parameters: customerId, fromDate, toDate' });
          }

          const startDate = new Date(fromDate);
          const endDate = new Date(toDate);

          // Generate all dates in the range
          const allDates = eachDayOfInterval({ start: startDate, end: endDate });

          // Fetch attendance records
          const records = await prisma.attendance.findMany({
            where: {
              customerId: parseInt(customerId),
              date: {
                gte: startDate,
                lte: endDate
              }
            },
            orderBy: {
              date: 'asc'
            }
          });

          // Create a map of attendance by date
          const attendanceMap = new Map();
          records.forEach(record => {
            const key = format(record.date, 'yyyy-MM-dd');
            attendanceMap.set(key, record);
          });

          // Create daily records
          // const dailyRecords = allDates.map(date => {
          //   const dateStr = format(date, 'yyyy-MM-dd');
          //   const record = attendanceMap.get(dateStr);
          //   return {
          //     date: dateStr,
          //     present: !!record,
          //     litres: record?.quantityLtr || 0
          //   };
          // });
          

const dailyRecords = allDates.map(date => {
  const dateStr = format(date, 'yyyy-MM-dd');
  const record = attendanceMap.get(dateStr);
  const litres = record?.quantityLtr || 0;
  return {
    date: dateStr,
    present: litres > 0,
    litres,
    totalRs: record?.totalRs || 0
  };
});



          const totalDays = allDates.length;
          const presentCount = dailyRecords.filter(r => r.present).length;
          const absentCount = totalDays - presentCount;
          const attendancePercentage = totalDays > 0
            ? Math.round((presentCount / totalDays) * 100)
            : 0;

          return res.status(200).json({
            totalDays,
            presentCount,
            absentCount,
            attendancePercentage,
            dailyRecords
          });
        }

        // Unknown endpoint
        return res.status(400).json({ error: 'Invalid endpoint' });

      default:
        res.setHeader('Allow', ['GET']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: error.message,
      details: error
    });
  } finally {
    await prisma.$disconnect();
  }
}
