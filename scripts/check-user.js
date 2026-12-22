// check-user.js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://m-milk-shop.firebaseio.com'
});

const db = admin.firestore();

async function checkUser() {
  try {
    // Get user
    const user = await admin.auth().getUserByEmail('irfan@m-milk-shop.com');
    console.log('Firebase Auth account found.');

    // Check Firestore
    const userDoc = await db.collection('users').doc(user.uid).get();

    if (userDoc.exists()) {
      const data = userDoc.data();
      console.log('Profile found. Approved role present:', ['ADMIN','USER'].includes(data.role));

    } else {
      console.log('No profile found.');
    }
    
  } catch (error) {
    console.error('Firebase operation failed. Verify access and account state privately.');
  }
}

checkUser().then(() => {

  process.exit(0);
});