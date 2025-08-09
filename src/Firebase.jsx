// import { initializeApp } from "firebase/app";

// const firebaseConfig = {
//   apiKey: "AIzaSyB-Wi3wWDan6cOcGTYmiGG9PzeyNWoqqWg",
//   authDomain: "socilamedialatest.firebaseapp.com",
//   projectId: "socilamedialatest",
//   storageBucket: "socilamedialatest.firebasestorage.app",
//   messagingSenderId: "111998533484",
//   appId: "1:111998533484:web:519c1f938dd79737a8bd49",
//   measurementId: "G-PN4K7LS56N",
// };

// export const app = initializeApp(firebaseConfig);


// Import the functions you need from the SDKs you need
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