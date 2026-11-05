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
        name: 'MeetupDetail',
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
                form_getmeeting: {
                    guests_token: '',
                    meeting_id: this.$route.params.meetupid,
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_meeting: {
                    guests_token: '',
                    meeting_id: '',
                    guests_id: '',
                    member_guests_id: '',
                },
                event_data: [],
                meeting_detail: [],
                meeting_selected: [],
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
            this.form_getmeeting.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getMeetingDetail()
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
            getMeetingDetail() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/meetingdetails",
                        method: "POST",
                        data: this.form_getmeeting
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Meeting List - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "meetingdetails");

                        if (res.data.status == 200) {
                            this.event_data = res.data
                            this.meeting_detail = this.event_data.meetings
                            if (this.meeting_detail == false) {
                                this.isLoadingAnimation = false
                                this.$router.push("/meetups");
                                Swal.fire({
                                        title: "Warning",
                                        icon: "warning",
                                        html: "No meetup found",
                                    })
                                    .then((value) => {});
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
                    })
            },

            setTitle(title_page) {
                document.title = `${title_page}`
            },

            formatDate(date) {
                const oldDateTime = date
                const tgl = oldDateTime.slice(0, 2);
                const bln = oldDateTime.slice(3, 5);
                const thn = oldDateTime.slice(6, 10);
                const validOldDate = `${bln}/${tgl}/${thn}`
                return moment(validOldDate).format("dddd MMM DD, YYYY");
            },
            formatTime(hours) {
                const oldDateTime = hours
                return oldDateTime.slice(10, 19);
            },
            formatDate2(date) {
                // console.log(date)	
                var oldDateTime = date
                return moment(oldDateTime).format("MMMM Do YYYY");
            },
            formatTime2(hours) {
                var oldDateTime = hours
                return moment(oldDateTime).format("hh:mm A");
            },
            cancel_meeting_modal(meeting) {
                Swal.fire({
                        title: "Cancel Meeting",
                        text: "Are you sure want to cancel " + meeting.meeting_title + "?",
                        icon: "warning",
                        showConfirmButton: true,
                        showCancelButton: true,
                        cancelButtonText: "Cancel",
                        confirmButtonText: "OK",
                    })
                    .then((result) => {
                        if (result.isConfirmed) {
                            this.isLoadingAnimation = true

                            this.form_meeting.guests_token = this.getCookie('guests_token')
                            this.form_meeting.meeting_id = meeting.id
                            this.form_meeting.guests_id = this.visitor_data.guests_id
                            this.form_meeting.member_guests_id = this.visitor_data.member_id

                            axios({
                                    url: this.apiUrl + "/v1/bizmatch/visitor/meetingcancel",
                                    method: "POST",
                                    data: this.form_meeting
                                })
                                .then(res => {
                                    this.isLoadingAnimation = false

                                    if (res.data.status == 200) {
                                        this.getMeetingDetail()
                                        Swal.fire({
                                                title: "Success",
                                                text: res.data.msg,
                                                icon: "success",
                                            })
                                            .then((value) => {});
                                    } else {
                                        Swal.fire({
                                                title: "Warning",
                                                icon: "warning",
                                                text: res.data.msg,
                                            })
                                            .then((value) => {});
                                    }
                                })
                        }
                    });
            },
            show_approval_modal(meeting) {
                this.meeting_selected = meeting
            },
            approval_meeting(meeting) {
                this.LoadingAnimation = true

                this.form_meeting.guests_token = this.getCookie('guests_token')
                this.form_meeting.meeting_id = meeting.id
                this.form_meeting.guests_id = this.visitor_data.guests_id
                this.form_meeting.member_guests_id = this.visitor_data.member_id

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/meetingconfirm",
                        method: "POST",
                        data: this.form_meeting
                    })
                    .then(res => {
                        this.LoadingAnimation = false
                        if (res.data.status == 200) {
                            location.reload()
                            Swal.fire({
                                    title: "Success",
                                    text: res.data.msg,
                                    icon: "success",
                                })
                                .then((value) => {});
                        } else {
                            Swal.fire({
                                    title: "Warning",
                                    icon: "warning",
                                    text: res.data.msg,
                                })
                                .then((value) => {});
                        }
                    })
            },
            decline_meeting(meeting) {
                Swal.fire({
                        title: "Decline Meeting",
                        text: "Are you sure want to decline " + meeting.meeting_title + "?",
                        icon: "warning",
                        showConfirmButton: true,
                        showCancelButton: true,
                        cancelButtonText: "Cancel",
                        confirmButtonText: "OK",
                    })
                    .then((result) => {
                        if (result.isConfirmed) {
                            this.isLoadingAnimation = true

                            this.form_meeting.guests_token = this.getCookie('guests_token')
                            this.form_meeting.meeting_id = meeting.id
                            this.form_meeting.guests_id = this.visitor_data.guests_id
                            this.form_meeting.member_guests_id = this.visitor_data.member_id

                            axios({
                                    url: this.apiUrl + "/v1/bizmatch/visitor/meetingdecline",
                                    method: "POST",
                                    data: this.form_meeting
                                })
                                .then(res => {
                                    this.isLoadingAnimation = false

                                    if (res.data.status == 200) {
                                        location.reload()
                                        Swal.fire({
                                                title: "Success",
                                                text: res.data.msg,
                                                icon: "success",
                                            })
                                            .then((value) => {});
                                    } else {
                                        Swal.fire({
                                                title: "Warning",
                                                icon: "warning",
                                                text: res.data.msg,
                                            })
                                            .then((value) => {});
                                    }
                                })
                        }
                    });
            },
        }
    }
</script>
<template>
    <main class="cover bg-greycolor">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page" v-if="event_data.status == 200 && meeting_detail !== false">
            <div class="cover">
                <div class="poster-undangan bg-greycolor">
                    <div class="header-filter text-center">
                        <router-link :to="'/meetups'" class="closefilter">
                            <i class="bx bx-left-arrow-alt"></i>
                        </router-link>
                        <img src="/src/assets/img/meetup-icon-active.svg" width="22" height="22" alt="Meetup">
                        Details
                    </div>
                    <br>
                </div>

                <div class="content-limit bg-greycolor">
                    <div class="wrap-content bg-greycolor disable-absolute">
                        <div class="box-wrap">
                            <div class="event-title">
                                <div class="container">
                                    <!-- <h4 class="title">Meeting Title</h4> -->
                                    <p class="content">
                                        <!-- <b>{{meeting_detail.meeting_title}}</b> -->

                                        <span class="bullets"
                                            v-if="meeting_detail.approval_status == 'Approve' && meeting_detail.status == 'OPEN'"></span>
                                        <span class="bullets pending"
                                            v-if="meeting_detail.approval_status == 'Waiting for Approval'"></span>
                                        <span class="bullets cancel"
                                            v-if="meeting_detail.approval_status == 'Canceled' || meeting_detail.approval_status == 'Declined'"></span>
                                    </p>
                                    <h4 class="title">Meeting Status</h4>
                                    <p class="content">
                                        {{meeting_detail.status}}
                                    </p>
                                    <h4 class="title">Date</h4>
                                    <p class="content">
                                        {{formatDate(meeting_detail.start_datetime)}}
                                    </p>
                                    <h4 class="title">Time</h4>
                                    <p class="content">
                                        {{formatTime(meeting_detail.start_datetime)}} -
                                        {{formatTime(meeting_detail.end_datetime)}}
                                    </p>
                                    <h4 class="title">Location Name</h4>
                                    <p class="content">
                                        {{meeting_detail.location_name}}
                                    </p>
                                    <h4 class="title">Notes</h4>
                                    <p class="content">
                                        {{meeting_detail.notes}}
                                    </p>
                                    <h4 class="title">With</h4>
                                    <p class="content">
                                        <span style="color:black;" v-for="(meeting_with, index) in meeting_detail.exhibitor">
                                            {{meeting_with.fullname}} 
                                            <span style="color:black;" v-if="meeting_with.company_name != ''">({{meeting_with.company_name}})</span>
                                        </span>
                                    </p>
                                    <h4 class="title">Booth</h4>
                                    <p class="content">
                                        <span style="color:black;" v-for="(meeting_with, index) in meeting_detail.exhibitor">
                                            {{meeting_with.space_name}} 
                                        </span>
                                    </p>
                                    <h4 class="title">Approval Status</h4>
                                    <p class="content">
                                        {{meeting_detail.approval_status}}
                                    </p>
                                    <h4 class="title">Specific Interest</h4>
                                    <div class="content">
                                        <ul class="ilist">
                                            <li v-for="interest in meeting_detail.interest">{{interest.interest_options}}</li>
                                        </ul>
                                    </div>
                                    <p>&nbsp;</p>

                                    <div class="modal-btn text-center"
                                        v-if="meeting_detail.approval_status == 'Waiting for Approval' && meeting_detail.guest_level == 'A'">
                                        <button class="btn btn-success btn-radius11"
                                            @click="show_approval_modal(meeting_detail)" data-bs-toggle="modal"
                                            data-bs-target="#approvalmeet_modal">
                                            Approve
                                        </button>
                                    </div>
                                    <div class="modal-btn text-center"
                                        v-if="meeting_detail.guest_level !== 'A' && meeting_detail.status !== 'CANCEL' && meeting_detail.approval_status !== 'Declined' && meeting_detail.approval_status !== 'Approve'">
                                        <button class="btn cancel" @click="cancel_meeting_modal(meeting_detail)">
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_meeting="unread_meeting"
                :unread_notif="unread_notif" :route_name="route_name" />

            <!-- Modal Approval Meeting -->
            <div class="modal fade" id="approvalmeet_modal" role="dialog">
                <div class="modal-dialog margin-12rem">
                    <div class="modal-content">
                        <div class="modal-header modal-header-custom">
                            <div class="header-filter text-center">
                                <img src="/src/assets/img/meetup-icon-active.svg" width="22" height="22" alt="Meetup">
                                Approval Meeting
                            </div>
                        </div>
                        <div class="modal-body">
                            <p>&nbsp;</p>
                            <h4 class="text-center">Are you sure want to approve {{meeting_selected.meeting_title}}?
                            </h4>
                            <p>&nbsp;</p>
                            <div class="modal-btn text-center">
                                <a class="cancel" @click="decline_meeting(meeting_selected)">Decline</a>
                                <button class="submit" @click="approval_meeting(meeting_selected)">
                                    <span v-if="LoadingButton">
                                        <span class="loader loading-quarter"></span>
                                        Loading...
                                    </span>
                                    <span v-else>
                                        Approve
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>
<style scoped>
    .ilist {
        padding-left: 15px;
    }
</style>