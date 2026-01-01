// // pages/api/customers/[id].js

// import { db } from '../../../lib/firebase';
// import { 
//   collection, 
//   doc, 
//   getDoc, 
//   getDocs, 
//   addDoc, 
//   updateDoc, 
//   deleteDoc, 
//   query, 
//   where 
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   const { id } = req.query;

//   switch (req.method) {
//     /* ---------- GET (Single or All) ---------- */
//     case 'GET':
//       try {
//         if (id) {
//           // Get single customer by ID
//           const customerDoc = await getDoc(doc(db, 'customers', id));
          
//           if (!customerDoc.exists()) {
//             return res.status(404).json({ error: 'Customer not found' });
//           }
          
//           return res.status(200).json({
//             id: customerDoc.id,
//             ...customerDoc.data()
//           });
//         } else {
//           // Get all customers
//           const customersSnapshot = await getDocs(collection(db, 'customers'));
//           const customers = [];
          
//           customersSnapshot.forEach((doc) => {
//             customers.push({
//               id: doc.id,
//               ...doc.data()
//             });
//           });
          
//           return res.status(200).json({ 
//   success: true, 
//   customers: customers 
// });
//         }
//       } catch (err) {
//         console.error('GET error:', err);
//         return res.status(500).json({ error: 'Failed to fetch customers' });
//       }

//     /* ---------- POST ---------- */
//     case 'POST':
//       try {
//         // Handle customer check request
//         if (req.body?.check === true) {
//           const { contact, block, houseNo } = req.body;
          
//           if (!contact && !(block && houseNo)) {
//             return res.status(400).json({ 
//               error: 'Provide either contact or address details',
//               code: 'MISSING_FIELDS'
//             });
//           }

//           // Build query for existing customer
//           let existingQuery = collection(db, 'customers');
//           let conditions = [];
          
//           if (contact) {
//             conditions.push(where('contact', '==', contact));
//           }
//           if (block && houseNo) {
//             if (contact) {
//               // If contact provided, use OR condition
//               const q1 = query(existingQuery, where('contact', '==', contact));
//               const q2 = query(existingQuery, where('block', '==', block), where('houseNo', '==', houseNo));
              
//               const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
              
//               let existingCustomer = null;
//               if (!snapshot1.empty) {
//                 const doc = snapshot1.docs[0];
//                 existingCustomer = {
//                   id: doc.id,
//                   ...doc.data()
//                 };
//               } else if (!snapshot2.empty) {
//                 const doc = snapshot2.docs[0];
//                 existingCustomer = {
//                   id: doc.id,
//                   ...doc.data()
//                 };
//               }
              
//               return res.status(200).json({ 
//                 exists: !!existingCustomer,
//                 customer: existingCustomer || null
//               });
//             } else {
//               // Only address check
//               const q = query(existingQuery, where('block', '==', block), where('houseNo', '==', houseNo));
//               const snapshot = await getDocs(q);
              
//               const existingCustomer = snapshot.empty ? null : {
//                 id: snapshot.docs[0].id,
//                 ...snapshot.docs[0].data()
//               };
              
//               return res.status(200).json({ 
//                 exists: !!existingCustomer,
//                 customer: existingCustomer || null
//               });
//             }
//           }
          
//           // Only contact check
//           const q = query(existingQuery, where('contact', '==', contact));
//           const snapshot = await getDocs(q);
          
//           const existingCustomer = snapshot.empty ? null : {
//             id: snapshot.docs[0].id,
//             ...snapshot.docs[0].data()
//           };
          
//           return res.status(200).json({ 
//             exists: !!existingCustomer,
//             customer: existingCustomer || null
//           });
//         }

//         // Handle regular customer creation
//         const {
//           name,
//           contact,
//           houseNo,
//           block,
//           milkType,
//           shift,
//           litres,
//         } = req.body;

//         // Validate required fields
//         if (!name || !contact || !houseNo || !block) {
//           return res.status(400).json({ error: 'Missing required fields' });
//         }

//         // Validate contact format (Pakistani number)
//         if (!/^03\d{9}$/.test(contact)) {
//           return res.status(400).json({ error: 'Invalid contact format. Use 03XXXXXXXXX' });
//         }

//         // Check for existing customer using composite check
//         let existingCheckQuery = query(
//           collection(db, 'customers'),
//           where('contact', '==', contact)
//         );
//         let snapshot = await getDocs(existingCheckQuery);
        
//         if (!snapshot.empty) {
//           return res.status(409).json({ error: 'Contact number already registered' });
//         }

//         // Check by address
//         existingCheckQuery = query(
//           collection(db, 'customers'),
//           where('block', '==', block),
//           where('houseNo', '==', houseNo)
//         );
//         snapshot = await getDocs(existingCheckQuery);
        
//         if (!snapshot.empty) {
//           return res.status(409).json({ error: 'This address already has a registered customer' });
//         }

//         const newCustomer = {
//           name,
//           contact,
//           houseNo,
//           block,
//           milkType: milkType || 'Majah',
//           shift: shift || 'Morning',
//           litres: parseInt(litres, 10) || 1,
//           isActive: true,
//           createdAt: new Date().toISOString()
//         };

//         const docRef = await addDoc(collection(db, 'customers'), newCustomer);
        
//         return res.status(201).json({
//           id: docRef.id,
//           ...newCustomer
//         });
//       } catch (err) {
//         console.error('POST error:', {
//           message: err.message,
//           code: err.code,
//           stack: err.stack
//         });
        
//         // Firestore specific error handling
//         if (err.code === 'failed-precondition') {
//           return res.status(409).json({ error: 'Duplicate customer data' });
//         }
//         return res.status(500).json({ error: 'Failed to create customer' });
//       }

//     /* ---------- PUT ---------- */
//     case 'PUT':
//       try {
//         const { id: bodyId, litres, ...rest } = req.body;
//         const customerId = bodyId || id;
        
//         if (!customerId) {
//           return res.status(400).json({ error: 'Missing customer ID' });
//         }

//         // Check if customer exists
//         const customerRef = doc(db, 'customers', customerId);
//         const customerDoc = await getDoc(customerRef);
        
//         if (!customerDoc.exists()) {
//           return res.status(404).json({ error: 'Customer not found' });
//         }

//         const updateData = {
//           ...rest,
//           ...(litres !== undefined && { litres: parseInt(litres, 10) }),
//           updatedAt: new Date().toISOString()
//         };

//         await updateDoc(customerRef, updateData);
        
//         return res.status(200).json({
//           id: customerId,
//           ...customerDoc.data(),
//           ...updateData
//         });
//       } catch (err) {
//         console.error('PUT error:', err);
        
//         if (err.code === 'not-found') {
//           return res.status(404).json({ error: 'Customer not found' });
//         }
//         return res.status(500).json({ error: 'Failed to update customer' });
//       }

//     /* ---------- DELETE ---------- */
//     case 'DELETE':
//       try {
//         if (!id) return res.status(400).json({ error: 'Missing id' });

//         const customerRef = doc(db, 'customers', id);
        
//         // Check if customer exists before deleting
//         const customerDoc = await getDoc(customerRef);
//         if (!customerDoc.exists()) {
//           return res.status(404).json({ error: 'Customer not found' });
//         }

//         await deleteDoc(customerRef);
//         return res.status(200).json({ success: true });
//       } catch (err) {
//         console.error('DELETE error:', err);
        
//         if (err.code === 'not-found') {
//           return res.status(404).json({ error: 'Customer not found' });
//         }
//         return res.status(500).json({ error: 'Failed to delete customer' });
//       }

//     default:
//       res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
//       return res.status(405).end(`Method ${req.method} Not Allowed`);
//   }
// }













// pages/api/customers/[id].js - COMPLETE FIXED VERSION

import { db } from '../../../lib/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';

export default async function handler(req, res) {
  const { id } = req.query;

  switch (req.method) {
    /* ---------- GET (Single or All) ---------- */
    case 'GET':
      try {
        if (id) {
          // Get single customer by ID
          const customerDoc = await getDoc(doc(db, 'customers', id));
          
          if (!customerDoc.exists()) {
            return res.status(404).json({ error: 'Customer not found' });
          }
          
          const customerData = customerDoc.data();
          return res.status(200).json({
            id: customerDoc.id,
            ...customerData,
            // Ensure all mix milk fields exist
            majahMorning: customerData.majahMorning || 0,
            majahEvening: customerData.majahEvening || 0,
            gokaMorning: customerData.gokaMorning || 0,
            gokaEvening: customerData.gokaEvening || 0,
            litres: customerData.litres || 1
          });
        } else {
          // Get all customers
          const customersSnapshot = await getDocs(collection(db, 'customers'));
          const customers = [];
          
          customersSnapshot.forEach((doc) => {
            const data = doc.data();
            customers.push({
              id: doc.id,
              ...data,
              // Ensure all mix milk fields exist
              majahMorning: data.majahMorning || 0,
              majahEvening: data.majahEvening || 0,
              gokaMorning: data.gokaMorning || 0,
              gokaEvening: data.gokaEvening || 0,
              litres: data.litres || 1
            });
          });
          
          return res.status(200).json({ 
            success: true, 
            customers: customers 
          });
        }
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

          // Build query for existing customer
          let existingQuery = collection(db, 'customers');
          
          if (contact && block && houseNo) {
            // Check both contact and address
            const q1 = query(existingQuery, where('contact', '==', contact));
            const q2 = query(existingQuery, where('block', '==', block), where('houseNo', '==', houseNo));
            
            const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
            
            let existingCustomer = null;
            if (!snapshot1.empty) {
              const doc = snapshot1.docs[0];
              existingCustomer = {
                id: doc.id,
                ...doc.data()
              };
            } else if (!snapshot2.empty) {
              const doc = snapshot2.docs[0];
              existingCustomer = {
                id: doc.id,
                ...doc.data()
              };
            }
            
            return res.status(200).json({ 
              exists: !!existingCustomer,
              customer: existingCustomer || null
            });
          } else if (contact) {
            // Only contact check
            const q = query(existingQuery, where('contact', '==', contact));
            const snapshot = await getDocs(q);
            
            const existingCustomer = snapshot.empty ? null : {
              id: snapshot.docs[0].id,
              ...snapshot.docs[0].data()
            };
            
            return res.status(200).json({ 
              exists: !!existingCustomer,
              customer: existingCustomer || null
            });
          } else {
            // Only address check
            const q = query(existingQuery, where('block', '==', block), where('houseNo', '==', houseNo));
            const snapshot = await getDocs(q);
            
            const existingCustomer = snapshot.empty ? null : {
              id: snapshot.docs[0].id,
              ...snapshot.docs[0].data()
            };
            
            return res.status(200).json({ 
              exists: !!existingCustomer,
              customer: existingCustomer || null
            });
          }
        }

        // Handle regular customer creation
        const {
          name,
          contact,
          houseNo,
          block,
          milkType = 'Majah',
          shift = 'Morning',
          litres = 1,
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

        // Validate contact format (Pakistani number)
        if (!/^03\d{9}$/.test(contact)) {
          return res.status(400).json({ error: 'Invalid contact format. Use 03XXXXXXXXX' });
        }

        // Check for existing customer using composite check
        let existingCheckQuery = query(
          collection(db, 'customers'),
          where('contact', '==', contact)
        );
        let snapshot = await getDocs(existingCheckQuery);
        
        if (!snapshot.empty) {
          return res.status(409).json({ error: 'Contact number already registered' });
        }

        // Check by address
        existingCheckQuery = query(
          collection(db, 'customers'),
          where('block', '==', block),
          where('houseNo', '==', houseNo)
        );
        snapshot = await getDocs(existingCheckQuery);
        
        if (!snapshot.empty) {
          return res.status(409).json({ error: 'This address already has a registered customer' });
        }

        // Create new customer with ALL REQUIRED FIELDS
        const newCustomer = {
          name,
          contact,
          houseNo,
          block,
          milkType,
          shift,
          litres: parseFloat(litres),
          // Mix milk fields
          majahMorning: parseFloat(majahMorning),
          majahEvening: parseFloat(majahEvening),
          gokaMorning: parseFloat(gokaMorning),
          gokaEvening: parseFloat(gokaEvening),
          isActive: Boolean(isActive),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _serverRequest: true // ⬅⬅⬅ CRITICAL: Required for Firestore rules
        };

        const docRef = await addDoc(collection(db, 'customers'), newCustomer);
        
        return res.status(201).json({
          id: docRef.id,
          ...newCustomer
        });
      } catch (err) {
        console.error('POST error:', {
          message: err.message,
          code: err.code,
          stack: err.stack
        });
        
        // Firestore specific error handling
        if (err.code === 'failed-precondition') {
          return res.status(409).json({ error: 'Duplicate customer data' });
        }
        return res.status(500).json({ 
          error: 'Failed to create customer',
          details: err.message 
        });
      }

    /* ---------- PUT ---------- */
    case 'PUT':
      try {
        const { id: bodyId, ...rest } = req.body;
        const customerId = bodyId || id;
        
        if (!customerId) {
          return res.status(400).json({ error: 'Missing customer ID' });
        }

        // Check if customer exists
        const customerRef = doc(db, 'customers', customerId);
        const customerDoc = await getDoc(customerRef);
        
        if (!customerDoc.exists()) {
          return res.status(404).json({ error: 'Customer not found' });
        }

        // Extract all fields with proper parsing
        const {
          litres = customerDoc.data().litres,
          majahMorning = customerDoc.data().majahMorning || 0,
          majahEvening = customerDoc.data().majahEvening || 0,
          gokaMorning = customerDoc.data().gokaMorning || 0,
          gokaEvening = customerDoc.data().gokaEvening || 0,
          ...otherFields
        } = req.body;

        const updateData = {
          ...otherFields,
          litres: parseFloat(litres),
          // Mix milk fields
          majahMorning: parseFloat(majahMorning),
          majahEvening: parseFloat(majahEvening),
          gokaMorning: parseFloat(gokaMorning),
          gokaEvening: parseFloat(gokaEvening),
          updatedAt: new Date().toISOString(),
          _serverRequest: true // ⬅⬅⬅ CRITICAL: Required for Firestore rules
        };

        await updateDoc(customerRef, updateData);
        
        // Get updated customer
        const updatedDoc = await getDoc(customerRef);
        
        return res.status(200).json({
          id: customerId,
          ...updatedDoc.data()
        });
      } catch (err) {
        console.error('PUT error:', err);
        
        if (err.code === 'not-found') {
          return res.status(404).json({ error: 'Customer not found' });
        }
        return res.status(500).json({ 
          error: 'Failed to update customer',
          details: err.message 
        });
      }

    /* ---------- DELETE ---------- */
    case 'DELETE':
      try {
        if (!id) return res.status(400).json({ error: 'Missing id' });

        const customerRef = doc(db, 'customers', id);
        
        // Check if customer exists before deleting
        const customerDoc = await getDoc(customerRef);
        if (!customerDoc.exists()) {
          return res.status(404).json({ error: 'Customer not found' });
        }

        await deleteDoc(customerRef);
        return res.status(200).json({ success: true });
      } catch (err) {
        console.error('DELETE error:', err);
        
        if (err.code === 'not-found') {
          return res.status(404).json({ error: 'Customer not found' });
        }
        return res.status(500).json({ error: 'Failed to delete customer' });
      }

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}