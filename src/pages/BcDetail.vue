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
    import FCM from '../components/FCM.vue';

    export default {
        name: 'BcDetail',
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
            MainMenu,
            FCM,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_getmessage: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    message_id: this.$route.params.bcid,
                },
                event_data: [],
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
            this.form_getmessage.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getMessage()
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
            getMessage() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/msgdetails",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_getmessage
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Message - Bizmatch by Undangin")
                        if (res.data.status == 200) {
                            this.event_data = res.data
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
                    })
            },

            setTitle(title_page) {
                document.title = `${title_page}`
            },

            formatDate2(date) {
                const oldDateTime = date
                return moment(date).format("MMMM DD YYYY, hh:mm A");
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <div class="cover">
                <div class="bg-img-hero borderblue-8-bottom mb-4">
                </div>
                <div class="content-limit bg-greycolor">
                    <div class="wrap-content bg-greycolor disable-absolute">
                        <div class="container">
                            <h4 class="title-rundown font-21px text-left">
                                {{event_data.message_subject}}
                            </h4>
                            <div>{{ event_data.message_content }}</div>
                            <div class="delivered">{{ $t("Delivery :") }} {{ formatDate2(event_data.delivery_datetime) }}</div>
                        </div>
                    </div>
                </div>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_notif="unread_notif"
                :unread_meeting="unread_meeting" :route_name="route_name" />

        </div>
    </main>
</template>
<style scoped>
    .welcome-wrap2 {
        padding: 30pt;
        color: #fff;
    }

    .welcome-wrap2 h1 {
        font-size: 20pt;
        color: #FFFFFF;
        margin-top: 86pt;
        margin-bottom: 0;
    }

    .bg-form-grey {
        position: absolute;
        background: #EDEDEE;
        width: 100%;
        height: 80vh;
        padding: 30pt;
    }

    .form-floating {
        position: absolute;
        width: 100%;
        top: -60pt;
        padding: 20pt;
        border-radius: 20pt;
        background: #FFFFFF;
        border: 1px solid #707070;
        box-shadow: 0px 3px 6px rgb(0 0 0 / 16%);
    }

    .form-control {
        padding: 10px 10px 10px 31px !important;
        height: 47px;
        border: 1px solid #91B2C3;
        border-radius: 10pt;
    }

    .padding-100 {
        padding-left: 125px !important;
    }

    .font-21px{
        font-size: 21px;
    }

    .delivered{
        margin-top: 10px;
        font-size: 12px;
        font-style: italic;
        color: #707070;
    }
</style>