import './assets/main.css'

import {
    createApp
} from 'vue'
import App from './App.vue'
import router from './router'
import Swal from 'sweetalert2';
import {
    createNotivue
} from 'notivue'
import 'notivue/notification.css'
import 'notivue/animations.css'
import './assets/main.css';
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap";
import "bootstrap/dist/js/bootstrap.js";

if ("serviceWorker" in navigator) {
    navigator.serviceWorker
        .register("firebase-messaging-sw.js")
        .then((reg) => {
            // console.log(`Service Worker Registration (Scope: ${reg.scope})`);
        })
        .catch((error) => {
            // const msg = `Service Worker Error (${error})`;
            // console.error(msg);
        });
} else {
    // happens when the app isn't served over HTTPS or if the browser doesn't support service workers
    // console.warn("Service Worker not available");
}

import firebaseMessaging from "./firebase/firebase";
import axios from "axios";
axios.defaults.baseURL = "";

const notivue = createNotivue( /* options */ )
const app = createApp(App)

app.config.globalProperties.$messaging = firebaseMessaging;
app.config.globalProperties.$globalURL = 'https://panorama.undangin.com'
app.use(router)
app.use(notivue)
app.mount('#app')