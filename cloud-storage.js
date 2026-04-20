// ============================================
// CLOUD STORAGE - Firebase Integration
// ============================================

// Firebase Configuration - REPLACE WITH YOUR VALUES
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC_6L0rLvSe8ErHs3kikgjUiVaXZxTpnJM",
  authDomain: "diamond-slotbot.firebaseapp.com",
  projectId: "diamond-slotbot",
  storageBucket: "diamond-slotbot.firebasestorage.app",
  messagingSenderId: "385913733235",
  appId: "1:385913733235:web:463025b3e408d5b6c92a06",
  
};

class CloudStorage {
    constructor() {
        this.initialized = false;
        this.currentUser = null;
        this.initializeFirebase();
    }

    initializeFirebase() {
        try {
            firebase.initializeApp(firebaseConfig);
            this.db = firebase.database();
            this.auth = firebase.auth();
            this.setupAuthListener();
            this.initialized = true;
            console.log('✅ Firebase initialized successfully!');
        } catch (error) {
            console.error('❌ Firebase initialization failed:', error);
            this.useLocalStorage = true;
        }
    }

    setupAuthListener() {
        this.auth.onAuthStateChanged((user) => {
            if (user) {
                this.currentUser = user;
                console.log('✅ User logged in:', user.email);
                this.loadPlayerData();
            } else {
                this.currentUser = null;
                console.log('❌ No user logged in');
            }
        });
    }

    // ... rest of code remains the same
}

const cloudStorage = new CloudStorage();