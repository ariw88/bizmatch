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
        name: 'MeetupList',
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
                form_getrundown: {
                    guests_token: '',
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
            this.form_getrundown.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getRundown()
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
            getRundown() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/getrundown",
                        method: "POST",
                        data: this.form_getrundown
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Rundown - Bizmatch by Undangin")

                        if (res.data.status == 200) {
                            this.event_data = res.data

                            for (let i = 0; i < this.event_data.agenda.length; i++) {
                                if (this.event_data.agenda[i].agenda_id == 1) {
                                    this.show_agendadetail(this.event_data.agenda[i])
                                }
                            }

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
            show_agendadetail(agenda) {
                this.agenda_detail = agenda
                setTimeout(function () {
                    $('.agenda-btn').removeClass("actived")
                    $('#agendabtn-' + agenda.agenda_id).addClass("actived")
                }, 100);
            },
            formatTime(value) {
                return value = value.substring(0, 5);
            },
            formatMonthyear(date) {
                return moment(date).format("MMMM YYYY")
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <div class="bg-img-hero borderblue-8"></div>
            <div class="content-limit bg-greycolor">
                <div class="wrap-content bg-greycolor disable-absolute padding-30">
                    <div class="container">
                        <h4 class="title-rundown text-center">
                            RUNDOWN
                        </h4>

                        <div class="agenda-btn-wrap">
                            <button class="agenda-btn" v-for="agenda in event_data.agenda"
                                :id="'agendabtn-'+agenda.agenda_id" @click="show_agendadetail(agenda)">
                                {{agenda.agenda_name}}
                                <span>{{agenda.agenda_date}}</span>
                            </button>
                        </div>
                        <div class="agenda-content-wrap">
                            <div class="track-content" v-for="track in agenda_detail.agenda_track">
                                <h4>{{track.name}}</h4>
                                <div class="row marginbtm-5" v-for="session in track.track_session">
                                    <div class="col-lg-3 col-md-3 col-sm-3 col-4 time-content" v-if="session.show_on_rundown == 'Y'">
                                        <b>{{formatTime(session.start_time)}} -
                                            {{formatTime(session.end_time)}}</b><br>
                                        {{session.session_category}}
                                    </div>
                                    <div class="col-lg-9 col-md-9 col-sm-9 col-8 desc-content" v-if="session.show_on_rundown == 'Y'">
                                        <div class="session-topic">{{session.session_topic}}</div>
                                        <div class="session-brief">{{session.session_brief}}</div>
                                        <table class="session-table">
                                            <tbody>
                                                <tr>
                                                    <td>Moderator</td>
                                                    <td> : </td>
                                                    <td> <b>{{session.moderator}}</b></td>
                                                </tr>
                                                <tr>
                                                    <td>Speaker</td>
                                                    <td> : </td>
                                                    <td>
                                                        <div class="speaker-style"
                                                            v-for="speaker in session.session_speaker">
                                                            <b>{{speaker.speaker_name}}
                                                                <span
                                                                    v-if="speaker.job_title !==''">({{speaker.job_title}})</span></b>
                                                        </div>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <div class="text-right" data-fancybox
                                            v-if="session.youtube_livestream != '' && session.youtube_livestream != null">
                                            <a :href="session.youtube_livestream" data-fancybox>
                                                <img src="/src/assets/img/join-btn.svg" width="40" alt="Join">
                                                <img src="/src/assets/img/red_circle.gif" width="15" alt="Join">
                                            </a>
                                        </div>
                                    </div>
                                </div>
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