// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
 authDomain: "agentdemo-80f14.firebaseapp.com",
  projectId: "agentdemo-80f14",
  storageBucket: "agentdemo-80f14.firebasestorage.app",
  messagingSenderId: "824188377569",
  appId: "1:824188377569:web:ce6e347d412cfa102d5aa0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()