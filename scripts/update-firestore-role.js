// update-firestore-role.js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://m-milk-shop.firebaseio.com'
});

const db = admin.firestore();

async function updateFirestoreRole() {
  try {
    // Get user by email
    const user = await admin.auth().getUserByEmail('irfan@m-milk-shop.com');
    console.log('Found user:', user.email, 'UID:', user.uid);
    
    // Update Firestore document
    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      email: user.email,
      name: 'Irfan',
      role: 'ADMIN', // This is what matters!
      updatedAt: new Date().toISOString()
    }, { merge: true }); // merge: true updates existing fields
    
    console.log('✅ Firestore document updated with role: ADMIN');
    
    // Verify
    const doc = await db.collection('users').doc(user.uid).get();
    console.log('Verified document data:', doc.data());
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateFirestoreRole().then(() => {
  console.log('🎉 Done!');
  process.exit(0);
});