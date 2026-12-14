// Service worker Simpanin
// Tugas utamanya: menangkap gambar yang dibagikan dari menu "Bagikan" Android.

const SHARE_CACHE = "simpanin-share";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === "POST" && url.pathname === "/share-target") {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          // Bisa lebih dari satu gambar sekaligus
          const files = formData.getAll("image").filter((f) => f && typeof f !== "string");
          if (files.length) {
            const cache = await caches.open(SHARE_CACHE);
            for (const old of await cache.keys()) await cache.delete(old);
            for (let i = 0; i < files.length && i < 10; i++) {
              await cache.put(
                `/shared-image-${i}`,
                new Response(files[i], { headers: { "content-type": files[i].type || "image/png" } }),
              );
            }
            return Response.redirect("/tambah?share=1", 303);
          }
        } catch {
          // jatuh ke bawah
        }
        return Response.redirect("/tambah?share=gagal", 303);
      })(),
    );
  }
  // Request lain dibiarkan lewat seperti biasa (tidak di-cache).
});

// ===== Notifikasi pengingat deadline =====
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Simpanin", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Simpanin";
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: data.tag || "simpanin",
        renotify: true,
        // getaran berirama "sim-pa-nin"
        vibrate: [120, 70, 120, 70, 320],
        data: { url: data.url || "/" },
      });
      // Kalau aplikasi sedang terbuka, mainkan nada khas Simpanin
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      wins.forEach((w) => w.postMessage({ type: "simpanin:jingle" }));
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if ("focus" in w) {
          await w.focus();
          if ("navigate" in w) await w.navigate(url);
          return;
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
