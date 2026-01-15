import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyAEOMPpDygbItLGcPXIAEPg9aI2W6t4Xdw",
    authDomain: "luxethread-2d156.firebaseapp.com",
    projectId: "luxethread-2d156",
    storageBucket: "luxethread-2d156.firebasestorage.app",
    messagingSenderId: "369168088166",
    appId: "1:369168088166:web:1d8422a0acbc4d518781a7",
    measurementId: "G-PJ3LRS0K4H"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
export default app;


