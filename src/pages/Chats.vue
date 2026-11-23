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
                search_query: '',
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
        computed: {
            chatList() {
                return Array.isArray(this.event_data.chats) ? this.event_data.chats : []
            },
            filteredChats() {
                const query = this.search_query.trim().toLowerCase()
                if (!query) return this.chatList

                return this.chatList.filter(chat => {
                    const contact = chat.chatTo && chat.chatTo[0] ? chat.chatTo[0] : {}
                    return [contact.fullname, contact.company_name, chat.message]
                        .some(value => String(value || '').toLowerCase().includes(query))
                })
            },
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
            formatChatDate(value) {
                const dateString = String(value || '')
                const parts = dateString.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/)
                const date = parts
                    ? new Date(Number(parts[3]), Number(parts[2]) - 1, Number(parts[1]), Number(parts[4] || 0), Number(parts[5] || 0), Number(parts[6] || 0))
                    : new Date(value)

                if (Number.isNaN(date.getTime())) return ''

                const today = new Date()
                const yesterday = new Date(today)
                yesterday.setDate(today.getDate() - 1)
                const sameDay = (first, second) =>
                    first.getFullYear() === second.getFullYear() &&
                    first.getMonth() === second.getMonth() &&
                    first.getDate() === second.getDate()

                if (sameDay(date, today)) {
                    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date)
                }
                if (sameDay(date, yesterday)) return 'Yesterday'
                return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
            },
            goto_chat(chat) {
                window.location = '/chatdetail/' + chat.chat_id;
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor chats-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <section class="chats-shell">
                <header class="chats-header">
                    <div class="chats-heading">
                        <h1>{{ $t("Message") }}</h1>
                        <span class="heading-message-icon" aria-hidden="true">
                            <i class="bx bx-message-rounded-dots"></i>
                        </span>
                    </div>
                    <label class="chat-search">
                        <i class="bx bx-search" aria-hidden="true"></i>
                        <input v-model="search_query" type="search" :placeholder="$t('Search messages, contacts...')"
                            :aria-label="$t('Search messages, contacts...')">
                    </label>
                </header>
                <div class="chats-list" v-if="chatList.length">
                    <button v-for="(chat, index) in filteredChats" :key="chat.chat_id || index" class="chat-row"
                        :class="{ 'is-latest': index === 0 }" type="button" @click="goto_chat(chat)">
                        <span class="chat-avatar">
                            <img :src="chat.chatTo?.[0]?.company_logo || '/src/assets/img/exhibitor-avatar.png'"
                                @error="imageUrlAlt" :alt="chat.chatTo?.[0]?.fullname || 'Chat contact'">
                            <span class="avatar-status" :class="{ 'is-online': chat.unread > 0 }"></span>
                        </span>
                        <span class="chat-row-content">
                            <span class="chat-row-topline">
                                <span class="chat-name">{{ chat.chatTo?.[0]?.fullname }}</span>
                                <time class="chat-date">{{ formatChatDate(chat.created) }}</time>
                            </span>
                            <span class="chat-preview">{{ chat.message }}</span>
                            <span class="chat-company">{{ chat.chatTo?.[0]?.company_name }}</span>
                        </span>
                        <span class="chat-unread" v-if="chat.unread > 0">{{ chat.unread }}</span>
                    </button>
                    <div v-if="!filteredChats.length" class="chats-empty">
                        <i class="bx bx-search"></i>
                        <p>{{ $t("No chat found") }}</p>
                    </div>
                </div>
                <div v-else class="chats-empty">
                    <i class="bx bx-message-rounded-dots"></i>
                    <p>{{ $t("No chat found") }}</p>
                </div>
            </section>
            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />
        </div>
    </main>
</template>
<style scoped>
    .chats-page {
        min-height: 100vh;
        background: #f5f6f8;
    }

    .chats-page .app-page {
        height: 100vh;
        min-height: 540px;
        overflow: hidden;
        background: #fff;
    }

    .chats-shell {
        display: flex;
        height: 100%;
        flex-direction: column;
        background: #fff;
    }

    .chats-header {
        z-index: 1;
        flex: 0 0 auto;
        padding: 34px 18px 12px;
        border-bottom: 1px solid #e8ebf0;
        background: #fff;
    }

    .chats-heading {
        display: flex;
        height: 52px;
        align-items: center;
        justify-content: space-between;
    }

    .chats-heading h1 {
        margin: 0;
        color: #14171c;
        font-family: 'Helvetica-Bold';
        font-size: 17px;
        line-height: 1;
    }

    .heading-message-icon {
        display: grid;
        width: 30px;
        height: 30px;
        place-items: center;
        color: #405d83;
        font-size: 19px;
    }

    .chat-search {
        display: flex;
        height: 38px;
        align-items: center;
        gap: 9px;
        margin: 7px 0 0;
        padding: 0 12px;
        border-radius: 12px;
        background: #f7f8fa;
        color: #70819b;
        font-size: 17px;
    }

    .chat-search input {
        width: 100%;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: #28374d;
        font-family: 'Helvetica';
        font-size: 11px;
    }

    .chat-search input::placeholder {
        color: #8391a7;
    }

    .chat-search input::-webkit-search-cancel-button {
        cursor: pointer;
    }

    .chats-list {
        flex: 1 1 auto;
        overflow-y: auto;
        padding-bottom: 84px;
    }

    .chat-row {
        position: relative;
        display: flex;
        width: 100%;
        min-height: 55px;
        align-items: center;
        gap: 10px;
        padding: 8px 17px;
        border: 0;
        border-bottom: 1px solid #edf0f4;
        background: #fff;
        color: inherit;
        text-align: left;
        cursor: pointer;
    }

    .chat-row.is-latest {
        background: #e9f1ff;
    }

    .chat-row:hover {
        background: #f2f6fc;
    }

    .chat-avatar {
        position: relative;
        display: block;
        width: 36px;
        height: 36px;
        flex: 0 0 36px;
    }

    .chat-avatar img {
        display: block;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
    }

    .avatar-status {
        position: absolute;
        right: -1px;
        bottom: -1px;
        width: 10px;
        height: 10px;
        border: 2px solid #fff;
        border-radius: 50%;
        background: #9aa8bb;
    }

    .avatar-status.is-online {
        background: #18b887;
    }

    .chat-row-content {
        display: block;
        min-width: 0;
        flex: 1 1 auto;
        padding-right: 1px;
    }

    .chat-row-topline {
        display: flex;
        min-width: 0;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
    }

    .chat-name {
        overflow: hidden;
        color: #23395f;
        font-family: 'Helvetica-Bold';
        font-size: 10px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .chat-date {
        flex: 0 0 auto;
        color: #70819b;
        font-family: 'Helvetica';
        font-size: 8px;
    }

    .chat-preview,
    .chat-company {
        display: block;
        overflow: hidden;
        color: #70819b;
        font-family: 'Helvetica';
        font-size: 9px;
        line-height: 1.4;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .chat-company {
        display: none;
    }

    .chat-unread {
        display: grid;
        width: 17px;
        height: 17px;
        flex: 0 0 17px;
        place-items: center;
        border-radius: 50%;
        background: #1769f5;
        color: #fff;
        font-family: 'Helvetica-Bold';
        font-size: 9px;
    }

    .chats-empty {
        padding: 48px 20px;
        color: #8190a5;
        text-align: center;
    }

    .chats-empty i {
        font-size: 30px;
    }

    .chats-empty p {
        margin: 8px 0 0;
        font-size: 13px;
    }

    @media (min-width: 600px) {
        .chats-page .app-page {
            box-shadow: 0 0 24px rgb(22 39 61 / 8%);
        }
    }
</style>