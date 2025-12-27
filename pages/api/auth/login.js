// // pages/api/auth/login.js - WITH PERMISSION FALLBACK
// import { auth, db } from '../../../lib/firebase';
// import { signInWithEmailAndPassword } from 'firebase/auth';
// import { doc, getDoc } from 'firebase/firestore';

// export default async function handler(req, res) {
//   if (req.method !== 'POST') {
//     return res.status(405).json({ 
//       success: false,
//       message: 'Method not allowed' 
//     });
//   }

//   try {
//     let { username, password } = req.body;

//     if (!username || !password) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'Username and password are required' 
//       });
//     }

//     if (!username.includes('@')) {
//       username = `${username}@m-milk-shop.com`;
//     }

//     console.log('🔑 Login attempt for:', username);

//     // 1. Sign in
//     const userCredential = await signInWithEmailAndPassword(auth, username, password);
//     const user = userCredential.user;

//     console.log('✅ User authenticated:', user.email);
//     console.log('✅ User UID:', user.uid);

//     // 2. Try to get role from Firestore
//     let userRole = 'USER';
//     let userName = user.displayName || 'User';
//     let firestoreError = null;
    
//     try {
//       const userDocRef = doc(db, 'users', user.uid);
//       console.log('📊 Attempting to read Firestore document...');
      
//       const userDoc = await getDoc(userDocRef);
      
//       if (userDoc.exists()) {
//         const userData = userDoc.data();
//         console.log('✅ Firestore document read successfully');
//         console.log('Firestore data:', userData);
        
//         userRole = String(userData.role || 'USER').toUpperCase().trim();
//         userName = userData.name || user.displayName || 'User';
        
//         console.log('🎯 Role from Firestore:', userRole);
//       } else {
//         console.log('⚠️ Firestore document does not exist');
//       }
//     } catch (error) {
//       firestoreError = error.message;
//       console.error('❌ Firestore permission error:', error.message);
//       console.log('⚠️ Using default USER role due to permission error');
//     }

//     // 3. SPECIAL CASE: If user is Irfan, force ADMIN (for testing)
//     // Remove this after fixing Firestore permissions
//     if (user.email === 'irfan@m-milk-shop.com') {
//       console.log('🎯 OVERRIDE: Forcing ADMIN role for Irfan');
//       userRole = 'ADMIN';
//     }

//     // 4. Get ID token
//     const idToken = await user.getIdToken();

//     console.log('🚀 FINAL DECISION:');
//     console.log('User role:', userRole);
//     console.log('Firestore error?', firestoreError || 'No error');
//     console.log('--- Login successful ---\n');

//     // 5. Return response
//     return res.status(200).json({
//       success: true,
//       message: 'Login successful',
//       user: {
//         uid: user.uid,
//         email: user.email,
//         name: userName,
//         role: userRole, // This should now be 'ADMIN' for Irfan
//         emailVerified: user.emailVerified,
//         _debug: {
//           firestoreError: firestoreError,
//           forcedAdmin: user.email === 'irfan@m-milk-shop.com'
//         }
//       },
//       token: idToken,
//       expiresIn: 3600
//     });

//   } catch (error) {
//     console.error('❌ Login error:', error.code, error.message);

//     let errorMessage = 'Login failed. Please try again.';
    
//     switch (error.code) {
//       case 'auth/user-not-found':
//       case 'auth/wrong-password':
//       case 'auth/invalid-credential':
//         errorMessage = 'Invalid username or password';
//         break;
//     }

//     return res.status(401).json({ 
//       success: false,
//       message: errorMessage
//     });
//   }
// }



// pages/api/auth/login.js
import { auth, db } from '../../../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false,
      message: 'Method not allowed' 
    });
  }

  try {
    let { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Username and password are required' 
      });
    }

    if (!username.includes('@')) {
      username = `${username}@m-milk-shop.com`;
    }

    console.log('🔑 Login attempt for:', username);

    // 1. Sign in
    const userCredential = await signInWithEmailAndPassword(auth, username, password);
    const user = userCredential.user;

    console.log('✅ User authenticated:', user.email);
    console.log('✅ User UID:', user.uid);

    // 2. Try to get role from Firestore
    let userRole = 'USER';
    let userName = user.displayName || 'User';
    let firestoreError = null;
    
    try {
      const userDocRef = doc(db, 'users', user.uid);
      console.log('📊 Attempting to read Firestore document...');
      
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log('✅ Firestore document read successfully');
        console.log('Firestore data:', userData);
        
        userRole = String(userData.role || 'USER').toUpperCase().trim();
        userName = userData.name || user.displayName || 'User';
        
        console.log('🎯 Role from Firestore:', userRole);
      } else {
        console.log('⚠️ Firestore document does not exist');
      }
    } catch (error) {
      firestoreError = error.message;
      console.error('❌ Firestore permission error:', error.message);
      console.log('⚠️ Using default USER role due to permission error');
    }

    // 3. SPECIAL CASE: If user is Irfan, force ADMIN (for testing)
    if (user.email === 'irfan@m-milk-shop.com') {
      console.log('🎯 OVERRIDE: Forcing ADMIN role for Irfan');
      userRole = 'ADMIN';
    }

    // 4. Get ID token
    const idToken = await user.getIdToken();

    console.log('🚀 FINAL DECISION:');
    console.log('User role:', userRole);
    console.log('Firestore error?', firestoreError || 'No error');
    console.log('--- Login successful ---\n');

    // 5. Return response
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        uid: user.uid,
        email: user.email,
        name: userName,
        role: userRole,
        emailVerified: user.emailVerified,
        _debug: {
          firestoreError: firestoreError,
          forcedAdmin: user.email === 'irfan@m-milk-shop.com'
        }
      },
      token: idToken,
      expiresIn: 3600
    });

  } catch (error) {
    console.error('❌ Login error:', error.code, error.message);

    let errorMessage = 'Login failed. Please try again.';
    
    switch (error.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        errorMessage = 'Invalid username or password';
        break;
    }

    return res.status(401).json({ 
      success: false,
      message: errorMessage
    });
  }
}