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
    import '/src/assets/js/chatsjs';
    // import moment from 'moment';

    export default {
        name: 'Chat Detail',
        inject: ['firebase'],
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
            MainMenu,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_getChat: {
                    guests_token: '',
                    chat_id: this.$route.params.id,
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action")
                },
                form_sendchat: {
                    guests_token: '',
                    exhibitor_id: '',
                    company_id: '',
                    message: '',
                    chat_name: '',
                    apps_type: 'web',
                    device_id: '',
                },
                event_data: [],
                exhibitor_data: [],
                chat_firestore: [],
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
            this.form_getChat.guests_token = this.getCookie('guests_token')
            this.form_sendchat.guests_token = this.getCookie('guests_token')
            this.before_create()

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
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getChatdetail()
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
            getChatdetail() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/chatdetail",
                        method: "POST",
                        data: this.form_getChat
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Chat Detail - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "chatdetail");

                        if (res.data.status == 200) {
                            this.event_data = res.data
                            this.exhibitor_data = this.event_data.chats[0].chatTo[0]

                            this.unread_chat = this.event_data.unread_chat
                            this.unread_notif = this.event_data.unread_notif
                            this.unread_meeting = this.event_data.unread_meeting
                            this.getFirestore()
                        } else {
                            this.event_data = res.data

                            Swal.fire({
                                    title: "Warning",
                                    icon: "warning",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        }
                        // this.scrollTop()
                    })
            },
            getFirestore() {
                $('body').addClass('overlay')
                this.chat_firestore = [];
                this.db.collection('chats').doc(this.event_data.evidenc).collection('groups')
                    .doc(this.form_getChat.guests_token).collection('group').doc(this.event_data.chats[0]
                        .chat_name).collection(
                        'messages').orderBy("time", "asc").onSnapshot((snapshot) => {
                        this.chat_firestore = [];
                        snapshot.docs.forEach(docs => {
                            this.chat_firestore.push(docs.data());
                            setTimeout(this.goToBottom, 1000)
                        })
                    })
                setTimeout(this.goToBottom, 1000)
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
            imageUrlAltex(event) {
                event.target.src = "/src/assets/img/exhibitor-avatar.png"
            },
            formatDate(date) {
                const oldDateTime = date
                const tgl = oldDateTime.slice(0, 2);
                const bln = oldDateTime.slice(3, 5);
                const thn = oldDateTime.slice(6, 10);
                const validOldDate = `${bln}/${tgl}/${thn}`
                return moment(validOldDate).format("MMM DD, YYYY");
            },
            formatTime(hours) {
                const oldDateTime = hours
                return oldDateTime.slice(10, 19);
            },
            formatDate2(date) {
                const oldDateTime = date
                return moment(date).format("MMMM DD YYYY, hh:mm A");
            },
            formatTime2(hours) {
                const oldDateTime = hours
                return moment(hours).format("hh:mm");
            },
            goToBottom() {
                $("#goToDown").addClass('downDowny');
                $('.chatArea').scrollTop($('.chatArea')[0].scrollHeight);

                $("#goToDown").click(function () {
                    goToBottom();
                })

                function goToBottom() {
                    $("#goToDown").addClass('downDowny');
                    $('.chatArea').scrollTop($('.chatArea')[0].scrollHeight);
                }
            },
            send_message(values) {
                if (this.form_sendchat.message == '') {
                    Swal.fire({
                            title: "Warning",
                            icon: "warning",
                            html: "Please type your message!",
                            showConfirmButton: false,
                            showCancelButton: false,
                            timer: 2000
                        })
                        .then((value) => {});
                } else {
                    this.LoadingAnimation = true
                    this.datetime = Date.parse(new Date());

                    this.db.collection('chats').doc(this.event_data.evidenc).collection('groups').doc(this.form_sendchat
                            .guests_token)
                        .collection('group').doc(this.event_data.chats[0].chat_name).collection('messages').add({
                            message: this.form_sendchat.message,
                            photo_profile: '/src/assets/img/visitor-avatar2.png',
                            sender: this.visitor_data.fullname,
                            time: this.datetime,
                            userToken: this.form_sendchat.guests_token
                        })
                    this.send_chat()
                }
            },
            send_chat() {
                this.isLoadingAnimation = true
                this.form_sendchat.exhibitor_id = this.exhibitor_data.exhibitor_id
                this.form_sendchat.chat_name = this.event_data.evidenc + '_' + this.form_sendchat.guests_token + '_' +
                    this
                    .form_sendchat.exhibitor_id
                this.form_sendchat.company_id = this.exhibitor_data.company_id
                this.form_sendchat.message = this.form_sendchat.message
                this.form_sendchat.device_id = this.exhibitor_data.device_id

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/chatsend",
                        method: "POST",
                        data: this.form_sendchat
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.getFirestore()
                            this.form_sendchat.message = ''
                        } else {
                            this.getFirestore()
                            this.form_sendchat.message = ''
                        }
                    })
            },
            isRequired(value) {
                if (!value) {
                    return 'this field is required';
                }

                return true;
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <div class="app-page">
            <div class="cover">
                <div class="poster-undangan">
                    <div class="header-filter  text-center">
                        <router-link :to="'/chats'" class="closefilter2">
                            <i class='bx bx-left-arrow-alt'></i>
                        </router-link>
                        <img :src="exhibitor_data.company_logo" @error="imageUrlAltex" width="22"
                            height="22" :alt="exhibitor_data.fullname"
                            style="width:22px !important; height:22px !important;" v-if="exhibitor_data.company_logo">
                        <img src="" @error="imageUrlAltex" width="22" height="22" :alt="exhibitor_data.fullname"
                            style="width:22px !important; height:22px !important;" v-else>
                        <span class="title-headerchat">{{exhibitor_data.fullname}}
                            ({{exhibitor_data.company_name}})</span>
                    </div>
                </div>
                <div class="content-limit bg-greycolor">
                    <div class="wrap-content bg-greycolor disable-absolute">
                        <div class="container">
                            <div class="mainChater">

                                <div class="blackout"></div>

                                <div class="chatArea changeW">
                                    <div class="chatMessages">
                                        <div v-for="chat in chat_firestore">
                                            <!-- {{ chat.userToken }} x {{ visitor_data.guests_token }} -->

                                            <div class="message" v-if="chat.sender == exhibitor_data.fullname">
                                                <div class="prof">
                                                    <img :src="''" @error="imageUrlAltex" width="50" height="50"
                                                        :alt="chat.sender">
                                                </div>
                                                <div class="messArea">
                                                    <div class="textM" v-html="chat.message"></div>
                                                </div>
                                            </div>
                                            <div class="message mMess" v-else>
                                                <div class="messArea">
                                                    <div class="textM" v-html="chat.message"></div>
                                                </div>
                                                <div class="prof">
                                                    <img :src="''" @error="imageUrlAlt" width="50" height="50"
                                                        :alt="chat.sender">
                                                </div>
                                            </div>
                                            <p class="timeId">{{formatDate2(chat.time)}}</p>

                                        </div>
                                    </div>

                                    <div class="messageBox">
                                        <Form @submit="send_message">
                                            <div class="max-600-formchat">
                                                <div class="textA">
                                                    <textarea id="message" name="message" rows="1" cols="30"
                                                        v-model="form_sendchat.message"
                                                        placeholder="Type your message here"></textarea>
                                                </div>
                                                <button id="send" class="button-s1" tooltip="Send" flow="left">
                                                    <span class="material-icons headerIcon">send</span>
                                                </button>
                                            </div>
                                        </Form>
                                    </div>
                                    <div id="goToDown" class="downDowny"><span
                                            class="material-icons">arrow_downward</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>
<style scoped>
    /* @import "../assets/chat-style.css"; */
    .title-headerchat {
        display: inline-block;
        width: 80%;
        font-size: 10pt;
        vertical-align: middle;
    }
</style>