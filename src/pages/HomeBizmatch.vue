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
                    this.$router.push("/home");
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
    .bghome {
        min-height: 100vh;
        height: auto;
        background: #f1f3f7;
    }

    #homepage {
        max-width: 450px;
        min-height: 100vh;
        padding: 0;
        background: #fff;
        box-shadow: 0 0 18px rgb(34 55 83 / 7%);
    }

    .welcome-wrap {
        min-height: 100vh;
        padding: 76px 24px 36px;
        color: #25364f;
    }

    .welcome-wrap h1 {
        display: inline-block;
        width: auto;
        margin: 0 0 14px;
        padding: 0;
        border: 0;
        font-size: 25pt;
        color: #25364f;
    }

    .welcome-wrap h1 img {
        width: 178px;
        height: auto;
        filter: brightness(0) saturate(100%) invert(22%) sepia(13%) saturate(1524%) hue-rotate(177deg) brightness(91%) contrast(89%);
    }

    .welcome-wrap > p {
        margin: 0;
        color: #748198;
        font-size: 14px;
    }

    .form-wrap {
        max-width: 360px;
        margin: 36px auto 28px;
        padding: 22px 18px;
        border: 1px solid #edf0f4;
        border-radius: 16px;
        background: #fff;
        box-shadow: 0 5px 18px rgb(34 55 83 / 6%);
    }

    .form-wrap :deep(.form-group) {
        margin-bottom: 18px;
    }

    .form-wrap :deep(label) {
        display: block;
        margin-bottom: 7px;
        color: #34445d;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
    }

    .form-wrap :deep(.form-control) {
        min-height: 46px;
        border: 1px solid #dce2eb;
        border-radius: 10px;
        background: #f8f9fb;
        color: #25364f;
        font-family: 'PlusJakartaSans';
        font-size: 13px !important;
        box-shadow: none;
    }

    .form-wrap :deep(.form-control:focus) {
        border-color: #6f89ad;
        background: #fff;
        box-shadow: 0 0 0 3px rgb(79 108 148 / 12%);
    }

    .field-icon {
        position: absolute;
        top: 8px;
        left: 8px;
        display: flex;
        height: 30px;
        align-items: center;
        padding: 0 8px 0 2px;
        border-right: 1px solid #dce2eb;
    }

    .input-custom {
        padding-left: 56px !important;
    }

    .paste-btn {
        position: absolute;
        top: 10px;
        right: 9px;
        display: inline-block;
        padding: 5px 10px;
        border-radius: 7px;
        background: #e9eef5;
        color: #405d83;
        font-family: 'Helvetica-Bold';
        font-size: 11px;
        cursor: pointer;
    }

    .button-wrapper {
        width: 100%;
    }

    .form-wrap .button-wrapper {
        margin-top: 8px;
    }

    .form-wrap :deep(.btn-grey) {
        width: 100%;
        min-height: 46px;
        padding: 10px 18px;
        border: 0;
        border-radius: 10px;
        background: #405d83;
        color: #fff;
        font-family: 'Helvetica-Bold';
        font-size: 14px;
        transition: background-color 0.2s ease, transform 0.2s ease;
    }

    .form-wrap :deep(.btn-grey:hover) {
        background: #344f74;
    }

    .form-wrap :deep(.btn-grey:active) {
        transform: translateY(1px);
    }

    .welcome-wrap > .mb-4 {
        margin: 20px 0 !important;
    }

    .welcome-wrap > .mb-4 img {
        max-width: 180px;
        height: auto;
        opacity: 0.75;
    }

    .welcome-wrap > .button-wrapper {
        max-width: 360px;
        margin: 0 auto;
    }

    .welcome-wrap > .button-wrapper .btn-grey {
        width: 100%;
        min-height: 46px;
        padding: 10px 18px 10px 58px;
        border: 1px solid #dce2eb;
        border-radius: 10px;
        background: #fff;
        color: #405d83;
        font-family: 'Helvetica-Bold';
        font-size: 14px;
        text-align: center;
        transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    .welcome-wrap > .button-wrapper .btn-grey:hover {
        border-color: #9cacc1;
        background: #f8f9fb;
    }

    .welcome-wrap > .button-wrapper .icon-btn {
        top: 0;
        left: 0;
        display: flex;
        width: 48px;
        height: 100%;
        align-items: center;
        justify-content: center;
        border-radius: 10px 0 0 10px;
        background: #405d83;
    }

    .notif-info {
        color: #b04a4a;
        font-size: 12px;
        font-style: normal;
        margin-bottom: 16px;
    }

    #cookiePopup {
        width: 100%;
        height: 100vh;
        position: fixed;
        left: 0;
        top: 0;
        box-shadow: 0px 0px 15px #cccccc;
        display: none;
        padding: 20% 24px;
        text-align: center;
        background: rgb(25 39 59 / 28%);
        backdrop-filter: saturate(150%) blur(8px);
        z-index: 1050;
    }

    .cookiePopup-content {
        margin: auto;
        width: 100%;
        max-width: 340px;
        border: 1px solid #edf0f4;
        background: #fff;
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 12px 32px rgb(20 35 55 / 18%);
    }

    .cookiePopup-content h4 {
        margin-bottom: 10px;
        color: #25364f;
        font-family: 'Helvetica-Bold';
        font-size: 18px;
    }

    #cookiePopup p {
        text-align: left;
        color: #748198;
        font-size: 13px;
    }

    #cookiePopup button {
        width: 100%;
        border: 0;
        background: #405d83;
        padding: 11px 20px;
        border-radius: 9px;
        color: #fff;
        font-family: 'Helvetica-Bold';
        font-size: 14px;
    }

    @media (max-width: 450px) {
        #homepage {
            box-shadow: none;
        }

        .welcome-wrap {
            padding: 56px 20px 28px;
        }

        .form-wrap {
            margin-top: 30px;
            padding: 20px 16px;
        }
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