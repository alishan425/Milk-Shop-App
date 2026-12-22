// update-claims.js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://m-milk-shop.firebaseio.com'
});

async function updateUserClaims() {
  try {
    // Get the specific user by email
    const user = await admin.auth().getUserByEmail('irfan@m-milk-shop.com');

    // Force set custom claims
    await admin.auth().setCustomUserClaims(user.uid, { 
      role: 'ADMIN',
      admin: true 
    });

    // Verify by getting the user again
    const updatedUser = await admin.auth().getUser(user.uid);
    console.log('Administrator claim present:', updatedUser.customClaims?.admin === true);
    
  } catch (error) {
    console.error('Firebase operation failed. Verify access and account state privately.');
  }
}

updateUserClaims().then(() => {

  process.exit(0);
});