<script>
import axios from 'axios';
import { Modal } from 'bootstrap';
import Swal from 'sweetalert2';
import { ErrorMessage, Field, Form } from 'vee-validate';
import LoadingAnimation from '../components/LoadingAnimation.vue';

export default {
    name: 'CompanyDetail',
    inject: ['firebase'],
    components: {
        ErrorMessage,
        Field,
        Form,
        LoadingAnimation,
    },
    data() {
        const { companyid, productid } = this.$route.params;
        const guestsToken = this.getCookie('guests_token');

        return {
            apiUrl: localStorage.getItem('apiPointing'),
            formProductDetail: {
                guests_token: guestsToken,
                device_id: localStorage.getItem('device_id'),
                company_id: companyid,
                product_id: productid,
                apps_type: 'web',
                prev_action: localStorage.getItem('prev_action'),
            },
            formProductList: {
                guests_token: guestsToken,
                device_id: localStorage.getItem('device_id'),
                apps_type: 'web',
                search: '',
                min_investment: 0,
                max_investment: 0,
                prev_action: localStorage.getItem('prev_action'),
            },
            formGet: {
                guests_token: guestsToken,
                apps_type: 'web',
            },
            formGetTimeslot: {
                guests_token: guestsToken,
                company_id: companyid,
                agenda_id: '',
            },
            formMeeting: {
                guests_token: guestsToken,
                exhibitor_id: '',
                company_id: companyid,
                agenda_id: '',
                time_slot: '',
                location_id: '',
                notes: '',
                interest_cb: [],
                prev_action: localStorage.getItem('prev_action'),
            },
            formChat: {
                guests_token: guestsToken,
                exhibitor_id: '',
                company_id: companyid,
                message: '',
                apps_type: 'web',
                device_id: localStorage.getItem('device_id'),
            },
            formSendChat: {
                guests_token: guestsToken,
                exhibitor_id: '',
                company_id: companyid,
                message: '',
                chat_name: '',
                apps_type: 'web',
                device_id: localStorage.getItem('device_id'),
            },
            eventData: {},
            companyDetail: {},
            companyProducts: [],
            agendaData: [],
            interestData: [],
            selectedInterests: [],
            maxInterestSelected: 1,
            meetingLocations: [],
            timeslots: [],
            activeTab: 'overview',
            isLoading: false,
            isSubmitting: false,
            productsLoadError: false,
            meetingModalElement: null,
            meetingModalTrigger: null,
            skipMeetingModalFocusRestore: false,
        };
    },
    computed: {
        companyName() {
            return this.companyDetail.company_name || 'Company Details';
        },
        companyAbout() {
            return this.companyDetail.company_description
                || this.companyDetail.company_about
                || this.companyDetail.company_profile_description
                || '';
        },
        companySpaces() {
            return Array.isArray(this.companyDetail.company_space)
                ? this.companyDetail.company_space.map(space => space.space_name).filter(Boolean).join(', ')
                : '';
        },
        companyConcepts() {
            return Array.isArray(this.companyDetail.company_bizconcept)
                ? this.companyDetail.company_bizconcept
                : [];
        },
        activeInterests() {
            return Array.isArray(this.interestData)
                ? this.interestData.filter(interest => interest.is_enabled === 'Y')
                    .sort((a, b) => a.sort_no - b.sort_no)
                : [];
        },
        activeTimeslots() {
            return Array.isArray(this.timeslots)
                ? this.timeslots.filter(timeslot => timeslot.is_enabled === 'Y')
                    .sort((a, b) => a.sort_no - b.sort_no)
                : [];
        },
    },
    mounted() {
        if (!this.formProductDetail.guests_token) {
            this.$router.replace('/');
            return;
        }

        this.meetingModalElement = document.getElementById('company_meeting_modal');
        if (this.meetingModalElement) {
            this.meetingModalElement.addEventListener('show.bs.modal', this.captureMeetingModalTrigger);
            this.meetingModalElement.addEventListener('hide.bs.modal', this.blurMeetingModalFocus);
            this.meetingModalElement.addEventListener('hidden.bs.modal', this.restoreMeetingModalFocus);
        }

        this.loadCompanyDetail();
    },
    beforeUnmount() {
        if (this.meetingModalElement) {
            this.meetingModalElement.removeEventListener('show.bs.modal', this.captureMeetingModalTrigger);
            this.meetingModalElement.removeEventListener('hide.bs.modal', this.blurMeetingModalFocus);
            this.meetingModalElement.removeEventListener('hidden.bs.modal', this.restoreMeetingModalFocus);
        }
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
        async loadCompanyDetail() {
            this.isLoading = true;
            const listMinInvestment = this.getCookie('min_investment');
            const listMaxInvestment = this.getCookie('max_investment');
            if (listMinInvestment !== null) {
                this.formProductList.min_investment = listMinInvestment;
            }
            if (listMaxInvestment !== null) {
                this.formProductList.max_investment = listMaxInvestment;
            }

            const detailRequest = axios({
                url: `${this.apiUrl}/v1/bizmatch/visitor/productdetail`,
                method: 'POST',
                data: this.formProductDetail,
            }).then(response => {
                if (Number(response.data.status) !== 200 || !response.data.products?.[0]) {
                    throw new Error(response.data.msg || 'Company details are unavailable.');
                }

                this.eventData = response.data;
                this.companyDetail = response.data.products[0];
                document.title = `${this.companyName} - Bizmatch by Undangin`;
            }).catch(error => {
                console.error('Unable to load company details.', error);
                Swal.fire({
                    title: this.$t("Unable to load company details"),
                    icon: 'error',
                    text: error.message || 'Please check your connection and try again.',
                }).then(() => this.$router.replace('/products'));
            });

            const productsRequest = axios({
                url: `${this.apiUrl}/v1/bizmatch/visitor/productlist`,
                headers: { 'Content-Type': 'text/plain' },
                method: 'POST',
                data: this.formProductList,
            }).then(response => {
                if (Number(response.data.status) !== 200) {
                    throw new Error(response.data.msg || 'Related products are unavailable.');
                }

                this.companyProducts = (response.data.products || []).filter(
                    product => String(product.company_id) === String(this.formProductDetail.company_id)
                );
            }).catch(error => {
                console.error('Unable to load related company products.', error);
                this.productsLoadError = true;
            });

            await Promise.all([detailRequest, productsRequest]);
            this.isLoading = false;
        },
        openProduct(product) {
            this.createCookie('company_id', product.company_id, 7);
            this.createCookie('product_id', product.product_id, 7);
            this.$router.push(`/productdetail/${product.company_id}-${product.product_id}`);
        },
        productSpaces(product) {
            return Array.isArray(product.company_space)
                ? product.company_space.map(space => space.space_name).filter(Boolean).join(', ')
                : '';
        },
        isRequired(value) {
            return value ? true : 'This field is required';
        },
        captureMeetingModalTrigger(event) {
            this.meetingModalTrigger = event.relatedTarget || document.activeElement;
        },
        blurMeetingModalFocus(event) {
            const activeElement = document.activeElement;
            if (event.currentTarget.contains(activeElement)) {
                activeElement.blur();
            }
        },
        restoreMeetingModalFocus() {
            if (!this.skipMeetingModalFocusRestore && this.meetingModalTrigger?.isConnected) {
                this.meetingModalTrigger.focus();
            }
        },
        async loadAppointmentOptions() {
            this.isLoading = true;
            try {
                const [agendaResponse, locationResponse, interestResponse] = await Promise.all([
                    axios.post(`${this.apiUrl}/v1/bizmatch/visitor/agendalist`, this.formGet),
                    axios.post(`${this.apiUrl}/v1/bizmatch/visitor/locationlist`, this.formGet),
                    axios.post(`${this.apiUrl}/v1/bizmatch/visitor/getinterest`, this.formGet),
                ]);
                this.agendaData = agendaResponse.data.agenda || [];
                this.meetingLocations = locationResponse.data.locations || [];
                this.interestData = interestResponse.data.list || [];
                this.maxInterestSelected = Number(interestResponse.data.max_interest_selected) || 1;
            } catch (error) {
                console.error('Unable to load appointment options.', error);
                Swal.fire({
                    title: this.$t("Unable to load appointment options"),
                    icon: 'error',
                    text: this.$t("Please try again."),
                });
            } finally {
                this.isLoading = false;
            }
        },
        async loadTimeslots() {
            this.formGetTimeslot.agenda_id = this.formMeeting.agenda_id;
            this.isLoading = true;
            try {
                const response = await axios.post(
                    `${this.apiUrl}/v1/bizmatch/visitor/newtimeslot`,
                    this.formGetTimeslot
                );
                this.timeslots = response.data.timeslot || [];
            } catch (error) {
                console.error('Unable to load appointment timeslots.', error);
                Swal.fire({
                    title: this.$t("Unable to load timeslots"),
                    icon: 'error',
                    text: this.$t("Please select the date again."),
                });
            } finally {
                this.isLoading = false;
            }
        },
        async submitMeeting() {
            this.formMeeting.exhibitor_id = this.eventData.exhibitor_id;
            this.formMeeting.interest_cb = this.selectedInterests;
            this.isSubmitting = true;
            try {
                const response = await axios.post(
                    `${this.apiUrl}/v1/bizmatch/visitor/meetingadd`,
                    this.formMeeting
                );
                if (Number(response.data.status) !== 200) {
                    throw new Error(response.data.msg || 'Unable to create appointment.');
                }

                const modalElement = document.getElementById('company_meeting_modal');
                if (modalElement) {
                    const modalHidden = new Promise(resolve => {
                        modalElement.addEventListener('hidden.bs.modal', resolve, { once: true });
                    });
                    this.skipMeetingModalFocusRestore = true;
                    Modal.getOrCreateInstance(modalElement).hide();
                    await modalHidden;
                    this.skipMeetingModalFocusRestore = false;
                }
                await Swal.fire({
                    title: this.$t("Success"),
                    icon: 'success',
                    html: response.data.msg,
                    timer: 2000,
                });
                this.$router.push('/meetups');
            } catch (error) {
                console.error('Unable to create appointment.', error);
                Swal.fire({
                    title: this.$t("Unable to create appointment"),
                    icon: 'error',
                    text: error.message || 'Please try again.',
                });
            } finally {
                this.isSubmitting = false;
            }
        },
        resetMeeting() {
            this.formMeeting.agenda_id = '';
            this.formMeeting.time_slot = '';
            this.formMeeting.location_id = '';
            this.formMeeting.notes = '';
            this.selectedInterests = [];
            this.timeslots = [];
        },
        async submitChat() {
            this.formChat.exhibitor_id = this.eventData.exhibitor_id;
            this.formSendChat.exhibitor_id = this.eventData.exhibitor_id;
            this.formSendChat.chat_name =
                `${this.eventData.evidenc}_${this.formChat.guests_token}_${this.eventData.exhibitor_id}`;
            this.formSendChat.message = this.formChat.message;
            this.isSubmitting = true;

            try {
                const response = await axios.post(
                    `${this.apiUrl}/v1/bizmatch/visitor/chatadd`,
                    this.formChat
                );
                let chatId = response.data.chat_id;
                if (Number(response.data.status) !== 200) {
                    const fallbackResponse = await axios.post(
                        `${this.apiUrl}/v1/bizmatch/visitor/chatsend`,
                        this.formSendChat
                    );
                    if (Number(fallbackResponse.data.status) !== 200) {
                        throw new Error(fallbackResponse.data.msg || response.data.msg || 'Unable to start chat.');
                    }
                    chatId = fallbackResponse.data.chat_id;
                }

                const db = this.firebase.firestore();
                const chatName =
                    `${this.eventData.evidenc}_${this.formChat.guests_token}_${this.eventData.exhibitor_id}`;
                await db.collection('chats').doc(this.eventData.evidenc)
                    .collection('groups').doc(this.formChat.guests_token)
                    .collection('group').doc(chatName)
                    .collection('messages').add({
                        message: this.formChat.message,
                        photo_profile: 'https://panorama.undangin.com/awassets/img/visitor-icon.png',
                        sender: JSON.parse(localStorage.getItem('visitor_data') || '{}').fullname,
                        time: Date.now(),
                        userToken: this.formChat.guests_token,
                    });
                // this.$router.push(`/chatdetail/${chatId}`);
                setTimeout(function () {
                    window.location = '/chatdetail/'+ chatId;
                }, 500);
            } catch (error) {
                console.error('Unable to start company chat.', error);
                Swal.fire({
                    title: this.$t("Unable to start chat"),
                    icon: 'error',
                    text: error.message || 'Please try again.',
                });
            } finally {
                this.isSubmitting = false;
            }
        },
        clearChat() {
            this.formChat.message = '';
        },
        imageUrlAlt(event) {
            event.target.src = '/src/assets/img/default.svg';
        },
    },
};
</script>

<template>
    <main class="company-detail-page">
        <LoadingAnimation v-if="isLoading" />
        <div class="company-detail-app">
            <header class="company-detail-header">
                <router-link to="/products" aria-label="Back to explore">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </router-link>
                <h1>{{ $t("Company Details") }}</h1>
                <span aria-hidden="true"></span>
            </header>

            <div class="company-detail-content">
                <section class="company-banner" :class="{ 'has-event-banner': eventData.event_poster }">
                    <img v-if="eventData.event_poster" :src="eventData.event_poster" alt="" @error="imageUrlAlt">
                    <div class="company-logo">
                        <img v-if="companyDetail.company_logo" :src="companyDetail.company_logo" :alt="companyName"
                            @error="imageUrlAlt">
                        <span v-else>{{ companyName.slice(0, 1) }}</span>
                    </div>
                </section>

                <section class="company-summary">
                    <h2>{{ companyName }}</h2>
                    <p class="company-industry" v-if="companyConcepts.length">
                        <span v-for="(concept, index) in companyConcepts" :key="concept.bizconcept_name">
                            {{ concept.bizconcept_name }}<span v-if="index + 1 < companyConcepts.length">, </span>
                        </span>
                    </p>
                    <p class="company-location" v-if="companySpaces || companyDetail.country">
                        <i class="bx bxs-map" aria-hidden="true"></i>
                        {{ companySpaces }}<span v-if="companySpaces && companyDetail.country"> · </span>
                        {{ companyDetail.country }}
                    </p>
                </section>

                <section class="company-social-links" v-if="companyDetail.instagram
                    || companyDetail.tiktok_url
                    || companyDetail.youtube_url
                    || companyDetail.facebook_url
                    || companyDetail.twitter_url">
                    <a v-if="companyDetail.instagram" :href="companyDetail.instagram" target="_blank"
                        rel="noopener noreferrer">
                        <img src="/src/assets/img/instagram-icon.svg" alt=""><span>{{ $t("Instagram") }}</span>
                    </a>
                    <a v-if="companyDetail.tiktok_url" :href="companyDetail.tiktok_url" target="_blank"
                        rel="noopener noreferrer">
                        <img src="/src/assets/img/tiktok-logo.svg" alt=""><span>{{ $t("Tik Tok") }}</span>
                    </a>
                    <a v-if="companyDetail.youtube_url" :href="companyDetail.youtube_url" target="_blank"
                        rel="noopener noreferrer">
                        <i class="bx bxl-youtube" aria-hidden="true"></i><span>{{ $t("YouTube") }}</span>
                    </a>
                    <a v-if="companyDetail.facebook_url" :href="companyDetail.facebook_url" target="_blank"
                        rel="noopener noreferrer">
                        <img src="/src/assets/img/facebook-icon.svg" alt=""><span>{{ $t("Facebook") }}</span>
                    </a>
                    <a v-if="companyDetail.twitter_url" :href="companyDetail.twitter_url" target="_blank"
                        rel="noopener noreferrer">
                        <img src="/src/assets/img/twitterx.svg" alt=""><span>X</span>
                    </a>
                </section>

                <section class="company-contact-actions"
                    v-if="eventData.chat_toggle === 'Y' || eventData.meetup_toggle === 'Y'">
                    <button v-if="eventData.chat_toggle === 'Y'" type="button" class="company-chat-action"
                        data-bs-toggle="modal" data-bs-target="#company_chat_modal">
                        <i class="bx bx-message-rounded-dots" aria-hidden="true"></i> {{ $t("Send Message") }} </button>
                    <button v-if="eventData.meetup_toggle === 'Y'" type="button" class="company-meeting-action"
                        data-bs-toggle="modal" data-bs-target="#company_meeting_modal"
                        @click="loadAppointmentOptions()">
                        <i class="bx bx-calendar" aria-hidden="true"></i> {{ $t("Make Appointment") }} </button>
                </section>

                <nav class="company-tabs" role="tablist" aria-label="Company information">
                    <button type="button" role="tab" :aria-selected="activeTab === 'overview'"
                        :class="{ active: activeTab === 'overview' }" @click="activeTab = 'overview'">{{ $t("Overview") }} </button>
                    <button type="button" role="tab" :aria-selected="activeTab === 'products'"
                        :class="{ active: activeTab === 'products' }" @click="activeTab = 'products'">{{ $t("Products") }} </button>
                </nav>

                <section v-if="activeTab === 'overview'" class="company-overview">
                    <h3>{{ $t("About Company") }}</h3>
                    <p v-if="companyAbout" v-html="companyAbout"></p>
                    <p v-else>{{ $t("Browse this company's profile and related products below.") }}</p>
                    <a v-if="companyDetail.product_url" :href="companyDetail.product_url" target="_blank"
                        rel="noopener noreferrer">
                        <span>{{ $t("Website") }}</span><i class="bx bx-globe" aria-hidden="true"></i>
                    </a>
                    <a v-if="companyDetail.brochure" :href="companyDetail.brochure" target="_blank"
                        rel="noopener noreferrer">
                        <span>{{ $t("Download E-Brochure") }}</span><i class="bx bx-download" aria-hidden="true"></i>
                    </a>
                    <a v-if="companyDetail.promo_url" :href="companyDetail.promo_url" target="_blank"
                        rel="noopener noreferrer">
                        <span>{{ $t("Products Catalog") }}</span><i class="bx bx-download" aria-hidden="true"></i>
                    </a>
                </section>

                <section v-else class="company-products">
                    <div class="company-products-heading">
                        <h3>{{ $t("Recommended Products") }}</h3>
                        <span v-if="companyProducts.length">{{ $t("View All Products") }} <i class="bx bx-right-arrow-alt"></i></span>
                    </div>
                    <div v-if="companyProducts.length" class="company-product-scroller">
                        <button v-for="product in companyProducts" :key="product.product_id" type="button"
                            class="company-product-card" @click="openProduct(product)">
                            <span class="company-product-image">
                                <img :src="product.product_logo" :alt="product.product_name" @error="imageUrlAlt">
                            </span>
                            <span class="company-product-copy">
                                <strong>{{ product.product_name }}</strong>
                                <small>{{ productSpaces(product) || companyName }}</small>
                            </span>
                        </button>
                    </div>
                    <p v-if="productsLoadError" class="company-products-empty">{{ $t("Unable to load this company's products. Please try again later.") }} </p>
                    <p v-else-if="companyProducts.length === 0" class="company-products-empty">{{ $t("No other products found for this company.") }} </p>
                </section>
            </div>
        </div>

        <div class="modal fade company-modal company-appointment-modal" id="company_meeting_modal"
            tabindex="-1" aria-hidden="true">
            <div class="modal-dialog company-modal-dialog">
                <div class="modal-content company-modal-content">
                    <div class="company-modal-header">
                        <button type="button" class="company-modal-back" data-bs-dismiss="modal" aria-label="Close"
                                @click="resetMeeting()">
                            <i class="bx bx-left-arrow-alt"></i>
                        </button>
                        <h2>{{ $t("Make your Appointment") }}</h2>
                        <i class="bx bx-info-circle company-modal-info" aria-hidden="true"></i>
                    </div>
                    <div class="company-modal-body">
                        <Form class="company-modal-form" @submit="submitMeeting" v-slot="{ errors }">
                            <div class="company-modal-intro">
                                <h3>{{ $t("Add your Appointment") }}</h3>
                                <p>{{ $t("with") }} {{ companyName }}</p>
                            </div>
                            <div class="company-modal-field">
                                <label for="company_meeting_date">{{ $t("Agenda") }}</label>
                                <div class="company-select-wrap">
                                    <Field as="select" id="company_meeting_date" name="date_slot"
                                        :rules="isRequired" v-model="formMeeting.agenda_id"
                                        @change="loadTimeslots" :class="{ errorfield: errors.date_slot }">
                                    <option value="" disabled>{{ $t("Choose Agenda") }}</option>
                                    <option v-for="agenda in agendaData" :key="agenda.id" :value="agenda.id">
                                        {{ agenda.agenda_name }} - {{ agenda.agenda_date }}
                                    </option>
                                </Field>
                                    <i class="bx bx-chevron-down" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="date_slot" />
                            </div>
                            <div class="company-modal-field">
                                <label for="company_meeting_location">{{ $t("Location") }}</label>
                                <div class="company-select-wrap">
                                    <Field as="select" id="company_meeting_location" name="location"
                                        :rules="isRequired" v-model="formMeeting.location_id"
                                        :class="{ errorfield: errors.location }">
                                        <option value="" disabled>{{ $t("Choose Location") }}</option>
                                        <option v-for="location in meetingLocations" :key="location.location_id"
                                            :value="location.location_id">
                                            {{ location.location_name }}
                                        </option>
                                    </Field>
                                    <i class="bx bx-chevron-down" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="location" />
                            </div>
                            <div class="company-modal-field">
                                <label for="company_meeting_timeslot">{{ $t("Choose Time") }}</label>
                                <div class="company-select-wrap">
                                    <Field as="select" id="company_meeting_timeslot" name="time_slot"
                                        :rules="isRequired" v-model="formMeeting.time_slot"
                                        :class="{ errorfield: errors.time_slot }">
                                        <option value="" disabled>{{ $t("Choose Schedule") }}</option>
                                        <option v-for="timeslot in activeTimeslots" :key="timeslot.time_slot"
                                            :value="timeslot.time_slot" :disabled="timeslot.booked === 'Y'">
                                            {{ timeslot.time_slot }}{{ timeslot.booked === 'Y' ? ' (Booked)' : '' }}
                                        </option>
                                    </Field>
                                    <i class="bx bx-calendar company-select-calendar" aria-hidden="true"></i>
                                </div>
                                <ErrorMessage class="notif-verror" name="time_slot" />
                            </div>
                            <div class="company-modal-field">
                                <label for="company_meeting_notes">{{ $t("Notes") }}</label>
                                <textarea id="company_meeting_notes" v-model="formMeeting.notes" rows="3"
                                    :placeholder="$t('Type your notes')"></textarea>
                            </div>
                            <div class="company-modal-interests">
                                <label class="company-interest-heading">{{ $t("Choose one or more you interested") }}</label>
                                <div v-for="interest in activeInterests" :key="interest.interest_id"
                                    class="company-interest-option">
                                    <input :id="`company-interest-${interest.interest_id}`"
                                        v-model="selectedInterests" type="checkbox" :value="interest.interest_id"
                                        :disabled="selectedInterests.length >= maxInterestSelected
                                            && !selectedInterests.includes(interest.interest_id)">
                                    <label :for="`company-interest-${interest.interest_id}`">
                                        {{ interest.interest_options }}
                                    </label>
                                </div>
                                <p v-if="selectedInterests.length < 1" class="notif-verror">{{ $t("Select at least one interest.") }} </p>
                            </div>
                            <div class="company-modal-actions">
                                <button type="button" class="company-modal-cancel" data-bs-dismiss="modal"
                                    @click="resetMeeting()">{{ $t("Cancel") }} </button>
                                <button type="submit" class="company-modal-submit"
                                    :disabled="selectedInterests.length < 1 || isSubmitting">
                                    {{ isSubmitting ? 'Loading...' : 'Make Appointment' }}
                                </button>
                            </div>
                        </Form>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal fade company-modal company-chat-modal" id="company_chat_modal"
            tabindex="-1" aria-hidden="true">
            <div class="modal-dialog company-modal-dialog">
                <div class="modal-content company-modal-content">
                    <div class="company-modal-header">
                        <button type="button" class="company-modal-back" data-bs-dismiss="modal" aria-label="Close"
                            @click="clearChat()">
                            <i class="bx bx-left-arrow-alt"></i>
                        </button>
                        <h2>{{ $t("Send Message") }}</h2>
                        <i class="bx bx-info-circle company-modal-info" aria-hidden="true"></i>
                    </div>
                    <div class="company-modal-body">
                        <Form class="company-modal-form company-chat-form" @submit="submitChat" v-slot="{ errors }">
                            <div class="company-modal-intro">
                                <h3>{{ $t("Message Company") }}</h3>
                                <p>{{ $t("to") }} {{ companyName }}</p>
                            </div>
                            <div class="company-modal-field">
                                <label for="company_chat_message">{{ $t("Your Message") }}</label>
                                <Field as="textarea" id="company_chat_message" name="message" rows="3"
                                    v-model="formChat.message"
                                    :placeholder="$t('Type your message here')" :rules="isRequired"
                                    :class="{ errorfield: errors.message }" />
                                <ErrorMessage class="notif-verror" name="message" />
                            </div>
                            <div class="company-modal-actions">
                                <button type="button" class="company-modal-cancel" data-bs-dismiss="modal"
                                    @click="clearChat()">{{ $t("Cancel") }} </button>
                                <button type="submit" class="company-modal-submit" :disabled="isSubmitting">
                                    {{ isSubmitting ? 'Loading...' : 'Send' }}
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
.company-detail-page {
    min-height: 100dvh;
    background: #eef0f4;
    color: #23344e;
    font-family: 'PlusJakartaSans', 'Helvetica', sans-serif;
}

.company-detail-app {
    display: flex;
    width: min(100%, 450px);
    height: 100dvh;
    flex-direction: column;
    overflow: hidden;
    margin: 0 auto;
    background: #eef0f4;
}

.company-detail-header {
    display: flex;
    height: 58px;
    flex: 0 0 58px;
    align-items: center;
    gap: 10px;
    padding: 0 14px;
    background: #fff;
    box-shadow: 0 1px 5px rgb(26 39 61 / 8%);
}

.company-detail-header a {
    display: grid;
    width: 24px;
    height: 32px;
    place-items: center;
    color: #405d83;
    font-size: 20px;
    text-decoration: none;
}

.company-detail-header h1 {
    flex: 1;
    margin: 0;
    color: #1d2b40;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 14px;
    font-weight: 700;
}

.company-detail-header > span {
    width: 24px;
}

.company-detail-content {
    flex: 1;
    overflow-y: auto;
    padding: 0 16px 24px;
    scrollbar-width: none;
}

.company-detail-content::-webkit-scrollbar {
    display: none;
}

.company-banner {
    position: relative;
    height: 156px;
    margin: 0 -16px;
    background: linear-gradient(135deg, #173b62, #327c99);
}

.company-banner > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.company-logo {
    position: absolute;
    bottom: -27px;
    left: 16px;
    display: grid;
    width: 54px;
    height: 54px;
    overflow: hidden;
    place-items: center;
    border: 3px solid #fff;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 2px 6px rgb(0 0 0 / 10%);
    color: #405d83;
    font-size: 22px;
    font-weight: 700;
}

.company-logo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.company-summary {
    padding: 34px 0 9px;
}

.company-summary h2 {
    margin: 0;
    color: #1d2b40;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 15px;
    font-weight: 700;
}

.company-summary p {
    margin: 4px 0 0;
    font-size: 12px;
}

.company-industry {
    color: #45566d;
    font-style: italic;
}

.company-location {
    color: #71819a;
}

.company-location i {
    color: #405d83;
}

.company-social-links {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin: 7px 0 10px;
}

.company-social-links a {
    display: flex;
    min-width: 0;
    height: 72px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid #edf0f4;
    border-radius: 12px;
    background: #fff;
    color: #202a39;
    font-size: 12px;
    text-decoration: none;
}

.company-social-links a > i,
.company-social-links a > img {
    width: 22px;
    height: 22px;
    color: #405d83;
    font-size: 22px;
    object-fit: contain;
}

.company-social-links span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.company-contact-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 10px;
}

.company-contact-actions button {
    display: flex;
    min-width: 0;
    height: 38px;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 0;
    border-radius: 9px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
}

.company-chat-action {
    flex: 0 0 34%;
    background: #fff;
    color: #405d83;
}

.company-meeting-action {
    flex: 1;
    background: #1769f5;
    color: #fff;
}

.company-tabs {
    display: grid;
    height: 48px;
    grid-template-columns: 1fr 1fr;
    padding: 0 12px;
    border-radius: 12px 12px 0 0;
    border-bottom: 1px solid #bac5d5;
    background: #fff;
}

.company-tabs button {
    position: relative;
    border: 0;
    background: transparent;
    color: #536c91;
    font-family: inherit;
    font-size: 12px;
}

.company-tabs button.active::after {
    position: absolute;
    right: 12%;
    bottom: -1px;
    left: 12%;
    height: 2px;
    background: #1769f5;
    content: '';
}

.company-overview {
    min-height: 210px;
    padding: 16px 11px 20px;
    border-radius: 0 0 12px 12px;
    background: #fff;
}

.company-overview h3 {
    margin: 0 0 8px;
    color: #172235;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 12px;
    font-weight: 700;
}

.company-overview p {
    margin: 0 0 12px;
    color: #374151;
    font-size: 12px;
    line-height: 1.5;
    overflow-wrap: anywhere;
}

.company-overview :deep(p) {
    margin: 0 0 8px;
}

.company-overview a {
    display: flex;
    min-height: 38px;
    align-items: center;
    justify-content: space-between;
    margin-top: 9px;
    padding: 0 12px;
    border-radius: 10px;
    background: #e7f0ff;
    color: #536c91;
    font-size: 12px;
    text-decoration: none;
}

.company-overview a i {
    color: #405d83;
    font-size: 17px;
}

.company-products {
    min-height: 210px;
    padding: 16px 11px 22px;
    border-radius: 0 0 12px 12px;
    background: #fff;
}

.company-products-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
}

.company-products-heading h3 {
    margin: 0;
    color: #172235;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 12px;
    font-weight: 700;
}

.company-products-heading > span {
    color: #1769f5;
    font-size: 10px;
    white-space: nowrap;
}

.company-product-scroller {
    display: flex;
    gap: 9px;
    overflow-x: auto;
    margin: 0 -2px;
    padding: 0 2px 3px;
    scrollbar-width: none;
    scroll-snap-type: x mandatory;
}

.company-product-scroller::-webkit-scrollbar {
    display: none;
}

.company-product-card {
    display: flex;
    width: 126px;
    min-width: 126px;
    flex: 0 0 126px;
    flex-direction: column;
    overflow: hidden;
    padding: 0;
    border: 1px solid #e6e8ed;
    border-radius: 12px;
    background: #fff;
    color: #172235;
    text-align: left;
    scroll-snap-align: start;
}

.company-product-image {
    display: flex;
    width: 100%;
    height: 118px;
    align-items: center;
    justify-content: center;
    padding: 12px;
}

.company-product-image img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.company-product-copy {
    display: grid;
    min-height: 72px;
    gap: 3px;
    padding: 7px 9px 10px;
}

.company-product-copy strong,
.company-product-copy small {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
}

.company-product-copy strong {
    font-size: 12px;
    line-height: 1.35;
}

.company-product-copy small {
    color: #71819a;
    font-size: 10px;
    font-style: italic;
    line-height: 1.3;
}

.company-products-empty {
    margin: 12px 4px;
    color: #71819a;
    font-size: 12px;
}

.company-modal .company-modal-dialog {
    width: min(100%, 450px);
    max-width: 450px;
    height: 100dvh;
    margin: 0 auto;
}

.company-modal .company-modal-content {
    display: flex;
    height: 100%;
    flex-direction: column;
    overflow: hidden;
    border: 0;
    border-radius: 0;
    background: #fafafa;
}

.company-modal-header {
    display: flex;
    min-height: 58px;
    flex: 0 0 58px;
    align-items: center;
    gap: 10px;
    padding: 0 16px;
    border-bottom: 1px solid #e1e4e9;
    background: #fff;
}

.company-modal-back {
    display: grid;
    width: 20px;
    height: 32px;
    flex: 0 0 20px;
    place-items: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: #405d83;
    font-size: 19px;
}

.company-modal-header h2 {
    flex: 1;
    margin: 0;
    color: #111827;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 15px;
    font-weight: 700;
}

.company-modal-info {
    color: #405d83;
    font-size: 18px;
}

.company-modal-body {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    padding: 13px 15px calc(14px + env(safe-area-inset-bottom));
    background: #fafafa;
    overscroll-behavior: contain;
}

.company-modal-form {
    display: flex;
    min-height: 100%;
    flex-direction: column;
}

.company-modal-intro {
    margin-bottom: 11px;
}

.company-modal-intro h3 {
    margin: 0;
    color: #111;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 13px;
    font-weight: 700;
}

.company-modal-intro p {
    margin: 2px 0 0;
    color: #333;
    font-size: 10px;
}

.company-modal-field {
    display: grid;
    gap: 5px;
    margin-bottom: 10px;
}

.company-modal-field > label,
.company-interest-heading {
    margin: 0;
    color: #202020;
    font-size: 10px;
    font-weight: 500;
}

.company-select-wrap {
    position: relative;
}

.company-select-wrap select,
.company-modal-field textarea {
    display: block;
    width: 100%;
    min-height: 40px;
    padding: 0 34px 0 12px;
    border: 1px solid #cbd4e1;
    border-radius: 8px;
    outline: none;
    background: #fbfbfc;
    color: #334155;
    font-family: inherit;
    font-size: 11px;
    box-shadow: none;
}

.company-select-wrap select {
    appearance: none;
    -webkit-appearance: none;
}

.company-select-wrap select:invalid,
.company-select-wrap select option[value=""],
.company-modal-field textarea::placeholder {
    color: #a7adb7;
    font-style: italic;
}

.company-select-wrap > i {
    position: absolute;
    top: 50%;
    right: 11px;
    color: #405d83;
    font-size: 16px;
    pointer-events: none;
    transform: translateY(-50%);
}

.company-modal-field textarea {
    min-height: 60px;
    padding: 11px 12px;
    resize: vertical;
}

.company-modal-field textarea:focus,
.company-select-wrap select:focus {
    border-color: #8398b3;
}

.company-modal-interests {
    display: grid;
    gap: 6px;
    margin-top: 2px;
}

.company-interest-option {
    display: flex;
    align-items: flex-start;
    gap: 6px;
}

.company-interest-option input {
    width: 13px;
    height: 13px;
    flex: 0 0 13px;
    margin: 1px 0 0;
    accent-color: #405d83;
}

.company-interest-option label {
    margin: 0;
    color: #282828;
    font-size: 10px;
    line-height: 1.4;
}

.company-modal-interests .notif-verror {
    margin: 0;
    font-size: 10px;
}

.company-modal-actions {
    display: grid;
    gap: 7px;
    margin-top: auto;
    padding-top: 18px;
}

.company-modal-actions button {
    width: 100%;
    min-height: 40px;
    border-radius: 9px;
    font-family: 'PlusJakartaSans', 'Helvetica-Bold', sans-serif;
    font-size: 12px;
    font-weight: 600;
}

.company-modal-cancel {
    border: 1px solid #aebbd0;
    background: #eef1f6;
    color: #405d83;
}

.company-modal-submit {
    border: 0;
    background: #218329;
    color: #fff;
}

.company-modal-submit:disabled {
    opacity: 0.65;
}

.company-chat-form .company-modal-field {
    flex: 1;
    align-content: start;
}

.company-chat-form .company-modal-field textarea {
    min-height: 130px;
}

@media (max-width: 360px) {
    .company-product-card {
        width: 118px;
        min-width: 118px;
        flex-basis: 118px;
    }
}
</style>
