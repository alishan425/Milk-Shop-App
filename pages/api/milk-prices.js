import prisma from '../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const prices = await prisma.milkPrice.findMany({
        orderBy: {
          dateFrom: 'desc',
        },
        take: 10,
      });

      // Format dates for frontend
      const formattedPrices = prices.map(price => ({
        ...price,
        dateFrom: price.dateFrom.toISOString()
      }));

      res.status(200).json(formattedPrices);
    } catch (error) {
      console.error('Error fetching milk prices:', error);
      res.status(500).json({ 
        error: 'Failed to fetch milk prices',
        details: error.message 
      });
    }
  } 
  
  else if (req.method === 'POST') {
    try {
      const { priceGoka, priceMajah } = req.body;
      
      // Validate inputs
      if (isNaN(priceGoka) || isNaN(priceMajah) || priceGoka <= 0 || priceMajah <= 0) {
        return res.status(400).json({ 
          error: 'Invalid price values',
          message: 'Prices must be positive numbers'
        });
      }

      // 👇 Store simple UTC date/time without timezone conversion
      const now = new Date();

      const newPrice = await prisma.milkPrice.create({
        data: {
          dateFrom: now,
          priceGoka: parseFloat(priceGoka),
          priceMajah: parseFloat(priceMajah),
        },
      });

      // Format date for response
      const response = {
        ...newPrice,
        dateFrom: newPrice.dateFrom.toISOString().split('T')[0]
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error saving milk prices:', error);
      res.status(500).json({ 
        error: 'Failed to save milk prices',
        details: error.message 
      });
    }
  } 
  
  else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ 
      error: `Method ${req.method} Not Allowed`,
      allowed: ['GET', 'POST']
    });
  }
}
