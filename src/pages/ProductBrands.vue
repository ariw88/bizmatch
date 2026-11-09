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

    const FAVORITES_STORAGE_KEY = 'bizmatch_favorites';

    function readFavoriteStorage() {
        try {
            const favorites = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || '{}');
            return {
                companies: Array.isArray(favorites.companies) ? favorites.companies : [],
                products: Array.isArray(favorites.products) ? favorites.products : [],
            };
        } catch (error) {
            console.error('Unable to read saved favorites.', error);
            return { companies: [], products: [] };
        }
    }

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
                searchQuery: '',
                activeExploreTab: 'companies',
                favoriteMode: 'all',
                favorites: readFavoriteStorage(),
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
        computed: {
                filteredProducts() {
                    const products = Array.isArray(this.event_data.products) ? this.event_data.products : [];
                    const query = this.searchQuery.trim().toLowerCase();
                    const favorites = this.favorites.products;

                    return products.filter(product =>
                        (this.favoriteMode !== 'favorites' || favorites.some(favorite =>
                            this.sameProduct(favorite, product)))
                        &&
                        (!query ||
                        `${product.product_name || ''} ${product.company_name || ''}`
                            .toLowerCase()
                            .includes(query))
                    );
                },
                filteredCompanies() {
                    const companies = new Map();
                    const query = this.searchQuery.trim().toLowerCase();
                    const favorites = this.favorites.companies;

                    (Array.isArray(this.event_data.products) ? this.event_data.products : []).forEach(product => {
                        const companyId = product.company_id;
                        if (companyId === undefined || companyId === null || companies.has(String(companyId))) {
                            return;
                        }

                        companies.set(String(companyId), product);
                    });

                    return Array.from(companies.values()).filter(company =>
                        (this.favoriteMode !== 'favorites' || favorites.some(favorite =>
                            String(favorite.company_id) === String(company.company_id)))
                        &&
                        (!query || `${company.company_name || ''} ${this.productSpaces(company)}`
                            .toLowerCase()
                            .includes(query))
                    );
                },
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
            imageUrlAlt(event) {
                event.target.src = "/src/assets/img/default.svg"
            },
            productSpaces(product) {
                return Array.isArray(product.company_space)
                    ? product.company_space.map(space => space.space_name).filter(Boolean).join(', ')
                    : '';
            },
            saveFavorites() {
                try {
                    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(this.favorites));
                } catch (error) {
                    console.error('Unable to save favorites.', error);
                    Swal.fire({
                        title: 'Unable to save favorite',
                        icon: 'error',
                        text: 'Please check your browser storage and try again.',
                    });
                }
            },
            isCompanyFavorite(companyId) {
                return this.favorites.companies.some(company =>
                    String(company.company_id) === String(companyId));
            },
            sameProduct(first, second) {
                return first.product_id !== undefined
                    && first.product_id !== null
                    && second.product_id !== undefined
                    && second.product_id !== null
                    && first.company_id !== undefined
                    && first.company_id !== null
                    && second.company_id !== undefined
                    && second.company_id !== null
                    && String(first.product_id) === String(second.product_id)
                    && String(first.company_id) === String(second.company_id);
            },
            isProductFavorite(product) {
                return this.favorites.products.some(favorite => this.sameProduct(favorite, product));
            },
            toggleCompanyFavorite(company) {
                const index = this.favorites.companies.findIndex(item =>
                    String(item.company_id) === String(company.company_id));
                if (index >= 0) {
                    this.favorites.companies.splice(index, 1);
                } else {
                    this.favorites.companies.push({
                        company_id: company.company_id,
                        product_id: company.product_id,
                        company_name: company.company_name,
                        company_logo: company.company_logo || company.product_logo || '',
                        company_space: company.company_space || [],
                        country: company.country || '',
                        company_bizconcept: company.company_bizconcept || [],
                        bizconcept_name: company.bizconcept_name || '',
                        product_type_name: company.product_type_name || '',
                    });
                }
                this.saveFavorites();
            },
            toggleProductFavorite(product) {
                if (product.product_id === undefined || product.product_id === null
                    || product.company_id === undefined || product.company_id === null) {
                    console.error('Cannot save a product favorite without company and product IDs.', product);
                    Swal.fire({
                        title: 'Unable to save favorite',
                        icon: 'error',
                        text: 'This product is missing an identifier. Please try again later.',
                    });
                    return;
                }

                const index = this.favorites.products.findIndex(item =>
                    this.sameProduct(item, product));
                if (index >= 0) {
                    this.favorites.products.splice(index, 1);
                } else {
                    this.favorites.products.push({ ...product });
                }
                this.saveFavorites();
            },
            companyCategory(company) {
                if (Array.isArray(company.company_bizconcept) && company.company_bizconcept.length) {
                    return company.company_bizconcept.map(concept => concept.bizconcept_name).filter(Boolean).join(', ');
                }
                return company.bizconcept_name || company.product_type_name || 'Business';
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
            goto_company(company_id, product_id) {
                this.createCookie("product_id", product_id, 7)
                this.createCookie("company_id", company_id, 7)
                this.$router.push(`/companydetail/${company_id}-${product_id}`)
            },
            goto_product(company_id, product_id) {
                this.createCookie("product_id", product_id, 7)
                this.createCookie("company_id", company_id, 7)
                this.$router.push(`/productdetail/${company_id}-${product_id}`)
            },
        }
    }
</script>
<template>
    <main class="products-page">
        <LoadingAnimation v-if="isLoadingAnimation" />
        <FCM />
        <div class="app-page products-app">
            <header class="products-header">
                <h1>Explore</h1>
                <span class="header-compass" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9" />
                        <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2Z" />
                    </svg>
                </span>
            </header>

            <div class="products-content">
                <div class="search-filter-row">
                    <div class="products-search">
                        <i class="bx bx-search-alt" aria-hidden="true"></i>
                        <input type="search" v-model="searchQuery" placeholder="Search..." aria-label="Search products">
                    </div>
                </div>

                <div class="explore-tabs" role="tablist" aria-label="Explore">
                    <button type="button" role="tab" :aria-selected="activeExploreTab === 'companies'"
                        :class="{ active: activeExploreTab === 'companies' }"
                        @click="activeExploreTab = 'companies'">
                        Companies
                    </button>
                    <button type="button" role="tab" :aria-selected="activeExploreTab === 'products'"
                        :class="{ active: activeExploreTab === 'products' }"
                        @click="activeExploreTab = 'products'">
                        Products
                    </button>
                </div>

                <div class="explore-filter-row">
                    <button type="button" class="explore-filter-chip"
                        :class="{ active: favoriteMode === 'all' }"
                        :aria-pressed="favoriteMode === 'all'" @click="favoriteMode = 'all'">
                        All
                    </button>
                    <button type="button" class="explore-filter-chip"
                        :class="{ active: favoriteMode === 'favorites' }"
                        :aria-pressed="favoriteMode === 'favorites'" @click="favoriteMode = 'favorites'">
                        Favorite
                    </button>
                    <button type="button" class="filter-icon-button" aria-label="Open filters" @click="show_filter()">
                        <img src="/src/assets/img/filter-icon.svg" alt="">
                    </button>
                </div>

                <section class="products-grid" :class="{ 'company-list': activeExploreTab === 'companies' }"
                    aria-label="Explore results">
                    <div
                        v-if="activeExploreTab === 'companies'"
                        v-for="company in filteredCompanies"
                        :key="`company-${company.company_id}`"
                        class="product-card company-product-card"
                        role="link"
                        tabindex="0"
                        @click="goto_company(company.company_id, company.product_id)"
                        @keydown.enter="goto_company(company.company_id, company.product_id)"
                    >
                        <span class="company-card-logo">
                            <img :src="company.company_logo || company.product_logo" @error="imageUrlAlt"
                                :alt="company.company_name">
                        </span>
                        <span class="company-card-info">
                            <strong>{{ company.company_name }}</strong>
                            <em>{{ companyCategory(company) }}</em>
                            <small>
                                <i class="bx bxs-map" aria-hidden="true"></i>
                                {{ productSpaces(company) || company.country || 'Location unavailable' }}
                                <span v-if="productSpaces(company) && company.country"> · {{ company.country }}</span>
                            </small>
                        </span>
                        <button type="button" class="card-favorite-button"
                            :aria-label="isCompanyFavorite(company.company_id) ? 'Remove company from favorites' : 'Add company to favorites'"
                            :aria-pressed="isCompanyFavorite(company.company_id)"
                            @click.stop="toggleCompanyFavorite(company)"
                            @keydown.enter.stop @keydown.space.stop>
                            <i :class="isCompanyFavorite(company.company_id) ? 'bx bxs-heart' : 'bx bx-heart'"
                                aria-hidden="true"></i>
                        </button>
                    </div>
                    <div
                        v-if="activeExploreTab === 'products'"
                        v-for="(brand, index) in filteredProducts"
                        :key="`${brand.company_id}-${brand.product_id}-${index}`"
                        class="product-card"
                        role="link"
                        tabindex="0"
                        @click="goto_product(brand.company_id, brand.product_id)"
                        @keydown.enter="goto_product(brand.company_id, brand.product_id)"
                    >
                        <span class="product-image">
                            <img :src="brand.product_logo" @error="imageUrlAlt" :alt="brand.product_name">
                        </span>
                        <span class="product-card-info">
                            <strong>{{ brand.product_name }}</strong>
                            <strong v-if="brand.company_name">{{ brand.company_name }}</strong>
                            <em>{{ productSpaces(brand) || 'Product' }}</em>
                        </span>
                        <button type="button" class="card-favorite-button"
                            :aria-label="isProductFavorite(brand) ? 'Remove product from favorites' : 'Add product to favorites'"
                            :aria-pressed="isProductFavorite(brand)"
                            @click.stop="toggleProductFavorite(brand)"
                            @keydown.enter.stop @keydown.space.stop>
                            <i :class="isProductFavorite(brand) ? 'bx bxs-heart' : 'bx bx-heart'"
                                aria-hidden="true"></i>
                        </button>
                    </div>
                    <div v-if="activeExploreTab === 'companies' && filteredCompanies.length === 0
                        || activeExploreTab === 'products' && filteredProducts.length === 0"
                        class="products-empty">
                        <i class="bx bx-box" aria-hidden="true"></i>
                        <p>No product found</p>
                    </div>
                </section>
            </div>

            <MainMenu :event_data="event_data" :unread_chat="unread_chat" :unread_notif="unread_notif"
                :unread_meeting="unread_meeting" :route_name="route_name" />

            <Transition name="filter-sheet">
                <div v-if="floatingFilter" class="filter-overlay" @click.self="close_filter()">
                    <section class="floating-filterwrap" role="dialog" aria-modal="true"
                        aria-labelledby="product-filter-title">
                        <div class="filter-sheet-handle" aria-hidden="true"></div>
                        <header class="header-filter">
                            <h2 id="product-filter-title">Filter Produk</h2>
                            <button type="button" class="filter-close-button" aria-label="Tutup filter"
                                @click="close_filter()">
                                <i class="bx bx-x" aria-hidden="true"></i>
                            </button>
                        </header>
                        <div class="body-filter">
                            <div class="bizconcept-filter" v-if="event_data.investment_fee_toggle == 'Y'">
                                <h4>Investment Fee</h4>
                                <div class="rangewrapper">
                                    <header>
                                        <p>Use slider or enter min and max</p>
                                    </header>
                                    <div class="price-input">
                                        <div class="field">
                                            <input type="number" class="input-min" value="0" aria-label="Minimum investment">
                                        </div>
                                        <div class="separator">-</div>
                                        <div class="field">
                                            <input type="number" class="input-max" value="5000000000"
                                                aria-label="Maximum investment">
                                        </div>
                                    </div>
                                    <div class="slider">
                                        <div class="progress"></div>
                                    </div>
                                    <div class="range-input">
                                        <input type="range" class="range-min" min="0" max="5000000000" value="0"
                                            step="1000000" aria-label="Minimum investment range">
                                        <input type="range" class="range-max" min="0" max="5000000000" value="5000000000"
                                            step="1000000" aria-label="Maximum investment range">
                                    </div>
                                </div>
                            </div>
                            <div class="bizconcept-filter">
                                <h4>Business Concept</h4>
                                <div class="checkbox-custom">
                                    <label v-for="bizconcept in bizconcept_data.bizconcept" @change="get_producttype()">
                                        <input type="radio" name="bizconcept" :value="bizconcept.bizconcept_id" checked
                                            v-if="bizconcept.checked == true">
                                        <input type="radio" name="bizconcept" :value="bizconcept.bizconcept_id" v-else>
                                        <span>{{bizconcept.bizconcept_name}}</span>
                                    </label>
                                </div>
                            </div>
                            <div class="bizconcept-filter" v-if="product_type.product_type">
                                <h4>Category</h4>
                                <div class="checkbox-custom2" id="producttype_filter">
                                    <label v-for="producttype in product_type.product_type">
                                        <input type="checkbox" name="producttype" :value="producttype.productype_id"
                                            checked v-if="producttype.checked == true">
                                        <input type="checkbox" name="producttype" :value="producttype.productype_id"
                                            v-else>
                                        <span>{{producttype.productype_name}}</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="button-wrapper">
                            <button type="button" class="btn btn-cancel-curve" @click="reset_filter()">
                                Reset
                            </button>
                            <button type="button" class="btn btn-main-curve" @click="save_filter()">
                                Terapkan
                            </button>
                        </div>
                    </section>
                </div>
            </Transition>
        </div>
    </main>
</template>
<style scoped>
    .products-page {
        min-height: 100dvh;
        background: #fff;
        color: #111;
        font-family: 'PlusJakartaSans', 'Helvetica', sans-serif;
    }

    .products-app {
        position: relative;
        height: 100dvh;
        overflow: hidden;
        background: #fff;
    }

    .products-header {
        height: 88px;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 0 18px 13px;
        border-bottom: 1px solid #dedede;
        box-shadow: 0 1px 2px rgb(0 0 0 / 5%);
    }

    .products-header h1 {
        margin: 0;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 16px;
        font-weight: 700;
        line-height: 1.2;
    }

    .header-compass {
        display: inline-flex;
        width: 19px;
        height: 19px;
        align-items: center;
        justify-content: center;
        color: #405d83;
    }

    .header-compass svg {
        width: 100%;
        height: 100%;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 1.6;
    }

    .products-content {
        height: calc(100dvh - 88px);
        overflow-y: auto;
        padding: 16px 16px 110px;
        scrollbar-width: none;
    }

    .products-content::-webkit-scrollbar {
        display: none;
    }

    .products-search {
        position: relative;
        height: 38px;
        min-width: 0;
        flex: 1;
    }

    .search-filter-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
    }

    .products-search i {
        position: absolute;
        z-index: 1;
        top: 50%;
        left: 12px;
        color: #71819a;
        font-size: 14px;
        transform: translateY(-50%);
    }

    .products-search input {
        width: 100%;
        height: 100%;
        padding: 0 12px 0 29px;
        border: 1px solid #d5dce7;
        border-radius: 10px;
        outline: none;
        background: #fff;
        color: #1c2838;
        font-family: inherit;
        font-size: 9px;
    }

    .products-search input:focus {
        border-color: #8398b3;
    }

    .products-search input::placeholder {
        color: #a0a9b7 !important;
    }

    .explore-filter-row {
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 9px;
    }

    .explore-filter-chip {
        min-width: 62px;
        height: 32px;
        padding: 0 13px;
        border: 1px solid #d5dce7;
        border-radius: 9px;
        background: #fff;
        color: #53647b;
        font-family: inherit;
        font-size: 10px;
    }

    .explore-filter-chip.active {
        border-color: #405d83;
        background: #405d83;
        color: #fff;
    }

    .explore-filter-row .filter-icon-button {
        width: 35px;
        height: 32px;
        margin-left: auto;
    }

    .explore-tabs {
        display: grid;
        height: 39px;
        grid-template-columns: 1fr 1fr;
        margin-bottom: 8px;
        border-bottom: 1px solid #d7dce4;
    }

    .explore-tabs button {
        position: relative;
        border: 0;
        border-radius: 10px 10px 0 0;
        background: transparent;
        color: #53647b;
        font-family: inherit;
        font-size: 12px;
    }

    .explore-tabs button.active {
        background: #e8edf5;
        color: #31435b;
    }

    .explore-tabs button.active::after {
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: #405d83;
        content: '';
    }

    .product-tabs {
        display: grid;
        height: 39px;
        grid-template-columns: 1fr;
        border-bottom: 1px solid #d7dce4;
    }

    .product-tab {
        position: relative;
        border: 0;
        background: transparent;
        color: #53647b;
        font-family: inherit;
        font-size: 10px;
    }

    .product-tab.active {
        border-radius: 10px 10px 0 0;
        background: #e8edf5;
        color: #31435b;
    }

    .product-tab.active::after {
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: #405d83;
        content: '';
    }

    .product-filters {
        display: flex;
        height: 40px;
        align-items: center;
        gap: 6px;
        justify-content: flex-start;
    }

    .filter-chip,
    .filter-icon-button {
        height: 34px;
        border: 1px solid #edf0f4;
        border-radius: 9px;
        background: #fff;
        color: #53647b;
        font-family: inherit;
        font-size: 8px;
    }

    .filter-chip {
        min-width: 80px;
        padding: 0 12px;
    }

    .filter-chip.selected {
        border-color: #405d83;
        background: #405d83;
        color: #fff;
    }

    .categories-chip {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
    }

    .categories-chip i {
        font-size: 12px;
    }

    .filter-icon-button {
        display: inline-flex;
        width: 38px;
        flex: 0 0 38px;
        align-items: center;
        justify-content: center;
        padding: 0;
    }

    .filter-icon-button img {
        width: 12px;
        height: 12px;
    }

    .products-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 7px;
    }

    .product-card {
        position: relative;
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border: 0;
        border-radius: 9px;
        background: #fff;
        box-shadow: 0 1px 3px rgb(0 0 0 / 12%);
        color: inherit;
        cursor: pointer;
        text-align: left;
    }

    .company-card-logo {
        display: flex;
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }

    .company-card-logo img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .company-card-info {
        display: flex;
        min-width: 0;
        flex: 1;
        flex-direction: column;
        gap: 2px;
    }

    .company-card-info strong {
        overflow: hidden;
        color: #141a23;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 10px;
        font-weight: 700;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .company-card-info em {
        overflow: hidden;
        color: #252a32;
        font-size: 9px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .company-card-info small {
        overflow: hidden;
        color: #46566e;
        font-size: 8px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .company-card-info small i {
        color: #405d83;
    }

    .company-card-favorite {
        flex: 0 0 auto;
        color: #405d83;
        font-size: 20px;
    }

    .card-favorite-button {
        display: grid;
        width: 28px;
        height: 28px;
        flex: 0 0 28px;
        place-items: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: #405d83;
        font-size: 19px;
        cursor: pointer;
    }

    .card-favorite-button[aria-pressed="true"] {
        color: #e6495b;
    }

    .products-grid:not(.company-list) .card-favorite-button {
        position: absolute;
        z-index: 1;
        top: 5px;
        right: 5px;
        background: rgb(255 255 255 / 90%);
    }

    .product-image {
        display: flex;
        width: 100%;
        height: 109px;
        flex: 0 0 109px;
        align-items: center;
        justify-content: center;
        padding: 10px 16px 4px;
    }

    .product-image img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .product-card-info {
        display: flex;
        min-height: 55px;
        flex-direction: column;
        align-items: flex-start;
        padding: 5px 9px 8px;
        line-height: 1.4;
    }

    .product-card-info strong {
        display: block;
        width: 100%;
        overflow: hidden;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 9px;
        font-weight: 700;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .product-card-info em {
        display: block;
        width: 100%;
        overflow: hidden;
        margin-top: 3px;
        color: #343434;
        font-size: 8px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .products-grid:not(.company-list) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
    }

    .products-grid:not(.company-list) .product-card {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 0;
        overflow: hidden;
        padding: 0;
        border: 1px solid #e0e0e0;
        border-radius: 11px;
        box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
    }

    .products-empty {
        grid-column: 1 / -1;
        padding: 42px 10px;
        color: #71819a;
        text-align: center;
    }

    .products-empty i {
        font-size: 30px;
    }

    .products-empty p {
        margin: 5px 0 0;
        font-size: 12px;
    }

    .filter-overlay {
        position: fixed;
        z-index: 120;
        inset: 0;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        background: rgb(20 30 45 / 42%);
    }

    .products-app .floating-filterwrap {
        position: relative;
        display: flex;
        width: min(100%, 450px);
        height: auto;
        max-height: min(86dvh, 720px);
        flex-direction: column;
        overflow: hidden;
        border-radius: 20px 20px 0 0;
        background: #fff;
        box-shadow: 0 -8px 30px rgb(0 0 0 / 14%);
    }

    .filter-sheet-handle {
        width: 38px;
        height: 4px;
        flex: 0 0 4px;
        align-self: center;
        margin: 9px 0 3px;
        border-radius: 4px;
        background: #d3d8df;
    }

    .products-app .header-filter {
        display: flex;
        min-height: 48px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        padding: 8px 48px !important;
        box-shadow: 0 1px 5px rgb(0 0 0 / 7%);
        color: #1c2838;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 15px;
    }

    .header-filter h2 {
        margin: 0;
        font: inherit;
        font-weight: 700;
    }

    .filter-close-button {
        position: absolute;
        top: 50%;
        right: 15px;
        display: inline-flex;
        width: 32px;
        height: 32px;
        align-items: center;
        justify-content: center;
        padding: 0;
        transform: translateY(-50%);
        border: 0;
        border-radius: 50%;
        background: #f2f4f7;
        color: #45566d;
        font-size: 21px;
    }

    .products-app .body-filter {
        height: auto;
        min-height: 0;
        flex: 1 1 auto;
        padding: 0 0 16px;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .products-app .bizconcept-filter {
        padding: 18px 20px 0;
    }

    .products-app .bizconcept-filter h4 {
        margin-bottom: 4px;
        color: #26364b;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 13px;
        font-weight: 700;
    }

    .products-app .checkbox-custom {
        gap: 8px;
        border-bottom-color: #edf0f4;
    }

    .products-app .button-wrapper {
        display: flex;
        flex: 0 0 auto;
        gap: 10px;
        padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
        border-top: 1px solid #edf0f4;
        background: #fff;
    }

    .products-app .button-wrapper .btn {
        min-width: 0;
        min-height: 42px;
        flex: 1;
        margin: 0;
        border-radius: 10px !important;
        font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
        font-size: 12px !important;
        font-weight: 700;
    }

    .products-app .button-wrapper .btn-cancel-curve {
        border-color: #405d83 !important;
        color: #405d83 !important;
    }

    .products-app .button-wrapper .btn-main-curve {
        background: #405d83 !important;
    }

    .filter-sheet-enter-active,
    .filter-sheet-leave-active {
        transition: background-color 240ms ease;
    }

    .filter-sheet-enter-active .floating-filterwrap,
    .filter-sheet-leave-active .floating-filterwrap {
        transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .filter-sheet-enter-from,
    .filter-sheet-leave-to {
        background-color: rgb(20 30 45 / 0%);
    }

    .filter-sheet-enter-from .floating-filterwrap,
    .filter-sheet-leave-to .floating-filterwrap {
        transform: translateY(100%);
    }

    @media (prefers-reduced-motion: reduce) {
        .filter-sheet-enter-active,
        .filter-sheet-leave-active,
        .filter-sheet-enter-active .floating-filterwrap,
        .filter-sheet-leave-active .floating-filterwrap {
            transition-duration: 1ms;
        }
    }

    @media (min-width: 600px) {
        .products-page {
            background: #f7f7f7;
        }

        .products-app {
            margin: 0 auto;
            box-shadow: 0 0 18px rgb(0 0 0 / 8%);
        }
    }
</style>