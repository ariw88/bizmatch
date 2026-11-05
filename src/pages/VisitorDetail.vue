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
                            this.$router.push("/products");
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
                this.$router.push("/products");
            }
        }
    }
</script>
<template>
    <main class="bghome">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <div class="cover">
            <div class="welcome-wrap2">
                <div class="row">
                    <div class="col-md-6 col-sm-6 col-6">
                        <img src="/src/assets/img/undangin-white.svg" width="85" height="22" alt="Undangin">
                    </div>
                    <div class="col-md-6 col-sm-6 col-6"></div>
                </div>
                <h1>Welcome to Bizmatch</h1>
                <p>Visitor - Exhibitor by Undangin</p>
            </div>
            <div class="bg-form-grey">
                <div class="field-relative">
                    <div class="form-floating">
                        <Form @submit="updateDetail" v-slot="{ errors }">
                            <div class="form-group">
                                <Field type="text" class="form-control" name="fullname" v-model="form_update.fullname"
                                    placeholder="Full Name / Nama Lengkap" :rules="isRequired"
                                    :class="{ 'errorfield': errors.fullname }">
                                </Field>
                                <span class="icon-form"><i class='bx bxs-user'></i></span>
                                <ErrorMessage class="notif-verror" name="fullname" />
                            </div>
                            <div class="form-group">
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
                                <Field type="text" class="form-control" name="email_address" id="email_address"
                                    v-model="form_update.email" placeholder="Email " :rules="isRequired"
                                    v-on:keyup="ValidateEmail(form_update.email)"
                                    :class="{ 'errorfield': errors.email_address }" />
                                <span class="icon-form"><i class='bx bxs-envelope'></i></span>
                                <ErrorMessage class="notif-verror" name="email_address" />
                                <div class="notif-verror" v-if="notif_email">
                                    invalid email address / email tidak valid (format: xxx@xxx.xxx)
                                </div>
                            </div>
                            <div class="form-group">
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
                                        Update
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
    .welcome-wrap2 {
        padding: 30pt;
        color: #fff;
    }

    .welcome-wrap2 h1 {
        font-size: 20pt;
        color: #FFFFFF;
        margin-top: 86pt;
        margin-bottom: 0;
    }

    .bg-form-grey {
        position: absolute;
        background: #EDEDEE;
        width: 100%;
        height: 80vh;
        padding: 30pt;
    }

    .form-floating {
        position: absolute;
        width: 100%;
        top: -60pt;
        padding: 20pt;
        border-radius: 20pt;
        background: #FFFFFF;
        border: 1px solid #707070;
        box-shadow: 0px 3px 6px rgb(0 0 0 / 16%);
    }

    .form-control {
        padding: 10px 10px 10px 31px !important;
        height: 47px;
        border: 1px solid #91B2C3;
        border-radius: 10pt;
    }

    .padding-100 {
        padding-left: 125px !important;
    }
</style>