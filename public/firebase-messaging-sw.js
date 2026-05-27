importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");

importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBfW2YX8msSQOm0t-_rwQAbV6QksFiUNLU",

  authDomain: "realtime-chat-3a9e3.firebaseapp.com",

  projectId: "realtime-chat-3a9e3",

  storageBucket: "realtime-chat-3a9e3.appspot.com",

  messagingSenderId: "144763155411",

  appId: "1:144763155411:web:948644e51ad88c368c3526",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {

  console.log(
    "Background Message:",
    payload
  );

  self.registration.showNotification(
    payload.notification.title,
    {
      body: payload.notification.body,

      icon: "/logo192.png",
    }
  );

});