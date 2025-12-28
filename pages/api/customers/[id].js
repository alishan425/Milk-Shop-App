// pages/api/customers/[id].js (GET /api/customers/:id)
import { db } from '../../../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'ID required' });
  }

  try {
    const customerRef = doc(db, 'customers', id);
    const customerDoc = await getDoc(customerRef);
    
    if (!customerDoc.exists()) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const customer = { id: customerDoc.id, ...customerDoc.data() };
    res.status(200).json(customer);
  } catch (error) {
    console.error('Customer fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
}