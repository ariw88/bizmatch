<script>
    import {
        inject,
        ref
    } from 'vue'
    import axios from 'axios';
    import {
        RouterLink,
        RouterView
    } from 'vue-router';
    import Swal from 'sweetalert2';
    import {
        Form,
        Field,
        ErrorMessage
    } from 'vee-validate';
    import LoadingAnimation from '../components/LoadingAnimation.vue';

    export default {
        name: 'HomeBizmatch',
        inject: ['firebase'],
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation
        },
        data() {
            return {
                form_signin: {
                    guests_token: '',
                    device_id: '',
                    apps_type: 'web',
                    prev_action: '',
                },
                apiUrl: 'https://apievent1.undangin.com',
                global_url: this.$globalURL,
                LoadingButton: false,
                isLoadingAnimation: true,
                route_name: this.$route.name,
                info_notif: '',
            }
        },
        mounted() {
            this.before_create()

            var cookieName = "actived_cookie";
            var cookieValue = "BMActive7";
            var cookieExpireDays = 7;
            var is = this

            let acceptCookie = document.getElementById("acceptCookie");
            acceptCookie.onclick = function () {
                createCookie(cookieName, cookieValue, cookieExpireDays);
            }

            let createCookie = function (cookieName, cookieValue, cookieExpireDays) {
                let currentDate = new Date();
                currentDate.setTime(currentDate.getTime() + (cookieExpireDays * 24 * 60 * 60 * 1000));
                let expires = "expires=" + currentDate.toGMTString();
                document.cookie = cookieName + "=" + cookieValue + ";" + expires + ";path=/";
                if (document.cookie) {
                    document.getElementById("cookiePopup").style.display = "none";
                    is.checkNotficationPermission()
                } else {
                    alert(
                        "Unable to set cookie. Please allow all cookies site from cookie setting of your browser"
                    );
                }
            }

            let getCookie = function (cookieName) {
                let name = cookieName + "=";
                let decodedCookie = decodeURIComponent(document.cookie);
                let ca = decodedCookie.split(';');
                for (let i = 0; i < ca.length; i++) {
                    let c = ca[i];
                    while (c.charAt(0) == ' ') {
                        c = c.substring(1);
                    }
                    if (c.indexOf(name) == 0) {
                        return c.substring(name.length, c.length);
                    }
                }
                return "";
            }

            let checkCookie = function () {
                let check = getCookie(cookieName);
                if (check == "") {
                    document.getElementById("cookiePopup").style.display = "block";
                } else {
                    document.getElementById("cookiePopup").style.display = "none";
                    is.checkNotficationPermission()
                }
            }
            checkCookie();
        },
        setup() {
            const firebase = inject('firebase')
            const messaging = firebase.messaging()
            const token = ref(null)
            const payloaddata = ref([])
            // const push = usePush()

            // console.log('Firebase cloud messaging object', messaging)
            messaging.getToken({
                    vapidKey: "BG4W7t55KV8e-0UOw6iGJQXSir1NyVRgvszn671kMV__9wDBKMcNt82nS4PwFAnWN7FbmAtV8XVhAmYGCuBCalM",
                })
                .then((currentToken) => {

                    if (currentToken) {
                        token.value = currentToken

                        localStorage.setItem('device_id', currentToken)
                        // console.log("client token", currentToken);

                        // $("#submit-btn").prop('disabled', false);
                        // $("#scan-btn").prop('disabled', false);
                    } else {
                        console.log(
                            "No registration token available. Request permission to generate one."
                        );
                    }
                })
                .catch((err) => {
                    // console.log("An error occurred while retrieving token. ", err);
                });

            // let enableForegroundNotification = true;
            // var myUrl = "";
            messaging.onMessage(function (payload) {
                payloaddata.value = payload.notification
                // console.log('notif', payload.notification);

                // if (enableForegroundNotification) {
                //     let notification = payload.data;
                //     const notificationTitle = notification.title;
                //     const notificationOptions = {
                //         body: notification.body,
                //         icon: notification.icon
                //     };
                //     myUrl = payload.data.link;

                //     console.log('notification', notification);
                //     // self.addEventListener('notificationclick', function (event) {
                //     //     event.waitUntil(self.clients.openWindow(myUrl));
                //     //     event.notification.close();
                //     // });
                //     navigator.serviceWorker
                //         .getRegistrations()
                //         .then((registration) => {
                //             registration[0].showNotification(notificationTitle, notificationOptions);
                //         });
                // }
            });

            const copyToClipboard = async (value) => {

                try {
                    await navigator.clipboard.writeText(value);
                    alert('Content copied to clipboard')
                } catch (err) {
                    alert('Failed to copy: ', err);
                }

            }


            return {
                token,
                payloaddata,
                copyToClipboard
            }
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.$router.push("/visitordetail");
                } else {
                    this.clearAllData()
                    var is = this
                    setTimeout(function () {
                        is.isLoadingAnimation = false
                    }, 600);
                }
            },
            clearAllData() {
                localStorage.clear();
                this.delete_cookie('guests_token')
                this.delete_cookie('product_id')
                this.delete_cookie('chatName')
                this.delete_cookie('company_id')
            },
            checkNotficationPermission() {
                var is = this
                if (!("Notification" in window)) {
                    is.info_notif =
                        "This browser does not support notification & chat fiture, please install Bizmatch Visitor Application in <a href='https://play.google.com/store/apps/details?id=ids.undangin.vizitor' class='linkappred' target='blank'>Play Store</a> or <a href='https://apps.apple.com/id/app/bizmatch-for-visitor/id6478851203?l=id' class='linkappred' target='blank'>App Store</a> for better experience."
                    Swal.fire({
                        icon: 'warning',
                        title: 'Oops...',
                        html: "This browser does not support notification & chat fiture, please install Bizmatch Visitor Application in <a href='https://play.google.com/store/apps/details?id=ids.undangin.vizitor' class='linkapp' target='blank'>Play Store</a> or <a href='https://apps.apple.com/id/app/bizmatch-for-visitor/id6478851203?l=id' class='linkapp' target='blank'>App Store</a> for better experience."
                    })
                } else if (Notification.permission === "granted") {
                    is.info_notif = "Please wait or refresh this page for get your device id!"
                    is.form_signin.device_id = localStorage.getItem("device_id")
                    if (is.form_signin.device_id == '') {
                        var notification = new Notification("Welcome to Bizmatch By Undangin!");
                    }
                } else if (Notification.permission === "default") {
                    is.info_notif = "Please allow notification in your browser or stay logged in without notification!"
                    Swal.fire({
                            title: "Warning",
                            icon: "warning",
                            html: "Please allow notification in your browser.",
                        })
                        .then((value) => {
                            Notification.requestPermission(function (permission) {
                                if (permission === "granted") {
                                    var notification = new Notification("Welcome to Bizmatch By Undangin!");
                                    window.location.reload()
                                }
                            });
                        });
                } else {
                    is.info_notif = "Notifications blocked. Please allow notification in your browser or stay logged in without notification!"
                    Swal.fire({
                            title: "Warning",
                            icon: "warning",
                            html: "Notifications blocked. Please allow in your browser!",
                        })
                        .then((value) => {
                            Notification.requestPermission(function (permission) {
                                if (permission === "granted") {
                                    var notification = new Notification("Welcome to Bizmatch By Undangin!");
                                    window.location.reload()
                                }
                            });
                        });
                }
            },
            isRequired(value) {
                if (!value) {
                    return 'this field is required / kolom wajib diisi';
                }

                return true;
            },
            createCookie(name, value, day) {
                if (day) {
                    let currentDate = new Date();
                    currentDate.setTime(currentDate.getTime() + (day * 24 * 60 * 60 * 1000));
                    var expires = "expires=" + currentDate.toGMTString();
                } else {
                    var expires = "";
                }
                document.cookie = name + "=" + value + ";" + expires + "; path=/";
            },
            getCookie(name) {
                var nameEQ = name + "=";
                var ca = document.cookie.split(';');
                for (var i = 0; i < ca.length; i++) {
                    var c = ca[i];
                    while (c.charAt(0) == ' ') c = c.substring(1, c.length);
                    if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
                }
                return null;
            },
            create_cookie() {
                this.createCookie("welcome", "XYHT123", 30)
            },
            delete_cookie(name) {
                document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
            },
            paste() {
                const guests_token = document.getElementById("guests_token");
                navigator.clipboard
                    .readText()
                    .then((clipText) => (guests_token.value = clipText));

                var is = this
                setTimeout(function () {
                    is.form_signin.guests_token = guests_token.value
                    is.pastecheck()
                }, 200);
            },
            pastecheck() {
                if (this.form_signin.guests_token == '') {
                    this.paste()
                }
            },
            onSubmit(values) {
                this.form_signin.device_id = localStorage.getItem("device_id")
                // console.log("kode ", this.form_signin.guests_token[0])
                if(this.form_signin.guests_token[0] == 3) {
                    this.apiUrl = 'https://apipanov2.undangin.com'
                } else if (this.form_signin.guests_token[0] == 2) {
                    this.apiUrl = 'https://apicorpv2.undangin.com'
                } else if (this.form_signin.guests_token[0] == 1) {
                    this.apiUrl = 'https://apilabcorp.undangin.com'
                }
                localStorage.setItem('apiPointing', this.apiUrl)
                // if (this.form_signin.device_id) {
                    this.isLoadingAnimation = true
                    axios({
                            url: this.apiUrl+"/v1/bizmatch/visitor/scan",
                            headers: {
                                "Content-Type": "text/plain"
                            },
                            method: "POST",
                            data: this.form_signin
                        })
                        .then(res => {
                            this.isLoadingAnimation = false
                            if (res.data.status == 200) {
                                this.close_camera()
                                localStorage.setItem('visitor_data', JSON.stringify(res.data))
                                localStorage.setItem('device_id', this.form_signin.device_id)
                                this.createCookie("guests_token", res.data.guests_token, 7)
                                this.$router.push("/visitordetail");
                                Swal.fire({
                                        title: "Success",
                                        icon: "success",
                                        html: res.data.msg,
                                        timer: 1000
                                    })
                                    .then((value) => {});
                            } else {
                                $('#html5-qrcode-button-camera-stop').click()
                                if (!("Notification" in window)) {
                                    Swal.fire({
                                        icon: 'warning',
                                        title: 'Oops...',
                                        text: 'This browser does not support desktop notification, please use Chrome browser or install Bizmatch Visitor Application in Play Store or App Store for better experience!'
                                    })
                                } else if (Notification.permission === "denied") {
                                    Swal.fire({
                                            title: "Warning",
                                            icon: "warning",
                                            html: "Notifications blocked. Please enable them in your browser.",
                                        })
                                        .then((value) => {
                                            Notification.requestPermission().then(function (permission) {});
                                        });
                                } else if (res.data.status == 201) {
                                    if (res.data.msg == "Unrecognize device") {
                                        Swal.fire({
                                                title: "Warning",
                                                icon: "warning",
                                                html: "Your device id is not found, Please refresh the page and try again.",
                                            })
                                            .then((value) => {
                                                this.delete_cookie('actived_cookie')
                                                window.location.reload()
                                            });
                                    } else {
                                        Swal.fire({
                                                title: "Warning",
                                                icon: "warning",
                                                html: res.data.msg,
                                            })
                                            .then((value) => {});
                                    }
                                }

                            }
                        })
                // } else {

                // }
            },
            scan_qr() {
                var ini = this
                // When scan is successful fucntion will produce data
                function onScanSuccess(qrCodeMessage) {
                    ini.form_signin.guests_token = qrCodeMessage
                    ini.close_camera()
                    ini.onSubmit(ini.form_signin.guests_token)
                }

                // When scan is unsuccessful fucntion will produce error message
                function onScanError(errorMessage) {
                    // Handle Scan Error
                }

                // Setting up Qr Scanner properties
                var html5QrCodeScanner = new Html5QrcodeScanner("reader", {
                    fps: 10,
                    qrbox: 250
                });

                // in
                html5QrCodeScanner.render(onScanSuccess, onScanError);

                $('#scannerqr_modal').addClass('show');
                $('#scannerqr_modal').show();
            },
            close_camera() {
                $('#html5-qrcode-button-camera-stop').click()
                $('#scannerqr_modal').removeClass('show');
                $('#scannerqr_modal').hide();
            },
        }

    }
</script>
<template>
    <main class="bghome">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <div class="container" id="homepage">
            <div class="welcome-wrap text-center">
                <h1>
                    <img src="/src/assets/img/undangin-white.svg" width="203" height="52" alt="Undangin">
                </h1>
                <p>Welcome Bizmatch by Undangin</p>
                <div class="form-wrap">
                    <input type="hidden" id="device_id" :value="token">
                    <div class="notif-info" v-if="!token" v-html="info_notif"></div>
                    <Form @submit="onSubmit" v-slot="{ errors }">
                        <div class="form-group form-custom text-left">
                            <label for="guests_token">Ticket Token</label>
                            <div class="field-relative">
                                <span class="field-icon">
                                    <img src="/src/assets/img/ticket-icon.svg" width="30" alt="ticket token">
                                </span>
                                <Field type="text" class="form-control input-custom" name="guests_token"
                                    id="guests_token" v-model="form_signin.guests_token" placeholder="Ticket Token"
                                    :rules="isRequired" :class="{ 'errorfield': errors.guests_token }">
                                </Field>
                                <span class="paste-btn" @click="paste()">Paste</span>
                            </div>
                            <ErrorMessage class="notif-verror" name="guests_token" />
                        </div>

                        <div class="button-wrapper">
                            <!-- id="submit-btn" disabled -->
                            <button class="btn-grey" id="submit-btn">
                                <span v-if="LoadingButton">
                                    <span class="loader loading-quarter"></span>
                                    Processing
                                </span>
                                <span v-else>
                                    Submit
                                </span>
                            </button>
                        </div>
                    </Form>
                </div>
                <div class="mb-4">
                    <img src="/src/assets/img/or.svg" width="200" alt="Qr">

                </div>
                <div class="button-wrapper">
                    <!--  disabled -->
                    <button class="btn-grey btn-left-60" id="scan-btn" @click="scan_qr()">
                        <span class="icon-btn">
                            <img src="/src/assets/img/qrwhite-icon.svg" width="30" alt="Qr">
                        </span>
                        Scan Ticket's QR
                    </button>
                </div>
            </div>
        </div>
        <div id="cookiePopup">
            <div class="cookiePopup-content">
                <h4>Cookie Consent</h4>
                <p>Our website uses cookies & send you notification, please accept.</p>
                <button id="acceptCookie">Accept</button>
            </div>
        </div>

        <!-- Modal scannerqr -->
        <div class="modal fade" id="scannerqr_modal" role="dialog">
            <div class="modal-dialog modal-top modal-top-50">
                <div class="modal-content border-bottom-navy">
                    <div class="modal-body">
                        <div class="title-modal-custom">
                            <div class="icon-modal">
                                <img src="/src/assets/img/qr-icon.svg" width="39" alt="QR">
                            </div>
                            <h4>Scan Your QR Code</h4>
                        </div>
                        <p>&nbsp;</p>
                        <p>&nbsp;</p>
                        <div class="row">
                            <div class="col text-center">
                                <div id="reader"></div>
                            </div>
                        </div>
                        <br>
                        <div class="btn-wrap text-center">
                            <a class="btn btn-navy-cancel short-btn" id="close_scanner" @click="close_camera()">
                                Close
                            </a>
                        </div>
                        <br>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>
<style scoped>
    .welcome-wrap {
        padding: 132px 0 100px 0;
        color: #EDEDEE;
    }

    .welcome-wrap h1 {
        display: inline-block;
        font-size: 25pt;
        color: #fff;
        padding-bottom: 10px;
        margin-bottom: 20px;
        width: 235px;
        border-bottom: 1px solid #EDEDEE;
    }

    .form-wrap {
        margin: 30px auto;
        max-width: 400px;
    }

    .field-icon {
        position: absolute;
        top: 6px;
        left: 0;
        padding: 0 5px;
        border-right: 1px solid #1A283D;
    }

    .input-custom {
        padding-left: 50px !important;
    }

    .paste-btn {
        position: absolute;
        top: 9px;
        right: 10px;
        display: inline-block;
        font-size: 10pt;
        font-style: italic;
        color: #1A283D;
        border-radius: 5pt;
        padding: 3pt 10pt;
        background: #EDEDEE;
    }

    #cookiePopup {
        width: 100%;
        height: 100vh;
        position: fixed;
        left: 0;
        top: 0;
        box-shadow: 0px 0px 15px #cccccc;
        padding: 20% 30pt;
        text-align: center;
        background: rgba(0, 0, 0, 0.2);
        backdrop-filter: saturate(180%) blur(10px);
    }

    .cookiePopup-content {
        margin: auto;
        width: 100%;
        max-width: 300px;
        background: #ffffff;
        border-radius: 15pt;
        padding: 20pt;
    }

    #cookiePopup p {
        text-align: left;
        font-size: 15px;
        color: #4e4e4e;
    }

    #cookiePopup button {
        border: navajowhite;
        background: #76a9cd;
        padding: 10px 20px;
        border-radius: 10px;
        font-size: 14pt;
        color: white;
    }

    .notif-info {
        color: yellow;
        font-size: 12px;
        font-style: italic;
        margin-bottom: 20px;
    }

    .linkapp{
        color: #76a9cd;
        text-decoration: none;
    }
    .linkapp:hover{
        color: #5a86a7;
        text-decoration: underline;
    }
    .linkappred{        
        color: #e8be02;
        text-decoration: none;
    }
    .linkappred:hover{
        color: rgb(209, 144, 4);
        text-decoration: underline;
    }
</style>