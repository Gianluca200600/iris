import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyA6BwpihZQZp5QMPXgdLBvWPbpODhtxN7Q",
  authDomain: "iris-gini.firebaseapp.com",
  projectId: "iris-gini",
  storageBucket: "iris-gini.firebasestorage.app",
  messagingSenderId: "648087611567",
  appId: "1:648087611567:web:81bdd05d2729dac7edcc5a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);