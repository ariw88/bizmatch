<script>
    import axios from 'axios';
    import Swal from 'sweetalert2';
    import LoadingAnimation from '../components/LoadingAnimation.vue';
    import MainMenu from '../components/MainMenu.vue';

    export default {
        name: 'HomeDashboard',
        components: {
            LoadingAnimation,
            MainMenu,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing') || 'https://apilabcorp.undangin.com',
                visitorData: JSON.parse(localStorage.getItem('visitor_data') || 'null'),
                guestsToken: this.getCookie('guests_token'),
                eventData: {},
                meetingData: {},
                searchQuery: '',
                isLoading: false,
                moreMenuOpen: false,
                unreadChat: 0,
                unreadNotification: 0,
                unreadMeeting: 0,
                meetingLoadError: false,
                activeAppointmentIndex: 0,
                formProductList: {
                    guests_token: this.getCookie('guests_token'),
                    device_id: localStorage.getItem('device_id'),
                    apps_type: 'web',
                    search: '',
                    min_investment: 0,
                    max_investment: 0,
                    prev_action: localStorage.getItem('prev_action'),
                },
                formMeetingList: {
                    guests_token: this.getCookie('guests_token'),
                    apps_type: 'web',
                    prev_action: localStorage.getItem('prev_action'),
                },
            }
        },
        computed: {
            recommendedProducts() {
                const products = this.eventData.products || [];
                const query = this.searchQuery.trim().toLowerCase();
                const filteredProducts = query
                    ? products.filter(product =>
                        `${product.company_name || ''} ${product.product_name || ''}`.toLowerCase().includes(query))
                    : products;

                const seenCompanies = new Set();
                const uniqueCompanyProducts = filteredProducts.filter(product => {
                    const companyKey = product.company_id ?? product.company_name;
                    if (seenCompanies.has(companyKey)) return false;
                    seenCompanies.add(companyKey);
                    return true;
                });

                return uniqueCompanyProducts.slice(0, 8);
            },
            hasMeetings() {
                return Array.isArray(this.meetingData.meetings)
                    && this.meetingData.meetings.length > 0;
            },
            displayedMeetings() {
                return Array.isArray(this.meetingData.meetings)
                    ? this.meetingData.meetings.slice(0, 5)
                    : [];
            },
        },
        mounted() {
            if (!this.guestsToken) {
                this.$router.replace('/login');
                return;
            }

            this.loadDashboard();
            this.loadMeetings();
        },
        methods: {
            getCookie(name) {
                const cookie = document.cookie.split('; ').find(item => item.startsWith(`${name}=`));
                return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
            },
            createCookie(name, value, days) {
                const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
                document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
            },
            loadDashboard() {
                this.isLoading = true;
                axios({
                    url: `${this.apiUrl}/v1/bizmatch/visitor/productlist`,
                    headers: { 'Content-Type': 'text/plain' },
                    method: 'POST',
                    data: this.formProductList,
                })
                    .then(response => {
                        this.eventData = response.data;
                        if (response.data.status !== 200) {
                            // Swal.fire({
                            //     title: this.$t("Warning"),
                            //     icon: 'warning',
                            //     html: response.data.msg,
                            // });
                            return;
                        }

                        this.unreadChat = response.data.unread_chat || 0;
                        this.unreadNotification = response.data.unread_notif || 0;
                        this.unreadMeeting = response.data.unread_meeting || 0;
                        localStorage.setItem('prev_action', 'productlist');
                    })
                    .catch(error => {
                        console.error('Unable to load the home dashboard.', error);
                        Swal.fire({
                            title: this.$t("Unable to load dashboard"),
                            icon: 'error',
                            text: this.$t("Please check your connection and try again."),
                        });
                    })
                    .finally(() => {
                        this.isLoading = false;
                    });
            },
            loadMeetings() {
                this.formMeetingList.guests_token = this.getCookie('guests_token');
                this.formMeetingList.prev_action = localStorage.getItem('prev_action');
                axios({
                    url: this.apiUrl + "/v1/bizmatch/visitor/meetinglist",
                    headers: { "Content-Type": "text/plain" },
                    method: 'POST',
                    data: this.formMeetingList,
                })
                    .then(response => {
                        if (Number(response.data.status) === 200) {
                            this.meetingData = response.data;
                            this.activeAppointmentIndex = 0;
                            this.meetingLoadError = false;
                            this.unreadChat = response.data.unread_chat || this.unreadChat;
                            this.unreadNotification = response.data.unread_notif || this.unreadNotification;
                            this.unreadMeeting = response.data.unread_meeting || this.unreadMeeting;
                        } else {
                            this.meetingLoadError = true;
                        }
                    })
                    .catch(error => {
                        console.error('Unable to load appointments for the home dashboard.', error);
                        this.meetingLoadError = true;
                    });
            },
            updateActiveAppointment(event) {
                const slider = event.target;
                const card = slider.querySelector('.appointment-card');
                if (card) {
                    this.activeAppointmentIndex = Math.round(slider.scrollLeft / card.offsetWidth);
                }
            },
            showAppointment(index) {
                const slider = this.$refs.appointmentSlider;
                if (slider?.querySelectorAll('.appointment-card')[index]) {
                    slider.scrollTo({ left: index * slider.clientWidth, behavior: 'smooth' });
                }
            },
            goToProduct(product) {
                this.createCookie('product_id', product.product_id, 7);
                this.createCookie('company_id', product.company_id, 7);
                this.$router.push(`/companydetail/${product.company_id}-${product.product_id}`);
            },
            imageUrlAlt(event) {
                event.target.src = '/src/assets/img/default.svg';
            },
            openHelp() {
                this.moreMenuOpen = false;
                window.dispatchEvent(new Event('bizmatch:open-help'));
            },
            signOut() {
                ['guests_token', 'product_id', 'chatName', 'company_id'].forEach(name => {
                    document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
                });
                localStorage.removeItem('device_id');
                localStorage.removeItem('visitor_data');
                this.$router.replace('/login');
            },
            productSpaces(product) {
                return Array.isArray(product.company_space)
                    ? product.company_space.map(space => space.space_name).filter(Boolean).join(', ')
                    : '';
            },
        },
    }
</script>

<template>
    <main class="dashboard-page">
        <LoadingAnimation v-if="isLoading" />

        <div class="dashboard-shell">
            <header class="dashboard-header">
                <router-link class="visitor-summary" to="/others">
                    <img src="/src/assets/img/visitor-avatar2.png" alt="">
                    <span class="visitor-copy">
                        <strong>{{ visitorData?.fullname || 'Welcome to Bizmatch' }}</strong>
                        <small>{{ $t("Let's grab your business") }}</small>
                    </span>
                </router-link>
                <button class="header-icon" type="button" aria-label="Open menu" @click="moreMenuOpen = !moreMenuOpen">
                    <i class="bx bx-dots-vertical-rounded"></i>
                </button>
                <button class="header-icon" type="button" aria-label="Sign out" @click="signOut">
                    <i class="bx bx-log-out"></i>
                </button>
                <div v-if="moreMenuOpen" class="dashboard-submenu">
                    <router-link to="/others" @click="moreMenuOpen = false">
                        <i class="bx bx-user"></i> {{ $t("Profile and QR") }} </router-link>
                    <button type="button" @click="openHelp">
                        <i class="bx bx-help-circle"></i> {{ $t("Help") }} </button>
                </div>
            </header>

            <section class="dashboard-content">
                <label class="dashboard-search">
                    <i class="bx bx-search"></i>
                    <input v-model="searchQuery" type="search" :placeholder="$t('Search exhibitors')">
                    <router-link to="/products" aria-label="Explore all products">
                        <i class="bx bx-chevron-right"></i>
                    </router-link>
                </label>

                <router-link v-if="eventData.event_poster" class="event-banner" to="/products">
                    <img :src="eventData.event_poster" alt="Event poster">
                </router-link>
                <router-link v-else class="event-banner event-banner-placeholder" to="/products">
                    <span>{{ $t("Discover exhibitors") }}<br><strong>{{ $t("at the event") }}</strong></span>
                    <i class="bx bx-right-arrow-alt"></i>
                </router-link>

                <div class="dashboard-shortcuts">
                    <router-link to="/meetups" class="shortcut-card">
                        <img class="shortcut-icon" src="/src/assets/img/schedule-icon.svg" alt="Schedule icon">
                        <span class="shortcut-text">{{ $t("Schedule") }}</span>
                    </router-link>
                    <router-link to="/favorites" class="shortcut-card">
                        <img class="shortcut-icon" src="/src/assets/img/favorite-icon.svg" alt="Favorites icon">
                        <span class="shortcut-text">{{ $t("Favorites") }}</span>
                    </router-link>
                    <router-link to="/rundown" class="shortcut-card">
                        <img class="shortcut-icon" src="/src/assets/img/rundown-icon.svg" alt="Rundown icon">
                        <span class="shortcut-text">{{ $t("Rundown") }}</span>
                    </router-link>
                    <router-link to="/ask-ai" class="shortcut-card">
                        <img class="shortcut-icon" src="/src/assets/img/ai-icon.svg" alt="ai ask">
                        <span class="shortcut-text">{{ $t("Ask AI") }}</span>
                    </router-link>
                    <router-link to="/facility" class="shortcut-card">
                        <img class="shortcut-icon" src="/src/assets/img/facility-icon.svg" alt="facility icon">
                        <span class="shortcut-text">{{ $t("Facility") }}</span>
                    </router-link>
                </div>

                <section class="dashboard-section">
                    <div class="section-heading">
                        <h2>{{ $t("Appointment") }}</h2>
                        <router-link to="/meetups">{{ $t("View all") }}</router-link>
                    </div>
                    <div v-if="hasMeetings" class="appointment-slider-wrap">
                        <div
                            ref="appointmentSlider"
                            class="appointment-slider"
                            :class="{ 'has-multiple': displayedMeetings.length > 1 }"
                            @scroll.passive="updateActiveAppointment"
                        >
                            <router-link
                                v-for="(meeting, index) in displayedMeetings"
                                :key="index"
                                class="appointment-card"
                                to="/meetups"
                            >
                                <img src="/src/assets/img/visitor-avatar2.png" alt="">
                                <div class="appointment-copy">
                                    <strong>
                                        {{ meeting.exhibitor?.[0]?.products?.[0]?.product_name
                                            || meeting.exhibitor?.[0]?.company_name
                                            || meeting.exhibitor?.[0]?.fullname
                                            || 'Your appointment' }}
                                    </strong>
                                    <span>
                                        {{ meeting.exhibitor?.[0]?.company_name
                                            || meeting.location_name
                                            || 'Meeting location to be confirmed' }}
                                    </span>
                                    <small>
                                        <i class="bx bx-time-five"></i>
                                        {{ meeting.start_datetime?.slice(10, 19) }}
                                        <span v-if="meeting.location_name">
                                            · {{ meeting.location_name }}
                                        </span>
                                    </small>
                                </div>
                                <span class="appointment-status"
                                    :class="{
                                        'status-approved': meeting.approval_status === 'Approve',
                                        'status-pending': meeting.approval_status === 'Waiting for Approval',
                                        'status-cancelled': ['Canceled', 'Deleted', 'Declined'].includes(meeting.approval_status),
                                    }">
                                    {{ meeting.approval_status || 'Upcoming' }}
                                </span>
                            </router-link>
                        </div>
                        <div v-if="displayedMeetings.length > 1" class="appointment-pagination" aria-label="Appointment slides">
                            <button
                                v-for="(_, index) in displayedMeetings"
                                :key="index"
                                type="button"
                                :class="{ active: activeAppointmentIndex === index }"
                                :aria-label="`Show appointment ${index + 1}`"
                                :aria-current="activeAppointmentIndex === index ? 'true' : null"
                                @click="showAppointment(index)"
                            ></button>
                        </div>
                    </div>
                    <div v-else-if="meetingLoadError" class="appointment-empty appointment-error">
                        <span>{{ $t("Couldn't load appointments.") }}</span>
                        <button type="button" @click="loadMeetings">{{ $t("Try again") }}</button>
                    </div>
                    <div v-else class="appointment-empty">
                        <img src="/src/assets/img/no-appointment.svg" alt="No appointments">
                        <span>{{ $t("You don't have") }}<br>{{ $t("an appointment yet") }}</span>
                        <router-link to="/products">
                            <i class="bx bx-plus"></i> {{ $t("Make Appointment") }} </router-link>
                    </div>
                </section>

                <section class="dashboard-section">
                    <div class="section-heading">
                        <h2>{{ $t("Recommended Exhibitor") }}</h2>
                        <router-link to="/products">{{ $t("View all") }}</router-link>
                    </div>
                    <div v-if="recommendedProducts.length" class="exhibitor-list">
                        <button v-for="product in recommendedProducts" :key="`${product.company_id}-${product.product_id}`"
                            class="exhibitor-card" type="button" @click="goToProduct(product)">
                            <img :src="product.product_logo" :alt="product.product_name" @error="imageUrlAlt">
                            <strong>{{ product.company_name }}</strong>
                            <small>{{ productSpaces(product) || product.product_name }}</small>
                        </button>
                    </div>
                    <div v-else class="empty-exhibitors">
{{ $t("Exhibitors will appear here.") }} <router-link to="/products">{{ $t("Explore products") }}</router-link>
                    </div>
                </section>
            </section>
        </div>

        <MainMenu :event_data="eventData" :unread_chat="unreadChat"
            :unread_notif="unreadNotification" :unread_meeting="unreadMeeting" route_name="home" />
    </main>
</template>

<style scoped>
    .dashboard-page {
        min-height: 100vh;
        background: #f0f2f6;
        color: #23344e;
    }

    .dashboard-shell {
        width: min(100%, 450px);
        min-height: 100vh;
        margin: 0 auto;
        padding-bottom: 78px;
        background: #f0f2f6;
        box-shadow: 0 0 18px rgb(34 55 83 / 6%);
    }

    .dashboard-header {
        position: relative;
        display: flex;
        min-height: 96px;
        align-items: center;
        gap: 8px;
        padding: 18px 22px;
        background: #fff;
        box-shadow: 0 2px 6px rgb(30 45 67 / 8%);
    }

    .visitor-summary {
        display: flex;
        min-width: 0;
        flex: 1;
        align-items: center;
        gap: 10px;
        color: inherit;
        text-decoration: none;
    }

    .visitor-summary img {
        width: 36px;
        height: 36px;
        flex: 0 0 36px;
        border: 2px solid #e8edf4;
        border-radius: 50%;
        object-fit: cover;
    }

    .visitor-copy {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 2px;
    }

    .visitor-copy strong {
        overflow: hidden;
        color: #202b3d;
        font-family: 'Helvetica-Bold';
        font-size: 11px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .visitor-copy small {
        color: #64748b;
        font-size: 9px;
    }

    .header-icon {
        display: grid;
        width: 28px;
        height: 34px;
        padding: 0;
        place-items: center;
        border: 0;
        background: transparent;
        color: #405d83;
        font-size: 19px;
    }

    .dashboard-submenu {
        position: absolute;
        z-index: 20;
        top: 72px;
        right: 16px;
        display: grid;
        min-width: 170px;
        padding: 6px;
        border: 1px solid #e6eaf0;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 8px 24px rgb(20 35 55 / 14%);
    }

    .dashboard-submenu a,
    .dashboard-submenu button {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 10px;
        border: 0;
        border-radius: 8px;
        background: #fff;
        color: #344b6c;
        font-family: 'PlusJakartaSans';
        font-size: 12px;
        text-align: left;
        text-decoration: none;
    }

    .dashboard-content {
        display: grid;
        gap: 12px;
        padding: 12px 18px 20px;
    }

    .dashboard-search {
        display: flex;
        height: 36px;
        align-items: center;
        gap: 8px;
        padding: 0 11px;
        border: 1px solid #d5dce7;
        border-radius: 20px;
        background: #fff;
        color: #71819a;
    }

    .dashboard-search > i {
        font-size: 16px;
    }

    .dashboard-search input {
        width: 100%;
        border: 0;
        outline: 0;
        background: transparent;
        color: #334967;
        font-family: 'PlusJakartaSans';
        font-size: 10px;
    }

    .dashboard-search a {
        color: #71819a;
        font-size: 18px;
    }

    .event-banner {
        display: flex;
        min-height: 150px;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        border-radius: 12px;
        background: #203b62;
        box-shadow: 0 2px 4px rgb(22 39 61 / 18%);
    }

    .event-banner img {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 150px;
        object-fit: cover;
    }

    .event-banner-placeholder {
        justify-content: space-between;
        padding: 24px;
        background: linear-gradient(120deg, #19345a, #246584);
        color: #fff;
        font-size: 18px;
        text-decoration: none;
    }

    .event-banner-placeholder strong {
        color: #61e9e9;
        font-size: 24px;
    }

    .event-banner-placeholder i {
        font-size: 28px;
    }

    .dashboard-shortcuts {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 7px;
    }

    .shortcut-card {
        display: flex;
        min-height: 90px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 4px;
        padding: 8px 3px;
        border: 1px solid #e6eaf0;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 2px 4px rgb(26 44 67 / 7%);
        color: #405d83;
        font-family: 'PlusJakartaSans';
        font-size: 9px;
        text-decoration: none;
    }

    .shortcut-icon {
        display: inline-block;
        width: 34px;
        height: 34px;
        border-radius: 10px;
    }

    .shortcut-symbol {
        display: grid;
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        place-items: center;
        border-radius: 10px;
        font-size: 26px;
    }

    .shortcut-ai {
        background: #e8f4ff;
        color: #278ac3;
    }

    .shortcut-facility {
        background: #fff3df;
        color: #e7a738;
    }

    .shortcut-text {
        display: block;
        margin-top: 4px;
        font-size: 10px;
    }

    .schedule-icon {
        background: #e8efff;
        color: #5578c4;
    }

    .rundown-icon {
        background: #fff0ef;
        color: #ea7779;
    }

    .favorites-icon {
        background: #fff0f2;
        color: #e6495b;
    }

    .dashboard-section {
        min-width: 0;
    }

    .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 0 0 8px;
    }

    .section-heading h2 {
        margin: 0;
        color: #405d83;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
    }

    .section-heading a {
        color: #2874e8;
        font-size: 10px;
        text-decoration: none;
    }

    .appointment-card,
    .appointment-empty {
        display: flex;
        min-height: 70px;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 2px 5px rgb(29 44 66 / 8%);
        color: #283951;
        text-decoration: none;
    }

    .appointment-slider-wrap {
        min-width: 0;
    }

    .appointment-slider {
        display: flex;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
    }

    .appointment-slider::-webkit-scrollbar {
        display: none;
    }

    .appointment-slider .appointment-card {
        box-sizing: border-box;
        width: 100%;
        flex: 0 0 100%;
        scroll-snap-align: start;
    }

    .appointment-slider.has-multiple {
        scroll-snap-type: x mandatory;
    }

    .appointment-pagination {
        display: flex;
        justify-content: center;
        gap: 5px;
        padding-top: 8px;
    }

    .appointment-pagination button {
        width: 6px;
        height: 6px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: #cbd3df;
    }

    .appointment-pagination button.active {
        width: 16px;
        border-radius: 5px;
        background: #405d83;
    }

    .appointment-card > img,
    .appointment-empty > img {
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        border-radius: 50%;
        object-fit: cover;
    }

    .appointment-copy {
        display: grid;
        min-width: 0;
        flex: 1;
        gap: 3px;
    }

    .appointment-copy strong {
        overflow: hidden;
        font-family: 'Helvetica-Bold';
        font-size: 10px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .appointment-copy span,
    .appointment-copy small {
        overflow: hidden;
        color: #596a81;
        font-size: 9px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .appointment-status {
        padding: 6px 9px;
        border-radius: 14px;
        background: #1971ed;
        color: #fff;
        font-size: 8px;
    }

    .appointment-status.status-approved {
        background: #e8f4e9;
        color: #39874b;
    }

    .appointment-status.status-pending {
        background: #fff1dc;
        color: #cc8118;
    }

    .appointment-status.status-cancelled {
        background: #fde9e9;
        color: #bc3434;
    }

    .appointment-empty {
        justify-content: space-between;
        font-size: 10px;
    }

    .appointment-empty > span {
        flex: 1;
        line-height: 1.4;
    }

    .appointment-empty > a {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 7px 9px;
        border-radius: 7px;
        background: #405d83;
        color: #fff;
        font-size: 9px;
        text-decoration: none;
        white-space: nowrap;
    }

    .appointment-error {
        justify-content: space-between;
        color: #a33b43;
    }

    .appointment-error button {
        padding: 7px 10px;
        border: 0;
        border-radius: 7px;
        background: #405d83;
        color: #fff;
        font-size: 9px;
    }

    .exhibitor-list {
        display: flex;
        gap: 9px;
        overflow-x: auto;
        padding-bottom: 4px;
        scrollbar-width: none;
    }

    .exhibitor-list::-webkit-scrollbar {
        display: none;
    }

    .exhibitor-card {
        display: flex;
        width: 104px;
        min-width: 104px;
        min-height: 112px;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 8px;
        border: 1px solid #e6eaf0;
        border-radius: 11px;
        background: #fff;
        box-shadow: 0 2px 5px rgb(29 44 66 / 8%);
        color: #273951;
        text-align: left;
    }

    .exhibitor-card img {
        width: 100%;
        height: 52px;
        margin-bottom: 2px;
        object-fit: contain;
    }

    .exhibitor-card strong,
    .exhibitor-card small {
        display: -webkit-box;
        width: 100%;
        overflow: hidden;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        font-size: 9px;
        text-overflow: ellipsis;
    }

    .exhibitor-card small {
        color: #66758b;
        font-size: 8px;
    }

    .empty-exhibitors {
        display: flex;
        justify-content: space-between;
        padding: 16px;
        border-radius: 10px;
        background: #fff;
        color: #64748b;
        font-size: 11px;
    }

    .empty-exhibitors a {
        color: #2874e8;
    }

    @media (max-width: 360px) {
        .dashboard-content {
            padding-right: 14px;
            padding-left: 14px;
        }

        .appointment-empty > a {
            padding: 6px;
            font-size: 8px;
        }
    }
</style>
