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

    // Update Firestore document
    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      email: user.email,
      name: 'Irfan',
      role: 'ADMIN', // This is what matters!
      updatedAt: new Date().toISOString()
    }, { merge: true }); // merge: true updates existing fields

    // Verify
    const doc = await db.collection('users').doc(user.uid).get();
    console.log('Profile has administrator role:', doc.data()?.role === 'ADMIN');
    
  } catch (error) {
    console.error('Firebase operation failed. Verify access and account state privately.');
  }
}

updateFirestoreRole().then(() => {

  process.exit(0);
});