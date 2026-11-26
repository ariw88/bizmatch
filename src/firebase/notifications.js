export async function showForegroundNotification(payload) {
    if (!("Notification" in window)) {
        throw new Error("This browser does not support notifications.");
    }

    if (Notification.permission !== "granted") {
        throw new Error(`Notification permission is ${Notification.permission}.`);
    }

    if (!("serviceWorker" in navigator)) {
        throw new Error("This browser does not support service workers.");
    }

    const notification = payload.notification || payload.data;
    if (!notification || !notification.title) {
        throw new Error("The FCM payload does not contain a notification title.");
    }

    const registration = await navigator.serviceWorker.ready;
    const target = notification.click_action || notification.link || (payload.data && payload.data.link);

    await registration.showNotification(notification.title, {
        body: notification.body,
        icon: notification.icon,
        image: notification.image,
        data: {
            url: target ? new URL(target, window.location.origin).href : window.location.href,
        },
    });

    return notification;
}
