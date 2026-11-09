<template>
    <main class="cover bg-greycolor meetup-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <div class="cover">
                <div class="poster-undangan bg-greycolor">
                    <div v-if="event_data.event_poster" class="meeting-event-banner">
                        <img :src="event_data.event_poster" alt="Event poster">
                    </div>
                    <div class="header-filter text-center">
                        <!-- <a :href="'<?php echo $url?>/bizmatch/'+company_id+'/product-details/'+product_id"
                            class="closefilter" v-if="product_id">
                            <i class="bx bx-left-arrow-alt"></i>
                        </a> -->
                        <!-- <a :href="'<?php echo $url?>/bizmatch/products'" class="closefilter" v-else>
                            <i class="bx bx-left-arrow-alt"></i>
                        </a> -->
                        <img src="/src/assets/img/meetup-icon-active.svg" width="22" height="22" alt="Meetup">
                        Meet Up
                    </div>
                    <div class="notif-hosted"
                        v-if="visitor_data.hosted_guest_toggle == 'Y' && !event_data.eligible_hosted_guest">
                        <div class="row">
                            <div class="col-md-2 col-sm-2 col-2">
                                <i class='bx bx-info-circle'></i>
                            </div>
                            <div class="col-md-10 col-sm-10 col-10 padding-l-0">
                                Achieve {{ visitor_data.min_meeting_qty }} meeting with
                                exhibitor and you are eligible to request hosted Buyer.
                                <a class="seemore" data-bs-toggle="modal" data-bs-target="#infohosted_modal">See more
                                    details</a>
                            </div>
                        </div>
                    </div>
                    <div class="notif-hosted-actived"
                        v-if="visitor_data.hosted_guest_toggle == 'Y' && event_data.eligible_hosted_guest">
                        <div class="row">
                            <div class="col-md-2 col-sm-2 col-2">
                                <i class='bx bx-info-circle'></i>
                            </div>
                            <div class="col-md-10 col-sm-10 col-10 padding-l-0">
                                Congratulations! You completed achievement for
                                {{ visitor_data.min_meeting_qty }} meeting approved status with exhibitor and you are
                                eligible
                                to request hosted Buyer.
                                <a class="seemore" data-bs-toggle="modal" data-bs-target="#infohosted_modal">See more
                                    details</a>
                            </div>
                        </div>
                    </div>
                    <br>
                </div>
                <div class="content-limit">
                    <div class="wrap-content bg-greycolor disable-absolute">
                        <div class="container">
                            <div class="welcome-wrap2">
                                <div class="product-style text-left">
                                    <div class="row">
                                        <div class="col-md-6 col-sm-6 col-6">
                                            <h4 class="pt-10"><b>Meet Up List</b></h4>
                                        </div>
                                        <div class="col-md-6 col-sm-6 col-6 text-right"
                                            v-if="visitor_data.hosted_guest_toggle == 'Y'">
                                            <button class="btn btn-success radius11"
                                                v-if="event_data.eligible_hosted_guest && event_data.hosted_approval_status == 'Waiting for Approval' || event_data.eligible_hosted_guest && event_data.hosted_approval_status == null"
                                                @click="getrequesthosted()" data-bs-toggle="modal"
                                                data-bs-target="#requesthosted_modal">
                                                Request Hosted
                                            </button>
                                            <button class="navy-btn"
                                                v-if="event_data.eligible_hosted_guest && event_data.hosted_approval_status == 'Approve' || event_data.hosted_approval_status == 'Declined'"
                                                @click="getrequesthosted()" data-bs-toggle="modal"
                                                data-bs-target="#requesthosted_modal">
                                                View Request
                                            </button>
                                            <button class="btn disable-btn" v-if="!event_data.eligible_hosted_guest">
                                                Request Hosted
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <br>

                                <div v-if="event_data.no_records > 0" class="meeting-list">
                                    <article v-for="meeting in event_data.meetings" :key="meeting.meeting_id"
                                        class="meetup-wrap meeting-card"
                                        :class="{
                                            'meeting-card-approved': meeting.approval_status === 'Approve',
                                            'meeting-card-pending': meeting.approval_status === 'Waiting for Approval',
                                            'meeting-card-cancelled': ['Canceled', 'Deleted', 'Declined'].includes(meeting.approval_status),
                                        }">
                                        <div class="meeting-card-main" role="button" tabindex="0"
                                            @click="goto_meeting(meeting.meeting_id)"
                                            @keydown.enter="goto_meeting(meeting.meeting_id)">
                                            <div class="meeting-card-heading">
                                                <h3>
                                                    {{ meeting.exhibitor?.[0]?.company_name
                                                        || meeting.exhibitor?.[0]?.fullname
                                                        || meeting.meeting_title
                                                        || 'Meeting' }}
                                                </h3>
                                                <span class="meeting-status"
                                                    :class="{
                                                        'status-approved': meeting.approval_status === 'Approve',
                                                        'status-pending': meeting.approval_status === 'Waiting for Approval',
                                                        'status-cancelled': ['Canceled', 'Deleted', 'Declined'].includes(meeting.approval_status),
                                                    }">
                                                    {{ meeting.approval_status || 'Upcoming' }}
                                                </span>
                                            </div>
                                            <p class="meeting-card-time">
                                                <i class="bx bx-calendar"></i>
                                                {{ formatDate(meeting.start_datetime) }}
                                                <span>· {{ formatTime(meeting.start_datetime) }} - {{ formatTime(meeting.end_datetime) }}</span>
                                            </p>
                                            <p v-if="meeting.location_name" class="meeting-card-location">
                                                <i class="bx bx-map"></i> {{ meeting.location_name }}
                                            </p>
                                            <p v-if="meeting.meeting_title" class="meeting-card-agenda">
                                                {{ meeting.meeting_title }}
                                            </p>
                                            <p v-else-if="meeting.exhibitor?.[0]?.space_name" class="meeting-card-agenda">
                                                Booth {{ meeting.exhibitor[0].space_name }}
                                            </p>
                                        </div>
                                        <div class="meeting-card-actions"
                                            v-if="meeting.approval_status == 'Waiting for Approval' && meeting.guest_level == 'A'">
                                            <button class="meeting-action-button"
                                                @click="show_approval_modal(meeting)" data-bs-toggle="modal"
                                                data-bs-target="#approvalmeet_modal">
                                                Approve
                                            </button>
                                        </div>
                                        <div class="meeting-card-actions"
                                            v-else-if="meeting.guest_level !== 'A' && meeting.status !== 'CANCEL' && meeting.approval_status !== 'Declined' && meeting.approval_status !== 'Approve'">
                                            <button class="meeting-action-button cancel-action"
                                                @click="cancel_meeting_modal(meeting)">
                                                Cancel
                                            </button>
                                        </div>
                                    </article>
                                </div>
                                <div v-else class="meeting-empty-state">
                                    <img src="/src/assets/img/nomeet.svg" alt="">
                                    <h3>No Activity Yet</h3>
                                    <p>Appointment activity will appear here<br>once you add an appointment.</p>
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

            <!-- Modal Request Hosted -->
            <div class="modal fade" id="requesthosted_modal" role="dialog" aria-hidden="true" data-bs-keyboard="false"
                data-bs-backdrop="static">
                <div class="modal-dialog margin-12rem">
                    <div class="modal-content">
                        <div class="modal-body">
                            <h4 class="text-center titleblue">Request Hosted</h4>
                            <p class="text-center deschosted" v-if="!hostedguest_data.url_file">To proceed with your
                                request, please attach the {{visitor_data.var1_name}} required file. Once uploaded, you can submit your request.</p>
                            <p class="text-center deschosted" v-else>Your file has been attached, you can see the
                                request status at the bottom of the page.</p>
                            <div class="fileupload text-center" v-if="!hostedguest_data.url_file">
                                <img src="/src/assets/img/bizmatch/noimage.svg" width="44" height="37" alt="no image">
                                <p>File max 1000 Kb (1mb)</p>
                                <button class="navy-btn" @click="preview_upload()">
                                    Choose File
                                </button>
                                <input id="upload_file" class="upload-img img" type="file"
                                    accept="image/JPEG, image/jpg" name="upload_file" @change="upload_file()" />
                            </div>
                            <div class="uploaded" v-if="hostedguest_data.url_file">
                                <h4 class="titleblue">Uploaded Files</h4>
                                <div class="row">
                                    <div class="col-md-3 col-sm-3 col-2">
                                        <img src="/src/assets/img/bizmatch/noimage.svg" width="44" height="37"
                                            alt="image">
                                    </div>
                                    <div class="col-md-5 col-sm-5 col-6">
                                        <p class="filename">{{ getfilename(hostedguest_data.url_file) }}</p>
                                        <p class="completed">Completed</p>
                                    </div>
                                    <div class="col-md-4 col-sm-4 col-4" data-fancybox>
                                        <a class="viewbtn" :href="hostedguest_data.url_file" data-fancybox>View File</a>
                                    </div>
                                </div>

                                <button class="greybtn margin-50" @click="remove_file()"
                                    v-if="hostedguest_data.approval_status !== 'Approve' && hostedguest_data.approval_status !== 'Declined'">
                                    Choose another file
                                </button>

                                <div class="margin-50"
                                    v-if="hostedguest_data.approval_status == 'Approve' || hostedguest_data.approval_status == 'Declined'">
                                </div>

                                <p class="statusreq" v-if="hostedguest_data.approval_status">
                                    Request status :
                                    <span :class="statusClass"><b>{{ hostedguest_data.approval_status }}</b></span>
                                </p>
                            </div>
                            <p class="text-center deschosted font-10" v-if="!hostedguest_data.url_file">Request bottom
                                enable after you attach the file</p>

                            <div class="modal-btn text-center">
                                <a class="cancelbtn" data-bs-dismiss="modal" aria-label="Close">Close</a>
                                <button class="greybtn" v-if="!hostedguest_data.url_file">
                                    Send Request
                                </button>
                                <button class="navy-btn" @click="send_request()"
                                    v-if="hostedguest_data.url_file && !hostedguest_data.approval_status">
                                    <span v-if="LoadingButton">
                                        <span class="loader loading-quarter"></span>
                                        Loading...
                                    </span>
                                    <span v-else>
                                        Send Request
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal Info Request Hosted -->
            <div class="modal fade" id="infohosted_modal" role="dialog" aria-hidden="true" data-bs-keyboard="false"
                data-bs-backdrop="static">
                <div class="modal-dialog margin-12rem">
                    <div class="modal-content">
                        <div class="modal-body">
                            <h4 class="text-center titleblue">Details Info</h4>
                            <p class="text-center deschosted" v-html="event_data.hosted_guest_brief"></p>

                            <div class="modal-btn text-center">
                                <a class="cancelbtn" data-bs-dismiss="modal" aria-label="Close">Close</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </main>
</template>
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
    import imageCompression from "browser-image-compression";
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
                form_getmeeting: {
                    guests_token: '',
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_meeting: {
                    guests_token: '',
                    meeting_id: '',
                    guests_id: '',
                    member_guests_id: '',
                },
                event_data: [],
                meeting_selected: [],
                global_url: this.$globalURL,
                LoadingButton: false,
                isLoadingAnimation: false,
                route_name: this.$route.name,
                unread_chat: '',
                unread_notif: '',
                unread_meeting: '',
                hostedguest_data: [],
                compressedFile: null,
                fileSizeDiff: null,
            }
        },
        mounted() {
            this.form_getmeeting.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        computed: {
            statusClass() {
                return {
                    'pe-status': this.hostedguest_data.approval_status === 'Waiting for Approval',
                    'ap-status': this.hostedguest_data.approval_status === 'Approve',
                    're-status': this.hostedguest_data.approval_status === 'Declined',
                };
            },
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getMeetinglist()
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
            getMeetinglist() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/meetinglist",
                        method: "POST",
                        data: this.form_getmeeting
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Meeting List - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "meetinglist");

                        if (res.data.status == 200) {
                            // if (this.visitor_data.hosted_guest_toggle == 'Y') {
                            //     this.getrequesthosted()
                            // }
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
                const oldDateTime = date
                return moment(date).format("dddd MMM DD, YYYY");
            },
            formatTime2(hours) {
                const oldDateTime = hours
                return moment(hours).format("hh:mm A");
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
                            this.form_meeting.meeting_id = meeting.meeting_id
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
                                        this.getMeetinglist()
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
                this.form_meeting.meeting_id = meeting.meeting_id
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
                            this.getMeetinglist()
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
                            this.form_meeting.meeting_id = meeting.meeting_id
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
                                        this.getMeetinglist()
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
            goto_meeting(meeting_id) {
                this.$router.push("/meetupdetail/" + meeting_id);
            },

            getrequesthosted() {
                this.LoadingAnimation = true
                const formData = new FormData()
                formData.append('guests_token', this.getCookie('guests_token'))
                formData.append('which_variable', 'var1')

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/hostedguest/getvar",
                        method: "POST",
                        data: formData
                    })
                    .then(res => {
                        this.LoadingAnimation = false
                        if (res.data.status == 200) {
                            this.hostedguest_data = res.data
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
            preview_upload() {
                $('#upload_file').trigger('click');
            },
            async upload_file(event) {
                this.LoadingAnimation = true
                var file_upload = document.querySelector('#upload_file');
                const file = file_upload.files[0];
                if (!file) {
                    console.error("No file selected");
                    return;
                }

                try {
                    // Compression options
                    const options = {
                        maxSizeMB: 1, // Maximum file size in MB
                        maxWidthOrHeight: 1920, // Resize the image to fit within these dimensions
                        useWebWorker: true, // Use a Web Worker for faster processing
                    };

                    // Compress the image
                    const compressed = await imageCompression(file, options);

                    // Show file size reduction
                    const originalSize = file.size / 1024; // KB
                    const compressedSize = compressed.size / 1024; // KB
                    this.fileSizeDiff = Math.round(((originalSize - compressedSize) / originalSize) * 100);

                    // Assign the compressed file
                    this.compressedFile = compressed;
                    // console.log("Compressed file:", compressed);
                    this.actionUpload()
                } catch (error) {
                    console.error("Error compressing image:", error);
                }
                // var file_upload = document.querySelector('#upload_file');

                // // Upload background image 
                
            },

            actionUpload() {
                if (this.compressedFile) {
                    // if (file_upload.files[0].size > 1000000) {
                    //     var fname = file_upload.files[0].name;
                    //     var fsize = file_upload.files[0].size;
                    //     Swal.fire({
                    //             title: "Warning",
                    //             html: "Make sure file sizes, maximum allowed @ file is 1MB!",
                    //             icon: "warning",
                    //         })
                    //         .then((value) => {});
                    // } else {
                        this.LoadingAnimation = true
                        var form_data = new FormData();
                        form_data.append('guests_token', this.getCookie('guests_token'));
                        form_data.append('which_variable', 'var1');
                        form_data.append('filename', this.compressedFile);

                        axios({
                            url: this.apiUrl + "/v1/bizmatch/visitor/hostedguest/uploadblob",
                            method: "POST",
                            data: form_data
                        }).then((res) => {
                            this.LoadingAnimation = false
                            if (res.data.status == 200) {
                                this.getrequesthosted();
                                Swal.fire({
                                        title: "Success",
                                        html: res.data.msg,
                                        icon: "success",
                                    })
                                    .then((value) => {});
                            } else {
                                Swal.fire({
                                        title: "Warning",
                                        html: res.data.msg,
                                        icon: "warning",
                                    })
                                    .then((value) => {});
                            }
                        })
                    // }
                }
            },

            getfilename(urlfile) {
                let filename = '';
                try {
                    filename = new URL(urlfile).pathname.split('/').pop();
                    return filename
                } catch (e) {
                    console.error(e);
                }
            },

            remove_file() {
                this.hostedguest_data.url_file = ''
            },

            send_request() {
                this.LoadingAnimation = true
                var form_data = new FormData();
                form_data.append('guests_token', this.getCookie('guests_token'));
                form_data.append('approval_status', 'PE');

                axios({
                    url: this.apiUrl + "/v1/bizmatch/visitor/hostedguest/sendrequest",
                    method: "POST",
                    data: form_data
                }).then((res) => {
                    this.LoadingAnimation = false
                    if (res.data.status == 200) {
                        this.getrequesthosted();
                        Swal.fire({
                                title: "Success",
                                html: res.data.msg,
                                icon: "success",
                            })
                            .then((value) => {});
                    } else {
                        Swal.fire({
                                title: "Warning",
                                html: res.data.msg,
                                icon: "warning",
                            })
                            .then((value) => {});
                    }
                })
            }

        }
    }
</script>
<style scoped>
    .radius11 {
        border-radius: 11pt;
        padding: 6px 15px;
    }

    .pt-10 {
        padding-top: 10px;
    }

    .titleblue {
        font-family: 'Helvetica-Bold';
        font-size: 16pt;
        color: #356883;
    }

    .deschosted {
        margin: 30px 0px;
        color: #386C87;
        font-size: 12pt;
    }

    .font-10 {
        font-size: 10px;
        font-style: italic;
    }

    .fileupload {
        background: #F5F8FA;
        border: 1px dashed #ACACAC;
        border-radius: 16px;
        padding: 30px;
    }

    .fileupload p {
        font-size: 8px;
        color: #CCCCCC;
        margin: 13px;
    }

    .upload-img {
        display: none;
    }

    .cancelbtn {
        display: inline-block;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
        background: #FFFFFF;
        color: #356883;
        border: 1px solid #356883;
        width: 130px;
        padding: 6pt 21pt;
        border-radius: 11pt;
        box-shadow: 0 0 6px 0 rgb(0 0 0 / 50%);
        margin: 15px 5px;
        text-decoration: none;
    }

    .navy-btn {
        display: inline-block;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
        background: #356883;
        border: 1px solid #356883;
        color: #FFFFFF;
        padding: 6pt 21pt;
        border-radius: 11pt;
        box-shadow: 0 0 6px 0 rgb(0 0 0 / 50%);
    }

    .greybtn {
        display: inline-block;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
        background: #CBCBCB;
        border: 1px solid #CBCBCB;
        color: #FFFFFF;
        padding: 6pt 21pt;
        border-radius: 11pt;
        box-shadow: 0 0 6px 0 rgb(0 0 0 / 50%);
    }

    .viewbtn {
        display: inline-block;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
        background: #FFFFFF;
        color: #356883;
        border: 1px solid #356883;
        padding: 6pt 10pt;
        border-radius: 11pt;
        text-decoration: none;
    }

    .disable-btn {
        border-radius: 12px;
        padding: 6px 20px;
        background: #CBCBCB;
        color: #FFFFFF;
        box-shadow: 0 0 6px 0 rgb(0 0 0 / 50%);
    }

    .notif-hosted {
        background: #DEDEDE;
        color: #494949;
        font-style: italic;
        padding: 20px;
    }

    .notif-hosted i {
        font-size: 30px;
        margin-right: 10px;
        vertical-align: middle;
    }

    .notif-hosted-actived {
        background: #DFEFE5;
        color: #494949;
        font-style: italic;
        padding: 20px;
    }

    .notif-hosted-actived i {
        font-size: 30px;
        margin-right: 10px;
        vertical-align: middle;
    }

    .uploaded {
        margin-bottom: 50px;
    }

    .filename {
        color: #356883;
        font-size: 12px;
        margin-bottom: 5px;
    }

    .completed {
        color: #356883;
        font-size: 10px;
        margin-bottom: 0;
    }

    .statusreq {
        color: #356883;
        font-size: 12pt;
        margin-bottom: 5px;
    }

    .pe-status {
        color: #BFB924;
    }

    .ap-status {
        color: #24BF5A;
    }

    .re-status {
        color: #BF2448;
    }

    .margin-50 {
        margin-top: 50px;
        margin-bottom: 50px;
    }

    .seemore {
        color: rgb(3, 104, 247);
        text-decoration: underline;
        cursor: pointer;
    }

    .meetup-page {
        min-height: 100vh;
        background: #f0f2f6;
        color: #23344e;
    }

    .meetup-page .poster-undangan {
        background: #fff;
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

    .meetup-page .header-filter {
        min-height: 48px;
        padding: 14px 18px;
        border-bottom: 1px solid #e8edf3;
        background: #fff;
        color: #23344e;
        font-family: 'Helvetica-Bold';
        font-size: 15px;
        text-align: left !important;
    }

    .meetup-page .header-filter img {
        display: none;
    }

    .meetup-page .notif-hosted,
    .meetup-page .notif-hosted-actived {
        margin: 12px 14px 0;
        border-radius: 12px;
        font-size: 12px;
    }

    .meetup-page .content-limit {
        background: #f0f2f6;
    }

    .meetup-page .welcome-wrap2 {
        padding: 17px 0 105px;
    }

    .meetup-page .product-style {
        margin: 0;
    }

    .meetup-page .product-style h4 {
        margin: 0;
        color: #23344e;
        font-family: 'Helvetica-Bold';
        font-size: 17px;
    }

    .meetup-page .product-style .row {
        align-items: center;
    }

    .meetup-page .product-style .text-right {
        display: flex;
        justify-content: flex-end;
    }

    .meetup-page .product-style button {
        border-radius: 9px;
        box-shadow: none;
        font-size: 11px;
    }

    .meeting-list {
        display: grid;
        gap: 10px;
        margin-top: 12px;
    }

    .meetup-page .meetup-wrap.meeting-card {
        margin: 0;
        padding: 14px 13px;
        border: 0;
        border-left: 3px solid #3478f6;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 2px 8px rgb(34 51 77 / 8%);
    }

    .meetup-page .meeting-card-approved {
        border-left-color: #319d56 !important;
    }

    .meetup-page .meeting-card-pending {
        border-left-color: #f5a623 !important;
    }

    .meetup-page .meeting-card-cancelled {
        border-left-color: #d14343 !important;
    }

    .meeting-card-main {
        cursor: pointer;
        outline-offset: 3px;
    }

    .meeting-card-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
    }

    .meeting-card-heading h3 {
        margin: 0;
        color: #26364e;
        font-family: 'Helvetica-Bold';
        font-size: 13px;
        line-height: 1.4;
    }

    .meeting-status {
        flex: 0 0 auto;
        padding: 4px 8px;
        border-radius: 20px;
        background: #e9f1ff;
        color: #3478f6;
        font-family: 'Helvetica-Bold';
        font-size: 9px;
        line-height: 1.2;
    }

    .meeting-status.status-approved {
        background: #e8f4e9;
        color: #39874b;
    }

    .meeting-status.status-pending {
        background: #fff1dc;
        color: #cc8118;
    }

    .meeting-status.status-cancelled {
        background: #fde9e9;
        color: #bc3434;
    }

    .meeting-card-time,
    .meeting-card-location {
        display: flex;
        align-items: center;
        gap: 5px;
        margin: 8px 0 0;
        color: #71819a;
        font-size: 10px;
        line-height: 1.45;
    }

    .meeting-card-time i,
    .meeting-card-location i {
        color: #8a9bb2;
        font-size: 13px;
    }

    .meeting-card-agenda {
        margin: 8px 0 0;
        color: #3e4e63;
        font-size: 10px;
        line-height: 1.45;
    }

    .meeting-card-actions {
        display: flex;
        justify-content: flex-end;
        margin-top: 10px;
    }

    .meeting-action-button {
        min-width: 90px;
        padding: 7px 12px;
        border: 1px solid #3478f6;
        border-radius: 8px;
        background: #fff;
        color: #3478f6;
        font-family: 'Helvetica-Bold';
        font-size: 11px;
    }

    .meeting-action-button.cancel-action {
        border-color: #c51d2a;
        background: #c51d2a;
        color: #fff;
    }

    .meeting-empty-state {
        display: flex;
        min-height: 330px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 30px 16px;
        text-align: center;
    }

    .meeting-empty-state img {
        width: 105px;
        height: 105px;
        margin-bottom: 15px;
    }

    .meeting-empty-state h3 {
        margin: 0 0 5px;
        color: #29364a;
        font-family: 'Helvetica-Bold';
        font-size: 14px;
    }

    .meeting-empty-state p {
        margin: 0;
        color: #7b8797;
        font-size: 10px;
        line-height: 1.5;
    }
</style>