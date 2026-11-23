<script>
    import { onBeforeUnmount, onMounted } from 'vue'
    import { useRouter } from 'vue-router'

    export default {
        name: 'SplashScreen',
        setup() {
            const router = useRouter()
            let redirectTimer

            onMounted(() => {
                const hasGuestToken = document.cookie
                    .split('; ')
                    .some(cookie => cookie.startsWith('guests_token='))
                redirectTimer = window.setTimeout(() => {
                    router.replace(hasGuestToken ? { name: 'home' } : { name: 'login-home' })
                }, 1800)
            })

            onBeforeUnmount(() => {
                window.clearTimeout(redirectTimer)
            })
        }
    }
</script>

<template>
    <main class="splash-screen">
        <img class="splash-logo" src="/src/assets/img/undangin-white.svg" alt="Undangin">
        <footer class="splash-footer">
            <p>{{ $t("Undangin Visitor") }}</p>
            <span>{{ $t("Apps Version 1.0") }}</span>
        </footer>
    </main>
</template>

<style scoped>
    .splash-screen {
        position: relative;
        display: grid;
        width: min(100%, 450px);
        min-height: 100vh;
        min-height: 100dvh;
        margin: 0 auto;
        place-items: center;
        overflow: hidden;
        background: #fafafa;
    }

    .splash-logo {
        width: 148px;
        height: auto;
        filter: brightness(0) saturate(100%) invert(13%) sepia(12%) saturate(1793%) hue-rotate(177deg) brightness(94%) contrast(91%);
        animation: splash-fade-in 600ms ease-out both;
    }

    .splash-footer {
        position: absolute;
        right: 0;
        bottom: 10.5%;
        left: 0;
        text-align: center;
        animation: splash-fade-in 800ms ease-out both;
    }

    .splash-footer p {
        margin: 0 0 3px;
        color: #64748b;
        font-family: 'PlusJakartaSans';
        font-size: 10px;
    }

    .splash-footer span {
        color: #d3d6dc;
        font-family: 'PlusJakartaSans';
        font-size: 9px;
    }

    @keyframes splash-fade-in {
        from {
            opacity: 0;
        }

        to {
            opacity: 1;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .splash-logo,
        .splash-footer {
            animation: none;
        }
    }
</style>
