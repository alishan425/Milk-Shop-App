// import { db } from '../../../lib/firebase';
// import {
//   collection,
//   getDocs,
//   doc,
//   setDoc,
//   updateDoc,
//   deleteDoc,
//   Timestamp,
//   query,
//   orderBy
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   try {
//     const itemsRef = collection(db, 'additionalItems');

//     // GET ALL ITEMS
//     if (req.method === 'GET') {
//       try {
//         // Create query with ordering
//         const itemsQuery = query(itemsRef, orderBy('createdAt', 'desc'));
//         const snapshot = await getDocs(itemsQuery);
        
//         const items = snapshot.docs.map(doc => {
//           const data = doc.data();
//           return {
//             id: doc.id,
//             name: data.name || '',
//             type: data.type || 'weight',
//             pricePerUnit: data.pricePerUnit || 0,
//             unit: data.unit || (data.type === 'weight' ? 'kg' : 'bottle'),
//             createdAt: data.createdAt?.toDate() || new Date(),
//             updatedAt: data.updatedAt?.toDate() || null,
//             isActive: data.isActive !== undefined ? data.isActive : true
//           };
//         });
        
//         return res.status(200).json(items);
//       } catch (error) {
//         console.error('GET items error:', error);
//         return res.status(500).json({ error: 'Failed to fetch items' });
//       }
//     }

//     // POST: CREATE ITEM
//     if (req.method === 'POST') {
//       try {
//         const { name, type, pricePerUnit, unit } = req.body;
        
//         // Validate required fields
//         if (!name || !name.trim()) {
//           return res.status(400).json({ error: 'Item name is required' });
//         }
        
//         if (pricePerUnit === undefined || pricePerUnit === null) {
//           return res.status(400).json({ error: 'Price is required' });
//         }
        
//         const price = parseFloat(pricePerUnit);
//         if (isNaN(price) || price < 0) {
//           return res.status(400).json({ error: 'Valid price is required' });
//         }

//         const itemData = {
//           name: name.trim(),
//           type: type === 'unit' ? 'unit' : 'weight',
//           pricePerUnit: price,
//           unit: type === 'weight' ? 'kg' : (unit || 'bottle'),
//           createdAt: Timestamp.now(),
//           isActive: true
//         };
        
//         const newItemRef = doc(itemsRef);
//         await setDoc(newItemRef, itemData);
        
//         return res.status(201).json({ 
//           success: true, 
//           id: newItemRef.id, 
//           ...itemData 
//         });
//       } catch (error) {
//         console.error('POST item error:', error);
//         return res.status(500).json({ error: 'Failed to create item' });
//       }
//     }

//     // PUT: UPDATE ITEM
//     if (req.method === 'PUT') {
//       try {
//         const { id, name, pricePerUnit } = req.body;

//         console.log("--- API PROCESSING UPDATE ---");
//         console.log("Received body:", req.body);
//         console.log("Received ID:", id);
//         console.log("Received Name:", name);
//         console.log("Received Price:", pricePerUnit);

//         // Enhanced validation
//         if (!id) {
//           return res.status(400).json({ error: 'Item ID is required' });
//         }
        
//         if (!name || !name.trim()) {
//           return res.status(400).json({ error: 'Item name is required' });
//         }
        
//         if (pricePerUnit === undefined || pricePerUnit === null) {
//           return res.status(400).json({ error: 'Price is required' });
//         }
        
//         const price = parseFloat(pricePerUnit);
//         if (isNaN(price) || price < 0) {
//           return res.status(400).json({ error: 'Valid price is required' });
//         }

//         const updateData = {
//           name: name.trim(),
//           pricePerUnit: price,
//           updatedAt: Timestamp.now()
//         };

//         await updateDoc(doc(db, 'additionalItems', id), updateData);
        
//         return res.status(200).json({ 
//           success: true, 
//           message: 'Item updated successfully',
//           id: id,
//           ...updateData
//         });
//       } catch (error) {
//         console.error('PUT item error:', error);
//         return res.status(500).json({ 
//           error: 'Failed to update item', 
//           details: error.message 
//         });
//       }
//     }

//     // DELETE ITEM
//     if (req.method === 'DELETE') {
//       try {
//         const { id } = req.body;
        
//         if (!id) {
//           return res.status(400).json({ error: 'Item ID is required' });
//         }

//         // Optional: Check if item exists before deleting
//         const itemDoc = doc(db, 'additionalItems', id);
        
//         // For safety, you might want to soft delete instead:
//         // await updateDoc(itemDoc, { isActive: false, deletedAt: Timestamp.now() });
        
//         await deleteDoc(itemDoc);
        
//         return res.status(200).json({ 
//           success: true, 
//           message: 'Item deleted successfully',
//           id: id
//         });
//       } catch (error) {
//         console.error('DELETE item error:', error);
//         return res.status(500).json({ 
//           error: 'Failed to delete item', 
//           details: error.message 
//         });
//       }
//     }

//     return res.status(405).json({ error: 'Method not allowed' });
//   } catch (error) {
//     console.error('Global API Error:', error);
//     return res.status(500).json({ 
//       error: 'Internal server error', 
//       message: error.message 
//     });
//   }
// }






//======================================================================================================


// import { db } from '../../../lib/firebase';
// import {
//   collection,
//   getDocs,
//   doc,
//   setDoc,
//   updateDoc,
//   deleteDoc,
//   Timestamp,
//   query,
//   orderBy,
//   where
// } from 'firebase/firestore';

// export default async function handler(req, res) {
//   try {
//     const itemsRef = collection(db, 'additionalItems');

//     // GET ALL ITEMS - Only show active items by default
//     if (req.method === 'GET') {
//       try {
//         const { includeInactive } = req.query;
        
//         let itemsQuery;
//         if (includeInactive === 'true') {
//           // Admin view - show all items
//           itemsQuery = query(itemsRef, orderBy('createdAt', 'desc'));
//         } else {
//           // Normal view - only active items
//           itemsQuery = query(
//             itemsRef, 
//             where('isActive', '==', true),
//             orderBy('createdAt', 'desc')
//           );
//         }
        
//         const snapshot = await getDocs(itemsQuery);
        
//         const items = snapshot.docs.map(doc => {
//           const data = doc.data();
//           return {
//             id: doc.id,
//             name: data.name || '',
//             type: data.type || 'weight',
//             pricePerUnit: data.pricePerUnit || 0,
//             unit: data.unit || (data.type === 'weight' ? 'kg' : 'bottle'),
//             createdAt: data.createdAt?.toDate() || new Date(),
//             updatedAt: data.updatedAt?.toDate() || null,
//             isActive: data.isActive !== undefined ? data.isActive : true
//           };
//         });
        
//         return res.status(200).json(items);
//       } catch (error) {
//         console.error('GET items error:', error);
//         return res.status(500).json({ error: 'Failed to fetch items' });
//       }
//     }

//     // POST: CREATE ITEM
//     if (req.method === 'POST') {
//       try {
//         const { name, type, pricePerUnit, unit } = req.body;
        
//         if (!name || !name.trim()) {
//           return res.status(400).json({ error: 'Item name is required' });
//         }
        
//         if (pricePerUnit === undefined || pricePerUnit === null) {
//           return res.status(400).json({ error: 'Price is required' });
//         }
        
//         const price = parseFloat(pricePerUnit);
//         if (isNaN(price) || price < 0) {
//           return res.status(400).json({ error: 'Valid price is required' });
//         }

//         const itemData = {
//           name: name.trim(),
//           type: type === 'unit' ? 'unit' : 'weight',
//           pricePerUnit: price,
//           unit: type === 'weight' ? 'kg' : (unit || 'bottle'),
//           createdAt: Timestamp.now(),
//           isActive: true
//         };
        
//         const newItemRef = doc(itemsRef);
//         await setDoc(newItemRef, itemData);
        
//         return res.status(201).json({ 
//           success: true,
//           message: 'Item added successfully',
//           id: newItemRef.id, 
//           ...itemData 
//         });
//       } catch (error) {
//         console.error('POST item error:', error);
//         return res.status(500).json({ error: 'Failed to create item' });
//       }
//     }

//     // PUT: UPDATE ITEM
//     if (req.method === 'PUT') {
//       try {
//         const { id, name, pricePerUnit, type } = req.body;

//         console.log("--- API PROCESSING UPDATE ---");
//         console.log("Received body:", req.body);

//         if (!id) {
//           return res.status(400).json({ error: 'Item ID is required' });
//         }
        
//         if (!name || !name.trim()) {
//           return res.status(400).json({ error: 'Item name is required' });
//         }
        
//         if (pricePerUnit === undefined || pricePerUnit === null) {
//           return res.status(400).json({ error: 'Price is required' });
//         }
        
//         const price = parseFloat(pricePerUnit);
//         if (isNaN(price) || price < 0) {
//           return res.status(400).json({ error: 'Valid price is required' });
//         }

//         const updateData = {
//           name: name.trim(),
//           pricePerUnit: price,
//           updatedAt: Timestamp.now()
//         };

//         // Only update type if provided
//         if (type) {
//           updateData.type = type;
//         }

//         await updateDoc(doc(db, 'additionalItems', id), updateData);
        
//         return res.status(200).json({ 
//           success: true, 
//           message: 'Item updated successfully',
//           id: id,
//           ...updateData
//         });
//       } catch (error) {
//         console.error('PUT item error:', error);
//         return res.status(500).json({ 
//           error: 'Failed to update item', 
//           details: error.message 
//         });
//       }
//     }

//     // DELETE ITEM - SOFT DELETE (Recommended)
//     if (req.method === 'DELETE') {
//       try {
//         const { id, permanent } = req.body;
        
//         if (!id) {
//           return res.status(400).json({ error: 'Item ID is required' });
//         }

//         const itemDoc = doc(db, 'additionalItems', id);
        
//         // Check if item is used in any transactions
//         const transactionsRef = collection(db, 'additionalItemsTransactions');
//         const transactionsQuery = query(transactionsRef);
//         const transactionsSnapshot = await getDocs(transactionsQuery);
        
//         let isItemUsed = false;
//         transactionsSnapshot.forEach((doc) => {
//           const data = doc.data();
//           if (data.transactions && Array.isArray(data.transactions)) {
//             const hasItem = data.transactions.some(t => t.itemId === id);
//             if (hasItem) {
//               isItemUsed = true;
//             }
//           }
//         });

//         if (isItemUsed && permanent === true) {
//           return res.status(400).json({ 
//             error: 'Cannot permanently delete item',
//             message: 'This item is used in existing transactions. It will be marked as inactive instead.',
//             itemUsedInTransactions: true
//           });
//         }

//         if (permanent === true && !isItemUsed) {
//           // Hard delete only if not used anywhere
//           await deleteDoc(itemDoc);
//           return res.status(200).json({ 
//             success: true, 
//             message: 'Item permanently deleted',
//             id: id
//           });
//         } else {
//           // Soft delete (recommended) - just mark as inactive
//           await updateDoc(itemDoc, { 
//             isActive: false,
//             deletedAt: Timestamp.now()
//           });
          
//           return res.status(200).json({ 
//             success: true, 
//             message: isItemUsed 
//               ? 'Item marked as inactive (used in transactions)' 
//               : 'Item deleted successfully',
//             id: id,
//             softDelete: true,
//             itemUsedInTransactions: isItemUsed
//           });
//         }
//       } catch (error) {
//         console.error('DELETE item error:', error);
//         return res.status(500).json({ 
//           error: 'Failed to delete item', 
//           details: error.message 
//         });
//       }
//     }

//     return res.status(405).json({ error: 'Method not allowed' });
//   } catch (error) {
//     console.error('Global API Error:', error);
//     return res.status(500).json({ 
//       error: 'Internal server error', 
//       message: error.message 
//     });
//   }
// }




// ======================================================================================================


// ============================================
// 1. ENHANCED DELETE API WITH VALIDATION
// pages/api/additional-items/items.js
// ============================================

import { db } from '../../../lib/firebase';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  query,
  orderBy,
  where
} from 'firebase/firestore';

export default async function handler(req, res) {
  try {
    const itemsRef = collection(db, 'additionalItems');

    // GET ALL ITEMS
    if (req.method === 'GET') {
      try {
        const { includeInactive } = req.query;
        const snapshot = await getDocs(itemsRef);
        
        let items = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || '',
            type: data.type || 'weight',
            pricePerUnit: data.pricePerUnit || 0,
            unit: data.unit || (data.type === 'weight' ? 'kg' : 'bottle'),
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || null,
            isActive: data.isActive !== undefined ? data.isActive : true,
            deletedAt: data.deletedAt?.toDate() || null
          };
        });
        
        if (includeInactive !== 'true') {
          items = items.filter(item => item.isActive);
        }
        
        items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return res.status(200).json(items);
      } catch (error) {
        console.error('GET items error:', error);
        return res.status(500).json({ error: 'Failed to fetch items' });
      }
    }

    // POST: CREATE ITEM
    if (req.method === 'POST') {
      try {
        const { name, type, pricePerUnit, unit } = req.body;
        
        console.log("=== CREATE ITEM REQUEST ===");
        console.log("Name:", name);
        console.log("Type:", type);
        console.log("Price:", pricePerUnit);
        
        if (!name || !name.trim()) {
          return res.status(400).json({ error: 'Item name is required' });
        }
        
        const price = parseFloat(pricePerUnit);
        if (isNaN(price) || price < 0) {
          return res.status(400).json({ error: 'Valid price is required' });
        }

        const itemData = {
          name: name.trim(),
          type: type === 'unit' ? 'unit' : 'weight',
          pricePerUnit: price,
          unit: type === 'weight' ? 'kg' : (unit || 'bottle'),
          createdAt: Timestamp.now(),
          isActive: true,
          _serverRequest: true
        };
        
        console.log("Creating item with data:", itemData);
        
        const newItemRef = doc(itemsRef);
        
        try {
          await setDoc(newItemRef, itemData);
          console.log("Item created successfully with ID:", newItemRef.id);
          
          return res.status(201).json({ 
            success: true,
            message: 'Item added successfully',
            id: newItemRef.id, 
            ...itemData 
          });
        } catch (setDocError) {
          console.error("setDoc error:", setDocError);
          console.error("Error code:", setDocError.code);
          console.error("Error message:", setDocError.message);
          throw setDocError;
        }
      } catch (error) {
        console.error('POST item error:', error);
        console.error('Error details:', {
          code: error.code,
          message: error.message
        });
        return res.status(500).json({ 
          error: 'Failed to create item',
          message: error.message,
          code: error.code 
        });
      }
    }

    // PUT: UPDATE ITEM
    if (req.method === 'PUT') {
      try {
        const { id, name, pricePerUnit, type } = req.body;

        if (!id || !name?.trim() || pricePerUnit === undefined) {
          return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const price = parseFloat(pricePerUnit);
        if (isNaN(price) || price < 0) {
          return res.status(400).json({ error: 'Valid price is required' });
        }

        const updateData = {
          name: name.trim(),
          pricePerUnit: price,
          updatedAt: Timestamp.now(),
          _serverRequest: true
        };

        if (type) {
          updateData.type = type;
        }

        await updateDoc(doc(db, 'additionalItems', id), updateData);
        
        return res.status(200).json({ 
          success: true, 
          message: 'Item updated successfully',
          id: id,
          ...updateData
        });
      } catch (error) {
        console.error('PUT item error:', error);
        return res.status(500).json({ 
          error: 'Failed to update item', 
          details: error.message 
        });
      }
    }

    // DELETE ITEM - WITH COMPREHENSIVE VALIDATION
    if (req.method === 'DELETE') {
      try {
        const { id, permanent } = req.body;
        
        console.log("=== DELETE REQUEST ===");
        console.log("Item ID:", id);
        console.log("Permanent:", permanent);
        
        if (!id) {
          return res.status(400).json({ error: 'Item ID is required' });
        }

        const itemDocRef = doc(db, 'additionalItems', id);
        
        // Get item details before deleting
        const itemsSnapshot = await getDocs(collection(db, 'additionalItems'));
        const itemDoc = itemsSnapshot.docs.find(doc => doc.id === id);
        
        if (!itemDoc) {
          return res.status(404).json({ 
            error: 'Item not found',
            message: 'The item you are trying to delete does not exist'
          });
        }

        const itemData = itemDoc.data();
        
        // Check if item is used in any transactions
        console.log("Checking if item is used in transactions...");
        const transactionsRef = collection(db, 'additionalTransactions');
        
        let isItemUsed = false;
        let transactionCount = 0;
        
        try {
          const transactionsSnapshot = await getDocs(transactionsRef);
          
          transactionsSnapshot.forEach((transDoc) => {
            const data = transDoc.data();
            if (data.transactions && Array.isArray(data.transactions)) {
              const hasItem = data.transactions.some(t => t.itemId === id);
              if (hasItem) {
                isItemUsed = true;
                transactionCount++;
              }
            }
          });
        } catch (transError) {
          console.error("Error checking transactions:", transError);
          isItemUsed = false;
        }
        
        console.log("Item is used in transactions:", isItemUsed);
        console.log("Transaction count:", transactionCount);

        // VALIDATION: Prevent permanent delete if item is used
        if (isItemUsed && permanent === true) {
          return res.status(400).json({ 
            error: 'Cannot permanently delete item',
            message: `This item is used in ${transactionCount} transaction(s). For data integrity, it will be marked as inactive instead. Old customer bills and records will remain intact.`,
            itemUsedInTransactions: true,
            transactionCount: transactionCount,
            itemName: itemData.name
          });
        }

        // Hard delete only if not used anywhere AND explicitly requested
        if (permanent === true && !isItemUsed) {
          console.log("Performing hard delete...");
          await deleteDoc(itemDocRef);
          console.log("Hard delete successful");
          
          return res.status(200).json({ 
            success: true, 
            message: `Item "${itemData.name}" permanently deleted`,
            id: id,
            permanentDelete: true
          });
        } else {
          // Soft delete (recommended) - mark as inactive
          console.log("Performing soft delete...");
          
          try {
            await updateDoc(itemDocRef, { 
              isActive: false,
              deletedAt: Timestamp.now(),
              _serverRequest: true
            });
            console.log("Soft delete successful");
            
            const message = isItemUsed 
              ? `Item "${itemData.name}" marked as inactive. It's used in ${transactionCount} transaction(s). All customer records remain safe.`
              : `Item "${itemData.name}" deleted successfully`;
            
            return res.status(200).json({ 
              success: true, 
              message: message,
              id: id,
              softDelete: true,
              itemUsedInTransactions: isItemUsed,
              transactionCount: transactionCount,
              itemName: itemData.name
            });
          } catch (updateError) {
            console.error("Update error during soft delete:", updateError);
            throw updateError;
          }
        }
      } catch (error) {
        console.error('DELETE item error:', error);
        console.error('Error details:', {
          code: error.code,
          message: error.message,
          stack: error.stack
        });
        
        return res.status(500).json({ 
          error: 'Failed to delete item', 
          message: error.message,
          code: error.code || 'unknown'
        });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Global API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      message: error.message 
    });
  }
}
