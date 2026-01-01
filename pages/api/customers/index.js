// pages/api/customers/index.js
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  where,
  getDocs, 
  orderBy,
  addDoc
} from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { isActive } = req.query;
      
      let q;
      
      // Filter by active status if specified
      if (isActive !== undefined) {
        const activeStatus = isActive === 'true';
        q = query(
          collection(db, 'customers'),
          where('isActive', '==', activeStatus),
          orderBy('name', 'asc')
        );
      } else {
        q = query(
          collection(db, 'customers'),
          orderBy('name', 'asc')
        );
      }
      
      const snapshot = await getDocs(q);
      
      const customers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return res.status(200).json(customers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch customers',
        details: error.message 
      });
    }
  } 
  
  else if (req.method === 'POST') {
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

        let existingCustomer = null;

        // Check by contact
        if (contact) {
          const q = query(
            collection(db, 'customers'),
            where('contact', '==', contact)
          );
          const snapshot = await getDocs(q);
          
          if (!snapshot.empty) {
            existingCustomer = {
              id: snapshot.docs[0].id,
              ...snapshot.docs[0].data()
            };
          }
        }
        
        // Check by address if contact not found
        if (!existingCustomer && block && houseNo) {
          const q = query(
            collection(db, 'customers'),
            where('block', '==', block), 
            where('houseNo', '==', houseNo)
          );
          const snapshot = await getDocs(q);
          
          if (!snapshot.empty) {
            existingCustomer = {
              id: snapshot.docs[0].id,
              ...snapshot.docs[0].data()
            };
          }
        }
        
        return res.status(200).json({ 
          exists: !!existingCustomer,
          customer: existingCustomer || null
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
        return res.status(400).json({ 
          error: 'Invalid contact format. Use 03XXXXXXXXX' 
        });
      }

      // Check for existing customer by contact
      let existingCheckQuery = query(
        collection(db, 'customers'),
        where('contact', '==', contact)
      );
      let snapshot = await getDocs(existingCheckQuery);
      
      if (!snapshot.empty) {
        return res.status(409).json({ 
          error: 'Contact number already registered' 
        });
      }

      // Check by address
      existingCheckQuery = query(
        collection(db, 'customers'),
        where('block', '==', block),
        where('houseNo', '==', houseNo)
      );
      snapshot = await getDocs(existingCheckQuery);
      
      if (!snapshot.empty) {
        return res.status(409).json({ 
          error: 'This address already has a registered customer' 
        });
      }

      const newCustomer = {
        name,
        contact,
        houseNo,
        block,
        milkType: milkType || 'Majah',
        shift: shift || 'Morning',
        litres: parseInt(litres, 10) || 1,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'customers'), newCustomer);
      
      return res.status(201).json({
        id: docRef.id,
        ...newCustomer
      });
    } catch (error) {
      console.error('POST error:', error);
      
      if (error.code === 'failed-precondition') {
        return res.status(409).json({ error: 'Duplicate customer data' });
      }
      return res.status(500).json({ 
        error: 'Failed to create customer',
        details: error.message 
      });
    }
  }
  
  else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
