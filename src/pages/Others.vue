<script>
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
    // import moment from 'moment';
    import FCM from '../components/FCM.vue';
    import QrcodeVue from 'qrcode.vue';

    export default {
        name: 'Others',
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
            MainMenu,
            FCM,
            QrcodeVue,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_getProfile: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action")
                },
                event_data: [],
                agenda_detail: [],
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
            this.form_getProfile.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getProfile()
                } else {
                    this.$router.push("/");
                }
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
            getProfile() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/getprofile",
                        method: "POST",
                        data: this.form_getProfile
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Others - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "getprofile");

                        if (res.data.status == 200) {
                            this.event_data = res.data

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
                event.target.src = "/src/assets/img/visitor-avatar2.png"
            },
            signout() {
                this.isLoadingAnimation = true
                this.delete_cookie('guests_token')
                this.delete_cookie('product_id')
                this.delete_cookie('chatName')
                this.delete_cookie('company_id')
                localStorage.removeItem('device_id')
                localStorage.removeItem('visitor_data')

                window.location = "/";
            },
            editProfile() {
                this.$router.push("/editprofile");
            }
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <!-- Other  -->
            <div class="cover">
                <div class="poster-undangan">
                    <div class="header-filter bgblue-header text-center">
                        <img class="poster" :src="''" @error="imageUrlAlt" width="100%" :alt="event_data.fullname">
                        <h1>{{event_data.fullname}}</h1>
                        <p>
                            {{event_data.email}}<br><br>
                            <button class="buttonblue" @click="editProfile()">
                                Edit Profile
                            </button>
                        </p>
                    </div>
                    <br>
                </div>
                <div class="content-limit bg-greycolor">
                    <div class="wrap-content bg-greycolor disable-absolute padding-30 padding-t-0">
                        <div class="container">
                            <div class="meetup-wrap text-center">
                                <div class="date-meet padding-b-0">My QR</div>
                                <qrcode-vue :value="visitor_data.guests_token" :size="200"></qrcode-vue>
                            </div>
                            <!-- <div class="meetup-wrap">
                                <div class="date-meet padding-b-0">About Event</div>
                            </div>
                            <div class="meetup-wrap">
                                <div class="venue text-justify" v-html="event_data.event_brief"></div>
                            </div>
                            <br>
                            <div class="meetup-wrap">
                                <div class="date-meet padding-b-0">Notification</div>
                            </div> -->
                        </div>
                        <div class="modal-btn text-center">
                            <button class="submit" @click="signout()">
                                <span v-if="LoadingButton">
                                    <span class="loader loading-quarter"></span>
                                    Loading...
                                </span>
                                <span v-else>
                                    Sign Out
                                </span>
                            </button>
                        </div>
                        <div class="powered text-center mt-5">
                            Powered by Undangin
                        </div>
                    </div>
                </div>
            </div>
            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />
        </div>
    </main>
</template>