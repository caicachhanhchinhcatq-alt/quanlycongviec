// Chạy theo lịch trên GitHub Actions: đọc Firestore, gửi nhắc việc tới các máy đã bật thông báo.
import admin from "firebase-admin";
import webpush from "web-push";
import {compose,vnToday} from "./lib.mjs";
const need=n=>{const v=process.env[n];if(!v){console.error("Thiếu biến "+n+" (GitHub → Settings → Secrets).");process.exit(1)}return v};
admin.initializeApp({credential:admin.credential.cert(JSON.parse(need("FIREBASE_SERVICE_ACCOUNT")))});
const db=admin.firestore(),today=vnToday(),force=process.env.FORCE==="true";
const cfg=(await db.doc("config/push").get()).data()||{};
if(!cfg.vapid){console.error("Chưa có khóa công khai: vào app → Cài đặt → Khóa gửi thông báo → Tạo khóa.");process.exit(1)}
webpush.setVapidDetails(need("VAPID_SUBJECT"),cfg.vapid,need("VAPID_PRIVATE_KEY"));
const [ts,us]=await Promise.all([db.collection("tasks").get(),db.collection("users").get()]);
const jobs=compose(ts.docs.map(d=>({id:d.id,...d.data()})),us.docs.map(d=>({id:d.id,...d.data()})),today,force);
let ok=0,fail=0,gone=0;
for(const j of jobs){
 const dead=new Set();
 for(const s of j.subs){
  try{await webpush.sendNotification({endpoint:s.ep,keys:s.k},JSON.stringify(j.payload),{TTL:6*3600,urgency:"normal"});ok++}
  catch(e){if(e.statusCode===404||e.statusCode===410){dead.add(s.ep);gone++}else{fail++;console.error("Lỗi gửi, mã",e.statusCode||"",String(e.body||e.message).slice(0,120))}}}
 if(dead.size)await db.doc("users/"+j.uid).update({push:j.subs.filter(s=>!dead.has(s.ep))})}
console.log(`Ngày ${today}: ${jobs.length} người nhận, gửi được ${ok}, lỗi ${fail}, máy hết hạn đã gỡ ${gone}.`);
if(fail&&!ok)process.exit(1);
