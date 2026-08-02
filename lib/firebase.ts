import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBPk4AMBV8MVBUqQVHAcYJfIh1CAhg8WXY",
  authDomain: "dashycore.firebaseapp.com",
  projectId: "dashycore",
  storageBucket: "dashycore.firebasestorage.app",
  messagingSenderId: "288311687386",
  appId: "1:288311687386:web:7a74c8097f0541b1e48de3",
  measurementId: "G-6KC8RXVWEV",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.addScope("email");
googleProvider.addScope("profile");