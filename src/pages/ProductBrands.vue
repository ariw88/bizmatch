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
    import FCM from '../components/FCM.vue';

    export default {
        name: 'ProductBrands',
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
                visitor_data: JSON.parse(localStorage.getItem("visitor_data")),
                apiUrl: localStorage.getItem('apiPointing'),
                form_productlist: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    search: '',
                    min_investment: 0,
                    max_investment: 0,
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_bizconcept: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action"),
                },
                bizconcept_data: [],
                form_producttype: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    bizconcept_id: '',
                    prev_action: localStorage.getItem("prev_action"),
                },
                product_type: '',
                form_filtersave: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    bizconcept_id: '',
                    product_type: [],
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action"),
                },
                form_filterclear: {
                    guests_token: '',
                    device_id: localStorage.getItem("device_id"),
                    apps_type: 'web',
                    prev_action: localStorage.getItem("prev_action"),
                },
                event_data: [],
                product_length: '',
                floatingFilter: false,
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
            this.form_productlist.guests_token = this.getCookie('guests_token')
            this.before_create()
        },
        methods: {
            before_create() {
                if (this.getCookie('guests_token')) {
                    this.getProductlist()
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
            getProductlist() {
                this.isLoadingAnimation = true

                var min_investment = this.getCookie('min_investment');
                if (min_investment !== null) {
                    this.form_productlist.min_investment = min_investment
                }
                var max_investment = this.getCookie('max_investment');
                if (max_investment !== null) {
                    this.form_productlist.max_investment = max_investment
                }

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/productlist",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_productlist
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.setTitle("Product List - Bizmatch by Undangin")
                        localStorage.setItem("prev_action", "productlist");
                        if (res.data.status == 200) {
                            this.event_data = res.data
                            this.product_length = this.event_data.products.length
                            this.unread_chat = this.event_data.unread_chat
                            this.unread_notif = this.event_data.unread_notif
                            this.unread_meeting = this.event_data.unread_meeting
                            var self = this;
                            setTimeout(function () {
                                self.getsearch()
                            }, 200);
                        } else {
                            this.event_data = res.data
                            this.product_length = this.event_data.products.length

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
            getsearch() {
                var images = $(".branditem")
                var searchValue = ''
                var searchValueRE = ''
                var output = ''
                $("#search_key").on("change paste keyup", function () {
                    $.each(images, function (i, l) {
                        $(l).hide();
                    });
                    searchValue = $("#search_key").val();
                    searchValueRE = new RegExp(searchValue, "i");
                    output = $.grep(images, function (n) {
                        return searchValueRE.test(n.className);
                    });
                    $.each(output, function (i, l) {
                        $(l).show();
                    });
                });
            },
            imageUrlAlt(event) {
                event.target.src = "/src/assets/img/default.svg"
            },
            show_filter() {
                this.floatingFilter = true
                this.get_bizconcept()

                if(this.event_data.investment_fee_toggle == 'Y') {
                    var self = this;
                    setTimeout(function () {
                        $(".input-min").val(self.form_productlist.min_investment);
                        $(".input-max").val(self.form_productlist.max_investment);
                        $(".range-min").val(self.form_productlist.min_investment);
                        $(".range-max").val(self.form_productlist.max_investment);
                        self.get_jsrange()
                    }, 200);                    
                }
                $('body').addClass("not-scroll");
            },
            close_filter() {
                this.floatingFilter = false
                $('body').removeClass("not-scroll");
            },
            get_jsrange() {
                const rangeInput = document.querySelectorAll(".range-input input"),
                    priceInput = document.querySelectorAll(".price-input input"),
                    range = document.querySelector(".slider .progress");
                let priceGap = 10000000;

                let minVal = parseInt(rangeInput[0].value),
                    maxVal = parseInt(rangeInput[1].value);
                range.style.left = ((minVal / rangeInput[0].max) * 100) + "%";
                range.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";

                priceInput.forEach(input => {
                    input.addEventListener("input", e => {
                        let minPrice = parseInt(priceInput[0].value),
                            maxPrice = parseInt(priceInput[1].value);

                        if ((maxPrice - minPrice >= priceGap) && maxPrice <= rangeInput[1].max) {
                            if (e.target.className === "input-min") {
                                rangeInput[0].value = minPrice;
                                range.style.left = ((minPrice / rangeInput[0].max) * 100) + "%";
                            } else {
                                rangeInput[1].value = maxPrice;
                                range.style.right = 100 - (maxPrice / rangeInput[1].max) * 100 + "%";
                            }
                        }
                    });
                });

                rangeInput.forEach(input => {
                    input.addEventListener("input", e => {
                        let minVal = parseInt(rangeInput[0].value),
                            maxVal = parseInt(rangeInput[1].value);
                        if ((maxVal - minVal) < priceGap) {
                            if (e.target.className === "range-min") {
                                rangeInput[0].value = maxVal - priceGap
                            } else {
                                rangeInput[1].value = minVal + priceGap;
                            }
                        } else {
                            priceInput[0].value = minVal;
                            priceInput[1].value = maxVal;
                            range.style.left = ((minVal / rangeInput[0].max) * 100) + "%";
                            range.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";
                        }
                    });
                });
            },
            formatNumber(num) {
                if (num) {
                    return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.")
                }
            },
            get_bizconcept() {
                this.form_bizconcept.guests_token = this.getCookie('guests_token')
                this.isLoadingAnimation = true;
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/bizconcept",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_bizconcept,
                    })
                    .then(res => {
                        this.isLoadingAnimation = false;
                        this.bizconcept_data = res.data
                        console.log("bizconcept", this.form_producttype.bizconcept_id)
                        if (this.form_producttype.bizconcept_id !== '') {
                            var self = this;
                            setTimeout(function () {
                                self.get_producttype()
                            }, 200);
                        }
                    })
            },
            get_producttype() {
                var is = this
                $('.checkbox-custom :radio:checked').each(function (i) {
                    is.form_producttype.bizconcept_id = $(this).val()
                });
                this.form_producttype.guests_token = this.getCookie('guests_token')
                this.isLoadingAnimation = true;
                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/producttype",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_producttype,
                    })
                    .then(res => {
                        this.isLoadingAnimation = false;
                        this.product_type = res.data
                    })
            },
            save_filter() {
                this.form_filtersave.min_investment = $(".input-min").val();
                this.form_filtersave.max_investment = $(".input-max").val();

                this.createCookie("min_investment", this.form_filtersave.min_investment, 7)
                this.createCookie("max_investment", this.form_filtersave.max_investment, 7)

                this.isLoadingAnimation = true
                this.form_filtersave.bizconcept_id = this.form_producttype.bizconcept_id
                this.form_filtersave.guests_token = this.getCookie('guests_token')

                var val = [];
                $('#producttype_filter :checkbox:checked').each(function (i) {
                    val[i] = $(this).val();
                });
                this.form_filtersave.product_type = []
                for (let i = 0; i < val.length; i++) {
                    this.form_filtersave.product_type.push(val[i])
                }

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/filtersave",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_filtersave,
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.floatingFilter = false
                        $('body').removeClass("not-scroll");
                        this.get_producttype()
                        this.getProductlist()
                    })
            },
            reset_filter() {
                this.isLoadingAnimation = true
                this.form_filterclear.guests_token = this.getCookie('guests_token')

                axios({
                        url: this.apiUrl + "/v1/bizmatch/visitor/filterclear",
                        headers: {
                            "Content-Type": "text/plain"
                        },
                        method: "POST",
                        data: this.form_filterclear,
                    })
                    .then(res => {
                        this.isLoadingAnimation = false
                        this.floatingFilter = false
                        $('body').removeClass("not-scroll");
                        this.delete_cookie('min_investment')
                        this.delete_cookie('max_investment')
                        location.reload()
                    })
            },
            goto_detail(company_id, product_id) {
                // this.$router.push("/productdetail/" + company_id + "-" + product_id);
                window.location = '/productdetail/' + company_id + "-" + product_id;
                this.createCookie("product_id", product_id, 7)
                this.createCookie("company_id", company_id, 7)
            },
        }
    }
</script>
<template>
    <main class="cover bg-color">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page">
            <div class="cover">
                <div class="poster-undangan bg-img-hero borderblue-8-bottom mb-4">
                    <img :src="event_data.event_poster" width="100%" alt="Undangin">
                    <!-- global_url + -->
                </div>
                <div class="content-limit bg-color">
                    <div class="wrap-content bg-color disable-absolute">
                        <div class="container">

                            <div class="row">
                                <div class="col-lg-8 col-md-8 col-sm-8 col-7">
                                    <div class="form-group position-relative">
                                        <input type="text" class="form-control form-custom" name="search_key"
                                            id="search_key" v-model="form_productlist.search_key" placeholder="Search">
                                        <span class="icon-search"><i class='bx bx-search-alt'></i></span>
                                    </div>
                                </div>
                                <div class="col-lg-4 col-md-4 col-sm-4 col-5 padding-l-0">
                                    <button class="filter-btn" @click="show_filter()">
                                        Show Filter :
                                        <img src="/src/assets/img/filter-icon.svg" width="12" height="12"
                                            alt="Undangin">
                                    </button>
                                </div>
                            </div>

                            <div v-if="event_data.investment_fee_toggle == 'Y'">
                                <h4 class="title-page-navy">Investment Fee</h4>
                                <div class="row">
                                    <div class="col-lg-6 col-md-6 col-sm-6 col-6">
                                        <div class="form-group position-relative">
                                            <button class="filter-btn" @click="show_filter()">
                                                Rp.
                                                <span
                                                    v-if="form_productlist.min_investment == 0">{{form_productlist.min_investment}}</span>
                                                <span v-else>{{formatNumber(form_productlist.min_investment)}}</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="col-lg-6 col-md-6 col-sm-6 col-6 padding-l-0">
                                        <div class="form-group position-relative">
                                            <button class="filter-btn" @click="show_filter()">
                                                Rp.
                                                <span
                                                    v-if="form_productlist.max_investment == 0">{{form_productlist.max_investment}}</span>
                                                <span v-else>{{formatNumber(form_productlist.max_investment)}}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="position-relative">
                                <div class="title-line">
                                    <span class="title-content">Products</span>
                                </div>
                                <div class="content-result-box">
                                    <div class="scrolling" id="data_search">
                                        <div class="row row-custom" v-if="product_length > 0">
                                            <div v-for="brand in event_data.products"
                                                :class="'col-md-6 col-sm-6 col-6 col-custom branditem '+ brand.company_name +' '+ brand.product_name">
                                                <div class="event-box pointer-ac text-left"
                                                    @click="goto_detail(brand.company_id, brand.product_id)">
                                                    <div class="brand-img">
                                                        <img class="poster" :src="brand.product_logo"
                                                            @error="imageUrlAlt" width="96%" :alt="brand.product_name">
                                                    </div>
                                                    <div class="brand-style">
                                                        <div class="boxdesc">
                                                            <table>
                                                                <tbody>
                                                                    <tr>
                                                                        <td><b>Booth</b></td>
                                                                        <td>:</td>
                                                                        <td>
                                                                            <!-- <span v-for="(space, index) in brand.company_space">
                                                                        {{space.space_name}}
                                                                        <span v-if="index+1 < brand.company_space.length">,</span>
                                                                    </span> -->
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td colspan="3">
                                                                            <p class="slice-text">
                                                                                <span
                                                                                    v-for="(space, index) in brand.company_space">
                                                                                    {{space.space_name}}
                                                                                    <span
                                                                                        v-if="index+1 < brand.company_space.length">,</span>
                                                                                </span>
                                                                            </p>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td><b>Company</b></td>
                                                                        <td>:</td>
                                                                        <td>
                                                                            <!-- <span><b>{{brand.company_name}}</b></span> -->
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td colspan="3">
                                                                            <p class="slice-text">{{brand.company_name}}
                                                                            </p>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td><b>Brand Name</b></td>
                                                                        <td>:</td>
                                                                        <td>
                                                                            <!-- {{brand.product_name}} -->
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td colspan="3">
                                                                            <p class="slice-text">{{brand.product_name}}
                                                                            </p>
                                                                        </td>
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                        <button class="see-btn">See Details</button>
                                                    </div>
                                                </div>
                                                <!-- <a
                                                :href="baseUrl+'/bizmatch/'+ evidenc +'/'+ brand.company_id +'/product/'+ brand.product_id ">{{brand.product_name}}</a> -->
                                            </div>
                                        </div>
                                        <div class="nodata text-center" v-else>
                                            <i class='bx bx-box'></i>
                                            <p>No product found</p>
                                        </div>
                                    </div>
                                    <div style="height: 100px;"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_notif="unread_notif"
                :unread_meeting="unread_meeting" :route_name="route_name" />

            <div class="floating-filterwrap" v-if="floatingFilter">
                <div class="header-filter text-center">
                    <a class="closefilter" @click="close_filter()">
                        <i class='bx bx-left-arrow-alt'></i>
                    </a>
                    <img src="/src/assets/img/filter-icon.svg" width="22" height="22" alt="Undangin">
                    Filter
                </div>
                <div class="body-filter">
                    <div class="bizconcept-filter" v-if="event_data.investment_fee_toggle == 'Y'">
                        <h4>Investment Fee</h4>
                        <div class="rangewrapper">
                            <header>
                                <p>Use slider or enter min and max</p>
                            </header>
                            <div class="price-input">
                                <div class="field">
                                    <!-- <span>Min</span> -->
                                    <input type="number" class="input-min" value="0">
                                </div>
                                <div class="separator">-</div>
                                <div class="field">
                                    <!-- <span>Max</span> -->
                                    <input type="number" class="input-max" value="5000000000">
                                </div>
                            </div>
                            <div class="slider">
                                <div class="progress"></div>
                            </div>
                            <div class="range-input">
                                <input type="range" class="range-min" min="0" max="5000000000" value="0" step="1000000">
                                <input type="range" class="range-max" min="0" max="5000000000" value="5000000000"
                                    step="1000000">
                            </div>
                        </div>
                    </div>
                    <div class="bizconcept-filter">
                        <h4>Business Concept</h4>
                        <div class="checkbox-custom">
                            <!-- <div class="col-md-6 col-sm-6 col-6" v-for="bizconcept in bizconcept_data"> -->
                            <label v-for="bizconcept in bizconcept_data.bizconcept" @change="get_producttype()">
                                <input type="radio" name="bizconcept" :value="bizconcept.bizconcept_id" checked
                                    v-if="bizconcept.checked == true">
                                <input type="radio" name="bizconcept" :value="bizconcept.bizconcept_id" v-else>
                                <span>{{bizconcept.bizconcept_name}}</span>
                            </label>
                            <!-- </div> -->
                        </div>
                    </div>
                    <div class="bizconcept-filter" v-if="product_type.product_type">
                        <h4>Category</h4>
                        <div class="checkbox-custom2" id="producttype_filter">
                            <label v-for="producttype in product_type.product_type">
                                <input type="checkbox" name="producttype" :value="producttype.productype_id" checked
                                    v-if="producttype.checked == true">
                                <input type="checkbox" name="producttype" :value="producttype.productype_id" v-else>
                                <span>{{producttype.productype_name}}</span>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="button-wrapper text-center">
                    <a class="btn btn-cancel-curve" @click="reset_filter()">
                        Reset Filter
                    </a>
                    <button class="btn btn-main-curve" @click="save_filter()">
                        Apply Filter
                    </button>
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