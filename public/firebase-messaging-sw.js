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

// tangani pesan background
messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message ", payload);

  const notification = payload.notification || payload.data;
  if (!notification || !notification.title) {
    console.error("FCM background payload does not contain a notification title.", payload);
    return;
  }

  const target = notification.click_action || notification.link || (payload.data && payload.data.link);
  const notificationOptions = {
    body: notification.body,
    icon: notification.icon,
    image: notification.image,
    data: {
      url: target ? new URL(target, self.location.origin).href : self.location.origin,
    },
  };

  return self.registration.showNotification(notification.title, notificationOptions);
});

// pasang listener di luar!
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const target = event.notification.data && event.notification.data.url;

  event.waitUntil(
    self.clients.openWindow(target || self.location.origin)
  );
});