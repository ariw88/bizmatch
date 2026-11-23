<script>
    import {
        inject,
        ref
    } from 'vue'
    import axios from 'axios';
    import {
        Modal
    } from 'bootstrap';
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
                        confirmButtonText: this.$t("Open"),
                        cancelButtonText: this.$t("Close"),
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
            hasSpecifications() {
                return (this.event_data.investment_fee_toggle === 'Y' && this.productdetail_data.investment_fee > 0)
                    || Boolean(this.productdetail_data.brand_established)
                    || Boolean(this.productdetail_data.branch_total)
                    || Boolean(this.productdetail_data.company_bizconcept?.length)
            },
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
                                title: this.$t("Warning"),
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
                                    title: this.$t("Warning"),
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
                            const modalElement = document.getElementById('meeting_setup_modal');
                            if (modalElement) {
                                Modal.getOrCreateInstance(modalElement).hide();
                            }
                            Swal.fire({
                                    title: this.$t("Success"),
                                    icon: "success",
                                    html: res.data.msg,
                                    timer: 2000
                                })
                                .then((value) => {
                                    window.location = "/meetups";
                                });
                        } else {
                            Swal.fire({
                                    title: this.$t("Warning"),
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
                                    title: this.$t("Info"),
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
    <main class="product-detail-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <!-- <FCM /> -->
        <div class="app-page product-detail-app">
            <header class="detail-header">
                <router-link :to="`/companydetail/${form_productdetail.company_id}-${form_productdetail.product_id}`"
                    class="detail-back" aria-label="Back to company details">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </router-link>
                <h1>{{ $t("Product Details") }}</h1>
                <button class="detail-info" type="button" aria-label="Product details">
                    <i class="bx bx-info-circle" aria-hidden="true"></i>
                </button>
            </header>

            <div class="detail-content">
                <section class="detail-hero-card" aria-label="Product image">
                    <img :src="productdetail_data.product_logo" @error="imageUrlAlt"
                        :alt="productdetail_data.product_name">
                </section>

                <section class="detail-summary-card">
                    <div class="detail-summary-copy">
                        <h2>{{ productdetail_data.product_name }}</h2>
                        <router-link
                            :to="`/companydetail/${form_productdetail.company_id}-${form_productdetail.product_id}`"
                            class="detail-company">
                            {{ productdetail_data.company_name }}
                        </router-link>
                        <p class="detail-location">
                            <span v-for="(space, index) in productdetail_data.company_space" :key="space.space_name">
                                {{ space.space_name }}<span v-if="index + 1 < productdetail_data.company_space.length">, </span>
                            </span>
                            <span v-if="productdetail_data.country">
                                <span v-if="productdetail_data.company_space?.length"> · </span>
                                {{ productdetail_data.country }}
                            </span>
                        </p>
                        <span class="detail-tag" v-if="productdetail_data.company_bizconcept?.length">
                            {{ productdetail_data.company_bizconcept[0].bizconcept_name }}
                        </span>
                    </div>
                    <div class="detail-company-mark" aria-hidden="true">
                        <img v-if="productdetail_data.company_logo" :src="productdetail_data.company_logo"
                            alt="" @error="imageUrlAlt">
                        <span v-else>{{ (productdetail_data.company_name || 'B').slice(0, 1) }}</span>
                    </div>
                </section>

                <section class="detail-social-card" v-if="productdetail_data.instagram
                    || productdetail_data.tiktok_url
                    || productdetail_data.youtube_url
                    || productdetail_data.facebook_url
                    || productdetail_data.twitter_url">
                    <div class="detail-social-links">
                        <a v-if="productdetail_data.instagram" :href="productdetail_data.instagram"
                            target="_blank" rel="noopener noreferrer" @click="click_instagram()">
                            <img src="/src/assets/img/instagram-icon.svg" alt=""><span>{{ $t("Instagram") }}</span>
                        </a>
                        <a v-if="productdetail_data.tiktok_url" :href="productdetail_data.tiktok_url"
                            target="_blank" rel="noopener noreferrer" @click="click_tiktok()">
                            <img src="/src/assets/img/tiktok-logo.svg" alt=""><span>{{ $t("Tik Tok") }}</span>
                        </a>
                        <a v-if="productdetail_data.youtube_url" :href="productdetail_data.youtube_url"
                            target="_blank" rel="noopener noreferrer">
                            <i class="bx bxl-youtube" aria-hidden="true"></i><span>{{ $t("YouTube") }}</span>
                        </a>
                        <a v-if="productdetail_data.facebook_url" :href="productdetail_data.facebook_url"
                            target="_blank" rel="noopener noreferrer" @click="click_facebook()">
                            <img src="/src/assets/img/facebook-icon.svg" alt=""><span>{{ $t("Facebook") }}</span>
                        </a>
                        <a v-if="productdetail_data.twitter_url" :href="productdetail_data.twitter_url"
                            target="_blank" rel="noopener noreferrer" @click="click_twitter()">
                            <img src="/src/assets/img/twitterx.svg" alt=""><span>X</span>
                        </a>
                    </div>
                </section>

                <section class="detail-info-card" v-if="productdetail_data.product_description">
                    <h3>{{ $t("Description") }}</h3>
                    <div class="detail-description" v-html="productdetail_data.product_description"></div>
                </section>

                <section class="detail-info-card" v-if="hasSpecifications">
                    <h3>{{ $t("Specifications") }}</h3>
                    <dl class="detail-spec-list">
                        <div v-if="event_data.investment_fee_toggle === 'Y' && productdetail_data.investment_fee > 0">
                            <dt>{{ $t("Investment Fee") }}</dt>
                            <dd>{{ $t("Rp.") }} {{ formatNumber(productdetail_data.investment_fee) }}</dd>
                        </div>
                        <div v-if="productdetail_data.brand_established">
                            <dt>{{ $t("Brand Established") }}</dt>
                            <dd>{{ productdetail_data.brand_established }}</dd>
                        </div>
                        <div v-if="productdetail_data.branch_total">
                            <dt>{{ $t("Branch Total") }}</dt>
                            <dd>{{ productdetail_data.branch_total }}</dd>
                        </div>
                        <div v-if="productdetail_data.company_bizconcept?.length">
                            <dt>{{ $t("Looking For") }}</dt>
                            <dd>
                                <span v-for="(concept, index) in productdetail_data.company_bizconcept"
                                    :key="concept.bizconcept_name">
                                    {{ concept.bizconcept_name }}<span
                                        v-if="index + 1 < productdetail_data.company_bizconcept.length">, </span>
                                </span>
                            </dd>
                        </div>
                    </dl>
                </section>

                <section class="detail-links-card">
                    <div class="detail-resource-links">
                        <a v-if="productdetail_data.product_url" :href="productdetail_data.product_url"
                            target="_blank" rel="noopener noreferrer" @click="click_producturl()">
                            <span>{{ $t("Website") }}</span><i class="bx bx-link-external" aria-hidden="true"></i>
                        </a>
                        <a v-if="productdetail_data.company_profile_url" :href="productdetail_data.company_profile_url"
                            target="_blank" rel="noopener noreferrer">
                            <span>{{ $t("Company Profile") }}</span><i class="bx bx-link-external" aria-hidden="true"></i>
                        </a>
                        <a v-if="productdetail_data.brochure" :href="productdetail_data.brochure"
                            target="_blank" rel="noopener noreferrer" @click="click_brochure()">
                            <span>{{ $t("Download E-Brochure") }}</span><i class="bx bx-download" aria-hidden="true"></i>
                        </a>
                        <a v-if="productdetail_data.promo_url" :href="productdetail_data.promo_url"
                            target="_blank" rel="noopener noreferrer" @click="click_promo()">
                            <span>{{ $t("Product Promotion") }}</span><i class="bx bx-download" aria-hidden="true"></i>
                        </a>
                        <router-link :to="'/queuenumber/' + form_click.company_id + '-' + form_click.product_id">
                            <span>{{ $t("Queueing") }}</span><i class="bx bx-right-arrow-alt" aria-hidden="true"></i>
                        </router-link>
                    </div>
                </section>
            </div>

            <footer class="detail-contact-actions"
                v-if="event_data.chat_toggle == 'Y' || event_data.meetup_toggle == 'Y'">
                <button v-if="event_data.chat_toggle == 'Y'" type="button" class="detail-chat-action"
                    data-bs-toggle="modal" data-bs-target="#add_chat_modal">
                    <i class="bx bx-message-rounded-dots" aria-hidden="true"></i> {{ $t("Chat") }} </button>
                <button v-if="event_data.meetup_toggle == 'Y'" type="button" class="detail-meeting-action"
                    data-bs-toggle="modal" data-bs-target="#meeting_setup_modal" @click="get_js_meeting()">
                    <i class="bx bx-calendar" aria-hidden="true"></i> {{ $t("Make Appointment") }} </button>
            </footer>
        </div>

        <div class="modal fade detail-modal" id="meeting_setup_modal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog detail-modal-dialog">
                <div class="modal-content detail-modal-content">
                    <header class="detail-modal-header">
                        <button type="button" class="detail-modal-back" data-bs-dismiss="modal"
                            aria-label="Close appointment" @click="reset_requestmeeting()">
                            <i class="bx bx-left-arrow-alt"></i>
                        </button>
                        <h2>{{ $t("Make your Appointment") }}</h2>
                        <i class="bx bx-info-circle detail-modal-info" aria-hidden="true"></i>
                    </header>
                    <div class="detail-modal-body">
                        <Form class="detail-modal-form" @submit="onSubmitMeeting" v-slot="{ errors }">
                            <div class="detail-modal-intro">
                                <h3>{{ $t("Add your Appointment") }}</h3>
                                <p>{{ $t("with") }} {{ productdetail_data.company_name }}</p>
                            </div>
                            <div class="detail-modal-field">
                                <label for="date_slot">{{ $t("Agenda") }}</label>
                                <div class="detail-select-wrap">
                                    <Field as="select" id="date_slot" name="date_slot"
                                        :rules="isRequired" v-model="form_meeting.agenda_id"
                                        @change="get_timeslot()" :class="{ errorfield: errors.date_slot }">
                                        <option value="" disabled>{{ $t("Choose Agenda") }}</option>
                                        <option v-for="agenda in agenda_data" :key="agenda.id" :value="agenda.id">
                                            {{ agenda.agenda_name }} - {{ agenda.agenda_date }}
                                        </option>
                                    </Field>
                                    <i class="bx bx-chevron-down" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="date_slot" />
                            </div>
                            <div class="detail-modal-field">
                                <label for="location">{{ $t("Meeting Location") }}</label>
                                <div class="detail-select-wrap">
                                    <Field as="select" id="location" name="location" :rules="isRequired"
                                        v-model="form_meeting.location_id" :class="{ errorfield: errors.location }">
                                        <option value="" disabled>{{ $t("Choose Location") }}</option>
                                        <option v-for="location in meetinglocation_data" :key="location.location_id"
                                            :value="location.location_id">
                                            {{ location.location_name }}
                                        </option>
                                    </Field>
                                    <i class="bx bx-chevron-down" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="location" />
                            </div>
                            <div class="detail-modal-field">
                                <label for="time_slot">{{ $t("Choose Time") }}</label>
                                <div class="detail-select-wrap">
                                    <Field as="select" id="time_slot" name="time_slot" :rules="isRequired"
                                        v-model="form_meeting.time_slot" :class="{ errorfield: errors.time_slot }">
                                        <option value="" disabled>{{ $t("Choose Schedule") }}</option>
                                        <option v-for="timeslot in activeTimeslots" :key="timeslot.time_slot"
                                            :value="timeslot.time_slot" :disabled="timeslot.booked === 'Y'">
                                            {{ timeslot.time_slot }}{{ timeslot.booked === 'Y' ? ' (Booked)' : '' }}
                                        </option>
                                    </Field>
                                    <i class="bx bx-calendar detail-select-calendar" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="time_slot" />
                            </div>
                            <div class="detail-modal-field">
                                <label for="meeting_notes">{{ $t("Notes") }}</label>
                                <textarea id="meeting_notes" v-model="form_meeting.notes" rows="3"
                                    :placeholder="$t('Type your notes')"></textarea>
                            </div>
                            <div class="detail-modal-interests">
                                <label class="detail-interest-heading">{{ $t("Choose one or more you interested") }}</label>
                                <div v-for="interest in activeInterests" :key="interest.interest_id"
                                    class="detail-interest-option">
                                    <input :id="'interest-' + interest.interest_id" type="checkbox"
                                        :value="interest.interest_id" v-model="selectedInterests"
                                        :disabled="selectedInterests.length >= max_interest_selected
                                            && !selectedInterests.includes(interest.interest_id)">
                                    <label :for="'interest-' + interest.interest_id">
                                        {{ interest.interest_options }}
                                    </label>
                                </div>
                                <p v-if="selectedInterests.length < 1" class="notif-verror">{{ $t("Select at least one interest.") }} </p>
                            </div>
                            <div class="detail-modal-actions">
                                <button type="button" class="detail-modal-cancel" data-bs-dismiss="modal"
                                    @click="reset_requestmeeting()">{{ $t("Cancel") }}</button>
                                <button type="submit" class="detail-modal-submit"
                                    :disabled="selectedInterests.length < 1 || isLoadingAnimation">
                                    {{ isLoadingAnimation ? 'Loading...' : 'Make Appointment' }}
                                </button>
                            </div>
                        </Form>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal fade detail-modal" id="add_chat_modal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog detail-modal-dialog">
                <div class="modal-content detail-modal-content">
                    <header class="detail-modal-header">
                        <button type="button" class="detail-modal-back" data-bs-dismiss="modal"
                            aria-label="Close message" @click="clear_chat()">
                            <i class="bx bx-left-arrow-alt"></i>
                        </button>
                        <h2>{{ $t("Send Message") }}</h2>
                        <i class="bx bx-info-circle detail-modal-info" aria-hidden="true"></i>
                    </header>
                    <div class="detail-modal-body">
                        <Form class="detail-modal-form detail-chat-form" @submit="add_chat" v-slot="{ errors }">
                            <div class="detail-modal-intro">
                                <h3>{{ $t("Message Company") }}</h3>
                                <p>{{ $t("to") }} {{ productdetail_data.company_name }}</p>
                            </div>
                            <div class="detail-modal-field">
                                <label for="message">{{ $t("Your Message") }}</label>
                                <Field as="textarea" id="message" name="message" rows="3"
                                    v-model="form_chat.message" :placeholder="$t('Type your message here')"
                                    :rules="isRequired" :class="{ errorfield: errors.message }" />
                                <ErrorMessage class="notif-verror" name="message" />
                            </div>
                            <div class="detail-modal-actions">
                                <button type="button" class="detail-modal-cancel" data-bs-dismiss="modal"
                                    @click="clear_chat()">{{ $t("Cancel") }}</button>
                                <button type="submit" class="detail-modal-submit" :disabled="isLoadingAnimation">
                                    {{ isLoadingAnimation ? 'Loading...' : 'Send' }}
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
    .product-detail-page {
        min-height: 100dvh;
        background: #eef0f4;
        color: #202c40;
        font-family: 'PlusJakartaSans', 'Helvetica', sans-serif;
    }

    .product-detail-app {
        position: relative;
        display: flex;
        height: 100dvh;
        flex-direction: column;
        overflow: hidden;
        background: #eef0f4;
    }

    .detail-header {
        z-index: 2;
        display: flex;
        height: 63px;
        flex: 0 0 63px;
        align-items: center;
        justify-content: space-between;
        padding: 0 13px;
        border-bottom: 1px solid #e6e8ed;
        background: #fff;
    }

    .detail-header h1 {
        flex: 1;
        margin: 0 8px;
        color: #111827;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 14px;
        font-weight: 700;
    }

    .detail-back,
    .detail-info {
        display: inline-flex;
        width: 24px;
        height: 30px;
        align-items: center;
        justify-content: center;
        border: 0;
        background: transparent;
        color: #405d83;
        font-size: 19px;
        text-decoration: none;
    }

    .detail-content {
        width: 100%;
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 9px 11px 22px;
        scrollbar-width: none;
        overscroll-behavior: contain;
    }

    .detail-content::-webkit-scrollbar {
        display: none;
    }

    .detail-hero-card,
    .detail-summary-card,
    .detail-info-card,
    .detail-links-card {
        margin-bottom: 9px;
        border-radius: 11px;
        background: #fff;
    }

    .detail-hero-card {
        display: flex;
        height: 125px;
        align-items: center;
        justify-content: center;
        padding: 12px 20px;
    }

    .detail-hero-card img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .detail-summary-card {
        display: flex;
        min-height: 82px;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 11px 12px;
    }

    .detail-summary-copy {
        min-width: 0;
    }

    .detail-summary-copy h2 {
        margin: 0;
        color: #24334b;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.35;
    }

    .detail-summary-copy p {
        margin: 2px 0 0;
        line-height: 1.35;
    }

    .detail-company {
        display: block;
        color: #53647b;
        font-size: 12px;
        text-decoration: none;
    }

    .detail-location {
        color: #8995a8;
        font-size: 12px;
    }

    .detail-tag {
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        margin-top: 5px;
        padding: 3px 6px;
        border-radius: 5px;
        background: #edf2fb;
        color: #405d83;
        font-size: 12px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .detail-company-mark {
        display: flex;
        width: 40px;
        height: 40px;
        flex: 0 0 40px;
        align-items: center;
        justify-content: center;
        border: 1px solid #e8eef5;
        border-radius: 50%;
        background: #f3f7fb;
        color: #405d83;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 18px;
        font-weight: 700;
        text-transform: uppercase;
    }

    .detail-company-mark img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: contain;
    }

    .detail-info-card {
        padding: 12px 13px;
    }

    .detail-info-card h3 {
        margin: 0 0 7px;
        color: #27364d;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 12px;
        font-weight: 700;
    }

    .detail-description {
        color: #56657a;
        font-size: 12px;
        line-height: 1.55;
        overflow-wrap: anywhere;
    }

    .detail-description :deep(p) {
        margin: 0 0 6px;
    }

    .detail-description :deep(p:last-child) {
        margin-bottom: 0;
    }

    .detail-spec-list {
        display: grid;
        gap: 10px;
        margin: 0;
    }

    .detail-spec-list > div {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
        line-height: 1.4;
    }

    .detail-spec-list dt {
        color: #8995a8;
        font-weight: 400;
    }

    .detail-spec-list dd {
        margin: 0;
        color: #29374d;
        font-weight: 700;
        text-align: right;
    }

    .detail-social-card {
        margin-bottom: 9px;
        padding: 10px 0;
        border-radius: 11px;
        /* background: #fff; */
    }

    .detail-links-card {
        padding: 12px 11px;
    }

    .detail-social-links {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 0;
    }

    .detail-social-links a {
        display: flex;
        min-width: 0;
        height: 67px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        border: 1px solid #edf0f4;
        border-radius: 11px;
        background: #fff;
        color: #222;
        font-size: 12px;
        text-decoration: none;
    }

    .detail-social-links a i,
    .detail-social-links a img {
        width: 22px;
        height: 22px;
        color: #405d83;
        font-size: 22px;
        object-fit: contain;
    }

    .detail-social-links a span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .detail-resource-links {
        display: grid;
        gap: 9px;
    }

    .detail-resource-links a {
        display: flex;
        min-height: 38px;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 0 13px;
        border-radius: 10px;
        background: #e7f0ff;
        color: #536c91;
        font-size: 12px;
        text-decoration: none;
    }

    .detail-resource-links a i {
        color: #405d83;
        font-size: 17px;
    }

    .detail-contact-actions {
        z-index: 3;
        display: flex;
        min-height: 58px;
        flex: 0 0 auto;
        align-items: center;
        gap: 7px;
        padding: 7px 11px calc(7px + env(safe-area-inset-bottom));
        border-top: 1px solid #e1e4ea;
        background: #eef0f4;
    }

    .detail-contact-actions button {
        display: flex;
        min-width: 0;
        height: 37px;
        align-items: center;
        justify-content: center;
        gap: 5px;
        border: 0;
        border-radius: 8px;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 12px;
        font-weight: 600;
    }

    .detail-contact-actions button i {
        font-size: 14px;
    }

    .detail-chat-action {
        flex: 0 0 34%;
        background: #fff;
        color: #405d83;
    }

    .detail-meeting-action {
        flex: 1;
        background: #1769f5;
        color: #fff;
    }

    .detail-modal .detail-modal-dialog {
        width: min(100%, 450px);
        max-width: 450px;
        height: 100dvh;
        margin: 0 auto;
        transform: translateY(100%);
        transition: transform 0.3s ease-out;
    }

    .detail-modal.show .detail-modal-dialog {
        transform: translateY(0);
    }

    .detail-modal-content {
        display: flex;
        height: 100%;
        flex-direction: column;
        overflow: hidden;
        border: 0;
        border-radius: 0;
        background: #fafafa;
    }

    .detail-modal-header {
        display: flex;
        min-height: 58px;
        flex: 0 0 58px;
        align-items: center;
        gap: 10px;
        padding: 0 16px;
        border-bottom: 1px solid #e1e4e9;
        background: #fff;
    }

    .detail-modal-back {
        display: grid;
        width: 20px;
        height: 32px;
        flex: 0 0 20px;
        place-items: center;
        padding: 0;
        border: 0;
        background: transparent;
        color: #405d83;
        font-size: 19px;
    }

    .detail-modal-header h2 {
        flex: 1;
        margin: 0;
        color: #111827;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 15px;
        font-weight: 700;
    }

    .detail-modal-info {
        color: #405d83;
        font-size: 18px;
    }

    .detail-modal-body {
        min-height: 0;
        flex: 1;
        overflow-y: auto;
        padding: 13px 15px calc(14px + env(safe-area-inset-bottom));
        background: #fafafa;
        overscroll-behavior: contain;
    }

    .detail-modal-form {
        display: flex;
        min-height: 100%;
        flex-direction: column;
    }

    .detail-modal-intro {
        margin-bottom: 11px;
    }

    .detail-modal-intro h3 {
        margin: 0;
        color: #111;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 13px;
        font-weight: 700;
    }

    .detail-modal-intro p {
        margin: 2px 0 0;
        color: #333;
        font-size: 10px;
    }

    .detail-modal-field {
        display: grid;
        gap: 5px;
        margin-bottom: 10px;
    }

    .detail-modal-field > label,
    .detail-interest-heading {
        margin: 0;
        color: #202020;
        font-size: 10px;
        font-weight: 500;
    }

    .detail-select-wrap {
        position: relative;
    }

    .detail-select-wrap select,
    .detail-modal-field textarea {
        display: block;
        width: 100%;
        min-height: 40px;
        padding: 0 34px 0 12px;
        border: 1px solid #cbd4e1;
        border-radius: 8px;
        outline: none;
        background: #fbfbfc;
        color: #334155;
        font-family: inherit;
        font-size: 11px;
        box-shadow: none;
    }

    .detail-select-wrap select {
        appearance: none;
        -webkit-appearance: none;
    }

    .detail-select-wrap select:invalid,
    .detail-select-wrap select option[value=""],
    .detail-modal-field textarea::placeholder {
        color: #a7adb7;
        font-style: italic;
    }

    .detail-select-wrap > i {
        position: absolute;
        top: 50%;
        right: 11px;
        color: #405d83;
        font-size: 16px;
        pointer-events: none;
        transform: translateY(-50%);
    }

    .detail-select-wrap > .detail-select-calendar {
        font-size: 15px;
    }

    .detail-modal-field textarea {
        min-height: 60px;
        padding: 11px 12px;
        resize: vertical;
    }

    .detail-modal-field textarea:focus,
    .detail-select-wrap select:focus {
        border-color: #8398b3;
    }

    .detail-modal-interests {
        display: grid;
        gap: 6px;
        margin-top: 2px;
    }

    .detail-interest-option {
        display: flex;
        align-items: flex-start;
        gap: 6px;
    }

    .detail-interest-option input {
        width: 13px;
        height: 13px;
        flex: 0 0 13px;
        margin: 1px 0 0;
        accent-color: #405d83;
    }

    .detail-interest-option label {
        margin: 0;
        color: #282828;
        font-size: 10px;
        line-height: 1.4;
    }

    .detail-modal-interests .notif-verror {
        margin: 0;
        font-size: 10px;
    }

    .detail-modal-actions {
        display: grid;
        gap: 7px;
        margin-top: auto;
        padding-top: 18px;
    }

    .detail-modal-actions button {
        width: 100%;
        min-height: 40px;
        border-radius: 9px;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 12px;
        font-weight: 600;
    }

    .detail-modal-cancel {
        border: 1px solid #aebbd0;
        background: #eef1f6;
        color: #405d83;
    }

    .detail-modal-submit {
        border: 0;
        background: #218329;
        color: #fff;
    }

    .detail-modal-submit:disabled {
        opacity: 0.65;
    }

    .detail-chat-form .detail-modal-field {
        flex: 1;
        align-content: start;
    }

    .detail-chat-form .detail-modal-field textarea {
        min-height: 130px;
    }

    @media (min-width: 600px) {
        .product-detail-page {
            background: #f7f7f7;
        }

        .product-detail-app {
            margin: 0 auto;
            box-shadow: 0 0 18px rgb(0 0 0 / 8%);
        }

        .detail-modal .detail-modal-dialog {
            margin: 0 auto;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
            scroll-behavior: auto !important;
        }
    }
</style>