// lib/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // You will likely need authentication

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAGySpg5VQV7u8fg8PNaOOGOoYbbmo_Chc",
    authDomain: "m-milk-shop.firebaseapp.com",
    projectId: "m-milk-shop",
    storageBucket: "m-milk-shop.firebasestorage.app",
    messagingSenderId: "424031055188",
    appId: "1:424031055188:web:6f05164572146b0d18acc1",
    measurementId: "G-CX541VXZ4Q"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore Database and Authentication
const db = getFirestore(app);
const auth = getAuth(app);

// Export the services you will use
export { db, auth };
export default app;