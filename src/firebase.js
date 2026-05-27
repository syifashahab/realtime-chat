import { initializeApp } from "firebase/app";

import { getAuth, onAuthStateChanged } from "firebase/auth";

import {
  getDatabase,
  onDisconnect,
  ref,
  set,
} from "firebase/database";

import { getStorage } from "firebase/storage";

import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyBfW2YX8msSQOm0t-_rwQAbV6QksFiUNLU",
  authDomain: "realtime-chat-3a9e3.firebaseapp.com",
  projectId: "realtime-chat-3a9e3",

  storageBucket: "realtime-chat-3a9e3.appspot.com",

  messagingSenderId: "144763155411",
  appId: "1:144763155411:web:948644e51ad88c368c3526",

  databaseURL:
    "https://realtime-chat-3a9e3-default-rtdb.asia-southeast1.firebasedatabase.app",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getDatabase(app);

export const storage = getStorage(app);

export const messaging = getMessaging(app);

onAuthStateChanged(auth, (user) => {

  if (!user) return;

  const userStatusRef =
    ref(db, "status/" + user.uid);

  const onlineStatus = {
    state: "online",
    last_changed: Date.now(),
  };

  const offlineStatus = {
    state: "offline",
    last_changed: Date.now(),
  };

  onDisconnect(userStatusRef).set(offlineStatus);

  set(userStatusRef, onlineStatus);

});