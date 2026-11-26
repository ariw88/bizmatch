<script>
    export default {
        name: 'FeatureUnavailable',
        computed: {
            featureTitle() {
                return this.$route.name === 'ask-ai'
                    ? this.$t('Ask AI')
                    : this.$t('Facility')
            },
            featureIcon() {
                return this.$route.name === 'ask-ai' ? 'bx-bot' : 'bx-bulb'
            },
        },
    }
</script>

<template>
    <main class="feature-unavailable-page">
        <div class="app-page feature-unavailable-app">
            <header class="feature-header">
                <router-link to="/home" class="feature-back" :aria-label="$t('Back to home')">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </router-link>
                <h1>{{ featureTitle }}</h1>
                <span class="feature-header-spacer" aria-hidden="true"></span>
            </header>
            <section class="feature-empty-state">
                <div class="feature-empty-icon">
                    <i :class="['bx', featureIcon]" aria-hidden="true"></i>
                </div>
                <h2>{{ featureTitle }}</h2>
                <p>{{ $t('Information is not available yet.') }}</p>
                <router-link to="/home" class="feature-home-link">
                    {{ $t('Back to home') }}
                </router-link>
            </section>
        </div>
    </main>
</template>

<style scoped>
    .feature-unavailable-page {
        min-height: 100vh;
        background: #f5f6f8;
    }

    .feature-unavailable-app {
        display: flex;
        min-height: 100vh;
        flex-direction: column;
        background: #fff;
    }

    .feature-header {
        display: grid;
        min-height: 66px;
        grid-template-columns: 36px 1fr 36px;
        align-items: center;
        gap: 10px;
        padding: 10px 18px;
        border-bottom: 1px solid #e8ebf0;
        background: #fff;
    }

    .feature-back {
        display: grid;
        width: 34px;
        height: 34px;
        place-items: center;
        border-radius: 50%;
        background: #eef1f5;
        color: #405d83;
        font-size: 22px;
        text-decoration: none;
    }

    .feature-header h1 {
        margin: 0;
        color: #23395f;
        font-family: 'Helvetica-Bold';
        font-size: 16px;
        text-align: center;
    }

    .feature-empty-state {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 32px 24px 80px;
        text-align: center;
    }

    .feature-empty-icon {
        display: grid;
        width: 76px;
        height: 76px;
        place-items: center;
        border-radius: 24px;
        background: #edf4ff;
        color: #405d83;
        font-size: 42px;
    }

    .feature-empty-state h2 {
        margin: 20px 0 8px;
        color: #23395f;
        font-family: 'Helvetica-Bold';
        font-size: 18px;
    }

    .feature-empty-state p {
        margin: 0;
        color: #71819a;
        font-family: 'Helvetica';
        font-size: 13px;
    }

    .feature-home-link {
        margin-top: 22px;
        padding: 10px 18px;
        border-radius: 9px;
        background: #405d83;
        color: #fff;
        font-family: 'Helvetica-Bold';
        font-size: 12px;
        text-decoration: none;
    }
</style>
