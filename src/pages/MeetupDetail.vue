<script>
    import axios from 'axios';
    import moment from 'moment';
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
                if (typeof date !== 'string' || date.length < 10) {
                    return '';
                }

                const parsedDate = moment(date.slice(0, 10), 'DD/MM/YYYY', true);
                return parsedDate.isValid() ? parsedDate.format('dddd MMM DD, YYYY') : '';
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
            <div class="cover meeting-detail-page">
                <header class="meeting-detail-header">
                    <router-link :to="'/meetups'" class="meeting-back-button" aria-label="Back to meeting list">
                        <i class="bx bx-left-arrow-alt"></i>
                    </router-link>
                    <h1>Appointment Details</h1>
                    <i class="bx bx-info-circle meeting-info-icon" aria-hidden="true"></i>
                </header>

                <div v-if="event_data.event_poster" class="meeting-event-banner">
                    <img :src="event_data.event_poster" alt="Event poster">
                </div>

                <div class="meeting-detail-content">
                    <section class="meeting-detail-card meeting-summary-card">
                        <div class="meeting-summary-heading">
                            <h2>
                                {{ meeting_detail.exhibitor?.[0]?.company_name
                                    || meeting_detail.exhibitor?.[0]?.fullname
                                    || meeting_detail.meeting_title
                                    || 'Appointment' }}
                            </h2>
                            <span class="meeting-status"
                                :class="{
                                    'status-approved': meeting_detail.approval_status === 'Approve',
                                    'status-pending': meeting_detail.approval_status === 'Waiting for Approval',
                                    'status-cancelled': ['Canceled', 'Deleted', 'Declined'].includes(meeting_detail.approval_status),
                                }">
                                {{ meeting_detail.approval_status || meeting_detail.status }}
                            </span>
                        </div>
                        <div class="meeting-summary-item">
                            <i class="bx bx-calendar"></i>
                            <div>
                                <strong>{{ formatDate(meeting_detail.start_datetime) }}</strong>
                                <span>{{ formatTime(meeting_detail.start_datetime) }} - {{ formatTime(meeting_detail.end_datetime) }}</span>
                            </div>
                        </div>
                        <div class="meeting-summary-item">
                            <i class="bx bx-map"></i>
                            <div>
                                <strong>{{ meeting_detail.location_name || 'Location to be confirmed' }}</strong>
                                <span v-if="meeting_detail.exhibitor?.[0]?.space_name">
                                    Booth {{ meeting_detail.exhibitor[0].space_name }}
                                </span>
                            </div>
                        </div>
                    </section>

                    <section class="meeting-detail-card">
                        <h2>Meeting Agenda &amp; Purpose</h2>
                        <div v-if="meeting_detail.meeting_title" class="meeting-agenda-title">
                            {{ meeting_detail.meeting_title }}
                        </div>
                        <p v-if="meeting_detail.notes" class="meeting-detail-description">
                            {{ meeting_detail.notes }}
                        </p>
                        <div v-if="meeting_detail.interest?.length" class="meeting-interest-list">
                            <span v-for="interest in meeting_detail.interest" :key="interest.interest_options">
                                {{ interest.interest_options }}
                            </span>
                        </div>
                        <p v-if="!meeting_detail.notes && !meeting_detail.interest?.length"
                            class="meeting-detail-description">
                            No additional agenda or purpose was provided.
                        </p>
                    </section>

                    <section class="meeting-detail-card">
                        <h2>Product / Company</h2>
                        <div v-for="(meeting_with, index) in meeting_detail.exhibitor"
                            :key="`${meeting_with.fullname}-${index}`" class="meeting-contact">
                            <span class="meeting-contact-avatar">
                                <i class="bx bx-user"></i>
                            </span>
                            <div class="meeting-contact-copy">
                                <strong>{{ meeting_with.fullname || meeting_with.company_name }}</strong>
                                <span v-if="meeting_with.company_name && meeting_with.fullname">
                                    {{ meeting_with.company_name }}
                                </span>
                                <span v-if="meeting_with.products?.length">
                                    {{ meeting_with.products.map(product => product.product_name).join(', ') }}
                                </span>
                            </div>
                        </div>
                        <p v-if="!meeting_detail.exhibitor?.length" class="meeting-detail-description">
                            No company or participant details are available.
                        </p>
                    </section>

                    <section class="meeting-detail-card meeting-status-card">
                        <h2>Meeting Status</h2>
                        <div class="meeting-status-row">
                            <span>Meeting</span>
                            <strong>{{ meeting_detail.status }}</strong>
                        </div>
                        <div class="meeting-status-row">
                            <span>Approval</span>
                            <strong>{{ meeting_detail.approval_status }}</strong>
                        </div>
                    </section>

                    <div class="meeting-detail-actions"
                        v-if="meeting_detail.approval_status == 'Waiting for Approval' && meeting_detail.guest_level == 'A'">
                        <button class="meeting-detail-action approve-action"
                            @click="show_approval_modal(meeting_detail)" data-bs-toggle="modal"
                            data-bs-target="#approvalmeet_modal">
                            Approve Appointment
                        </button>
                    </div>
                    <div class="meeting-detail-actions"
                        v-else-if="meeting_detail.guest_level !== 'A' && meeting_detail.status !== 'CANCEL' && meeting_detail.approval_status !== 'Declined' && meeting_detail.approval_status !== 'Approve'">
                        <button class="meeting-detail-action cancel-action"
                            @click="cancel_meeting_modal(meeting_detail)">
                            Cancel Appointment
                        </button>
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

    .meeting-detail-page {
        min-height: 100vh;
        padding-bottom: 100px;
        background: #f0f2f6;
        color: #23344e;
    }

    .meeting-detail-header {
        position: relative;
        display: flex;
        min-height: 58px;
        align-items: center;
        justify-content: center;
        padding: 10px 48px;
        border-bottom: 1px solid #e8edf3;
        background: #fff;
    }

    .meeting-detail-header h1 {
        margin: 0;
        color: #202b3b;
        font-family: 'Helvetica-Bold';
        font-size: 15px;
    }

    .meeting-back-button,
    .meeting-info-icon {
        position: absolute;
        top: 50%;
        color: #405d83;
        font-size: 20px;
        transform: translateY(-50%);
    }

    .meeting-back-button {
        left: 16px;
        line-height: 1;
        text-decoration: none;
    }

    .meeting-info-icon {
        right: 16px;
    }

    .meeting-event-banner {
        width: 100%;
        overflow: hidden;
        background: #203b62;
    }

    .meeting-event-banner img {
        display: block;
        width: 100%;
        max-height: 230px;
        object-fit: cover;
    }

    .meeting-detail-content {
        display: grid;
        gap: 10px;
        padding: 14px 12px 20px;
    }

    .meeting-detail-card {
        padding: 15px 14px;
        border-radius: 13px;
        background: #fff;
        box-shadow: 0 2px 8px rgb(34 51 77 / 8%);
    }

    .meeting-detail-card h2 {
        margin: 0 0 12px;
        color: #29364a;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
    }

    .meeting-summary-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 9px;
        padding-bottom: 11px;
        border-bottom: 1px solid #edf0f4;
        margin-bottom: 10px;
    }

    .meeting-summary-heading h2 {
        margin: 0;
        font-size: 15px;
    }

    .meeting-summary-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        margin-top: 9px;
        color: #61728a;
    }

    .meeting-summary-item > i {
        margin-top: 1px;
        color: #7890ae;
        font-size: 15px;
    }

    .meeting-summary-item div,
    .meeting-contact-copy {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 3px;
    }

    .meeting-summary-item strong,
    .meeting-contact-copy strong {
        color: #37465b;
        font-family: 'Helvetica-Bold';
        font-size: 10px;
    }

    .meeting-summary-item span,
    .meeting-contact-copy span {
        color: #8491a4;
        font-size: 9px;
        line-height: 1.4;
    }

    .meeting-agenda-title {
        padding: 8px 10px;
        border-radius: 7px;
        background: #e9f1ff;
        color: #3478f6;
        font-family: 'Helvetica-Bold';
        font-size: 10px;
    }

    .meeting-detail-description {
        margin: 9px 0 0;
        color: #71819a;
        font-size: 10px;
        line-height: 1.55;
        white-space: pre-line;
    }

    .meeting-interest-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 9px;
    }

    .meeting-interest-list span {
        padding: 5px 8px;
        border-radius: 7px;
        background: #f1f5fb;
        color: #60728b;
        font-size: 9px;
    }

    .meeting-contact {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 0;
    }

    .meeting-contact + .meeting-contact {
        border-top: 1px solid #edf0f4;
    }

    .meeting-contact-avatar {
        display: grid;
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        place-items: center;
        border-radius: 50%;
        background: #edf3fa;
        color: #6984a6;
        font-size: 18px;
    }

    .meeting-contact-copy {
        flex: 1;
    }

    .meeting-status-row {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 0;
        color: #71819a;
        font-size: 10px;
    }

    .meeting-status-row + .meeting-status-row {
        border-top: 1px solid #edf0f4;
    }

    .meeting-status-row strong {
        color: #37465b;
        font-family: 'Helvetica-Bold';
        text-align: right;
    }

    .meeting-detail-actions {
        padding-top: 2px;
    }

    .meeting-detail-action {
        width: 100%;
        min-height: 44px;
        border: 1px solid #3478f6;
        border-radius: 10px;
        background: #fff;
        color: #3478f6;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
    }

    .meeting-detail-action.cancel-action {
        border-color: #bd1d28;
        background: #bd1d28;
        color: #fff;
    }

    .meeting-detail-action.approve-action {
        background: #3478f6;
        color: #fff;
    }
</style>