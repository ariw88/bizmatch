<template>
    <div class="menu-floating">
        <nav class="max-600-menu" aria-label="Main navigation">
            <ul class="main-menu">
                <li id="home" :class="{ 'active': currentRouteName === 'home' }">
                    <router-link to="/home">
                        <svg class="menu-icon home-icon" viewBox="0 0 40 40" aria-hidden="true">
                            <path class="icon-outline" d="M4.5 18 17.8 6.7a3.3 3.3 0 0 1 4.4 0L35.5 18v13.2a3 3 0 0 1-3 3h-8.2V23h-8.6v11.2H7.5a3 3 0 0 1-3-3V18Z" />
                            <path class="icon-solid" d="M3.5 17 17.1 5.5a4.4 4.4 0 0 1 5.8 0L36.5 17v14.2a4 4 0 0 1-4 4h-8.7V22h-7.6v13.2H7.5a4 4 0 0 1-4-4V17Z" />
                            <path class="icon-cutout" d="M16.2 35.2V23h7.6v12.2" />
                        </svg>
                        <span>{{ $t("Home") }}</span>
                    </router-link>
                </li>
                <li id="explore" :class="{ 'active': ['products', 'companydetail', 'productdetail', 'queuenumber'].includes(currentRouteName) }">
                    <router-link to="/products">
                        <svg class="menu-icon compass-icon" viewBox="0 0 40 40" aria-hidden="true">
                            <circle class="icon-outline" cx="20" cy="20" r="15.3" />
                            <path class="icon-outline needle" d="m25.4 14.2-3.1 9.2-7.7 2.6 3.1-9.2 7.7-2.6Z" />
                            <circle class="icon-solid" cx="20" cy="20" r="16.5" />
                            <path class="icon-cutout needle-solid" d="m25.4 14.2-3.1 9.2-7.7 2.6 3.1-9.2 7.7-2.6Z" />
                        </svg>
                        <span>{{ $t("Explore") }}</span>
                    </router-link>
                </li>
                <li id="meetup" v-if="event_data?.meetup_toggle === 'Y'"
                    :class="{ 'active': ['meetups', 'meetupdetail'].includes(currentRouteName) }">
                    <router-link to="/meetups">
                        <span class="notif-box" v-if="unread_meeting > 0">{{ unread_meeting }}</span>
                        <svg class="menu-icon calendar-icon" viewBox="0 0 40 40" aria-hidden="true">
                            <rect class="icon-outline" x="5.5" y="8.5" width="29" height="27" rx="4" />
                            <path class="icon-outline" d="M13 5v7M27 5v7M6 16h28" />
                            <circle class="icon-outline" cx="13" cy="22" r="1.1" />
                            <circle class="icon-outline" cx="20" cy="22" r="1.1" />
                            <circle class="icon-outline" cx="27" cy="22" r="1.1" />
                            <circle class="icon-outline" cx="13" cy="29" r="1.1" />
                            <circle class="icon-outline" cx="20" cy="29" r="1.1" />
                            <circle class="icon-outline" cx="27" cy="29" r="1.1" />
                            <rect class="icon-solid" x="4" y="7" width="32" height="30" rx="5" />
                            <path class="icon-cutout" d="M13 5v7M27 5v7M5 16h30" />
                            <circle class="icon-cutout calendar-dot" cx="13" cy="22" r="1.2" />
                            <circle class="icon-cutout calendar-dot" cx="20" cy="22" r="1.2" />
                            <circle class="icon-cutout calendar-dot" cx="27" cy="22" r="1.2" />
                            <circle class="icon-cutout calendar-dot" cx="13" cy="29" r="1.2" />
                            <circle class="icon-cutout calendar-dot" cx="20" cy="29" r="1.2" />
                            <circle class="icon-cutout calendar-dot" cx="27" cy="29" r="1.2" />
                        </svg>
                        <span>{{ $t("Appointment") }}</span>
                    </router-link>
                </li>
                <li id="message" v-if="event_data?.chat_toggle === 'Y'"
                    :class="{ 'active': ['chats', 'chatdetail'].includes(currentRouteName) }">
                    <router-link to="/chats">
                        <span class="notif-box" v-if="unread_chat > 0">{{unread_chat}}</span>
                        <svg class="menu-icon message-icon" viewBox="0 0 40 40" aria-hidden="true">
                            <path class="icon-outline" d="M20 4.5c-8.4 0-15.2 5.9-15.2 13.2 0 4 2.1 7.6 5.5 10l-1.1 7.8 8-4.9c.9.2 1.8.3 2.8.3 8.4 0 15.2-5.9 15.2-13.2S28.4 4.5 20 4.5Z" />
                            <path class="icon-solid" d="M20 3.5c-9 0-16.2 6.3-16.2 14.2 0 4.2 2 8 5.4 10.6l-1.3 8.2 8.6-5.2c1.1.3 2.3.5 3.5.5 9 0 16.2-6.3 16.2-14.2S29 3.5 20 3.5Z" />
                            <g class="icon-dots">
                                <circle cx="13" cy="18" r="1.8" />
                                <circle cx="20" cy="18" r="1.8" />
                                <circle cx="27" cy="18" r="1.8" />
                            </g>
                        </svg>
                        <span>{{ $t("Message") }}</span>
                    </router-link>
                </li>
            </ul>
        </nav>
    </div>

</template>
<script>
    export default {
        props: [
            'event_data',
            'unread_chat',
            'unread_notif',
            'unread_meeting',
            'route_name',
        ],
        computed: {
            currentRouteName() {
                return this.$route.name || this.route_name;
            },
        },
    };
</script>
<style scoped>
    .menu-floating {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 99;
        width: 100%;
        padding-bottom: env(safe-area-inset-bottom);
        background: #fff;
        box-shadow: 0 -2px 9px rgb(22 39 61 / 10%);
    }

    .max-600-menu {
        width: min(100%, 450px);
        max-width: 450px;
        margin: 0 auto;
        border: 0;
        border-radius: 0;
        background: #fff;
        box-shadow: none;
    }

    .main-menu {
        display: grid !important;
        grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
        align-items: stretch;
        margin: 0;
        padding: 7px 8px 8px;
        list-style: none;
    }

    .main-menu li {
        position: relative;
        display: flex;
        width: auto !important;
        height: 76px !important;
        min-width: 0;
        align-items: flex-start;
        margin: 0;
        background: transparent !important;
    }

    .main-menu li.active::before {
        position: absolute;
        top: -7px;
        left: 15%;
        width: 70%;
        height: 3px;
        border-radius: 0 0 2px 2px;
        background: #405d83;
        content: '';
    }

    .main-menu li a,
    .main-menu li.active a {
        position: absolute;
        top: 0;
        right: 0;
        left: 0;
        display: flex !important;
        width: 100%;
        height: 76px;
        min-height: 76px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        align-self: flex-start;
        margin: 0;
        padding: 3px 1px;
        transform: none;
        color: #64748b;
        font-family: 'PlusJakartaSans';
        font-size: 29px;
        line-height: 1;
        text-decoration: none;
    }

    .main-menu li a span {
        display: block;
        max-width: 100%;
        overflow: hidden;
        padding: 0;
        font-size: 12px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .main-menu li a > .menu-icon {
        display: block;
        width: 36px;
        height: 36px;
        flex: 0 0 36px;
        overflow: visible;
    }

    .menu-icon .icon-outline {
        fill: none;
        stroke: currentColor;
        stroke-width: 2.7;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    .menu-icon .icon-solid {
        display: none;
    }

    .menu-icon .icon-cutout {
        display: none;
        fill: none;
        stroke: #fff;
        stroke-width: 2.7;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    .menu-icon .calendar-dot {
        fill: #fff;
        stroke: none;
    }

    .menu-icon .icon-dots {
        fill: currentColor;
    }

    .main-menu li.active .menu-icon .icon-outline {
        display: none;
    }

    .main-menu li.active .menu-icon .icon-solid {
        display: block;
        fill: currentColor;
    }

    .main-menu li.active .menu-icon .icon-cutout {
        display: block;
    }

    .main-menu li.active .compass-icon .needle-solid {
        fill: #fff;
        stroke: none;
    }

    .main-menu li.active .message-icon .icon-dots {
        fill: #fff;
    }

    .main-menu li.active a {
        color: #405d83;
        font-family: 'Helvetica-Bold';
    }

    .main-menu li a:hover {
        color: #405d83;
        text-decoration: none;
    }

    .notif-box {
        top: 0;
        right: calc(50% - 26px);
        width: 16px;
        height: 16px;
        padding: 2px;
        position: absolute;
        border-radius: 50%;
        background: #dc3545;
        color: #fff;
        font-size: 9px;
        line-height: 12px;
        text-align: center;
    }

</style>