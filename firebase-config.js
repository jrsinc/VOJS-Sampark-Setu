const firebaseConfig = {
  apiKey: "AIzaSyBOkVpwIK_7Azz5Q3zs5FfC7DqbtGhiaAU",
  authDomain: "vojs-sampark-setu.firebaseapp.com",
  projectId: "vojs-sampark-setu",
  storageBucket: "vojs-sampark-setu.firebasestorage.app",
  messagingSenderId: "691010308854",
  appId: "1:691010308854:web:40cf12d14fc2e446247ad7",
  measurementId: "G-JRH1R6Z4MB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
