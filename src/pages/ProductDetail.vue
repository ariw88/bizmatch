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
                form_click: {
                    guests_token: '',
                    company_id: this.$route.params.companyid,
                    product_id: this.$route.params.productid,
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_get: {
                    guests_token: '',
                    apps_type: 'web',
                },
                form_getTimeslot: {
                    guests_token: '',
                    company_id: this.$route.params.companyid,
                    agenda_id: '',
                },
                form_meeting: {
                    guests_token: '',
                    exhibitor_id: '',
                    company_id: this.$route.params.companyid,
                    agenda_id: '',
                    time_slot: '',
                    location_id: '',
                    notes: '',
                    interest_cb: [],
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
                interest_data: [],
                selectedInterests: [],
                max_interest_selected: 1,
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
                modalCompro: false,
            }
        },
        mounted() {
            this.form_productdetail.guests_token = this.getCookie('guests_token')
            this.form_click.guests_token = this.getCookie('guests_token')
            this.form_get.guests_token = this.getCookie('guests_token')
            this.form_meeting.guests_token = this.getCookie('guests_token')
            this.form_chat.guests_token = this.getCookie('guests_token')
            this.form_sendchat.guests_token = this.getCookie('guests_token')
            this.form_getTimeslot.guests_token = this.getCookie('guests_token')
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
                        }
                    });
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
        computed: {
            activeInterests() {
                if (!Array.isArray(this.interest_data)) {
                    return []
                }

                return this.interest_data
                    .filter(i => i.is_enabled === 'Y')
                    .sort((a, b) => a.sort_no - b.sort_no)
            },
            activeTimeslots() {
                if (!Array.isArray(this.timeslot_data)) {
                    return []
                }

                return this.timeslot_data
                    .filter(i => i.is_enabled === 'Y')
                    .sort((a, b) => a.sort_no - b.sort_no)
            },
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
                            this.setTitle("Product Detail - Bizmatch by Undangin")
                            this.unread_chat = this.event_data.unread_chat
                            this.unread_notif = this.event_data.unread_notif
                            this.unread_meeting = this.event_data.unread_meeting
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
            click_facebook() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/facebook_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            click_tiktok() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/tiktok_clicks",
                        method: "POST",
                        data: this.form_click
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                    })
            },
            click_twitter() {
                this.isLoadingAnimation = true
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/twitter_clicks",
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
                this.getInterest()
            },
            getInterest() {
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/getinterest",
                        method: "POST",
                        data: this.form_get
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.interest_data = res.data.list
                        this.max_interest_selected = res.data.max_interest_selected
                    })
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
                this.form_getTimeslot.agenda_id = this.form_meeting.agenda_id
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/newtimeslot",
                        method: "POST",
                        data: this.form_getTimeslot
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.timeslot_data = res.data.timeslot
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
                        this.meetinglocation_data = res.data.locations
                    })
            },
            onSubmitMeeting(values) {
                this.form_meeting.exhibitor_id = this.event_data.exhibitor_id
                this.form_meeting.interest_cb = this.selectedInterests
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
                this.selectedInterests = []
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
            showComproModal() {
                this.modalCompro = true
            },
            hideComproModal() {
                this.modalCompro = false
            }
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <!-- <FCM /> -->
        <div class="app-page">
            <div class="poster-undangan borderheader-bottom bg-greycolor">
                <div class="bg-overlay overlay-none">
                    <div class="header-menu">
                        <router-link :to="'/products'" class="blackcolor">
                            <i class='bx bx-left-arrow-alt'></i>
                        </router-link>
                    </div>
                </div>
                <div class="container">
                    <div class="productname-wrap text-center">
                        <div class="product-style">
                            <img class="poster" :src="productdetail_data.product_logo" @error="imageUrlAlt" width="100%"
                                :alt="productdetail_data.product_name">
                        </div>
                        <h1>{{productdetail_data.product_name}}</h1>
                        <p>Company Name : {{productdetail_data.company_name}}</p>
                        <p class="blue-font">
                            <span v-for="(space, index) in productdetail_data.company_space">
                                {{space.space_name}}<span
                                    v-if="index+1 < productdetail_data.company_space.length">,</span>
                            </span>
                            |
                            {{productdetail_data.country}}
                        </p>
                        <br /><br />
                        <div class="product-style text-left">
                            <h4><b>Product Description</b></h4>
                            <p v-html="productdetail_data.product_description"></p>
                            <!-- <p>&nbsp;</p>
                            <h4><b>Company Profile</b></h4> -->
                            <!-- <p v-if="productdetail_data.company_profile_url"><a
                                    :href="productdetail_data.company_profile_url"
                                    target="_new">{{productdetail_data.company_profile_url}}</a>
                            </p> -->
                            <p v-if="productdetail_data.company_profile_url">&nbsp;</p>
                            <h4 v-if="event_data.investment_fee_toggle=='Y' && productdetail_data.investment_fee > 0"><b>Investment Fee</b></h4>
                            <p v-if="event_data.investment_fee_toggle=='Y' && productdetail_data.investment_fee > 0">Rp.
                                {{formatNumber(productdetail_data.investment_fee)}}</p>
                            <p>&nbsp;</p>
                            <h4 v-if="productdetail_data.brand_established"><b>Brand Established</b></h4>
                            <p v-if="productdetail_data.brand_established">
                                {{productdetail_data.brand_established}}</p>
                            <p>&nbsp;</p>
                            <h4 v-if="productdetail_data.branch_total"><b>Branch Total</b></h4>
                            <p v-if="productdetail_data.branch_total">
                                {{productdetail_data.branch_total}}</p>
                            <p>&nbsp;</p>
                            <h4>
                                <b>
                                    <i>We are looking for
                                        <span
                                            v-for="(company_bizconcept, index) in productdetail_data.company_bizconcept">
                                            <b>{{company_bizconcept.bizconcept_name}}</b>
                                            <span v-if="index+1 < productdetail_data.company_bizconcept.length">,
                                            </span>
                                        </span>
                                    </i>
                                </b>
                            </h4>
                        </div>

                    </div>
                </div>
            </div>
            <div class="content-limit bg-greycolor">
                <div class="wrap-content bg-greycolor disable-absolute">
                    <div class="container">
                        <div class="box-wrap">
                            <div class="file-infocompro text-center">
                                <div class="compro-socmed">
                                    <a :href="productdetail_data.instagram" target="_blank"
                                        v-if="productdetail_data.instagram != ''" @click="click_instagram()">
                                        <img src="/src/assets/img/instagram-icon.svg" width="28" height="28"
                                            alt="instagram" />
                                    </a>
                                    <a :href="productdetail_data.facebook_url" target="_blank"
                                        v-if="productdetail_data.facebook_url != ''" @click="click_facebook()">
                                        <img src="/src/assets/img/facebook-icon.svg" width="28" height="28"
                                            alt="facebook" />
                                    </a>
                                    <a :href="productdetail_data.tiktok_url" target="_blank"
                                        v-if="productdetail_data.tiktok_url != ''" @click="click_tiktok()">
                                        <img src="/src/assets/img/tiktok-logo.svg" width="28" height="28"
                                            alt="tiktok" />
                                    </a>
                                    <a :href="productdetail_data.twitter_url" target="_blank"
                                        v-if="productdetail_data.twitter_url != ''" @click="click_twitter()">
                                        <img src="/src/assets/img/twitterx.svg" width="28" height="28" alt="twitter x">
                                    </a>
                                </div>
                                <a data-bs-toggle="modal" data-bs-target="#meeting_setup_modal"
                                    @click="get_js_meeting()" v-if="event_data.meetup_toggle == 'Y'">
                                    <i class='blackcolorfont bx bx-calendar'></i>
                                    Schedule Meetup
                                </a>
                                <a data-bs-toggle="modal" data-bs-target="#add_chat_modal"
                                    v-if="event_data.chat_toggle == 'Y'">
                                    <i class='blackcolorfont bx bxs-message-rounded-dots'></i>
                                    Click Chat Here
                                </a>
                                <a :href="productdetail_data.product_url" target="_blank" @click="click_producturl()"
                                    v-if="productdetail_data.product_url != ''">
                                    <i class='blackcolorfont bx bx-link'></i>
                                    Click Website Here
                                </a>
                                <a :href="productdetail_data.company_profile_url"
                                    v-if="productdetail_data.company_profile_url" target="_new">
                                    <i class='blackcolorfont bx bx-link'></i>
                                    Click Company Profile
                                </a>
                                <a :href="productdetail_data.brochure" target="_blank" @click="click_brochure()"
                                    v-if="productdetail_data.brochure != ''">
                                    <i class='blackcolorfont bx bx-cloud-download'></i>
                                    Download Brochure
                                </a>
                                <a :href="productdetail_data.promo_url" target="_blank" @click="click_promo()"
                                    v-if="productdetail_data.promo_url != ''">
                                    <i class='blackcolorfont bx bx-cloud-download'></i>
                                    Product Promotion
                                </a>
                                <a :href="'/queuenumber/' + form_click.company_id + '-' + form_click.product_id">
                                    <img src="/src/assets/img/queue-line2.svg" width="24" height="24" alt="Queue" />
                                    Queueing
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />
        </div>

        <!-- Modal Meeting -->
        <div class="modal fade" id="meeting_setup_modal" role="dialog" data-keyboard="false" data-backdrop="static">
            <div class="modal-dialog modalfull">
                <div class="modal-content modal-content-custom">
                    <div class="modal-header modal-header-custom">
                        <div class="header-filter text-center">
                            <a data-bs-dismiss="modal" aria-label="Close" class="closefilter"
                                @click="reset_requestmeeting()">
                                <i class="bx bx-left-arrow-alt"></i>
                            </a>
                            <img src="/src/assets/img/meetup-icon-active.svg" width="22" height="22" alt="Meetup">
                            Meet Up
                        </div>
                    </div>
                    <div class="modal-body">
                        <Form @submit="onSubmitMeeting" v-slot="{ errors }">
                            <!-- <div class="form-group">
                                <label for="meeting_title">Meeting Title</label>
                                <Field type="text" class="form-control input-custom"
                                    :class="{ 'errorfield': errors.meeting_title }" name="meeting_title"
                                    id="meeting_title" v-model="form_meeting.meeting_title" placeholder="Meeting Title"
                                    :rules="isRequired"></Field>
                                <ErrorMessage class="notif-verror" name="meeting_title"></ErrorMessage>
                            </div> -->
                            <div class="form-group">
                                <label for="date_slot">Date</label>
                                <Field as="select" class="form-control" id="date_slot" name="date_slot"
                                    :rules="isRequired" v-model="form_meeting.agenda_id" @change="get_timeslot()"
                                    :class="{ 'errorfield': errors.date_slot }">
                                    <option value="" disabled selected>Select Date</option>
                                    <option v-for="agenda in agenda_data" v-bind:value="agenda.id">
                                        {{agenda.agenda_name}} - {{agenda.agenda_date}}
                                    </option>
                                </Field>
                                <ErrorMessage class="notif-verror" name="date_slot"></ErrorMessage>
                            </div>

                            <div class="form-group">
                                <label for="time_slot">Time Slot</label>
                                <Field as="select" class="form-control" id="time_slot" name="time_slot"
                                    :rules="isRequired" v-model="form_meeting.time_slot"
                                    :class="{ 'errorfield': errors.time_slot }">
                                    <option value="" disabled selected>Select Time Slot</option>
                                    <option v-for="timeslot in activeTimeslots" v-bind:value="timeslot.time_slot"
                                        :class="{ 'redcolor': timeslot.booked == 'Y' }"
                                        :disabled="timeslot.booked == 'Y'">
                                        {{ timeslot.time_slot }}
                                        <span v-if="timeslot.booked == 'Y'">(Booked)</span>
                                    </option>
                                </Field>
                                <ErrorMessage class="notif-verror" name="time_slot"></ErrorMessage>
                            </div>
                            <div class="form-group">
                                <label for="location">Location</label>
                                <Field as="select" class="form-control" id="location" name="location"
                                    :rules="isRequired" v-model="form_meeting.location_id"
                                    :class="{ 'errorfield': errors.time_slot }">
                                    <option value="" disabled selected>Select Location</option>
                                    <option v-for="meeting_location in meetinglocation_data"
                                        v-bind:value="meeting_location.location_id">
                                        {{ meeting_location.location_name }}
                                    </option>
                                </Field>
                                <ErrorMessage class="notif-verror" name="location"></ErrorMessage>
                            </div>
                            <div class="form-group">
                                <label for="meeting_notes">Meeting Notes</label>
                                <textarea id="meeting_notes" name="meeting_notes" rows="3" v-model="form_meeting.notes"
                                    class="form-control form-face" placeholder="Meeting Notes"></textarea>
                            </div>
                            <div class="form-group">
                                <label>Specific Interest </label>

                                <div class="form-check" v-for="interest in activeInterests" :key="interest.interest_id">
                                    <input type="checkbox" class="form-check-input"
                                        :id="'interest-' + interest.interest_id" :value="interest.interest_id"
                                        v-model="selectedInterests" :disabled="selectedInterests.length >= max_interest_selected 
                                          && !selectedInterests.includes(interest.interest_id)">
                                    <label class="form-check-label" :for="'interest-' + interest.interest_id">
                                        {{ interest.interest_options }}
                                    </label>
                                </div>

                                <div class="notif-verror" v-if="selectedInterests.length < 1">this field is required
                                </div>
                            </div>

                            <div class="modal-btn text-center">
                                <a class="cancel" data-bs-dismiss="modal" aria-label="Close"
                                    @click="reset_requestmeeting()">Cancel</a>
                                <button class="submit" :disabled="selectedInterests.length < 1">
                                    <span v-if="LoadingButton">
                                        <span class="loader loading-quarter"></span>
                                        Loading...
                                    </span>
                                    <span v-else>
                                        Add Request
                                    </span>
                                </button>
                            </div>
                        </Form>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Add Chat -->
        <div class="modal fade" id="add_chat_modal" role="dialog" data-keyboard="false" data-backdrop="static">
            <div class="modal-dialog modalfull">
                <div class="modal-content">
                    <div class="modal-header modal-header-custom">
                        <div class="header-filter text-center">
                            <a data-bs-dismiss="modal" aria-label="Close" class="closefilter" @click="clear_chat()">
                                <i class="bx bx-left-arrow-alt"></i>
                            </a>
                            <img src="/src/assets/img/message-icon-active.svg" width="22" height="22" alt="Meetup">
                            Chat to Owner
                        </div>
                    </div>
                    <div class="modal-body">
                        <Form @submit="add_chat" v-slot="{ errors }">
                            <div class="form-group">
                                <label for="message">Message</label>
                                <textarea id="message" name="message" rows="3" v-model="form_chat.message"
                                    class="form-control form-face" placeholder="Type your message here"
                                    :rules="isRequired" :class="{ 'errorfield': errors.message }"></textarea>
                                <ErrorMessage class="notif-verror" name="message"></ErrorMessage>
                            </div>
                            <div class="modal-btn text-center">
                                <a class="cancel" data-bs-dismiss="modal" aria-label="Close"
                                    @click="clear_chat()">Cancel</a>
                                <button class="submit">
                                    <span v-if="LoadingButton">
                                        <span class="loader loading-quarter"></span>
                                        Loading...
                                    </span>
                                    <span v-else>
                                        Send
                                    </span>
                                </button>
                            </div>
                        </Form>
                    </div>
                </div>
            </div>
        </div>

    </main>
</template>
<style scoped>
    .blackcolorfont {
        color: black;
    }

    .compro-btn {
        font-family: 'Helvetica-Bold';
        font-size: 12pt;
        color: #222C3C;
        width: 100%;
        text-align: left;
        padding: 8pt;
        border-radius: 7pt;
        background: #E9EAEC;
        border: 1px solid #E9EAEC;
        vertical-align: top;
        margin-top: 5px;
        margin-bottom: 5px;
        text-decoration: none;
    }

    .compro-btn i {
        font-size: 30px;
        vertical-align: middle;
        margin-right: 10px;
    }

    .compro-btn:hover {
        background-color: #454646;
        color: #222C3C;
        border-color: #454646;
    }

    .file-infocompro {
        margin-top: 30px;
    }

    .file-infocompro a {
        display: block;
        font-family: 'Helvetica-Bold';
        font-size: 12pt;
        color: #222C3C;
        width: 100%;
        text-align: left;
        padding: 10pt;
        border-radius: 7pt;
        background: #E9EAEC;
        margin: 10px 0;
        text-decoration: none;
    }

    .file-infocompro a i {
        font-size: 30px;
        vertical-align: middle;
        margin-right: 10px;
    }

    .file-infocompro a img {
        vertical-align: middle;
        margin-right: 15px;
    }

    .compro-socmed {
        margin-bottom: 20px;
    }

    .compro-socmed a {
        display: inline-block;
        margin: 0 5px;
        width: auto;
        text-align: center;
    }

    .compro-socmed a i, .compro-socmed a img {
        margin-right: 0;
    }

    .redcolor {
        color: red;
    }
</style>