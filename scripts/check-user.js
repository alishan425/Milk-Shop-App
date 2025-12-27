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
    console.log('=== AUTHENTICATION USER ===');
    console.log('Email:', user.email);
    console.log('UID:', user.uid);
    console.log('Custom Claims:', user.customClaims || 'None');
    
    // Check Firestore
    const userDoc = await db.collection('users').doc(user.uid).get();
    console.log('\n=== FIRESTORE USER DOCUMENT ===');
    
    if (userDoc.exists()) {
      const data = userDoc.data();
      console.log('Document exists!');
      console.log('Full data:', JSON.stringify(data, null, 2));
      console.log('Role:', data.role);
    } else {
      console.log('❌ No document in Firestore!');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkUser().then(() => {
  console.log('\n✅ Check complete');
  process.exit(0);
});