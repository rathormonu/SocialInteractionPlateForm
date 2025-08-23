


import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBUPCBIjZB4qL-MmtvgG8lOteGEy4S0kaU",
  authDomain: "socialmediapp-fd673.firebaseapp.com",
  projectId: "socialmediapp-fd673",
  storageBucket: "socialmediapp-fd673.firebasestorage.app",
  messagingSenderId: "743921107825",
  appId: "1:743921107825:web:660c55827cdaf1b2622cd0",
  measurementId: "G-ZSPWKRWJQT"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);