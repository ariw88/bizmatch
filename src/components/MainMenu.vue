<template>
    <!-- menu floating  -->
    <div class="menu-floating">
        <div class="max-600-menu">
            <ul class="main-menu">
                <li id="home" :class="{ 'active' : route_name === 'products' || route_name === 'productdetail'}">
                    <router-link :to="'/products'">
                        <i class='icon home'></i>
                        <span>Home</span>
                    </router-link>
                </li>
                <li id="message" v-if="event_data.chat_toggle == 'Y'" :class="{ 'active' : route_name === 'chats'}">
                    <span class="notif-box" v-if="unread_chat > 0">{{unread_chat}}</span>
                    <router-link :to="'/chats'">
                        <i class='icon message'></i>
                        <span>Message</span>
                    </router-link>
                </li>
                <li id="notif" :class="{ 'active' : route_name === 'rundown'}">
                    <router-link :to="'/rundown'">
                        <i class='icon rundown'></i>
                        <span>Rundown</span>
                    </router-link>
                </li>
                <li id="meetup" v-if="event_data.meetup_toggle == 'Y'"
                    :class="{ 'active' : route_name === 'meetups' || route_name === 'meetupdetail'}">
                    <span class="notif-box" v-if="unread_meeting > 0">{{unread_meeting}}</span>
                    <router-link :to="'/meetups'">
                        <i class='icon schedule'></i>
                        <span>Meet Up</span>
                    </router-link>
                </li>
                <li id="other" :class="{ 'active' : route_name === 'others' || route_name === 'editprofile'}">
                    <!-- <span class="notif-box" v-if="unread_notif > 0">{{unread_notif}}</span> -->
                    <router-link :to="'/others'">
                        <i class='icon other'></i>
                        <span>Other</span>
                    </router-link>
                </li>
            </ul>

            <button class="floating-help" @click="showHelp()">
                <img src="/src/assets/img/helpwhite.svg" width="45" height="45" alt="Help">
            </button>
        </div>
    </div>

    <div class="box-help" v-if="modalHelp">
        <div class="box-content">
            <h4>
                Help Category
                <button class="closebtn" @click="closeHelp()">
                    <i class='bx bx-x'></i>
                </button>
            </h4>
            <div class="boxscroll">
                <div v-for="help in help_data.list">
                    <a :href="'https://wa.me/' + help_data.pic_phone.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(help_data.welcome_message + ' ' + help.help_category)"
                        class="btn-help" @click="hitHelp(help)" target="_blank" v-if="help.is_enabled == 'Y'">
                        {{ help.help_category }}
                    </a>
                </div>
            </div>
        </div>
    </div>
</template>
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
    import Swal from 'sweetalert2';

    export default {
        props: [
            'event_data',
            'unread_chat',
            'unread_notif',
            'unread_meeting',
            'route_name',
        ],
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                help_data: [],
                form_gethelp: {
                    guests_token: '',
                    apps_type: 'web',
                },
                form_hithelp: {
                    guests_token: '',
                    category_id: null,
                },
                modalHelp: false
            };
        },
        mounted() {
            this.form_gethelp.guests_token = this.getCookie('guests_token')
        },
        methods: {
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
            getHelp() {
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/helpbuttoncategory",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_gethelp,
                    })
                    .then(res => {
                        // this.isLoadingAnimation = false;
                        this.help_data = res.data
                    })
            },
            showHelp() {
                this.getHelp()
                this.modalHelp = true
            },
            closeHelp() {
                this.modalHelp = false
            },
            hitHelp(help) {
                this.form_hithelp.guests_token = this.getCookie('guests_token')
                this.form_hithelp.category_id = help.category_id
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/hithelp",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_hithelp,
                    })
                    .then(res => {
                        if (res.data.status == 200) {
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
        },
    };
</script>
<style scoped>
    .floating-help {
        position: absolute;
        bottom: 90px;
        right: 0px;
        background: #475F83 ;
        border: 1px solid #475F83;
        border-radius: 50%;
        width: 70px;
        height: 70px;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
    }

    .box-help {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 99;
    }

    .box-content {
        margin: 50px auto;
        max-width: 450px;
        width: 95%;
        background-color: #fff;
        padding: 20px;
        border-radius: 5px;
    }

    .box-content h4 {
        font-size: 18px;
        font-weight: bold;
        text-align: center;
        padding-bottom: 20px;
        margin-bottom: 20px;
        border-bottom: 1px solid #ccc;
        position: relative;
    }

    .boxscroll {
        padding-right: 5px;
        max-height: 420px;
        overflow: auto;
    }

    .btn-help {
        display: block;
        margin: 10px 0;
        padding: 10px 20px;
        background-color: #ffffff;
        border: 1px solid #356883;
        font-size: 11pt;
        color: #356883;
        text-align: center;
        text-decoration: none;
        border-radius: 10px;
    }

    .btn-help:hover {
        background-color: #356883;
        color: #ffffff;
    }

    .closebtn {
        position: absolute;
        right: 0;
        top: -5px;
        width: 30px;
        height: 30px;
        font-size: 17pt;
        padding: 2px;
        color: #FFFFFF;
        background-color: #7d7d7d;
        border: 1px solid #7d7d7d;
        border-radius: 50%;
    }

    .closebtn:hover,
    .closebtn:focus {
        background-color: #575858;
        border: 1px solid #575858;
    }
</style>