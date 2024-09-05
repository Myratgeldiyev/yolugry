importScripts("https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js");
importScripts(
  "https://www.gstatic.com/firebasejs/10.5.0/firebase-messaging.js"
);

const firebaseConfig = {
  apiKey: "AIzaSyDLh74axKBrA3dgG7vDPh4hnSA2AZeXOIs",
  authDomain: "yolugry-2844a.firebaseapp.com",
  projectId: "yolugry-2844a",
  storageBucket: "yolugry-2844a.appspot.com",
  messagingSenderId: "65151810726",
  appId: "1:65151810726:web:7d4baa0c38d46a96d28867",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log(
    "[firebase-messaging-sw.js] Background Message received ",
    payload
  );

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/firebase-logo.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
