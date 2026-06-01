import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCmXsJ1uiVX8DqV6XkZ7bAywMM5mnNxCgs",
    authDomain: "schoolreport-47a63.firebaseapp.com",
    projectId: "schoolreport-47a63",
    storageBucket: "schoolreport-47a63.firebasestorage.app",
    messagingSenderId: "2861439421",
    appId: "1:2861439421:web:7c4b3836028abeb7d65ad4",
    measurementId: "G-F82Z2KR32F"
  };

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;