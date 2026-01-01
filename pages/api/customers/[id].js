// // pages/api/customers/[id].js (GET /api/customers/:id)
// import { db } from '../../../lib/firebase';
// import { doc, getDoc } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'GET') {
//     return res.status(405).json({ message: 'Method Not Allowed' });
//   }

//   const { id } = req.query;

//   if (!id) {
//     return res.status(400).json({ error: 'ID required' });
//   }

//   try {
//     const customerRef = doc(db, 'customers', id);
//     const customerDoc = await getDoc(customerRef);
    
//     if (!customerDoc.exists()) {
//       return res.status(404).json({ error: 'Customer not found' });
//     }

//     const customer = { id: customerDoc.id, ...customerDoc.data() };
//     res.status(200).json(customer);
//   } catch (error) {
//     console.error('Customer fetch error:', error);
//     res.status(500).json({ error: 'Failed to fetch customer' });
//   }
// }


// pages/api/customers/[id].js - Customer CRUD with Mix Milk Support
import { db } from '../../../lib/firebase';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';

export default async function handler(req, res) {
  const { id } = req.query;

  // GET: Fetch a single customer by ID
  if (req.method === 'GET') {
    if (!id) {
      return res.status(400).json({ error: 'Customer ID is required' });
    }

    try {
      const customerRef = doc(db, 'customers', id);
      const customerDoc = await getDoc(customerRef);
      
      if (!customerDoc.exists()) {
        return res.status(404).json({ error: 'Customer not found' });
      }

      const customer = { 
        id: customerDoc.id, 
        ...customerDoc.data(),
        // Ensure all milk quantity fields are properly formatted
        litres: customerDoc.data().litres || 0,
        majahMorning: customerDoc.data().majahMorning || 0,
        majahEvening: customerDoc.data().majahEvening || 0,
        gokaMorning: customerDoc.data().gokaMorning || 0,
        gokaEvening: customerDoc.data().gokaEvening || 0
      };
      
      res.status(200).json(customer);
    } catch (error) {
      console.error('Customer fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch customer' });
    }
  }

  // PUT: Update an existing customer
  else if (req.method === 'PUT') {
    if (!id) {
      return res.status(400).json({ error: 'Customer ID is required' });
    }

    try {
      const {
        name,
        contact,
        houseNo,
        block,
        milkType = 'Majah',
        shift = 'Morning',
        litres = 0,
        majahMorning = 0,
        majahEvening = 0,
        gokaMorning = 0,
        gokaEvening = 0,
        isActive = true,
        ...rest
      } = req.body;

      // Validate required fields
      if (!name || !contact || !houseNo || !block) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Validate phone number format
      if (!/^03\d{9}$/.test(contact)) {
        return res.status(400).json({ 
          error: 'Invalid Pakistani phone number. Format: 03XXXXXXXXX' 
        });
      }

      // Check if another customer already has the same contact+block+houseNo
      const customersRef = collection(db, 'customers');
      const existingCustomerQuery = query(
        customersRef,
        where('contact', '==', contact),
        where('block', '==', block),
        where('houseNo', '==', houseNo)
      );
      
      const existingSnapshot = await getDocs(existingCustomerQuery);
      let duplicateExists = false;
      
      existingSnapshot.forEach((docSnap) => {
        if (docSnap.id !== id) { // Exclude the current customer being updated
          duplicateExists = true;
        }
      });
      
      if (duplicateExists) {
        return res.status(400).json({ 
          error: 'Another customer with these details already exists' 
        });
      }

      // Prepare update data
      const updateData = {
        name,
        contact,
        houseNo,
        block,
        milkType,
        shift,
        litres: parseFloat(litres),
        majahMorning: parseFloat(majahMorning),
        majahEvening: parseFloat(majahEvening),
        gokaMorning: parseFloat(gokaMorning),
        gokaEvening: parseFloat(gokaEvening),
        isActive: Boolean(isActive),
        updatedAt: new Date().toISOString(),
        _serverRequest: true // ✅ Required for Firestore rules
      };

      // Update customer document
      const customerRef = doc(db, 'customers', id);
      await updateDoc(customerRef, updateData);

      // Return updated customer
      const updatedDoc = await getDoc(customerRef);
      const updatedCustomer = { 
        id: updatedDoc.id, 
        ...updatedDoc.data() 
      };

      res.status(200).json({
        message: 'Customer updated successfully',
        customer: updatedCustomer
      });
    } catch (error) {
      console.error('Customer update error:', error);
      res.status(500).json({ 
        error: 'Failed to update customer',
        details: error.message 
      });
    }
  }

  // DELETE: Remove a customer
  else if (req.method === 'DELETE') {
    if (!id) {
      return res.status(400).json({ error: 'Customer ID is required' });
    }

    try {
      // First check if customer exists
      const customerRef = doc(db, 'customers', id);
      const customerDoc = await getDoc(customerRef);
      
      if (!customerDoc.exists()) {
        return res.status(404).json({ error: 'Customer not found' });
      }

      // Delete customer document
      await deleteDoc(customerRef);

      res.status(200).json({ 
        message: 'Customer deleted successfully',
        deletedId: id
      });
    } catch (error) {
      console.error('Customer delete error:', error);
      res.status(500).json({ 
        error: 'Failed to delete customer',
        details: error.message 
      });
    }
  }

  // POST: Create a new customer (reusing same endpoint pattern)
  else if (req.method === 'POST') {
    try {
      const {
        name,
        contact,
        houseNo,
        block,
        milkType = 'Majah',
        shift = 'Morning',
        litres = 0,
        majahMorning = 0,
        majahEvening = 0,
        gokaMorning = 0,
        gokaEvening = 0,
        isActive = true
      } = req.body;

      // Validate required fields
      if (!name || !contact || !houseNo || !block) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Validate phone number format
      if (!/^03\d{9}$/.test(contact)) {
        return res.status(400).json({ 
          error: 'Invalid Pakistani phone number. Format: 03XXXXXXXXX' 
        });
      }

      // Check if customer already exists (same contact+block+houseNo)
      const customersRef = collection(db, 'customers');
      const existingCustomerQuery = query(
        customersRef,
        where('contact', '==', contact),
        where('block', '==', block),
        where('houseNo', '==', houseNo)
      );
      
      const existingSnapshot = await getDocs(existingCustomerQuery);
      
      if (!existingSnapshot.empty) {
        return res.status(400).json({ 
          error: 'Customer with these details already exists' 
        });
      }

      // Create new customer data
      const newCustomer = {
        name,
        contact,
        houseNo,
        block,
        milkType,
        shift,
        litres: parseFloat(litres),
        majahMorning: parseFloat(majahMorning),
        majahEvening: parseFloat(majahEvening),
        gokaMorning: parseFloat(gokaMorning),
        gokaEvening: parseFloat(gokaEvening),
        isActive: Boolean(isActive),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _serverRequest: true // ✅ Required for Firestore rules
      };

      // Add new customer to Firestore (auto-generated ID)
      const newCustomerRef = doc(collection(db, 'customers'));
      await setDoc(newCustomerRef, newCustomer);

      // Return created customer with ID
      const createdCustomer = {
        id: newCustomerRef.id,
        ...newCustomer
      };

      res.status(201).json({
        message: 'Customer created successfully',
        customer: createdCustomer
      });
    } catch (error) {
      console.error('Customer creation error:', error);
      res.status(500).json({ 
        error: 'Failed to create customer',
        details: error.message 
      });
    }
  }

  // Method not allowed
  else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}