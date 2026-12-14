// Service worker: cho phép cài ứng dụng (không lưu cache) và nhận thông báo đẩy nhắc việc.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",()=>{});
// Safari buộc phải hiện thông báo ngay khi nhận push, nên luôn gọi showNotification.
self.addEventListener("push",e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():""}}
 const n=+d.badge||0,nv=self.navigator;
 e.waitUntil(Promise.all([
  self.registration.showNotification(d.title||"Công việc & KPI",{body:d.body||"Có việc cần chú ý.",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"nhac-viec",renotify:true,data:{url:d.url||"./"}}),
  nv&&nv.setAppBadge?(n?nv.setAppBadge(n):nv.clearAppBadge()).catch(()=>{}):null]))});
self.addEventListener("notificationclick",e=>{
 e.notification.close();const u=(e.notification.data&&e.notification.data.url)||"./";
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l)if("focus" in c)return c.focus();return clients.openWindow(u)}))});
