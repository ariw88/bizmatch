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
    import { showForegroundNotification } from '../firebase/notifications';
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
            this.updateChatViewportHeight()
            window.addEventListener('resize', this.updateChatViewportHeight)
            if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', this.updateChatViewportHeight)
            }

            this.form_getChat.guests_token = this.getCookie('guests_token')
            this.form_sendchat.guests_token = this.getCookie('guests_token')
            this.before_create()

            const firebase = inject('firebase')
            const messaging = firebase.messaging()
            const token = ref(null)
            const payloaddata = ref([])
            // const push = usePush()
            this.db = firebase.firestore();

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
            messaging.onMessage((payload) => {
                const notification = payload.notification || payload.data;
                if (!notification || !notification.title) {
                    console.error('FCM payload does not contain a notification title.', payload);
                    return;
                }
                const notificationUrl = notification.click_action || notification.link || (payload.data && payload.data.link);
                payloaddata.value = notification
                // console.log('notif', payload.notification);

                if (enableForegroundNotification) {
                    showForegroundNotification(payload).catch((error) => {
                        console.error('Unable to show foreground FCM notification.', error);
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
                            window.location = notificationUrl || '/';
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
        beforeUnmount() {
            window.removeEventListener('resize', this.updateChatViewportHeight)
            if (window.visualViewport) {
                window.visualViewport.removeEventListener('resize', this.updateChatViewportHeight)
            }
        },
        methods: {
            updateChatViewportHeight() {
                const viewportHeight = window.visualViewport
                    ? window.visualViewport.height
                    : window.innerHeight
                this.$el.style.setProperty('--chat-viewport-height', `${viewportHeight}px`)
            },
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
                                    title: this.$t("Warning"),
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
                const messageDate = date && typeof date.toDate === 'function'
                    ? date.toDate()
                    : new Date(date)
                if (Number.isNaN(messageDate.getTime())) return ''
                return new Intl.DateTimeFormat('en-US', {
                    hour: 'numeric',
                    minute: '2-digit'
                }).format(messageDate)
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
                            title: this.$t("Warning"),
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
    <main class="cover bg-greycolor chat-detail-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <div class="app-page chat-detail-app">
            <section class="chat-detail-shell">
                <header class="chat-detail-header">
                    <router-link :to="'/chats'" class="chat-back" :aria-label="$t('Back to messages')">
                        <i class="bx bx-left-arrow-alt"></i>
                    </router-link>
                    <span class="detail-avatar">
                        <img :src="exhibitor_data.company_logo || '/src/assets/img/exhibitor-avatar.png'"
                            @error="imageUrlAltex" :alt="exhibitor_data.fullname || 'Chat contact'">
                        <span class="detail-online-dot"></span>
                    </span>
                    <div class="detail-contact">
                        <strong>{{ exhibitor_data.fullname }}</strong>
                        <span>{{ $t("Online") }}</span>
                    </div>
                    <button class="chat-options" type="button" :aria-label="$t('Chat options')">
                        <i class="bx bxs-message-rounded-dots"></i>
                    </button>
                </header>
                <div class="chat-thread">
                    <div class="chat-day">{{ $t("Today") }}</div>
                    <div class="chatArea changeW">
                        <div class="chatMessages">
                            <div v-for="(chat, index) in chat_firestore" :key="chat.time || index" class="message-item">
                                <div class="message" v-if="chat.sender == exhibitor_data.fullname">
                                    <div class="prof">
                                        <img :src="''" @error="imageUrlAltex" width="50" height="50"
                                            :alt="chat.sender">
                                    </div>
                                    <div class="messArea">
                                        <div class="textM">
                                            <span v-html="chat.message"></span>
                                            <time class="chat-message-time">{{ formatDate2(chat.time) }}</time>
                                        </div>
                                    </div>
                                </div>
                                <div class="message mMess" v-else>
                                    <div class="messArea">
                                        <div class="textM">
                                            <span v-html="chat.message"></span>
                                            <time class="chat-message-time">{{ formatDate2(chat.time) }}</time>
                                        </div>
                                    </div>
                                    <div class="prof">
                                        <img :src="''" @error="imageUrlAlt" width="50" height="50" :alt="chat.sender">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="messageBox">
                        <Form @submit="send_message">
                            <div class="max-600-formchat">
                                <div class="textA">
                                    <textarea id="message" name="message" rows="1" cols="30"
                                        v-model="form_sendchat.message"
                                        :placeholder="$t('Type your message here')"></textarea>
                                </div>
                                <button id="send" class="button-s1" type="submit"
                                    :aria-label="$t('Send message')">
                                    <span class="material-icons headerIcon">send</span>
                                </button>
                            </div>
                        </Form>
                    </div>
                    <div id="goToDown" class="downDowny"><span class="material-icons">arrow_downward</span></div>
                </div>
            </section>
        </div>
    </main>
</template>
<style scoped>
    .chat-detail-page {
        height: 100vh;
        height: 100dvh;
        min-height: 0;
        overflow: hidden;
        background: #f5f6f8;
    }

    .chat-detail-app {
        height: var(--chat-viewport-height, 100vh);
        height: var(--chat-viewport-height, 100dvh);
        min-height: 0;
        overflow: hidden;
        background: #f7f9fc;
    }

    .chat-detail-shell {
        position: relative;
        display: flex;
        height: 100%;
        flex-direction: column;
        overflow: hidden;
        background: #f7f9fc;
    }

    .chat-detail-header {
        z-index: 2;
        display: flex;
        min-height: 89px;
        flex: 0 0 89px;
        align-items: center;
        gap: 10px;
        padding: 53px 16px 9px;
        background: #fff;
    }

    .chat-back {
        display: grid;
        width: 29px;
        height: 29px;
        flex: 0 0 29px;
        place-items: center;
        border-radius: 50%;
        background: #eef1f5;
        color: #405d83;
        font-size: 20px;
        text-decoration: none;
    }

    .detail-avatar {
        position: relative;
        display: block;
        width: 31px;
        height: 31px;
        flex: 0 0 31px;
    }

    .detail-avatar img {
        display: block;
        width: 31px;
        height: 31px;
        border-radius: 50%;
        object-fit: cover;
    }

    .detail-online-dot {
        position: absolute;
        right: -1px;
        bottom: -1px;
        width: 9px;
        height: 9px;
        border: 2px solid #fff;
        border-radius: 50%;
        background: #19b887;
    }

    .detail-contact {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 3px;
    }

    .detail-contact strong {
        overflow: hidden;
        color: #23395f;
        font-family: 'Helvetica-Bold';
        font-size: 11px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .detail-contact span {
        color: #19a978;
        font-family: 'Helvetica';
        font-size: 9px;
    }

    .chat-options {
        display: grid;
        width: 28px;
        height: 28px;
        flex: 0 0 28px;
        place-items: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: #405d83;
        color: #fff;
        font-size: 20px;
    }

    .chat-thread {
        position: relative;
        display: flex;
        min-height: 0;
        flex: 1 1 auto;
        flex-direction: column;
        background: #f7f9fc;
    }

    .chat-day {
        z-index: 1;
        flex: 0 0 auto;
        padding: 12px 0 7px;
        color: #72839a;
        font-family: 'Helvetica';
        font-size: 9px;
        text-align: center;
    }

    .chat-thread .chatArea {
        width: 100%;
        height: auto;
        min-height: 0;
        flex: 1 1 auto;
        overflow-x: hidden;
        overflow-y: auto;
        padding: 10px 17px 18px;
        scrollbar-width: thin;
    }

    .chat-thread .chatMessages {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .chat-thread .message-item {
        width: 100%;
        margin: 0;
    }

    .chat-thread .message {
        width: 100%;
        max-width: 100%;
        margin: 0;
    }

    .chat-thread .message .prof {
        display: none;
    }

    .chat-thread .messArea {
        display: block;
        width: fit-content;
        max-width: 78%;
    }

    .chat-thread .messArea .textM {
        width: auto;
        max-width: 100%;
        padding: 8px 10px;
        border: 1px solid #e2e8f0;
        border-radius: 12px 12px 12px 3px;
        background: #fff;
        box-shadow: none;
        color: #29374d;
        font-family: 'Helvetica';
        font-size: 10px;
        line-height: 1.4;
        overflow-wrap: anywhere;
    }

    .chat-thread .message.mMess {
        justify-content: flex-end;
    }

    .chat-thread .mMess .messArea {
        margin-left: auto;
    }

    .chat-thread .mMess .messArea .textM {
        border-color: #2e426f;
        border-radius: 12px 12px 3px 12px;
        background: #2e426f;
        color: #fff;
    }

    .chat-thread .chat-message-time {
        display: block;
        margin-top: 4px;
        color: #78889d;
        font-family: 'Helvetica';
        font-size: 7px;
        line-height: 1;
        text-align: left;
    }

    .chat-thread .mMess .chat-message-time {
        color: rgb(255 255 255 / 70%);
    }

    .chat-thread .messageBox {
        position: relative;
        z-index: 2;
        bottom: auto;
        left: auto;
        width: 100%;
        flex: 0 0 auto;
        border-top: 1px solid #e8ebf0;
        background: #fff;
    }

    .chat-thread .max-600-formchat {
        display: flex;
        width: 100%;
        max-width: 450px;
        height: 62px;
        align-items: center;
        gap: 7px;
        padding: 10px 17px;
    }

    .chat-thread .textA {
        width: 100%;
        min-width: 0;
        flex: 1 1 auto;
    }

    .chat-thread #message {
        display: block;
        width: 100%;
        height: 38px;
        min-height: 38px;
        padding: 11px 10px;
        border: 0;
        border-radius: 7px;
        background: #f0f3f8;
        color: #29374d;
        font-family: 'Helvetica';
        font-size: 10px;
        line-height: 16px;
        resize: none;
    }

    .chat-thread #message::placeholder {
        color: #71819a;
        opacity: 1;
    }

    .chat-thread .button-s1 {
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        padding: 0;
        border-radius: 50%;
        background: #405d83;
        color: #fff;
    }

    .chat-thread .button-s1 span {
        font-size: 18px !important;
    }

    .chat-thread #goToDown {
        display: none;
    }

    @media (min-width: 600px) {
        .chat-detail-app {
            box-shadow: 0 0 24px rgb(22 39 61 / 8%);
        }
    }
</style>