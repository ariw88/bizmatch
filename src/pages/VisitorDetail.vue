<script>
    import axios from 'axios';
    import {
        RouterLink,
        RouterView
    } from 'vue-router';
    import 'https://cdn.jsdelivr.net/npm/select2@4.0.13/dist/js/select2.min.js';
    import {
        Form,
        Field,
        ErrorMessage
    } from 'vee-validate';
    import LoadingAnimation from '../components/LoadingAnimation.vue';
    import Swal from 'sweetalert2';

    export default {
        name: 'VisitorDetail',
        components: {
            Form,
            Field,
            ErrorMessage,
            LoadingAnimation,
        },
        data() {
            return {
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                form_update: {
                    guests_token: '',
                    fullname: '',
                    email: '',
                    country_code: '',
                    phone: '',
                    company_name: '',
                    prev_action: 'scan',
                },
                apiUrl: localStorage.getItem('apiPointing'),
                codecountry: [],
                notif_email: false,
                global_url: this.$globalURL,
                LoadingButton: false,
                isLoadingAnimation: false,
                route_name: this.$route.name,
            }
        },
        mounted() {
            if (this.visitor_data == null) {
                this.delete_cookie('guests_token')
                this.$router.push("/");
            } else {
                this.get_visitordetail()
            }
        },
        methods: {
            isRequired(value) {
                if (!value) {
                    return 'this field is required / kolom wajib diisi';
                }

                return true;
            },            
            delete_cookie(name) {
                document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
            },
            get_visitordetail() {
                this.form_update.guests_token = this.visitor_data.guests_token
                this.form_update.fullname = this.visitor_data.fullname
                this.form_update.email = this.visitor_data.email
                this.form_update.country_code = this.visitor_data.country_code
                this.form_update.phone = this.visitor_data.phone
                this.form_update.company_name = this.visitor_data.company_name                
                localStorage.setItem("prev_action", "updateguestdetail");
                this.get_codecountry()
                this.setTitle("Visitor Details - Bizmatch - Undangin")
            },
            setTitle(title_page) {
                document.title = `${title_page}`
            },
            get_codecountry() {
                this.isLoadingAnimation = true;
                axios({
                        url: this.apiUrl + "/v1/master/getcountry",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                    })
                    .then(res => {
                        this.isLoadingAnimation = false;
                        this.codecountry = res.data
                        var is = this
                        setTimeout(function () {
                            $("#select_country").select2({
                                templateResult: formatState,
                                templateSelection: formatState
                            });

                            $('#select_country').on("change", function () {
                                is.form_Reg.country_code = $(this).val();
                            });

                            function formatState(opt) {
                                if (!opt.id) {
                                    return opt.text.toUpperCase();
                                }

                                var optimage = $(opt.element).attr('data-image');
                                if (!optimage) {
                                    return opt.text.toUpperCase();
                                } else {
                                    var $opt = $(
                                        '<span><img src="' + is.global_url + optimage +
                                        '" width="25px" />' + opt.text
                                        .toUpperCase() + '</span>'
                                    );
                                    return $opt;
                                }
                            };
                        }, 50);
                    })
            },
            ValidateEmail(mail) {
                var mailformat = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
                if (mail.match(mailformat)) {
                    this.notif_email = false
                    $("#btn_register").prop("disabled", false);
                    return true;
                } else {
                    this.notif_email = true
                    $("#btn_register").prop("disabled", true);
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
                        url: this.apiUrl + "/v1/bizmatch/visitor/updateguestdetail",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_update
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        if (res.data.status == 200) {
                            Swal.fire({
                                    title: "Success",
                                    icon: "success",
                                    html: res.data.msg,
                                })
                                .then((value) => {});
                            this.$router.push("/home");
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
            skip(){                
                this.isLoadingAnimation = true
                this.$router.push("/home");
            }
        }
    }
</script>
<template>
    <main class="bghome">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <div class="cover">
            <div class="profile-header">
                <i class="bx bx-arrow-back" aria-hidden="true"></i>
                <h1>Edit Profile</h1>
                <i class="bx bx-edit profile-edit-icon" aria-hidden="true"></i>
            </div>
            <div class="bg-form-grey">
                <div class="profile-avatar">
                    <img src="/src/assets/img/profile.png" alt="">
                    <span class="profile-camera"><i class="bx bx-camera" aria-hidden="true"></i></span>
                </div>
                <div class="field-relative">
                    <div class="form-floating">
                        <Form @submit="updateDetail" v-slot="{ errors }">
                            <div class="form-group">
                                <label for="fullname">Full Name</label>
                                <Field type="text" class="form-control" name="fullname" v-model="form_update.fullname"
                                    id="fullname" placeholder="Full Name / Nama Lengkap" :rules="isRequired"
                                    :class="{ 'errorfield': errors.fullname }">
                                </Field>
                                <span class="icon-form"><i class='bx bxs-user'></i></span>
                                <ErrorMessage class="notif-verror" name="fullname" />
                            </div>
                            <div class="form-group">
                                <label for="select_country">Phone Number</label>
                                <div class="filter-country">
                                    <Field as="select" id="select_country" name="region" style="width:100%"
                                        v-model="form_update.country_code">
                                        <option value="">Select a Country</option>
                                        <option v-for="code in codecountry" :data-image="code.flags"
                                            v-bind:value="code.phonecode">
                                            +{{code.phonecode}}
                                            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{{code.country_name}}
                                        </option>
                                    </Field>
                                    <Field type="number" class="form-control padding-100" name="phone_number"
                                        :class="{ 'errorfield': errors.phone_number }" v-model="form_update.phone"
                                        @input="check_phonenumber(form_update.phone)" maxlength="14"
                                        oninput="this.value = this.value.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');"
                                        placeholder="Phone Number / No. WhatsApp" :rules="isRequired"></Field>
                                    <span class="icon-form"><i class='bx bx-mobile'></i></span>
                                    <ErrorMessage class="notif-verror" name="phone_number" />
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="email_address">Email Address</label>
                                <Field type="text" class="form-control" name="email_address" id="email_address"
                                    v-model="form_update.email" placeholder="Email"
                                    :rules="isRequired"
                                    v-on:keyup="ValidateEmail(form_update.email)"
                                    :class="{ 'errorfield': errors.email_address }" />
                                <span class="icon-form"><i class='bx bxs-envelope'></i></span>
                                <ErrorMessage class="notif-verror" name="email_address" />
                                <div class="notif-verror" v-if="notif_email">
                                    invalid email address / email tidak valid (format: xxx@xxx.xxx)
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="company">Company / Organization</label>
                                <Field type="text" class="form-control" id="company" name="company"
                                    v-model="form_update.company_name"
                                    placeholder="Company / Organization Name / Nama Perusahaan"
                                    :class="{ 'errorfield': errors.company }" />
                                <span class="icon-form"><i class='bx bxs-bank'></i></span>
                                <ErrorMessage class="notif-verror" name="company" />
                            </div>
                            <div class="text-center">
                                <a class="btn btn-cancel-curve" @click="skip()">
                                    Skip
                                </a>
                                <button class="btn btn-main-curve" id="btn_register">
                                    <span v-if="LoadingButton">
                                        <span class="loader loading-quarter"></span>
                                        Processing
                                    </span>
                                    <span v-else>
                                        Save Changes
                                    </span>
                                </button>
                            </div>
                        </Form>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>
<style scoped>
    .bghome {
        min-height: 100vh;
        height: auto;
        background: #f1f3f7;
    }

    .cover {
        float: none;
        width: min(100%, 450px);
        min-height: 100vh;
        margin: 0 auto;
        background: #eef0f4;
        box-shadow: 0 0 18px rgb(34 55 83 / 7%);
    }

    .profile-header {
        position: relative;
        display: flex;
        height: 92px;
        align-items: flex-end;
        padding: 0 22px 18px;
        background: #fff;
        box-shadow: 0 2px 4px rgb(0 0 0 / 8%);
        color: #405d83;
    }

    .profile-header > i {
        position: absolute;
        bottom: 20px;
        left: 22px;
        font-size: 18px;
    }

    .profile-header h1 {
        margin: 0 0 0 24px;
        color: #111;
        font-family: 'Helvetica-Bold';
        font-size: 16px;
    }

    .profile-header .profile-edit-icon {
        right: 22px;
        left: auto;
        font-size: 21px;
    }

    .bg-form-grey {
        display: flex;
        min-height: calc(100vh - 92px);
        flex-direction: column;
        width: 100%;
        padding: 20px 21px 48px;
        background: #eef0f4;
    }

    .form-floating {
        position: static;
        width: 100%;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
        box-shadow: none;
    }

    .profile-avatar {
        position: relative;
        width: 94px;
        height: 94px;
        margin: 0 auto 24px;
    }

    .profile-avatar > img {
        width: 100%;
        height: 100%;
        border: 3px solid #fff;
        border-radius: 50%;
        object-fit: cover;
    }

    .profile-camera {
        position: absolute;
        right: -2px;
        bottom: 1px;
        display: grid;
        width: 27px;
        height: 27px;
        place-items: center;
        border: 2px solid #fff;
        border-radius: 50%;
        background: #fff;
        color: #405d83;
        font-size: 17px;
    }

    .form-floating :deep(form) {
        display: flex;
        min-height: calc(100vh - 240px);
        flex-direction: column;
    }

    .form-floating :deep(.form-group) {
        position: relative;
        margin-bottom: 14px;
    }

    .form-floating :deep(.form-group > label) {
        display: block;
        margin-bottom: 5px;
        color: #405d83;
        font-family: 'PlusJakartaSans';
        font-size: 12px;
    }

    .form-floating :deep(.form-control) {
        min-height: 36px;
        padding: 8px 12px !important;
        border: 1px solid transparent;
        border-radius: 9px;
        background: #fff;
        color: #344b6c;
        font-family: 'PlusJakartaSans';
        font-size: 12px !important;
        box-shadow: none;
    }

    .form-floating :deep(.form-control:focus) {
        border-color: #9cacc1;
        box-shadow: 0 0 0 3px rgb(64 93 131 / 10%);
    }

    .form-floating :deep(.filter-country) {
        min-height: 36px;
        overflow: hidden;
        border-radius: 9px;
        background: #fff;
    }

    .form-floating :deep(.filter-country .select2-container) {
        z-index: 1;
        width: 120px !important;
        height: 36px;
    }

    .form-floating :deep(.filter-country .select2-selection--single) {
        height: 36px;
        padding: 6px 4px;
        border: 0;
        border-radius: 9px;
        background: #fff;
    }

    .form-floating :deep(.filter-country .select2-selection__rendered) {
        padding-left: 4px;
        color: #344b6c;
        font-family: 'PlusJakartaSans';
        font-size: 12px;
    }

    .form-floating :deep(.filter-country .select2-selection__arrow) {
        top: 5px;
        right: 3px;
    }

    .form-floating :deep(.filter-country .padding-100) {
        width: calc(100% - 120px);
        margin-left: 120px;
        padding-left: 12px !important;
    }

    .form-floating :deep(.icon-form) {
        display: none;
    }

    .form-floating :deep(.form-group:nth-child(3)) {
        order: 2;
    }

    .form-floating :deep(.form-group:nth-child(2)) {
        order: 3;
    }

    .form-floating :deep(.form-group:nth-child(4)) {
        order: 4;
    }

    .form-floating :deep(.text-center) {
        display: flex;
        gap: 10px;
        margin-top: auto;
        padding-top: 24px;
        order: 5;
    }

    .form-floating :deep(.text-center .btn) {
        min-height: 40px;
        margin: 0;
        border-radius: 9px;
        font-family: 'Helvetica-Bold';
        font-size: 11px;
        box-shadow: none;
    }

    .form-floating :deep(.btn-cancel-curve) {
        flex: 0 0 34%;
        border: 1px solid #c7d0de;
        background: #e2e6ed;
        color: #405d83;
    }

    .form-floating :deep(.btn-main-curve) {
        flex: 1;
        border: 1px solid #405d83;
        background: #405d83;
        color: #fff;
    }

    .form-floating :deep(.notif-verror) {
        padding-top: 4px;
        font-size: 10px;
    }

    @media (max-width: 450px) {
        .cover {
            box-shadow: none;
        }
    }

</style>