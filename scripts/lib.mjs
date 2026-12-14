// Soạn nội dung nhắc việc. Thông báo chỉ nêu số lượng, không đưa tên việc hay nội dung vào.
export const dayDiff=(due,today)=>Math.round((Date.parse(due)-Date.parse(today))/864e5);
export const vnToday=(now=Date.now())=>new Date(now+7*36e5).toISOString().slice(0,10);
const cnt=(l,today)=>({late:l.filter(t=>dayDiff(t.due,today)<0).length,soon:l.filter(t=>{const d=dayDiff(t.due,today);return d>=0&&d<=2}).length});
export function compose(tasks,users,today,force=false){
 const open=tasks.filter(t=>(t.status||0)<2&&t.due),grp=new Map();
 open.forEach(t=>{const k=t.gid||t.id;if(!grp.has(k))grp.set(k,t)});          // việc giao chung tính 1 lần cho đội
 const team=cnt([...grp.values()],today),out=[];
 for(const u of users){
  if(!(u.push&&u.push.length))continue;
  const m=cnt(open.filter(t=>t.assignee===u.id),today),parts=[];
  if(m.late)parts.push(`${m.late} việc quá hạn`);
  if(m.soon)parts.push(`${m.soon} việc sắp đến hạn (trong 2 ngày)`);
  let body=parts.length?"Bạn có "+parts.join(", ")+".":"";
  if((u.role==="doitruong"||u.role==="doipho")&&(team.late||team.soon))body+=(body?" ":"")+`Cả đội: ${team.late} quá hạn, ${team.soon} sắp đến hạn.`;
  if(!body){if(!force)continue;body="Thông báo thử: hiện không có việc quá hạn hay sắp đến hạn."}
  else if(force)body="[Thử] "+body;
  out.push({uid:u.id,subs:u.push,payload:{title:"Công việc & KPI",body,badge:m.late+m.soon,tag:"nhac-viec"}})}
 return out}
