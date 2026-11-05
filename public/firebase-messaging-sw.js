importScripts("https://www.gstatic.com/firebasejs/8.2.7/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.2.7/firebase-messaging.js");
importScripts("https://www.gstatic.com/firebasejs/8.2.7/firebase-firestore.js");

var firebaseConfig = {
  apiKey: "AIzaSyCBewIuvBN2TRj0nj9qEALAwR4kxpCX0NM",
  authDomain: "development-undangin.firebaseapp.com",
  projectId: "development-undangin",
  storageBucket: "development-undangin.appspot.com",
  messagingSenderId: "763213571212",
  appId: "1:763213571212:web:a09b44d06896837a08c7a9",
  measurementId: "G-HXM9R7M3BM"
};

const app = firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

var globalurl = "https://bizmatch.undangin.com"

// supaya bisa diakses di click event
let lastUrl = null;

// tangani pesan background
messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message ", payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon,
  };

  // simpan link untuk digunakan saat diklik
  lastUrl = globalurl + payload.data.link;

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// pasang listener di luar!
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  console.log('Notification click:', lastUrl);

  const urlToOpen = lastUrl || '/';
  event.waitUntil(
    self.clients.openWindow(urlToOpen)
  );
});