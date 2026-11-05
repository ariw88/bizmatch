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

    export default {
        name: 'Chats',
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
                form_getChats: {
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
            $('body').removeClass('overlay')
            this.form_getChats.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getChatlist()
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
            getChatlist() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/chatlist",
                        method: "POST",
                        data: this.form_getChats
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Chat List - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "chatlist");

                        if (res.data.status == 200) {
                            this.event_data = res.data

                            this.unread_chat = this.event_data.unread_chat
                            this.unread_notif = this.event_data.unread_notif
                            this.unread_meeting = this.event_data.unread_meeting
                        } else {
                            this.event_data = res.data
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
            formatDate(date) {
                const oldDateTime = date
                const tgl = oldDateTime.slice(0, 2);
                const bln = oldDateTime.slice(3, 5);
                const thn = oldDateTime.slice(6, 10);
                const validOldDate = `${bln}/${tgl}/${thn}`
                return moment(validOldDate).format("dddd MMM DD, YYYY");
            },
            goto_chat(chat) {
                window.location = '/chatdetail/' + chat.chat_id;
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
                <div class="poster-undangan borderheader-bottom bg-greycolor">
                    <div class="container">
                        <div class="title-header">
                            <div class="row">
                                <div class="col-md-2 col-sm-2 col-2">
                                    <img :src="''" @error="imageUrlAlt" width="35" height="35"
                                        :alt="visitor_data.fullname">
                                </div>
                                <div class="col-md-10 col-sm-10 col-10 padding-l-0">
                                    <b>{{visitor_data.fullname}}</b>
                                    <span>{{visitor_data.email}}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="content-limit bg-greycolor">
                    <div class="wrap-content bg-greycolor disable-absolute">
                        <div class="welcome-wrap2">
                            <div class="product-style text-left" v-if="event_data.no_records > 0">
                                <div class="container">
                                    <h4><b>Chat Message</b></h4>
                                </div>
                            </div>
                            <div v-for="chat in event_data.chats" class="chat-wrap" @click="goto_chat(chat)"
                                v-if="event_data.no_records > 0">
                                <div class="container">
                                    <div class="created">{{formatDate(chat.created)}}</div>
                                    <div class="row">
                                        <div class="col-md-3 col-sm-3 col-4 padding-r-0">
                                            <span class="notif-box" v-if="chat.unread > 0">{{chat.unread}}</span>
                                            <div class="picture-wrap">
                                                <span>
                                                    <img src="/src/assets/img/exhibitor-avatar.png" @error="imageUrlAlt"
                                                        width="85" height="85" alt="chat">
                                                </span>
                                            </div>
                                        </div>
                                        <div class="col-md-9 col-sm-9 col-8 chat-content">
                                            <div class="group">
                                                {{chat.chatTo[0].fullname}}
                                            </div>
                                            <div class="lastsend">
                                                <b>{{chat.chatTo[0].company_name}}</b>
                                            </div>
                                            <div class="lastsend">
                                                {{chat.message}}
                                            </div>
                                            <!-- <div class="lastsend" v-if="chat.unread > 0">
                                            <span>Unread : {{chat.unread}}</span>
                                        </div> -->
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="nodata text-center" v-else>
                                <i class='bx bx-message-rounded-dots'></i>
                                <p>No chat found</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />
        </div>
    </main>
</template>