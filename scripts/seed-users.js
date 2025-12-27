const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://m-milk-shop.firebaseio.com'
});

const db = admin.firestore();

const users = [
  {
    email: 'irfan@m-milk-shop.com',
    password: '473473473',
    name: 'Irfan',
    role: 'ADMIN'
  },
];

async function createUsers() {
  for (const userData of users) {
    try {
      // 1. Create user in Authentication
      const userRecord = await admin.auth().createUser({
        email: userData.email,
        password: userData.password,
        displayName: userData.name
      });

      console.log(`✅ Created user: ${userData.email} (UID: ${userRecord.uid})`);

      // 2. Save user data to Firestore
      await db.collection('users').doc(userRecord.uid).set({
        uid: userRecord.uid,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`✅ Saved user data to Firestore for: ${userData.email}`);
      
    } catch (error) {
      console.error(`❌ Error creating user ${userData.email}:`, error.message);
    }
  }
}

createUsers().then(() => {
  console.log('🎉 User creation completed!');
  process.exit(0);
});