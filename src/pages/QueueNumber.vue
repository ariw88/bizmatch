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
    import {
        Form,
        Field,
        ErrorMessage
    } from 'vee-validate';
    import LoadingAnimation from '../components/LoadingAnimation.vue';
    import MainMenu from '../components/MainMenu.vue';
    import Swal from 'sweetalert2';
    // import FCM from '../components/TestFcm.vue';
    // import db from "../firebase/init"

    export default {
        name: 'ProductDetail',
        inject: ['firebase'],
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
            MainMenu,
            // FCM,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_productdetail: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    company_id: this.$route.params.companyid,
                    product_id: this.$route.params.productid,
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_getqueuelist: {
                    guests_token: '',
                    company_id: this.$route.params.companyid,
                    product_id: this.$route.params.productid,
                },
                queueList: [],
                form_click: {
                    guests_token: '',
                    company_id: this.$route.params.companyid,
                    product_id: this.$route.params.productid,
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_get: {
                    guests_token: '',
                },
                form_meeting: {
                    guests_token: '',
                    exhibitor_id: '',
                    company_id: this.$route.params.companyid,
                    meeting_title: '',
                    agenda_id: '',
                    time_slot: '',
                    location_id: '',
                    notes: '',
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_chat: {
                    guests_token: '',
                    exhibitor_id: '',
                    company_id: this.$route.params.companyid,
                    message: '',
                    apps_type: 'web',
                    device_id: localStorage.getItem("device_id"),
                },
                form_sendchat: {
                    guests_token: '',
                    exhibitor_id: '',
                    company_id: this.$route.params.companyid,
                    message: '',
                    chat_name: '',
                    apps_type: 'web',
                    device_id: localStorage.getItem("device_id"),
                },
                agenda_data: [],
                meetinglocation_data: [],
                timeslot_data: [],
                event_data: [],
                productdetail_data: [],
                product_length: '',
                floatingFilter: false,
                global_url: this.$globalURL,
                LoadingButton: false,
                isLoadingAnimation: false,
                route_name: this.$route.name,
                unread_chat: '',
                unread_notif: '',
                unread_meeting: '',
            }
        },
        mounted() {
            this.form_productdetail.guests_token = this.getCookie('guests_token')
            this.form_click.guests_token = this.getCookie('guests_token')
            this.form_get.guests_token = this.getCookie('guests_token')
            this.form_meeting.guests_token = this.getCookie('guests_token')
            this.form_chat.guests_token = this.getCookie('guests_token')
            this.form_sendchat.guests_token = this.getCookie('guests_token')
            this.form_getqueuelist.guests_token = this.getCookie('guests_token')
            this.before_create()
            // this.getCountry()
            const firebase = inject('firebase')
            const messaging = firebase.messaging()
            const token = ref(null)
            const payloaddata = ref([])
            // const push = usePush()
            this.db = firebase.firestore();

            this.db.settings({
                timestampInSnapshots: true,
                merge: true
            });
            // console.log('Firebase cloud messaging object', messaging)
            // var is = this
            messaging
                .getToken({
                    vapidKey: "BG4W7t55KV8e-0UOw6iGJQXSir1NyVRgvszn671kMV__9wDBKMcNt82nS4PwFAnWN7FbmAtV8XVhAmYGCuBCalM",
                })
                .then((currentToken) => {
                    if (currentToken) {
                        token.value = currentToken
                        // console.log("client token", currentToken);
                    } else {
                        // console.log(
                        //     "No registration token available. Request permission to generate one."
                        // );
                    }
                })
                .catch((err) => {
                    // console.log("An error occurred while retrieving token. ", err);
                });

            let enableForegroundNotification = true;
            var myUrl = "";
            messaging.onMessage(function (payload) {
                payloaddata.value = payload.notification
                // console.log('notif', payload.notification);

                if (enableForegroundNotification) {
                    let notification = payload.notification;
                    const notificationTitle = notification.title;
                    const notificationOptions = {
                        body: notification.body,
                        icon: notification.icon
                    };
                    myUrl = payload.notification.link;
                    self.addEventListener('notificationclick', function (event) {
                        event.waitUntil(self.clients.openWindow(myUrl));
                        event.notification.close();
                    });
                    navigator.serviceWorker
                        .getRegistrations()
                        .then((registration) => {
                            registration[0].showNotification(notificationTitle, notificationOptions);
                        });
                        // console.log('notif', notification);
                    Swal.fire({
                        title: notification.title,
                        text: notification.body,
                        imageUrl: notification.image,
                        imageHeight: 80,
                        showConfirmButton: true,
                        showCancelButton: false,
                        confirmButtonText: "Open",
                        cancelButtonText: "Close",
                        reverseButtons: false,
                        // timer: 2000
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.location = notification.click_action;
                            setTimeout(function () {
                                location.reload();
                            }, 5000);
                        }
                    });
                    // setTimeout(function () {
                    //     location.reload();
                    // }, 2000);
                }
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

            async getCountry() {
                // query to get all docs in 'countries' collection
                const querySnap = await getDocs(query(collection(db, 'chats')));

                // add each doc to 'countries' array
                querySnap.forEach((doc) => {
                    // console.log("data ", doc.data())
                    // this.countries.push(doc.data())
                })

            },
            before_create() {
                if (this.getCookie('guests_token')) {
                    if (this.form_productdetail.company_id == 'null') {

                        Swal.fire({
                                title: "Warning",
                                icon: "warning",
                                html: "Company id is not found, please click another brand",
                            })
                            .then((value) => {});
                        this.$router.push("/products");
                    } else {
                        this.getProductDetail()
                    }
                } else {
                    this.$router.push("/");
                }
            },
            isRequired(value) {
                if (!value) {
                    return 'this field is required';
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
            delete_cookie(name) {
                document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
            },
            getProductDetail() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/productdetail",
                        method: "POST",
                        data: this.form_productdetail
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        localStorage.setItem("prev_action", "productdetail");
                        if (res.data.status == 200) {
                            this.event_data = res.data
                            this.productdetail_data = this.event_data.products[0]
                            this.setTitle("Queueing - Bizmatch by Undangin")
                            this.unread_chat = this.event_data.unread_chat
                            this.unread_notif = this.event_data.unread_notif
                            this.unread_meeting = this.event_data.unread_meeting
                            this.getQueueList()
                        } else {
                            this.event_data = res.data

                            Swal.fire({
                                    title: "Warning",
                                    icon: "warning",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        }

                        this.scrollTop()
                    })
            },
            getQueueList() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/queue/getqueuelist",
                        method: "POST",
                        data: this.form_getqueuelist
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.queueList = res.data
                        } else {
                            this.queueList = res.data
                        }
                    })
            },
            get_queue_number() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/queue/requestservice",
                        method: "POST",
                        data: this.form_getqueuelist
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.getQueueList()
                            Swal.fire({
                                    title: "Success",
                                    icon: "success",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        } else {
                            Swal.fire({
                                    title: "Warning",
                                    icon: "warning",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        }
                    })
            },
            scrollTop() {
                $("html, body").animate({
                    scrollTop: 0
                }, "fast");
                return false;
            },
            setTitle(title_page) {
                document.title = `${title_page}`
            },
            imageUrlAlt(event) {
                event.target.src = "/src/assets/img/default.svg"
            },
            formatNumber(num) {
                if (num) {
                    return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.")
                }
            },
            click_instagram() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/instagram_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            click_promo() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/promo_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            click_brochure() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/brochure_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            click_producturl() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/producturl_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            get_js_meeting() {
                this.isLoadingAnimation = true
                this.get_agendalist()
                this.get_meetinglocation()
                this.get_timeslot()
            },
            get_agendalist() {
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/agendalist",
                        method: "POST",
                        data: this.form_get
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.agenda_data = res.data.agenda
                    })
            },
            get_timeslot() {
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/timeslot",
                        method: "POST",
                        data: this.form_get
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.timeslot_data = res.data.time_slots
                    })
            },
            get_meetinglocation() {
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/locationlist",
                        method: "POST",
                        data: this.form_get
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.meetinglocation_data = res.data.location
                    })
            },
            onSubmitMeeting(values) {
                this.form_meeting.exhibitor_id = this.event_data.exhibitor_id
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/meetingadd",
                        method: "POST",
                        data: this.form_meeting
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            $('#meeting_setup_modal').removeClass('show');
                            $('#meeting_setup_modal').hide();
                            Swal.fire({
                                    title: "Success",
                                    icon: "success",
                                    html: res.data.msg,
                                    timer: 2000
                                })
                                .then((value) => {
                                    window.location = "/meetups";
                                });
                        } else {
                            Swal.fire({
                                    title: "Warning",
                                    icon: "warning",
                                    html: res.data.msg,
                                    timer: 2000
                                })
                                .then((value) => {});
                        }
                    })
            },
            reset_requestmeeting() {
                this.form_meeting.meeting_title = ''
                this.form_meeting.notes = ''
                this.form_meeting.agenda_id = ''
                this.form_meeting.time_slot = ''
                this.form_meeting.location_id = ''
            },
            add_chat(values) {
                this.isLoadingAnimation = true
                this.form_chat.exhibitor_id = this.event_data.exhibitor_id

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/chatadd",
                        method: "POST",
                        data: this.form_chat
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.send_message()
                            this.isLoadingAnimation = true
                            setTimeout(function () {
                                window.location = '/chatdetail/' + res.data.chat_id;
                            }, 500);
                        } else {
                            if (res.data.msg == "The Exhibitor is not available at this moment") {
                                window.location.reload();
                            } else {
                                this.send_chat()
                            }
                        }
                    })
            },
            send_chat() {
                this.isLoadingAnimation = true
                this.form_sendchat.exhibitor_id = this.event_data.exhibitor_id
                this.form_sendchat.chat_name = this.event_data.evidenc + '_' + this.form_chat.guests_token + '_' + this
                    .form_chat.exhibitor_id
                this.form_sendchat.message = this.form_chat.message

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/chatsend",
                        method: "POST",
                        data: this.form_sendchat
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.send_message()
                            this.isLoadingAnimation = true
                            setTimeout(function () {
                                window.location = '/chatdetail/' + res.data.chat_id;
                            }, 500);
                        } else {
                            Swal.fire({
                                    title: "Info",
                                    text: res.data.msg,
                                    icon: "info",
                                })
                                .then((value) => {
                                    window.location.reload();
                                });
                        }
                    })
            },
            clear_chat() {
                this.form_chat.message = ''
            },
            send_message() {
                this.LoadingAnimation = true
                this.datetime = Date.parse(new Date());
                this.db.collection('chats').doc(this.event_data.evidenc).collection('groups').doc(this.form_chat
                    .guests_token).collection(
                    'group').doc(this.event_data.evidenc + '_' + this.form_chat.guests_token + '_' + this.form_chat
                    .exhibitor_id).collection(
                    'messages').add({
                    message: this.form_chat.message,
                    photo_profile: "https://panorama.undangin.com/awassets/img/visitor-icon.png",
                    sender: this.visitor_data.fullname,
                    time: this.datetime,
                    userToken: this.form_chat.guests_token
                })
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <!-- <FCM /> -->
        <div class="app-page">
            <div class="poster-undangan bg-greycolor">
                <div class="bg-overlay overlay-none">
                    <div class="header-menu">
                        <router-link
                            :to="'/productdetail/'+ form_productdetail.company_id +'-'+ form_productdetail.product_id"
                            class="blackcolor">
                            <i class='bx bx-left-arrow-alt'></i>
                        </router-link>
                        <div class="text-center">
                            <div class="productname">
                                <h1>{{productdetail_data.product_name}}</h1>
                                <p>{{productdetail_data.company_name}}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="content-limit bg-greycolor">
                <div class="wrap-content bg-greycolor disable-absolute">
                    <div class="container">
                        <div class="queue-number info-wrap"
                            v-if="queueList.myqueuestatus_code !== '' && queueList.myqueuestatus_code !== 'SK' && queueList.myqueuestatus_code !== 'DN'">
                            <div class="row">
                                <div class="col-md-8 col-sm-8 col-8 padding-r-0">
                                    <h4 class="fontnavy-16pxnomargin">Congratulation! you are on Queue</h4>
                                    <p class="fontblack-12px">Great news! You’re in the queue. The exhibitor will notify
                                        you when it’s your turn to join.</p>
                                </div>
                                <div class="col-md-4 col-sm-4 col-4 padding-l-0">
                                    <img src="/src/assets/img/queue-ok.svg" width="100%" alt="Queue">
                                </div>
                            </div>
                        </div>
                        <div class="queue-number bg-F9F8E6 info-wrap" v-else-if="queueList.myqueuestatus_code == 'SK'">
                            <div class="row">
                                <div class="col-md-8 col-sm-8 col-8 padding-r-0">
                                    <h4 class="fontnavy-16pxnomargin">Missed Your Spot in the Queue</h4>
                                    <p class="fontblack-12px">Sorry, your spot in the queue was skipped. Please join the
                                        queue again. Thank you for understanding.</p>
                                </div>
                                <div class="col-md-4 col-sm-4 col-4 padding-l-0">
                                    <img src="/src/assets/img/queue-skip.svg" width="100%" alt="Queue">
                                </div>
                            </div>
                        </div>
                        <div class="fontnavy-title" v-if="queueList.myqueuestatus_code">Queue Details</div>
                        <div class="boxqueue-wrap" v-if="queueList.myqueuestatus_code">
                            <div class="row">
                                <div class="col-md-3 col-sm-3 col-3">
                                    <div class="productlogo">
                                        <img class="poster" :src="productdetail_data.product_logo" @error="imageUrlAlt"
                                            width="100%" :alt="productdetail_data.product_name">
                                    </div>
                                </div>
                                <div class="col-md-9 col-sm-9 col-9">
                                    <div class="productname">
                                        <h1>{{productdetail_data.product_name}}</h1>
                                        <p>{{productdetail_data.company_name}}</p>
                                        <p class="blue-font">
                                            <span v-for="(space, index) in productdetail_data.company_space">
                                                {{space.space_name}}<span
                                                    v-if="index+1 < productdetail_data.company_space.length">,</span>
                                            </span>
                                            |
                                            {{productdetail_data.country}}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div class="linedashed"></div>
                            <div class="row">
                                <div class="col-md-6 col-sm-6 col-6">
                                    <div class="fontnavy-16px">Queue Number</div>
                                    <div class="fontnavy-12px dn-color" v-if="queueList.myqueuestatus_code == 'DN'">
                                        Status : {{ queueList.myqueuestatus }}
                                    </div>
                                    <div class="fontnavy-12px os-color"
                                        v-else-if="queueList.myqueuestatus_code == 'OS'">
                                        Status : {{ queueList.myqueuestatus }}
                                    </div>
                                    <div class="fontnavy-12px sk-color"
                                        v-else-if="queueList.myqueuestatus_code == 'SK'">
                                        Status : {{ queueList.myqueuestatus }}
                                    </div>
                                    <div class="fontnavy-12px" v-else>
                                        Status : {{ queueList.myqueuestatus }}
                                    </div>
                                </div>
                                <div class="col-md-6 col-sm-6 col-6">
                                    <div class="queue-number text-center"
                                        v-if="queueList.myqueuestatus_code !== '' && queueList.myqueuestatus_code !== 'SK'">
                                        {{ queueList.myqueuenumber }}
                                    </div>
                                    <div class="queue-number bg-F9F8E6 text-center"
                                        v-if="queueList.myqueuestatus_code == 'SK'">
                                        {{ queueList.myqueuenumber }}
                                    </div>
                                </div>
                            </div>
                            <div class="linedashed"></div>
                            <div class="notif-info">
                                <span class="dn-color" v-if="queueList.myqueuestatus_code == 'DN'">
                                    <span class="row">
                                        <span class="col-md-1 col-sm-1 col-1">
                                            <i class='bx bx-info-circle'></i>
                                        </span>
                                        <span class="col-md-11 col-sm-11 col-11">
                                            You have finished your consultation. Thank you for your participation!
                                        </span>
                                    </span>
                                </span>
                                <span class="os-color" v-else-if="queueList.myqueuestatus_code == 'OS'">
                                    <span class="row">
                                        <span class="col-md-1 col-sm-1 col-1">
                                            <i class='bx bx-info-circle'></i>
                                        </span>
                                        <span class="col-md-11 col-sm-11 col-11" style="padding-top: 5px;">
                                            You on service. Thank you for your participation!
                                        </span>
                                    </span>
                                </span>
                                <span class="sk-color" v-else-if="queueList.myqueuestatus_code == 'SK'">
                                    <span class="row">
                                        <span class="col-md-1 col-sm-1 col-1">
                                            <i class='bx bx-info-circle'></i>
                                        </span>
                                        <span class="col-md-11 col-sm-11 col-11">
                                            We apologize for the inconvenience, but it appears that your spot in the
                                            queue was skipped. We kindly ask you to take a new place in the queue.
                                        </span>
                                    </span>
                                </span>
                                <span v-else>
                                    <span class="row">
                                        <span class="col-md-1 col-sm-1 col-1">
                                            <i class='bx bx-info-circle'></i>
                                        </span>
                                        <span class="col-md-11 col-sm-11 col-11">
                                            You are in the queue. Please wait for the exhibitor’s update. When you get a
                                            notification, stay nearby so you don’t miss your turn.
                                        </span>
                                    </span>
                                </span>
                            </div>
                        </div>

                        <div class="no-queue text-center" v-else>
                            <img src="/src/assets/img/queue.png" width="256" alt="Queue">
                            <div>
                                It looks like you haven’t joined the queue yet. Please take your queue now to secure
                                your spot. It’s fast and easy, and you’ll be able to meet with the exhibitor soon. We’re
                                excited to have you join!
                            </div>
                        </div>

                        <div class="text-center modal-btn" v-if="queueList.myqueuestatus_code == ''">
                            <button @click="get_queue_number()" class="btn btn-queue-blue">Get Queue</button>
                        </div>
                        <div class="text-center modal-btn"
                            v-if="queueList.myqueuestatus_code == 'DN' || queueList.myqueuestatus_code == 'SK'">
                            <button @click="get_queue_number()" class="btn btn-queue">Get New Queue</button>
                        </div>

                        <div class="queue-onservice" v-for="(queue, index) in queueList.data" v-if="queueList.data">
                            <div class="row">
                                <div class="col-md-9 col-sm-9 col-9">
                                    <div class="color-status">
                                        {{ queue.status_name }}
                                    </div>
                                    <div>
                                        Agen : {{ queue.exhibitor_name }}
                                    </div>
                                </div>
                                <div class="col-md-3 col-sm-3 col-3">
                                    <div class="queueno">
                                        {{ queue.queue_id }}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="height-100px">&nbsp;</div>

                    </div>
                </div>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />
        </div>
    </main>
</template>
<style scoped>
    .queue-number {
        font-size: 56px;
        background: #EDEFF3;
        line-height: 1;
        color: #32435D;
        width: 100%;
        padding: 20px;
        border-radius: 12px;
        font-weight: bold;
        display: inline-block;
    }

    .btn-queue {
        font-size: 14pt;
        width: 100%;
        background: #207F1D;
        padding: 10px 40px;
        color: #fff;
        margin: 20px 0;
        border-radius: 12px;
    }

    .btn-queue-blue {
        font-size: 14pt;
        width: 100%;
        background: #475F83;
        padding: 10px 40px;
        color: #fff;
        margin: 20px 0;
        border-radius: 12px;
    }

    .border-bottom-margin {
        margin-top: 30px;
        margin-bottom: 30px;
        border-bottom: 2px dashed #696868;
    }

    .border-bottom-queuelist {
        /* margin-top: 20px; */
        /* border-bottom: 1px solid #ccc; */
        padding-bottom: 10px;
        font-size: 18px;
    }

    .queue-list {
        font-size: 12pt;
        padding: 10px 10px;
        border-radius: 10px;
        margin: 10px 0px;
        background: #f1f0f0;
    }

    .font-48px {
        font-size: 48px;
        font-weight: bold;
        line-height: 1;
    }

    .color-status {
        font-size: 14px;
        color: #FFFFFF;
        font-weight: bold;
    }

    .boxqueue-wrap {
        border: 0.24px solid #475F83;
        border-radius: 24px;
        padding: 24px 16px;
        margin-bottom: 20px;
    }

    .linedashed {
        border: 0.5px dashed #475F83;
        margin: 20px 0px;
    }

    .fontnavy-title {
        margin-top: 10px;
        margin-bottom: 10px;
        font-size: 16px;
        color: #163C56;
        font-weight: bold;
    }

    .fontnavy-16px {
        margin-top: 25px;
        font-size: 16px;
        color: #163C56;
        font-weight: bold;
    }

    .fontnavy-16pxnomargin {
        font-size: 16px;
        color: #163C56;
        font-weight: bold;
    }

    .fontnavy-12px {
        font-weight: normal;
        font-size: 12px;
        color: #163C56;
    }

    .fontblack-12px {
        font-weight: normal;
        font-size: 12px;
        color: #606060;
        line-height: 1.2;
        margin-bottom: 0;
    }

    .productlogo {
        border: 1px solid #475F83;
        border-radius: 50%;
        height: 64px;
        width: 64px;
    }

    .productlogo img {
        width: 100%;
        border-radius: 50%;
    }

    .productname {
        margin: 5px 0px;
    }

    .productname h1 {
        font-size: 16px;
        color: #475F83;
        font-weight: 700;
        margin-bottom: 4px;
    }

    .productname p {
        font-size: 12px;
        color: #475F83;
        margin-bottom: 0;
    }

    .productname p.blue-font {
        color: #0E65F2;
        font-size: 12px;
    }

    .notif-info {
        font-size: 10px;
        font-style: italic;
        color: #888888;
        padding: 5px 0;
    }

    .notif-info i {
        font-size: 24px;
        vertical-align: middle;
    }

    .dn-color {
        color: #207F1D;
    }

    .sk-color {
        color: #C6B603;
    }

    .os-color {
        color: #0E65F2;
    }

    .no-queue {
        margin-top: 100px;
        margin-bottom: 20px;
        font-size: 12px;
        color: #606060;
    }

    .no-queue img {
        margin-bottom: 20px;
    }

    .queue-onservice {
        margin: 10px 0px;
        font-size: 12px;
        color: #FFFFFF;
        padding: 15px;
        border-radius: 16px;
        background: rgb(99, 143, 211);
        background: radial-gradient(circle at bottom right, rgba(99, 143, 211, 1) -14%, rgba(71, 95, 131, 1) 49%);
    }

    .queueno {
        margin: 5px 0px;
        background: #FFFFFF;
        font-size: 20px;
        font-weight: bold;
        color: #475F83;
        border-radius: 16px;
        text-align: center;
        padding: 5px;
    }

    .height-100px {
        height: 100px;
    }

    .bg-F9F8E6 {
        background: #F9F8E6;
    }
</style>