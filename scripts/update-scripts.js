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
    
    console.log(`Found user: ${user.email} (UID: ${user.uid})`);
    
    // Force set custom claims
    await admin.auth().setCustomUserClaims(user.uid, { 
      role: 'ADMIN',
      admin: true 
    });
    
    console.log(`✅ Successfully set custom claims for ${user.email}`);
    console.log(`Claims set: { role: 'ADMIN', admin: true }`);
    
    // Verify by getting the user again
    const updatedUser = await admin.auth().getUser(user.uid);
    console.log('User custom claims:', updatedUser.customClaims);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateUserClaims().then(() => {
  console.log('🎉 Claims update completed!');
  process.exit(0);
});