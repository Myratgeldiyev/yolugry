importScripts("https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js");
importScripts(
  "https://www.gstatic.com/firebasejs/10.5.0/firebase-messaging.js",
);

const firebaseConfig = {
  apiKey: "AIzaSyAM9SmzBZ6EnYf9242bONTpQUaIe5B3kLQ",
  authDomain: "yolugry-aefa6.firebaseapp.com",
  projectId: "yolugry-aefa6",
  storageBucket: "yolugry-aefa6.appspot.com",
  messagingSenderId: "720308995696",
  appId: "1:720308995696:web:b4b5a8b87a22951e2816b5",
  measurementId: "G-6HFL3T4FXK",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log(
    "[firebase-messaging-sw.js] Background Message received ",
    payload,
  );

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/firebase-logo.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
