<script>
    import axios from 'axios';
    import LoadingAnimation from '../components/LoadingAnimation.vue';
    import Swal from 'sweetalert2';
    import FCM from '../components/FCM.vue';
    import QrcodeVue from 'qrcode.vue';
    import { getLocale, setLocale } from '../i18n';

    export default {
        name: 'Others',
        components: {
            LoadingAnimation,
            FCM,
            QrcodeVue,
        },
        data() {
            return {
                apiUrl: localStorage.getItem('apiPointing'),
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_getProfile: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action")
                },
                event_data: [],
                isLoadingAnimation: false,
                language: getLocale(),
            }
        },
        mounted() {
            this.form_getProfile.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getProfile()
                } else {
                    this.$router.push("/");
                }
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
            getProfile() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/getprofile",
                        method: "POST",
                        data: this.form_getProfile
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Others - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "getprofile");

                        if (res.data.status == 200) {
                            this.event_data = res.data

                        } else {
                            this.event_data = res.data

                            Swal.fire({
                                    title: this.$t("Warning"),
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
            imageUrlAlt(event) {
                event.target.src = "/src/assets/img/visitor-avatar2.png"
            },
            async confirmSignout() {
                const result = await Swal.fire({
                    title: this.$t('Log Out'),
                    text: this.$t('Are you sure you want to log out?'),
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: this.$t('Log Out'),
                    cancelButtonText: this.$t('Cancel'),
                    confirmButtonColor: '#d3b900',
                    cancelButtonColor: '#405d83',
                });

                if (result.isConfirmed) {
                    this.signout();
                }
            },
            signout() {
                this.isLoadingAnimation = true
                this.delete_cookie('guests_token')
                this.delete_cookie('product_id')
                this.delete_cookie('chatName')
                this.delete_cookie('company_id')
                localStorage.removeItem('device_id')
                localStorage.removeItem('visitor_data')

                window.location = "/";
            },
            editProfile() {
                this.$router.push("/visitordetail");
            },
            changeLanguage() {
                setLocale(this.language);
            }
        }
    }
</script>
<template>
    <main class="cover others-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <section class="others-profile">
                <button class="profile-back" type="button" :aria-label="$t('Back')"
                    @click="$router.push('/home')">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </button>
                <button class="profile-edit-icon" type="button" :aria-label="$t('Edit Profile')"
                    @click="editProfile()">
                    <i class="bx bx-edit-alt" aria-hidden="true"></i>
                </button>
                <img class="others-avatar" src="/src/assets/img/profile.png" :alt="event_data.fullname">
                <h1>{{ event_data.fullname }}</h1>
                <p>{{ event_data.email }}</p>
            </section>

            <section class="others-content">
                <div class="others-qr-card">
                    <h2>{{ $t('My QR') }}</h2>
                    <qrcode-vue :value="visitor_data?.guests_token || event_data.guests_token || ''" :size="200" />
                </div>

                <div class="others-setting">
                    <label for="profile-language">{{ $t('Language') }}</label>
                    <select id="profile-language" v-model="language" @change="changeLanguage">
                        <option value="id">{{ $t('Indonesian') }}</option>
                        <option value="en">{{ $t('English') }}</option>
                    </select>
                </div>

                <button class="others-signout" type="button" @click="confirmSignout()">
                    <span>{{ $t('Sign Out') }}</span>
                    <i class="bx bx-log-out" aria-hidden="true"></i>
                </button>
                <p class="others-powered">{{ $t('Apps Version 1.0') }}</p>
            </section>
        </div>
    </main>
</template>

<style scoped>
.others-page {
    min-height: 100svh;
    padding-bottom: 18px;
    background: #eef1f6;
    color: #23344e;
}

.others-page .app-page {
    min-height: 100svh;
    background: #eef1f6;
}

.others-profile {
    position: relative;
    display: flex;
    min-height: 148px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 22px 20px 14px;
    background: linear-gradient(180deg, #e5f1f8 0%, #eef1f6 100%);
    text-align: center;
}

.profile-back,
.profile-edit-icon {
    position: absolute;
    top: 10px;
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border: 0;
    background: transparent;
    color: #405d83;
    font-size: 20px;
}

.profile-back {
    left: 10px;
}

.profile-edit-icon {
    right: 10px;
    font-size: 16px;
}

.others-avatar {
    width: 54px;
    height: 54px;
    border: 2px solid #fff;
    border-radius: 50%;
    object-fit: cover;
    box-shadow: 0 2px 6px rgb(34 51 77 / 12%);
}

.others-profile h1 {
    margin: 5px 0 1px;
    color: #26364e;
    font-family: 'Helvetica-Bold';
    font-size: 11px;
}

.others-profile p {
    margin: 0;
    color: #78869a;
    font-size: 8px;
}

.others-content {
    display: grid;
    gap: 9px;
    padding: 9px 14px 14px;
}

.others-qr-card {
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 11px 10px 12px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 5px rgb(34 51 77 / 7%);
}

.others-qr-card h2 {
    margin: 0;
    color: #26364e;
    font-family: 'Helvetica-Bold';
    font-size: 10px;
}

.others-setting {
    display: grid;
    gap: 5px;
    padding: 9px 11px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 5px rgb(34 51 77 / 5%);
}

.others-setting label {
    color: #405d83;
    font-family: 'Helvetica-Bold';
    font-size: 9px;
}

.others-setting select {
    width: 100%;
    padding: 7px 9px;
    border: 1px solid #d5dce7;
    border-radius: 6px;
    background: #fff;
    color: #334967;
    font-size: 9px;
}

.others-signout {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 11px;
    border: 0;
    border-radius: 7px;
    background: #fff;
    color: #405d83;
    font-family: 'Helvetica-Bold';
    font-size: 9px;
    text-align: left;
}

.others-signout i {
    font-size: 14px;
}

.others-powered {
    margin: 4px 0 0;
    color: #94a0b0;
    font-size: 7px;
    text-align: center;
}
</style>