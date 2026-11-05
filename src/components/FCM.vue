<script>
    import {
        inject,
        ref
    } from 'vue'
    import {
        usePush
    } from 'notivue'
    import Swal from 'sweetalert2';

    export default {
        //options api
        inject: ['firebase'],
        data() {
            return {
                events_id: '22889',
                device_id: '',
            }
        },
        mounted() {
            // console.log('Firebase cloud messaging object', this.$messaging)
            // this.get_token()
        },
        //composition api
        setup() {
            const firebase = inject('firebase')
            const messaging = firebase.messaging()
            const token = ref(null)
            const payloaddata = ref([])
            // const push = usePush()

            // console.log('Firebase cloud messaging object', messaging)
            // var is = this
            messaging
                .getToken({
                    vapidKey: "BG4W7t55KV8e-0UOw6iGJQXSir1NyVRgvszn671kMV__9wDBKMcNt82nS4PwFAnWN7FbmAtV8XVhAmYGCuBCalM",
                })
                .then((currentToken) => {
                    if (currentToken) {
                        token.value = currentToken
                        // console.log("client token", currentToken);
                    } else {
                        // console.log(
                        //     "No registration token available. Request permission to generate one."
                        // );
                    }
                })
                .catch((err) => {
                    // console.log("An error occurred while retrieving token. ", err);
                });

            let enableForegroundNotification = true;
            var myUrl = "";
            messaging.onMessage(function (payload) {
                payloaddata.value = payload.notification
                console.log('notif', payload.notification);

                if (enableForegroundNotification) {
                    let notification = payload.notification;
                    const notificationTitle = notification.title;
                    const notificationOptions = {
                        body: notification.body,
                        icon: notification.icon
                    };
                    myUrl = payload.notification.link;
                    self.addEventListener('notificationclick', function (event) {
                        event.waitUntil(self.clients.openWindow(myUrl));
                        event.notification.close();
                    });
                    navigator.serviceWorker
                        .getRegistrations()
                        .then((registration) => {
                            registration[0].showNotification(notificationTitle, notificationOptions);
                        });
                    Swal.fire({
                        title: notification.title,
                        text: notification.body,
                        imageUrl: notification.image,
                        imageHeight: 80,
                        showConfirmButton: true,
                        showCancelButton: false,
                        confirmButtonText: "Open",
                        cancelButtonText: "Close",
                        reverseButtons: false,
                        // timer: 2000
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.location = notification.click_action;
                            setTimeout(function () {
                                location.reload();
                            }, 5000);
                        }
                    });

                    // setTimeout(() => {
                    //     location.reload();
                    // }, 2100);
                }
            });

            const copyToClipboard = async (value) => {

                try {
                    await navigator.clipboard.writeText(value);
                    alert('Content copied to clipboard')
                } catch (err) {
                    alert('Failed to copy: ', err);
                }

            }


            return {
                token,
                payloaddata,
                copyToClipboard
            }
        },
        methods: {
            get_token() {
                var device_id = $('#device_id').val();
                this.device_id = device_id
                console.log("token ", this.device_id);
            }
        }
    }
</script>



<template>
</template>