<script>
    import axios from 'axios';
    import {
        Form,
        Field,
        ErrorMessage
    } from 'vee-validate';
    import LoadingAnimation from '../components/LoadingAnimation.vue';
    import Swal from 'sweetalert2';

    export default {
        name: 'EditProfile',
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
        },
        data() {
            return {
                apiURL: localStorage.getItem('apiPointing'),
                visitor_data: [],
                form_getProfile: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: ''
                },
                form_update: {
                    guests_token: '',
                    fullname: '',
                    email: '',
                    country_code: '',
                    phone: '',
                    company_name: '',
                    prev_action: 'scan',
                },
                codecountry: [],
                notif_email: false,
                LoadingButton: false,
                isLoadingAnimation: false,
            }
        },
        mounted() {
            this.form_getProfile.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.get_visitordetail()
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
            isRequired(value) {
                if (!value) {
                    return this.$t('This field is required');
                }

                return true;
            },
            get_visitordetail() {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiURL + "/v1/bizmatch/visitor/getprofile",
                        method: "POST",
                        data: this.form_getProfile
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Visitor Details - Bizmatch - Undangin")

                        if (res.data.status == 200) {
                            this.visitor_data = res.data
                            this.form_update.guests_token = this.visitor_data.guests_token
                            this.form_update.fullname = this.visitor_data.fullname
                            this.form_update.email = this.visitor_data.email
                            this.form_update.country_code = this.visitor_data.country_code
                            this.form_update.phone = this.visitor_data.phone
                            this.form_update.company_name = this.visitor_data.company_name
                            this.get_codecountry()

                        } else {
                            this.visitor_data = res.data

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
            setTitle(title_page) {
                document.title = `${title_page}`
            },
            get_codecountry() {
                this.isLoadingAnimation = true;
                axios({
                        url: this.apiURL + "/v1/master/getcountry",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                    })
                    .then(res => {
                        this.isLoadingAnimation = false;
                        this.codecountry = res.data;
                    })
            },
            ValidateEmail(mail) {
                var mailformat = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
                if (mail.match(mailformat)) {
                    this.notif_email = false
                    return true;
                } else {
                    this.notif_email = true
                    return false;
                }
            },
            check_phonenumber(input_phone) {
                const phone = input_phone;
                if (phone.toString().startsWith('0'))
                    this.form_update.phone = phone.toString().substring(1);
            },
            updateDetail(values) {
                this.isLoadingAnimation = true

                axios({
                        url: this.apiURL + "/v1/bizmatch/visitor/updateguestdetail",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_update
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            this.get_visitordetail()
                            Swal.fire({
                                    title: this.$t("Success"),
                                    icon: "success",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        } else {
                            Swal.fire({
                                    title: this.$t("Warning"),
                                    icon: "warning",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                        }
                    })
            },
            scrollTop() {
                $("html, body").animate({
                    scrollTop: 0
                }, "fast");
                return false;
            },
            cancel() {
                this.isLoadingAnimation = true
                this.$router.push("/others");
            },
        }
    }
</script>
<template>
    <main class="edit-profile-page">
        <LoadingAnimation v-if="isLoadingAnimation" />

        <div class="app-page">
            <header class="edit-profile-header">
                <button class="edit-profile-back" type="button" :aria-label="$t('Back')" @click="cancel()">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </button>
                <h1>{{ $t('Edit Profile') }}</h1>
                <span class="edit-profile-action" aria-hidden="true"><i class="bx bx-edit-alt"></i></span>
            </header>

            <section class="edit-profile-card">
                <div class="edit-profile-avatar-wrap">
                    <img class="edit-profile-avatar" src="/src/assets/img/profile.png"
                        :alt="visitor_data.fullname">
                    <span class="edit-profile-camera" aria-hidden="true">
                        <i class="bx bx-camera"></i>
                    </span>
                </div>
                <Form @submit="updateDetail" v-slot="{ errors }">
                    <div class="edit-profile-fields">
                        <div class="edit-profile-field">
                            <label for="profile-fullname">{{ $t('Full Name') }}</label>
                            <Field id="profile-fullname" type="text" class="form-control" name="fullname"
                                v-model="form_update.fullname" :placeholder="$t('Full Name')"
                                :rules="isRequired" :class="{ 'errorfield': errors.fullname }" />
                            <ErrorMessage class="notif-verror" name="fullname" />
                        </div>
                        <div class="edit-profile-field">
                            <label for="profile-email">{{ $t('Email Address') }}</label>
                            <Field id="profile-email" type="text" class="form-control" name="email_address"
                                v-model="form_update.email" :placeholder="$t('Email Address')" :rules="isRequired"
                                v-on:keyup="ValidateEmail(form_update.email)"
                                :class="{ 'errorfield': errors.email_address }" />
                            <ErrorMessage class="notif-verror" name="email_address" />
                            <div class="notif-verror" v-if="notif_email">
                                {{ $t('Invalid email address (format: xxx@xxx.xxx)') }}
                            </div>
                        </div>
                        <div class="edit-profile-field">
                            <label for="select_country">{{ $t('Phone Number') }}</label>
                            <div class="edit-profile-phone">
                                <Field as="select" id="select_country" name="region"
                                    v-model="form_update.country_code">
                                    <option value="">{{ $t('Country') }}</option>
                                    <option v-for="code in codecountry" :key="code.country_name"
                                        :data-image="code.flags" :value="code.phonecode">
                                        +{{ code.phonecode }}
                                    </option>
                                </Field>
                                <Field type="number" class="form-control" name="phone_number"
                                    :class="{ 'errorfield': errors.phone_number }" v-model="form_update.phone"
                                    @input="check_phonenumber(form_update.phone)" maxlength="14"
                                    oninput="this.value = this.value.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');"
                                    :placeholder="$t('Phone Number')" :rules="isRequired" />
                            </div>
                            <ErrorMessage class="notif-verror" name="phone_number" />
                        </div>
                        <div class="edit-profile-field">
                            <label for="profile-company">{{ $t('Company / Organization Name') }}</label>
                            <Field id="profile-company" type="text" class="form-control" name="company"
                                v-model="form_update.company_name"
                                :placeholder="$t('Company / Organization Name')"
                                :class="{ 'errorfield': errors.company }" />
                            <ErrorMessage class="notif-verror" name="company" />
                        </div>
                    </div>
                    <button class="edit-profile-save" id="btn_register" type="submit"
                        :disabled="notif_email || isLoadingAnimation">
                        <span v-if="LoadingButton">
                            <span class="loader loading-quarter"></span>
                            {{ $t('Processing') }}
                        </span>
                        <span v-else>{{ $t('Save Changes') }}</span>
                    </button>
                </Form>
            </section>
        </div>
    </main>
</template>
<style scoped>
.edit-profile-page {
    min-height: 100svh;
    background: #eef1f6;
    color: #23344e;
}

.edit-profile-page .app-page {
    min-height: 100svh;
    background: #eef1f6;
}

.edit-profile-header {
    display: flex;
    height: 48px;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    background: #fff;
    box-shadow: 0 2px 5px rgb(30 45 67 / 5%);
}

.edit-profile-back,
.edit-profile-action {
    display: grid;
    width: 26px;
    height: 30px;
    place-items: center;
    border: 0;
    background: transparent;
    color: #405d83;
    font-size: 17px;
}

.edit-profile-header h1 {
    margin: 0;
    color: #26364e;
    font-family: 'Helvetica-Bold';
    font-size: 12px;
}

.edit-profile-action {
    font-size: 14px;
}

.edit-profile-card {
    display: grid;
    min-height: calc(100svh - 48px);
    align-content: start;
    padding: 12px 12px 24px;
    background: #eef1f6;
}

.edit-profile-card > form {
    display: flex;
    min-height: calc(100svh - 215px);
    flex-direction: column;
    gap: 14px;
}

.edit-profile-avatar-wrap {
    position: relative;
    display: flex;
    width: 68px;
    height: 68px;
    margin: 0 auto 13px;
    justify-content: center;
}

.edit-profile-avatar {
    width: 100%;
    height: 100%;
    border: 2px solid #fff;
    border-radius: 50%;
    object-fit: cover;
    box-shadow: 0 2px 6px rgb(34 51 77 / 10%);
}

.edit-profile-camera {
    position: absolute;
    right: -1px;
    bottom: 1px;
    display: grid;
    width: 19px;
    height: 19px;
    place-items: center;
    border: 1px solid #fff;
    border-radius: 50%;
    background: #fff;
    color: #405d83;
    font-size: 12px;
}

.edit-profile-fields {
    display: grid;
    align-content: start;
    gap: 9px;
}

.edit-profile-field {
    display: grid;
    gap: 3px;
}

.edit-profile-field label {
    padding-left: 1px;
    color: #52647e;
    font-size: 8px;
}

.edit-profile-field .form-control,
.edit-profile-phone select {
    width: 100%;
    min-width: 0;
    height: 32px;
    padding: 6px 9px !important;
    border: 1px solid #e7ebf1;
    border-radius: 6px;
    background: #fff;
    color: #344b6c;
    font-family: 'PlusJakartaSans';
    font-size: 8px;
    box-shadow: none;
}

.edit-profile-phone {
    display: grid;
    grid-template-columns: minmax(72px, 0.34fr) minmax(0, 1fr);
    gap: 5px;
}

.edit-profile-phone select {
    height: 32px;
    padding: 6px 9px !important;
    font-size: 15px;
}

.edit-profile-save {
    align-self: end;
    width: 100%;
    min-height: 36px;
    margin-top: auto;
    border: 0;
    border-radius: 6px;
    background: #405d83;
    color: #fff;
    font-family: 'Helvetica-Bold';
    font-size: 9px;
}

.edit-profile-save:disabled {
    background: #c9d0dc;
    cursor: not-allowed;
}

.notif-verror {
    color: #bc3434;
    font-size: 8px;
}

@media (max-height: 620px) {
    .edit-profile-card > form {
        min-height: auto;
    }

    .edit-profile-save {
        margin-top: 6px;
    }
}
</style>