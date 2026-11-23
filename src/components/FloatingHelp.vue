<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'FloatingHelp',
    data() {
        return {
            apiUrl: localStorage.getItem('apiPointing'),
            helpData: {},
            isOpen: false,
            isLoading: false,
            isAtPageBottom: false,
        };
    },
    watch: {
        '$route'() {
            this.$nextTick(this.updateHelpVisibility);
            if (['chats', 'chatdetail'].includes(this.$route.name)) this.isOpen = false;
        },
    },
    mounted() {
        window.addEventListener('bizmatch:open-help', this.showHelp);
        window.addEventListener('scroll', this.updateHelpVisibility, { passive: true });
        document.addEventListener('scroll', this.updateHelpVisibility, { passive: true, capture: true });
        window.addEventListener('resize', this.updateHelpVisibility);
        this.updateHelpVisibility();
    },
    beforeUnmount() {
        window.removeEventListener('bizmatch:open-help', this.showHelp);
        window.removeEventListener('scroll', this.updateHelpVisibility);
        document.removeEventListener('scroll', this.updateHelpVisibility, true);
        window.removeEventListener('resize', this.updateHelpVisibility);
    },
    methods: {
        updateHelpVisibility(event) {
            const target = event?.target;
            if (target instanceof HTMLElement && target !== document.documentElement && target !== document.body) {
                const overflowY = window.getComputedStyle(target).overflowY;
                const isScrollable = ['auto', 'scroll', 'overlay'].includes(overflowY)
                    && target.scrollHeight > target.clientHeight;

                if (isScrollable) {
                    this.isAtPageBottom = target.scrollHeight - target.clientHeight - target.scrollTop <= 2;
                    return;
                }
            }

            const pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
            const maxScroll = pageHeight - window.innerHeight;
            this.isAtPageBottom = maxScroll > 0 && maxScroll - window.scrollY <= 2;
        },
        getCookie(name) {
            const cookie = document.cookie.split('; ').find(item => item.startsWith(`${name}=`));
            return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
        },
        async showHelp() {
            this.isOpen = true;
            this.isLoading = true;
            try {
                const response = await axios.post(
                    `${this.apiUrl}/v1/bizmatch/visitor/helpbuttoncategory`,
                    {
                        guests_token: this.getCookie('guests_token'),
                        apps_type: 'web',
                    },
                    { headers: { 'Content-Type': 'text/plain' } },
                );
                this.helpData = response.data || {};
            } catch (error) {
                console.error('Unable to load help categories.', error);
                this.isOpen = false;
                await Swal.fire({
                    title: this.$t("Unable to load help"),
                    icon: 'error',
                    text: this.$t("Please try again later."),
                });
            } finally {
                this.isLoading = false;
            }
        },
        async hitHelp(help) {
            try {
                const response = await axios.post(
                    `${this.apiUrl}/v1/bizmatch/visitor/hithelp`,
                    {
                        guests_token: this.getCookie('guests_token'),
                        category_id: help.category_id,
                    },
                    { headers: { 'Content-Type': 'text/plain' } },
                );
                if (Number(response.data.status) !== 200) {
                    await Swal.fire({
                        title: this.$t("Warning"),
                        icon: 'warning',
                        html: response.data.msg,
                    });
                }
            } catch (error) {
                console.error('Unable to record help selection.', error);
                await Swal.fire({
                    title: this.$t("Unable to contact help"),
                    icon: 'error',
                    text: this.$t("Please try again later."),
                });
            }
        },
    },
};
</script>

<template>
    <button
        v-if="!['chats', 'chatdetail'].includes($route.name)"
        type="button"
        class="floating-help-button"
        :class="{ 'is-hidden': isAtPageBottom }"
        :aria-hidden="isAtPageBottom"
        :tabindex="isAtPageBottom ? -1 : 0"
        aria-label="Open help"
        @click="showHelp"
    >
        <img src="/src/assets/img/helpwhite.svg" width="45" height="45" alt="Help">
    </button>

    <div v-if="isOpen" class="floating-help-overlay" @click.self="isOpen = false">
        <section class="floating-help-dialog" role="dialog" aria-modal="true" aria-labelledby="floating-help-title">
            <header>
                <h2 id="floating-help-title">{{ $t("Help Category") }}</h2>
                <button type="button" aria-label="Close help" @click="isOpen = false">
                    <i class="bx bx-x" aria-hidden="true"></i>
                </button>
            </header>
            <div class="floating-help-categories">
                <p v-if="isLoading">{{ $t("Loading help categories...") }}</p>
                <template v-for="help in helpData.list" :key="help.category_id">
                    <a v-if="help.is_enabled === 'Y'"
                        :href="`https://wa.me/${String(helpData.pic_phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`${helpData.welcome_message || ''} ${help.help_category}`)}`"
                        target="_blank" rel="noopener noreferrer" @click="hitHelp(help)">
                        {{ help.help_category }}
                    </a>
                </template>
                <p v-if="!isLoading && (!helpData.list || !helpData.list.some(help => help.is_enabled === 'Y'))">{{ $t("No help categories are available right now.") }} </p>
            </div>
        </section>
    </div>
</template>

<style scoped>
.floating-help-button {
    position: fixed;
    z-index: 98;
    right: max(16px, calc((100vw - 450px) / 2 + 16px));
    bottom: calc(104px + env(safe-area-inset-bottom));
    display: grid;
    width: 76px;
    height: 76px;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: #405d83;
    box-shadow: 0 5px 16px rgb(23 39 61 / 28%);
    color: #fff;
    cursor: pointer;
}

.floating-help-button.is-hidden {
    visibility: hidden;
    pointer-events: none;
}

.floating-help-button > i {
    font-size: 41px;
}

.floating-help-badge {
    position: absolute;
    top: 50%;
    left: 17px;
    padding: 2px 3px;
    border: 1px solid #fff;
    border-radius: 2px;
    background: #405d83;
    color: #fff;
    font-family: Arial, sans-serif;
    font-size: 7px;
    font-weight: 700;
    line-height: 1;
    transform: translateY(-50%);
}

.floating-help-overlay {
    position: fixed;
    z-index: 1200;
    inset: 0;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    overflow-y: auto;
    padding: 50px 10px 24px;
    background: rgb(0 0 0 / 50%);
}

.floating-help-dialog {
    width: min(100%, 430px);
    padding: 20px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 12px 35px rgb(0 0 0 / 18%);
}

.floating-help-dialog header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ccc;
}

.floating-help-dialog h2 {
    margin: 0;
    color: #222;
    font-size: 18px;
    font-weight: 700;
}

.floating-help-dialog header button {
    position: absolute;
    top: -5px;
    right: 0;
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border: 1px solid #7d7d7d;
    border-radius: 50%;
    background: #7d7d7d;
    color: #fff;
    font-size: 20px;
}

.floating-help-categories {
    max-height: min(420px, 65dvh);
    overflow-y: auto;
}

.floating-help-categories a {
    display: block;
    margin: 10px 0;
    padding: 10px 20px;
    border: 1px solid #356883;
    border-radius: 10px;
    color: #356883;
    font-size: 14px;
    text-align: center;
    text-decoration: none;
}

.floating-help-categories a:hover {
    background: #356883;
    color: #fff;
}

.floating-help-categories p {
    margin: 12px 0;
    color: #66758b;
    font-size: 12px;
    text-align: center;
}

@media (max-width: 380px) {
    .floating-help-button {
        width: 66px;
        height: 66px;
    }

    .floating-help-button > i {
        font-size: 36px;
    }
}
</style>
