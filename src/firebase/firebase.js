import firebase from "firebase/app";
import "firebase/messaging"
import "firebase/firestore";

var firebaseConfig = {
  apiKey: "AIzaSyBUkwoxugDJzGAZ7Oh2oi6li7QmOADzSSI",
  authDomain: "development-undangin.firebaseapp.com",
  databaseURL: "https://development-undangin.firebaseio.com",
  projectId: "development-undangin",
  storageBucket: "development-undangin.appspot.com",
  messagingSenderId: "763213571212",
  appId: "1:763213571212:web:a09b44d06896837a08c7a9",
  measurementId: "G-YXLX4PX6Z5"
};

firebase.initializeApp(firebaseConfig);

// export default firebase.messaging()
export default firebase;
