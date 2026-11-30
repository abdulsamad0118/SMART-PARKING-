self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text() || "Your SmartPark booking needs attention." }; }
  const title = data.title || "SmartPark booking reminder";
  const options = {
    body: data.body || "Check your parking booking.",
    icon: "/parking-hero.png",
    badge: "/parking-hero.png",
    tag: `smartpark-${data.bookingReference || "booking"}-${data.event || "reminder"}`,
    renotify: true,
    data: { url: "/", bookingReference: data.bookingReference || "" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) return client.focus();
    }
    if (clients.openWindow) return clients.openWindow(target);
  })());
});
