

firebase.initializeApp(firebaseConfig);const auth=firebase.auth(),db=firebase.firestore(),stg=firebase.storage(),FV=firebase.firestore.FieldValue;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),p2=n=>String(n).padStart(2,'0');
const MO=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],cap=s=>s?s[0].toUpperCase()+s.slice(1):'',nm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,''),rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2800)},main=h=>$('#main').innerHTML=h;
let idleT=null;const idleReset=()=>{clearTimeout(idleT);if(S&&S.user)idleT=setTimeout(()=>{toast('Signed out after 60 minutes of inactivity');auth.signOut()},36e5)};
['click','keydown','touchstart'].forEach(e=>document.addEventListener(e,()=>idleReset(),{passive:true}));
window.addEventListener('error',e=>{console.error(e.error||e.message);toast('Something went wrong. Please retry; if it continues, reload the page.')});
Chart.defaults.color='#8a94a6';window.addEventListener('unhandledrejection',e=>{console.error(e.reason);if(S.user&&/permission|insufficient/i.test(String(e.reason&&e.reason.message)))main('<p><b>Permission denied.</b> Update Firestore Rules (see below) and reload.</p>')});
/* ---------- Datasets (fixed keys, so data never goes "missing") ---------- */
const INC=[['sn','Battery sr. no'],['ri','Reported issues'],['fb','Fr. Ver, bms name'],['bf','BMS_fw_Version'],['bv','Batt. Volt'],['dt','Date','date'],['fi','Finding'],['sh','Shout'],['mo','Months','month'],['sd','Source of data'],['c2','Column2'],['mf','Manufacturing date','mfg']];
const LGC=[['sn','Battery sr. no'],['ri','Reported issues'],['hn','Sr. no hint'],['iv','Iot fw. Ver.'],['bf','BMS_fw_Version'],['bv','Batt. Volt'],['dt','Issue date','date'],['mo','Months','month'],['fi','Eng remark Findings'],['sh','Shout'],['sd','Source of data'],['js','Job sheet no'],['mf','MFG Date','mfg']];
const DS={INC:{n:'INC',c:INC},LG:{n:'LG (Livguard)',c:LGC},TK:{n:'Trontek (TK)',c:LGC},BSS:{n:'BSS',c:[['sn','Station ID'],['nm','Station name'],['pa','Partner'],['ci','City'],['fw','Firmware'],['dt','Last packet','date'],['sv','Station volt'],['st','Status'],['rm','Remarks']]}};
DS.MST={n:'Battery master',c:[['sn','Battery sr. no'],['mf','Mfg date','mfg'],['fb','Fr. Ver'],['bf','SW ver'],['cf','Config ver'],['iv','IoT ver']]};
const GB=['INC','LG','TK'],isB=ds=>GB.includes(ds),AL={ri:['reportedissuesdate'],dt:['date','issuedate','lastpacket'],mo:['month'],fi:['finding','findings','engremark'],mf:['manufacturingdate','mfgdate']};
const NAV=[['Batteries',[['dashB','Dashboard','📊'],['INC','INC','INC'],['LG','LG (Livguard)','LG'],['TK','Trontek (TK)','TK'],['trend','Monthly issue trend','📈'],['fail','Failure dashboard','⚠️'],['cmp','Compare batteries','⚖️'],['rep','Repeat batteries','🔁'],['bat','Manufacturing batch analysis','🏭']]],['Data check',[['chk','Pending / data check','✅']]],['Master data',[['MST','Battery master','📋']]],['Custom',[['boards','Custom dashboards','🧩'],['depl','Deployment report','📑']]],['BSS',[['dashS','BSS dashboard','📊'],['BSS','BSS data','BSS']]],['Photos',[['photos','Photo dashboard','🖼️']]],['Admin',[['cset','CRM settings','🔧'],['mgr','Data manager','🗂️'],['users','Users','👥']]]];
let S={role:'user',user:null,v:'dashB',yr:String(new Date().getFullYear()),mo:'',ds:'',pg:0,q:'',rp:'week'},ST={},ROWS={},LD={},CHS={},X={},IMP={};const isA=()=>S.role==='admin';let DCN=null,GR={};S.bd=null;
/* ---------- Sidebar modes: 0 full, 1 icons only, 2 hidden (saved on this device) ---------- */
const sbGet=()=>{try{return+localStorage.getItem('crm_sb')||0}catch(e){return 0}};S.sb=sbGet();
function sbApply(){const m=S.sb;$('#side').classList.toggle('mini',m===1);$('#side').classList.toggle('hid',m===2);document.body.classList.toggle('sbh',m===2);$('#sbf').style.display=m===2&&S.user?'block':'none'}
function sbCycle(){S.sb=(S.sb+1)%3;try{localStorage.setItem('crm_sb',S.sb)}catch(e){}sbApply()}
/* ---------- Dates ---------- */
const fD=d=>`${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()}`,fDT=d=>{let h=d.getHours();const a=h<12?'AM':'PM';h=h%12||12;return`${fD(d)}, ${p2(h)}:${p2(d.getMinutes())}:${p2(d.getSeconds())} ${a}`};
const mi=s=>{s=String(s??'').trim().toLowerCase();if(!s)return 0;return/^\d+$/.test(s)?+s:MO.findIndex(m=>s.startsWith(m))+1};
function pdt(s,mon,ord){s=String(s??'').trim();if(!s)return null;
 if(/^\d{5}(\.\d+)?$/.test(s)){const t=new Date(Date.UTC(1899,11,30)+Math.round(+s*864e5));return new Date(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes(),t.getUTCSeconds())}
 const m=s.match(/^(\d{1,4})[\/\-. ](\d{1,2})[\/\-. ](\d{1,4})(?:[,\sT]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]m)?)?$/i);if(!m)return null;
 let a=+m[1],b=+m[2],y=+m[3],dd,mm;
 if(m[1].length===4){y=a;mm=b;dd=+m[3]}else{if(y<100)y+=2000;
  if(a>12){dd=a;mm=b}else if(b>12){mm=a;dd=b}else if(mon&&a!==b&&(a===mon||b===mon)){if(a===mon){mm=a;dd=b}else{dd=a;mm=b}}else if(ord==='DM'){dd=a;mm=b}else{mm=a;dd=b}}
 let h=+m[4]||0;const ap=(m[7]||'').toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;
 const d=new Date(y,mm-1,dd,h,+m[5]||0,+m[6]||0);return d.getMonth()===mm-1&&d.getDate()===dd?d:null}
function wkOf(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=t.getUTCFullYear();return y+'-W'+p2(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7))}
const ymOf=r=>{if(!r.ts)return'nodate';const d=new Date(r.ts);return d.getFullYear()+'-'+p2(d.getMonth()+1)},yrOf=r=>r.ts?String(new Date(r.ts).getFullYear()):'nodate';
const T0=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()})(),tat=r=>r.mt?Math.round((T0-r.mt)/864e5):'';
function norm(ds,o,ord){const w=[],r={id:rid()},cs=DS[ds].c,mc=cs.find(c=>c[2]==='month'),mon=mc?mi(o[mc[0]]):0;
 cs.forEach(([k,,t])=>{let v=String(o[k]??'').trim();
  if(t==='date'){if(!v)w.push('Date is blank');else{const d=pdt(v,mon,ord);if(!d)w.push('Unreadable date: '+v);else{r.ts=d.getTime();v=fDT(d);if(mon&&d.getMonth()+1!==mon)w.push(`Month column (${o[mc[0]]}) does not match date ${v}`)}}}
  if(t==='mfg'&&v){const d=pdt(v,0,'DM');if(!d)w.push('Unreadable manufacturing date: '+v);else{r.mt=d.getTime();v=fD(d)}}
  r[k]=v.slice(0,2000)});
 if(mc&&!r[mc[0]]&&r.ts)r[mc[0]]=cap(MO[new Date(r.ts).getMonth()]);return{r,w}}
/* ---------- Stats (small docs: totals per month / week / mfg month, so dashboards stay cheap at 1M+ rows) ---------- */
function bump(ds,rows,s){const m={},w={},f={};rows.forEach(r=>{const y=ymOf(r);m[y]=(m[y]||0)+1;if(r.ts){const k=wkOf(new Date(r.ts));w[k]=(w[k]||0)+1}if(r.mt){const d=new Date(r.mt),k=d.getFullYear()+'-'+p2(d.getMonth()+1);f[k]=(f[k]||0)+1}});
 const inc=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,FV.increment(s*v)]));return db.collection('stats').doc(ds).set({m:inc(m),w:inc(w),f:inc(f)},{merge:true})}
async function loadST(){const s=await db.collection('stats').get();ST={};s.forEach(d=>ST[d.id]=d.data())}
const sumMap=(dl,k)=>{const o={};dl.forEach(ds=>Object.entries((ST[ds]||{})[k]||{}).forEach(([a,v])=>o[a]=(o[a]||0)+v));Object.keys(o).forEach(a=>o[a]>0||delete o[a]);return o};
const years=()=>{const y=new Set([String(new Date().getFullYear())]);Object.keys(sumMap(Object.keys(DS),'m')).forEach(k=>k!=='nodate'&&y.add(k.slice(0,4)));return[...y].sort().reverse()};
/* ---------- Row storage: rows are packed 400 per document (chunks) ---------- */
const su=u=>/^https:\/\//.test(String(u))?u:'#',strip=r=>{const o={...r};delete o._c;return o},cdoc=(ds,ym,bid,a)=>({ds,ym,dy:ds+'|'+(ym==='nodate'?ym:ym.slice(0,4)),dm:ds+'|'+ym,bid,n:a.length,j:JSON.stringify(a),at:Date.now()});
async function ensure(dl,y=S.yr){for(const ds of dl){const yy=ds==='MST'?'all':y;LD[ds]=LD[ds]||new Set();if(LD[ds].has('all')||LD[ds].has(yy))continue;
 const s=await(yy==='all'?db.collection('chunks').where('ds','==',ds):db.collection('chunks').where('dy','==',ds+'|'+yy)).get();ROWS[ds]=ROWS[ds]||new Map();
 s.forEach(d=>JSON.parse(d.data().j).forEach(r=>{r._c=d.id;ROWS[ds].set(r.id,r)}));LD[ds].add(yy)}}
const rowsF=(ds,yr,mo)=>[...(ROWS[ds]||new Map()).values()].filter(r=>ds==='MST'||((yr==='all'||yrOf(r)===yr)&&(!mo||ymOf(r).slice(5)===mo))),rowsOf=ds=>rowsF(ds,S.yr,S.mo),reset=ds=>{delete LD[ds];delete ROWS[ds]};
async function saveRows(ds,rows,bid){const g={},docs=[];rows.forEach(r=>(g[ymOf(r)]=g[ymOf(r)]||[]).push(r));
 Object.entries(g).forEach(([ym,a])=>{for(let i=0;i<a.length;i+=400)docs.push(cdoc(ds,ym,bid,a.slice(i,i+400)))});
 for(let i=0;i<docs.length;i+=15){const b=db.batch();docs.slice(i,i+15).forEach(d=>b.set(db.collection('chunks').doc(),d));await b.commit();const p=$('#ps');if(p)p.textContent=`Saving… ${Math.min(i+15,docs.length)}/${docs.length} blocks`}
 await bump(ds,rows,1)}
async function putRow(ds,r){const ym=ymOf(r),s=await db.collection('chunks').where('dm','==',ds+'|'+ym).where('bid','==','manual').get(),d=s.docs.find(x=>x.data().n<300),ref=d?d.ref:db.collection('chunks').doc();
 await db.runTransaction(async t=>{const c=d?await t.get(ref):null,a=c&&c.exists?JSON.parse(c.data().j):[];a.push(strip(r));t.set(ref,cdoc(ds,ym,'manual',a))});r._c=ref.id}
async function changeRow(old,nr){const ref=db.collection('chunks').doc(old._c);
 await db.runTransaction(async t=>{const c=await t.get(ref);if(!c.exists)return;let a=JSON.parse(c.data().j);a=nr?a.map(x=>x.id===old.id?strip(nr):x):a.filter(x=>x.id!==old.id);t.update(ref,{j:JSON.stringify(a),n:a.length})})}
async function saveRow(ds,old,nr){const same=old&&ymOf(old)===ymOf(nr);
 if(old){if(same){nr._c=old._c;await changeRow(old,nr)}else{await changeRow(old,null);await putRow(ds,nr)}await bump(ds,[old],-1)}else await putRow(ds,nr);
 await bump(ds,[nr],1);(ROWS[ds]=ROWS[ds]||new Map()).set(nr.id,nr)}
async function rmPhoto(r){if(r&&r.pp){try{await stg.ref(r.pp).delete()}catch(e){}try{await db.collection('photos').doc(r.id).delete()}catch(e){}}}
async function delRow(ds,id){if(!confirm('Delete this entry?'))return;const r=ROWS[ds].get(id);await changeRow(r,null);await bump(ds,[r],-1);await rmPhoto(r);ROWS[ds].delete(id);await loadST();render()}
async function delChunks(ds,snap){const all=[];snap.docs.forEach(d=>all.push(...JSON.parse(d.data().j)));
 for(let i=0;i<snap.docs.length;i+=400){const b=db.batch();snap.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}
 for(const r of all.filter(x=>x.pp))await rmPhoto(r);await bump(ds,all,-1);reset(ds);await loadST();return all.length}
/* ---------- Auth ---------- */
const login=async()=>{try{await auth.signInWithEmailAndPassword($('#em').value,$('#pw').value)}catch(e){alert(e.message)}};
auth.onAuthStateChanged(async u=>{S.user=null;
 if(!u){$('#login').style.display='';$('#side').style.display=$('#main').style.display='none';$('#sbf').style.display='none';return}
 const ur=db.collection('users').doc(u.uid);let d=await ur.get();
 if(!d.exists){alert('No access yet. Ask an admin to create your user.');auth.signOut();return}
 if(d.data().active===false){alert('This user is disabled.');auth.signOut();return}
 S.role=d.data().role;S.user=u;$('#who').textContent=d.data().name+' ('+S.role+')';$('#login').style.display='none';$('#side').style.display='';$('#main').style.display='';sbApply();idleReset();await loadGR();await loadCols();await loadPerm();await loadDep();try{await loadST()}catch(e){nav();main('<div class="card" style="max-width:640px"><b style="font-size:18px">Firestore permission error</b><p>'+esc(e.message)+'</p><p>Open Firebase console &gt; Firestore Database &gt; Rules and allow signed-in users to read/write the collections <code>stats</code>, <code>chunks</code>, <code>batches</code>, <code>users</code> and <code>config</code>. Then reload this page.</p></div>');return}render()});
const nBadge=()=>DCN!=null?DCN:DSK().reduce((a,d)=>a+Math.max(0,((ST[d]||{}).m||{}).nodate||0),0);
function nav(){const nb=nBadge();$('#nav').innerHTML=NAV.map(([g,it])=>g==='Admin'&&!isA()?'':`<div class="gt">${g}</div>`+it.map(([k,n,ic])=>`<a class="${k===S.v?'on':''}" title="${esc(n)}" onclick="go('${k}')"><i class="ic">${ic}</i><span class="tx">${n}</span>${k==='chk'&&nb>0?`<span class="badge nb">${nb.toLocaleString()}</span>`:''}</a>`).join('')).join('')}
const go=v=>{bFlushNow();S.v=v;S.pg=0;S.q='';S.ds='';S.bd=null;BD.cur=null;render()};
async function render(){if(!S.user)return;nav();Object.values(CHS).forEach(c=>c.destroy());CHS={};X={};main('<p class="mu">Loading…</p>');
 try{if(DS[S.v])await tablePage(S.v);else await({dashB:()=>dash('B'),dashS:()=>dash('S'),rep,bat,mgr,users,trend,photos,cmp,fail,chk,cset,depl,boards:()=>S.bd?boardPage():boardList()}[S.v])()}catch(e){main('<p>Error: '+esc(e.message)+'</p>');console.error(e)}}
/* ---------- Shared UI ---------- */
const sel=(o,v,on,all)=>`<select onchange="${on}">${all!=null?`<option value="">${all}</option>`:''}${o.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${a==v?'selected':''}>${esc(b)}</option>`}).join('')}</select>`;
const yrSel=()=>'Year '+sel([['all','All years'],...years(),['nodate','No date']],S.yr,"S.yr=this.value;S.pg=0;render()"),moSel=()=>sel(MO.map((m,i)=>[p2(i+1),cap(m)]),S.mo,"S.mo=this.value;render()",'All months');
const xb=id=>`<span class="xb"><button onclick="exp('${id}','x')" title="Excel: chart picture + table + raw rows">Excel</button><button onclick="exp('${id}','d')" title="Only the numbers shown here">Data</button>${X[id]&&X[id].raw?`<button onclick="exp('${id}','r')" title="All underlying raw rows">Raw</button>`:''}<button onclick="exp('${id}','p')">PDF</button></span>`;
const shn=(n,u)=>{let s=String(n).replace(/[\\\/?*\[\]:]/g,' ').trim().slice(0,31)||'Sheet',b=s,i=2;while(u.has(s.toLowerCase()))s=b.slice(0,28)+' '+i++;u.add(s.toLowerCase());return s},
 numy=v=>typeof v==='string'&&/^-?\d+(\.\d+)?$/.test(v.trim())?+v:v,
 dlBlob=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)},
 cvImg=id=>{const cv=id&&$('#'+id);if(!cv||!cv.width)return null;const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);g.drawImage(cv,0,0);return o.toDataURL('image/png')},
 fn=c=>c.t.replace(/[\\\/:*?"<>|]/g,' ');
async function exp(id,t){const c=X[id];if(!c)return;
 if(t==='d'||t==='r'){const wb=XLSX.utils.book_new(),u=new Set();
  if(t==='r'&&c.raw)c.raw.forEach(([n,h,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h.map(sc),...sa(r)]),shn(n,u)));else XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([c.h.map(sc),...sa(c.r.map(a=>a.map(numy)))]),shn(c.t,u));
  XLSX.writeFile(wb,fn(c)+(t==='r'?' - raw data':' - data')+'.xlsx');return}
 if(t==='x'){const img=cvImg(c.cv);
  if(!window.ExcelJS){const wb=XLSX.utils.book_new(),u=new Set();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[c.t],[c.sub],[],c.h.map(sc),...sa(c.r.map(a=>a.map(numy)))]),shn('Summary',u));(c.raw||[]).forEach(([n,h,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h.map(sc),...sa(r)]),shn('Raw - '+n,u)));XLSX.writeFile(wb,fn(c)+'.xlsx');toast('Chart picture library not loaded - exported tables only');return}
  toast('Preparing Excel…');const wb=new ExcelJS.Workbook(),u=new Set(),ws=wb.addWorksheet(shn(img?'Chart & data':'Data',u));
  ws.addRow([c.t]).font={bold:true,size:14};ws.addRow([c.sub+'  |  Generated '+fDT(new Date())]);
  if(img){const im=wb.addImage({base64:img,extension:'png'});ws.addImage(im,{tl:{col:0,row:3},ext:{width:760,height:Math.round(760*$('#'+c.cv).height/$('#'+c.cv).width)}});while(ws.rowCount<26)ws.addRow([])}else ws.addRow([]);
  const hr=ws.addRow(c.h.map(sc));hr.font={bold:true,color:{argb:'FFFFFFFF'}};hr.eachCell(x=>{x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF9F0F14'}}});
  c.r.forEach(r=>ws.addRow(r.map(x=>sc(numy(x)))));ws.getColumn(1).width=40;for(let i=2;i<=c.h.length;i++)ws.getColumn(i).width=16;
  (c.raw||[]).forEach(([n,h,r])=>{const w=wb.addWorksheet(shn('Raw - '+n,u));w.addRow(h.map(sc)).font={bold:true};w.addRows(sa(r));w.views=[{state:'frozen',ySplit:1}];w.autoFilter={from:{row:1,column:1},to:{row:1,column:h.length}};h.forEach((_,i)=>w.getColumn(i+1).width=18)});
  dlBlob(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),fn(c)+'.xlsx');return}
 const d=new jspdf.jsPDF({orientation:'landscape'});d.setFontSize(14);d.text(c.t,14,14);d.setFontSize(9);d.text(c.sub+'  |  Generated '+fDT(new Date()),14,20);let y=26;const img=cvImg(c.cv);
 if(img){d.addImage(img,'PNG',14,y,130,65);y+=70}d.autoTable({head:[c.h],body:c.r,startY:y,styles:{fontSize:8},headStyles:{fillColor:[159,15,20]}});d.save(fn(c)+'.pdf')}
function mkChart(id,type,e){const pal=['#d71920','#2563eb','#16a34a','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#84cc16'];
 CHS[id]=new Chart($('#cv_'+id),{type:type==='col'?'bar':type,data:{labels:e.map(x=>x[0]),datasets:[{data:e.map(x=>x[1]),backgroundColor:type==='line'?'#d7192033':e.map((_,i)=>pal[i%8]),borderColor:'#d71920',tension:.3,fill:type==='line'}]},options:{maintainAspectRatio:false,indexAxis:type==='bar'?'y':'x',plugins:{legend:{display:type==='doughnut'||type==='pie'}}}})}
const cardH=(id,t,type,e,sub,raw)=>{X[id]={t,sub,h:['Item','Count'],r:e,cv:'cv_'+id,type,e,raw};return`<div class="cv"><h4>${t}${xb(id)}</h4><div class="cw"><canvas id="cv_${id}"></canvas></div></div>`};
const tblH=(id,t,h,r,sub,raw)=>{X[id]={t,sub,h,r,raw};return`<div class="sec"><span>${t}</span>${xb(id)}</div><div class="tw"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map((v,i)=>`<td>${i?v:'<b>'+esc(v)+'</b>'}</td>`).join('')}</tr>`).join('')||'<tr><td>No data</td></tr>'}</table></div>`}
const topN=(rs,k,n=12)=>{const m=dict();rs.forEach(r=>{const v=String(r[k]??'').trim();if(v)m[v]=(m[v]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n)};
/* ---------- Dashboard: every chart has its own filters, column and chart type ---------- */
const GF={B:[['ri','Reported issues'],['fi','Finding'],['sh','Shout'],['sd','Source of data'],['bf','BMS_fw_Version'],['fb','Fr. Ver, bms name'],['hn','Sr. no hint'],['iv','Iot fw. Ver.'],['js','Job sheet no'],['mo','Months column'],['ym','Issue month'],['wk','Issue week'],['mfm','Manufacturing month'],['tb','TAT band']],S:[['st','Status'],['pa','Partner'],['ci','City'],['fw','Firmware'],['ym','Month'],['wk','Week']]};
const gfl=g=>[...GF[g],...(g==='B'?GB:['BSS']).flatMap(d=>DS[d].c.filter(c=>KEYRE.test(c[0])).map(c=>[c[0],c[1]+' ('+DS[d].n+')']))];
const CT=[['bar','Bar (horizontal)'],['col','Column (vertical)'],['line','Line'],['pie','Pie'],['doughnut','Doughnut']],TBO=['0-90 days','91-180 days','181-365 days','Over 365 days'],CFG={};
function gv(r,f){if(f==='ym')return r.ts?ymOf(r):'';if(f==='wk')return r.ts?wkOf(new Date(r.ts)):'';if(f==='mfm'){if(!r.mt)return'';const d=new Date(r.mt);return d.getFullYear()+'-'+p2(d.getMonth()+1)}
 if(f==='tb'){const t=tat(r);return t===''?'':t<=90?TBO[0]:t<=180?TBO[1]:t<=365?TBO[2]:TBO[3]}return String(r[f]??'').trim()}
const dflt=g=>(g==='B'?[['Issues per month','ym','line'],['Top reported issues','ri','bar'],['Top findings','fi','bar'],['Shout','sh','doughnut'],['Source of data','sd','pie']]:[['Status','st','doughnut'],['Partner','pa','bar'],['City','ci','bar'],['Firmware','fw','bar']]).map(([t,f,ty],i)=>({id:g+i,t,f,ty,ds:'',yr:S.yr,mo:'',n:'15',on:true}));
const cfg=g=>CFG[g]||(CFG[g]=(()=>{try{return JSON.parse(localStorage.getItem('crm_c3'+g))}catch(e){return null}})()||dflt(g)),saveCfg=g=>{try{localStorage.setItem('crm_c3'+g,JSON.stringify(CFG[g]))}catch(e){}};
const cc=(g,id,k,v)=>{cfg(g).find(x=>x.id===id)[k]=v;saveCfg(g);render()};
function addC(g){const t=prompt('Chart name');if(!t)return;cfg(g).push({id:g+rid(),t,f:gfl(g)[0][0],ty:'bar',ds:'',yr:S.yr,mo:'',n:'15',on:true});saveCfg(g);render()}
function renC(g,id){const c=cfg(g).find(x=>x.id===id);if(!c)return;const t=prompt('Chart name',c.t);if(t&&t.trim()){c.t=t.trim().slice(0,80);saveCfg(g);render()}}
function delC(g,id){if(confirm('Remove this chart?')){CFG[g]=cfg(g).filter(x=>x.id!==id);saveCfg(g);render()}}
function resetC(g){if(confirm('Restore the default charts?')){delete CFG[g];try{localStorage.removeItem('crm_c3'+g)}catch(e){}render()}}
function ent(rs,f,n){const m=dict();rs.forEach(r=>{const v=gv(r,f);if(v)m[v]=(m[v]||0)+1});let e=Object.entries(m);
 if(['ym','wk','mfm'].includes(f))e.sort((a,b)=>a[0]<b[0]?-1:1);else if(f==='tb')e.sort((a,b)=>TBO.indexOf(a[0])-TBO.indexOf(b[0]));else{e.sort((a,b)=>b[1]-a[1]);if(+n)e=e.slice(0,+n)}return e}
const rawOf=(dl,yr,mo)=>dl.map(ds=>[DS[ds].n,[...DS[ds].c.map(c=>c[1]),...(isB(ds)?['TAT (days)']:[])],rowsF(ds,yr,mo).sort((a,b)=>(a.ts||0)-(b.ts||0)).map(r=>[...DS[ds].c.map(c=>r[c[0]]),...(isB(ds)?[tat(r)]:[])])]);
async function dash(g){const dl=g==='B'?GB:['BSS'],C=cfg(g),pick=dl.includes(S.ds)?[S.ds]:dl;for(const c of C.filter(c=>c.on))await ensure(c.ds?[c.ds]:dl,c.yr);
 const mAll=sumMap(pick,'m'),Y={};Object.entries(mAll).forEach(([k,v])=>{if(k==='nodate')return;const[a,b]=k.split('-');(Y[a]=Y[a]||Array(12).fill(0))[+b-1]+=v});
 const wy=S.wy||years()[0],wk=Object.entries(sumMap(pick,'w')).filter(([k])=>k.startsWith(wy+'-')).sort(),
 ws=k=>{const[y,w]=k.split('-W'),j=new Date(+y,0,4),s=new Date(j.getTime()-((j.getDay()||7)-1)*864e5+(w-1)*6048e5),e=new Date(s.getTime()+6*864e5);return fD(s).slice(0,5)+' – '+fD(e).slice(0,5)},sub0=pick.map(d=>DS[d].n).join(', '),draw=[];
 let h=`<div class="top"><h2>${g==='B'?'Battery dashboard':'BSS dashboard'}</h2>${sel(dl.map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",g==='B'?'All batteries (totals & tables)':'BSS')}<button onclick="addC('${g}')">+ Add chart</button><button onclick="resetC('${g}')">Reset charts</button></div>
 <div class="cards">${dl.map(d=>`<div class="card"><b>${sum(sumMap([d],'m')).toLocaleString()}</b><span>${DS[d].n} total entries (all years)</span></div>`).join('')}<div class="card"><b>${(mAll.nodate||0).toLocaleString()}</b><span>Entries without a readable date (select Year = No date to see them)</span></div></div>
 <div class="panel"><b>Charts to show:</b> ${C.map(c=>`<label class="ck"><input type="checkbox" ${c.on?'checked':''} onchange="cc('${g}','${c.id}','on',this.checked)"> ${esc(c.t)}</label>`).join('')}</div><div class="grid">`;
 C.filter(c=>c.on).forEach(c=>{const ds=c.ds?[c.ds]:dl,rs=ds.flatMap(d=>rowsF(d,c.yr,c.mo)),e=ent(rs,c.f,c.n),u=k=>`cc('${g}','${c.id}','${k}',this.value)`,
  sub=`${ds.map(d=>DS[d].n).join(', ')} | Year: ${c.yr} | Month: ${c.mo||'All'} | By: ${(gfl(g).find(x=>x[0]===c.f)||[,''])[1]}`;
  {const den=rs.filter(r=>gv(r,c.f)).length;X[c.id]={t:c.t,sub,h:['Item','Count','% share'],r:e.map(([k,v])=>[k,v,pc2(v,den)]),cv:'cv_'+c.id,raw:rawOf(ds,c.yr,c.mo)}}draw.push([c.id,c.ty,e]);
  h+=`<div class="cv"><h4><span>${esc(c.t)} <small class="mu">(${rs.length.toLocaleString()} entries)</small></span><span>${xb(c.id)}<button style="padding:2px 8px;font-size:12px;margin-left:4px" onclick="renC('${g}','${c.id}')" title="Rename chart">✎</button><button class="d" style="padding:2px 8px;font-size:12px;margin-left:4px" onclick="delC('${g}','${c.id}')">✕</button></span></h4>
  <div class="fb">${sel(gfl(g),c.f,u('f'))}${sel(CT,c.ty,u('ty'))}${sel(dl.map(d=>[d,DS[d].n]),c.ds,u('ds'),g==='B'?'All batteries':'BSS')}${sel([['all','All years'],...years(),['nodate','No date']],c.yr,u('yr'))}${sel(MO.map((m,i)=>[p2(i+1),cap(m)]),c.mo,u('mo'),'All months')}${sel([['10','Top 10'],['15','Top 15'],['30','Top 30'],['0','All']],c.n||'15',u('n'))}</div><div class="cw"><canvas id="cv_${c.id}"></canvas></div></div>`});
 h+=`</div>`+tblH('yt','Total issues by month, year-wise ('+sub0+')',['Year',...MO.map(cap),'Total'],[...Object.keys(Y).sort().map(y=>[y,...Y[y],sum(Y[y])]),...(mAll.nodate?[['No date',...Array(12).fill(''),mAll.nodate]]:[])],sub0)
 +`<div class="top" style="margin-top:14px">Weekly table year ${sel(years().map(y=>[y,y]),wy,"S.wy=this.value;render()")}</div>`+tblH('wt','Total issues by week, '+wy,['Week','Dates','Issues'],wk.map(([k,v])=>[k.slice(5),ws(k),v]),sub0);
 main(h);draw.forEach(c=>mkChart(c[0],c[1],c[2]))}
/* ---------- Compare batteries: match any column of each battery type ---------- */
const PAL=['#d71920','#2563eb','#16a34a','#f59e0b','#8b5cf6','#06b6d4'];
const cm=(k,d,v)=>{const C=S.cmp;d?C[k][d]=v:C[k]=v;render()};
async function cmp(){const C=S.cmp=S.cmp||{on:{INC:true,LG:true,TK:true},col:{INC:'ri',LG:'ri',TK:'ri'},yr:S.yr,mo:'',ty:'col',ci:true,n:'20',pc:false},use=GB.filter(d=>C.on[d]);await ensure(use,C.yr);
 const agg=dict(),tot=dict(),lab=dict(),cn=d=>(DS[d].c.find(c=>c[0]===C.col[d])||[,{ym:'Issue month',wk:'Issue week',mfm:'Manufacturing month',tb:'TAT band'}[C.col[d]]])[1];
 use.forEach(d=>{agg[d]=dict();tot[d]=0;rowsF(d,C.yr,C.mo).forEach(r=>{const v=gv(r,C.col[d])||'(blank)',k=C.ci?v.toLowerCase():v;lab[k]=lab[k]||v;agg[d][k]=(agg[d][k]||0)+1;tot[d]++})});
 const tt=k=>use.reduce((s,d)=>s+(agg[d][k]||0),0),keys=Object.keys(lab).sort((a,b)=>tt(b)-tt(a)).slice(0,+C.n||999),pc=(d,k)=>tot[d]?Math.round(1000*(agg[d][k]||0)/tot[d])/10:0;
 const head=['Value',...use.flatMap(d=>[DS[d].n+' ('+cn(d)+') count',DS[d].n+' %']),'Highest share in'],rows=keys.map(k=>[lab[k],...use.flatMap(d=>[agg[d][k]||0,pc(d,k)]),use.length>1?DS[use.reduce((b,d)=>pc(d,k)>pc(b,k)?d:b,use[0])].n:'']),
 sub=`Year: ${C.yr} | Month: ${C.mo||'All'} | `+use.map(d=>DS[d].n+' by '+cn(d)).join('; ');X.cmp={t:'Battery comparison',sub,h:head,r:rows,cv:'cv_cmp'};
 const colOpts=d=>[...DS[d].c.filter(c=>c[2]!=='mfg'||1).map(c=>[c[0],c[1]]),['ym','Issue month'],['wk','Issue week'],['mfm','Manufacturing month'],['tb','TAT band']];
 main(`<div class="top"><h2>Compare batteries</h2>${xb('cmp')}</div><p class="mu">Pick which column to analyse for each battery type and compare what issues appear in each.</p>
 <div class="panel">${GB.map(d=>`<div style="margin:4px 0"><label class="ck"><input type="checkbox" ${C.on[d]?'checked':''} onchange="cm('on','${d}',this.checked)"> <b>${DS[d].n}</b></label> column: ${sel(colOpts(d),C.col[d],`cm('col','${d}',this.value)`)}</div>`).join('')}
 <div class="fb" style="margin-top:8px">Year ${sel([['all','All years'],...years(),['nodate','No date']],C.yr,"cm('yr',0,this.value)")}${sel(MO.map((m,i)=>[p2(i+1),cap(m)]),C.mo,"cm('mo',0,this.value)",'All months')}${sel(CT.slice(0,3),C.ty,"cm('ty',0,this.value)")}${sel([['10','Top 10'],['20','Top 20'],['40','Top 40'],['0','All']],C.n,"cm('n',0,this.value)")}${sel([['0','Show counts'],['1','Show % share']],C.pc?'1':'0',"cm('pc',0,this.value==='1')")}<label class="ck"><input type="checkbox" ${C.ci?'checked':''} onchange="cm('ci',0,this.checked)"> Ignore upper/lower case</label></div></div>
 <div class="cv"><div class="cw" style="height:${C.ty==='bar'?Math.max(300,keys.length*34):380}px"><canvas id="cv_cmp"></canvas></div></div>
 <div class="sec"><span>Side-by-side table (${use.map(d=>DS[d].n+': '+tot[d].toLocaleString()+' entries').join(', ')})</span></div><div class="tw"><table><tr>${head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((v,i)=>`<td>${i?esc(v):'<b>'+esc(v)+'</b>'}</td>`).join('')}</tr>`).join('')||'<tr><td>No data</td></tr>'}</table></div>`);
 if(keys.length)CHS.cmp=new Chart($('#cv_cmp'),{type:C.ty==='col'?'bar':C.ty,data:{labels:keys.map(k=>lab[k]),datasets:use.map((d,i)=>({label:DS[d].n+' – '+cn(d),data:keys.map(k=>C.pc?pc(d,k):agg[d][k]||0),backgroundColor:PAL[i]+(C.ty==='line'?'33':''),borderColor:PAL[i],tension:.3}))},options:{maintainAspectRatio:false,indexAxis:C.ty==='bar'?'y':'x',plugins:{legend:{display:true}}}})}
/* ---------- Manufacturing batch analysis ---------- */
async function bat(){const dl=S.ds&&GB.includes(S.ds)?[S.ds]:GB,sz=+S.bs||4,f=sumMap(dl,'f'),g={};
 Object.entries(f).forEach(([k,v])=>{const[y,m]=k.split('-').map(Number),i=Math.floor((y*12+m-1)/sz);g[i]=(g[i]||0)+v});
 const lab=a=>cap(MO[a%12])+' '+String(Math.floor(a/12)).slice(2),e=Object.keys(g).sort((a,b)=>a-b).map(i=>[sz===1?lab(i*sz):lab(i*sz)+' – '+lab(i*sz+sz-1),g[i]]),sub=`${dl.map(d=>DS[d].n).join(', ')} | Batch = manufacturing date, ${sz} month(s)`;
 main(`<div class="top"><h2>Manufacturing batch analysis</h2>${sel(GB.map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",'All batteries')} Batch size ${sel([[1,'1 month'],[2,'2 months'],[3,'3 months'],[4,'4 months'],[6,'6 months'],[12,'12 months']],sz,"S.bs=this.value;render()")}</div><p class="mu">Number of issues reported per manufacturing batch. Shows which production period has the most failures.</p><div class="grid">${cardH('bt','Issues by manufacturing batch','bar',e,sub)}</div>${tblH('bq','Batch table',['Batch','Issues'],e,sub)}`);mkChart('bt','bar',e)}
/* ---------- Repeat batteries ---------- */
async function rep(){const dl=S.ds&&GB.includes(S.ds)?[S.ds]:GB;await ensure(dl);const rs=dl.flatMap(rowsOf),m=dict(),tot=dict();
 rs.forEach(r=>{if(!r.sn||!r.ts)return;const d=new Date(r.ts),p=S.rp==='week'?wkOf(d):d.getFullYear()+'-'+p2(d.getMonth()+1),k=r.sn+'\t'+p;m[k]=(m[k]||0)+1;tot[r.sn]=(tot[r.sn]||0)+1});
 const out=Object.entries(m).filter(e=>e[1]>1).map(([k,v])=>{const[s,p]=k.split('\t');return[s,p,v,tot[s]]}).sort((a,b)=>b[2]-a[2]||b[3]-a[3]),sub=`${dl.map(d=>DS[d].n).join(', ')} | Year: ${S.yr}`;
 main(`<div class="top"><h2>Repeat batteries</h2>${sel(GB.map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",'All batteries')}${sel([['week','Weekly'],['month','Monthly']],S.rp,"S.rp=this.value;render()")}${yrSel()}</div><p class="mu">Batteries that came back with an issue more than once in the same ${S.rp}.</p>${tblH('rp','Repeat batteries – '+S.rp+'ly',['Battery sr. no',S.rp==='week'?'Week':'Month','Times in this period','Times in selected year'],out.slice(0,3000),sub)}`)}
/* ---------- Data table ---------- */
async function tablePage(ds){await ensure([ds]);const cs=DS[ds].c,b=isB(ds),q=S.q.toLowerCase();let rs=rowsOf(ds).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const cnt=dict();if(b)rs.forEach(r=>cnt[r.sn]=(cnt[r.sn]||0)+1);if(q)rs=rs.filter(r=>cs.some(c=>String(r[c[0]]).toLowerCase().includes(q)));
 const PS=50,pages=Math.max(1,Math.ceil(rs.length/PS));if(S.pg>=pages)S.pg=0;
 main(`<div class="top"><h2>${DS[ds].n} <span class="badge">${rs.length.toLocaleString()}</span></h2><input placeholder="Search…" value="${esc(S.q)}" onchange="S.q=this.value;S.pg=0;render()">${ds==='MST'?'':yrSel()} ${ds==='MST'?'':moSel()}
 ${can('write')?`<button class="p" onclick="editM('${ds}')">+ Add</button><button onclick="impM('${ds}')">Bulk import</button>`:''}<button onclick="tpl('${ds}')">Template</button>${isA()?`<button onclick="colsM('${ds}')">Columns</button>`:''}<button onclick="expT('${ds}')">Export</button></div>
 <div class="tw"><table><tr><th>#</th><th>Photo</th>${cs.map(c=>`<th>${esc(c[1])}</th>`).join('')}${b?'<th>TAT (days)</th><th>Times reported</th>':''}<th>Action</th></tr>
 ${rs.slice(S.pg*PS,S.pg*PS+PS).map((r,i)=>`<tr><td>${S.pg*PS+i+1}</td><td>${r.ph?`<a href="${esc(su(r.ph))}" target="_blank" rel="noopener">View</a>`:''}</td>${cs.map(c=>`<td>${esc(r[c[0]])}</td>`).join('')}${b?`<td>${tat(r)}</td><td>${cnt[r.sn]||''}</td>`:''}<td>${can('write')?`<button onclick="editM('${ds}','${r.id}')">Edit</button>`:''}${can('del')?` <button class="d" onclick="delRow('${ds}','${r.id}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td>No data for this filter</td></tr>'}</table></div>
 <div class="top"><button onclick="S.pg=Math.max(0,S.pg-1);render()">Prev</button><span>Page ${S.pg+1} of ${pages}</span><button onclick="S.pg=Math.min(${pages-1},S.pg+1);render()">Next</button></div>`)}
function expT(ds){const cs=DS[ds].c,b=isB(ds),rs=rowsOf(ds);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[...cs.map(c=>c[1]),...(b?['TAT']:[])],...sa(rs.map(r=>[...cs.map(c=>r[c[0]]),...(b?[tat(r)]:[])]))]),'Data');XLSX.writeFile(wb,DS[ds].n+'_'+S.yr+'.xlsx')}
function tpl(ds){const s={MST:['LGXXXXXXXX1234','03/07/2025','F1V2','V10.2','C5','VCPOG401'],INC:['INCBZB5145M0407','Temp Sens Fault','LAFC-CAN-SOC_METER_GENERIC-F1V2','','44.5','04/06/2026, 09:54:14 AM','temp sense fault','Temp/Pcb sense fault','Apr','','INC','03-07-2025'],LG:['ML3AJPFODA02020','Cell Unbalance Protection','ML3','VCPOG401','3190S','52.053','06/01/2026, 12:00:06 AM','June','Cell Unbalance Protection ON','Cell unbalance/String issue','','','03-07-2025']};
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([DS[ds].c.map(c=>c[1]),s[ds==='TK'?'LG':ds]||[]]),'Template');XLSX.writeFile(wb,DS[ds].n+'_template.xlsx')}
/* ---------- Add / edit ---------- */
const loc=ts=>{const d=new Date(ts);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
function M(h){$('#mb').innerHTML=h;$('#modal').classList.add('on')}const closeM=()=>$('#modal').classList.remove('on');$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
function editM(ds,id){const r=id?ROWS[ds].get(id):{},cs=DS[ds].c;
 M(`<h3>${id?'Edit':'Add'} entry – ${DS[ds].n}</h3><div class="fg">${cs.map(([k,n,t,op])=>`<div><label>${esc(n)}</label>${t==='date'?`<input type="datetime-local" data-k="${k}" value="${r.ts?loc(r.ts):id?'':loc(Date.now())}">`:t==='month'?`<select data-k="${k}">${['',...MO].map(m=>`<option value="${m?cap(m):''}" ${String(r[k]||'').toLowerCase().startsWith(m)&&m||(!m&&!r[k])?'selected':''}>${m?cap(m):'—'}</option>`).join('')}</select>`:cfld(k,t,op,r[k],t==='mfg',sugg(ds,k))}</div>`).join('')}<div><label>Photo (optional)</label><input type="file" id="ph" accept="image/*">${r.ph?'<label><input type="checkbox" id="rp" style="width:auto"> Remove current photo</label>':''}</div></div>
 <p class="mu" id="mnote">${!id&&isB(ds)?'Tip: type the battery sr. no - its details are filled in automatically from the Battery master.':''}</p><p><button class="p" id="sv" onclick="saveM('${ds}','${id||''}')">Save</button> <button onclick="closeM()">Cancel</button></p>`);
 if(!id&&isB(ds)){const e=$('#mb [data-k="sn"]');if(e){e.onchange=()=>afill(ds);e.oninput=()=>{clearTimeout(afill.t);afill.t=setTimeout(()=>afill(ds),500)}}}}
async function saveM(ds,id){$('#sv').disabled=true;const o={};document.querySelectorAll('#mb [data-k]').forEach(i=>{let v=i.value.trim();if(i.type==='datetime-local'&&v)v=fDT(new Date(v));o[i.dataset.k]=v});
 const{r,w}=norm(ds,o,'DM'),old=id?ROWS[ds].get(id):null;if(old){r.id=old.id;r.ph=old.ph;r.pp=old.pp}if(w.length&&!confirm('Warnings:\n'+w.join('\n')+'\n\nSave anyway?')){$('#sv').disabled=false;return}
 try{const f=$('#ph').files[0];if(f||($('#rp')&&$('#rp').checked)){await rmPhoto(old);r.ph='';r.pp=''}if(f){const p=await upImg(f);r.ph=p.u;r.pp=p.p}await saveRow(ds,old,r);MI.n=-1;await savePhotoDoc(ds,r);await loadST();closeM();toast('Saved');render()}catch(e){alert(e.message);$('#sv').disabled=false}}
function upImg(f){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(async b=>{try{const p='photos/'+Date.now()+'_'+rid()+'.jpg',r=stg.ref(p);await r.put(b,{contentType:'image/jpeg'});ok({u:await r.getDownloadURL(),p})}catch(e){no(e)}},'image/jpeg',.7)};im.onerror=()=>no(new Error('Could not read image'));im.src=URL.createObjectURL(f)})}
async function savePhotoDoc(ds,r){if(!r.ph)return;const d={};DS[ds].c.forEach(c=>{if(r[c[0]])d[c[1]]=r[c[0]]});if(isB(ds)&&r.mt)d['TAT (days)']=String(tat(r));await db.collection('photos').doc(r.id).set({ds,sn:r.sn||'',url:r.ph,path:r.pp,mt:r.mt||0,at:Date.now(),d})}
async function photos(){const s=await db.collection('photos').orderBy('at','desc').limit(300).get();let a=s.docs.map(d=>({id:d.id,...d.data()}));if(S.ds)a=a.filter(x=>x.ds===S.ds);const q=S.q.toLowerCase();if(q)a=a.filter(x=>JSON.stringify(x).toLowerCase().includes(q));
 X.ph={t:'Photo details',sub:'Photo dashboard',h:['Dataset','Battery sr. no','Photo link','Details'],r:a.map(x=>[DS[x.ds]?DS[x.ds].n:x.ds,x.sn,x.url,Object.entries(x.d||{}).map(e=>e[0]+': '+e[1]).join(' | ')])};
 main(`<div class="top"><h2>Photo dashboard <span class="badge">${a.length}</span></h2>${sel(Object.keys(DS).map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",'All datasets')}<input placeholder="Search…" value="${esc(S.q)}" onchange="S.q=this.value;render()">${xb('ph')}</div><p class="mu">Latest 300 photos with full entry details. Use Excel or PDF to prepare your presentation.</p>
 <div class="grid">${a.map(x=>`<div class="cv"><a href="${esc(su(x.url))}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(su(x.url))}" style="width:100%;height:220px;object-fit:cover;border-radius:8px"></a><h4 style="margin-top:8px"><span>${esc(x.sn)}</span><span class="badge">${esc(DS[x.ds]?DS[x.ds].n:x.ds)}</span></h4><table>${Object.entries(x.d||{}).filter(e=>e[0]!=='Battery sr. no').map(([k,v])=>`<tr><td class="mu">${esc(k)}</td><td style="white-space:normal">${esc(v)}</td></tr>`).join('')}</table></div>`).join('')||'<p>No photos yet. Add one while adding or editing an entry.</p>'}</div>`)}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
/* ---------- Month windows (selected year / last 3,6,12 months / all) ---------- */
const mIx=k=>{const[a,b]=k.split('-').map(Number);return a*12+b-1},mK=n=>Math.floor(n/12)+'-'+p2(n%12+1),f1=n=>Math.round(n*10)/10,pc2=(a,b)=>b?Math.round(10000*a/b)/100:0;
const PER=[['yr','Selected year'],['3','Last 3 months'],['6','Last 6 months'],['12','Last 12 months'],['all','All data']];
async function loadWin(dl,per){const now=new Date(),cur=now.getFullYear()*12+now.getMonth(),R={},ms=[],vals=d=>[...(ROWS[d]||new Map()).values()].filter(r=>r.ts);
 if(['3','6','12'].includes(per)){const N=+per,ys=new Set();for(let i=cur-N+1;i<=cur;i++)ys.add(String(Math.floor(i/12)));for(const y of ys)await ensure(dl,y);
  let end=-1;dl.forEach(d=>vals(d).forEach(r=>{const t=new Date(r.ts),i=t.getFullYear()*12+t.getMonth();if(i<=cur&&i>end)end=i}));if(end<0)end=cur;
  for(let i=end-N+1;i<=end;i++)ms.push(mK(i));const st=new Set(ms);dl.forEach(d=>R[d]=vals(d).filter(r=>st.has(ymOf(r))))}
 else{const y=per==='all'||S.yr==='all'?'all':S.yr;await ensure(dl,y);dl.forEach(d=>R[d]=vals(d).filter(r=>y==='all'||yrOf(r)===y));
  const ks=dl.flatMap(d=>R[d].map(ymOf)).sort();if(ks.length)for(let i=mIx(ks[0]);i<=mIx(ks[ks.length-1]);i++)ms.push(mK(i))}
 return{R,ms,per}}
const rawFor=(ds,rs)=>[DS[ds].n,[...DS[ds].c.map(c=>c[1]),...(isB(ds)?['TAT (days)']:[])],rs.slice().sort((a,b)=>(a.ts||0)-(b.ts||0)).map(r=>[...DS[ds].c.map(c=>r[c[0]]),...(isB(ds)?[tat(r)]:[])])];
const winTxt=W=>W.ms.length?W.ms[0]+' to '+W.ms[W.ms.length-1]:'no data',dTag=d=>d?` <small style="color:${d>0?'#d71920':'#16a34a'}">${d>0?'▲':'▼'}${Math.abs(d)}</small>`:'';
const mkMix=(id,ms,ser,pct)=>{CHS[id]=new Chart($('#cv_'+id),{type:'bar',data:{labels:ms,datasets:ser},options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:{y:{beginAtZero:true,ticks:{callback:v=>pct?v+'%':v}}},plugins:{legend:{display:true}}}})};
const cvH=(id,t,sub,h,r,raw,hg)=>{X[id]={t,sub,h,r,cv:'cv_'+id,raw};return`<div class="cv"><h4><span>${esc(t)}</span>${xb(id)}</h4><div class="cw" style="height:${hg||280}px"><canvas id="cv_${id}"></canvas></div></div>`};
/* ---------- Monthly issue trend: counts, up/down vs previous month, % share, average, 3-month change, % of grounded ---------- */
const TL={ri:'Reported issues',sh:'Shout',fi:'Finding',sd:'Source of data',bf:'BMS_fw_Version'};
function trendTbl(ds,f,lab,W,o,draw){const rs=W.R[ds]||[],ms=W.ms,n=ms.length;
 if(!rs.length)return`<div class="sec"><span>${DS[ds].n}</span></div><p class="mu">No data for this filter.</p>`;
 const id='tr'+ds,agg=dict(),tot=dict(),uq=dict(),allU=new Set();
 rs.forEach(r=>{const v=String(r[f]||'').trim()||'(blank)',y=ymOf(r),k=r.sn||r.id;(agg[v]=agg[v]||{})[y]=(agg[v][y]||0)+1;tot[y]=(tot[y]||0)+1;(uq[y]=uq[y]||new Set()).add(k);allU.add(k)});
 const G=grN(ds),T=rs.length,L3=ms.slice(-3),P3=ms.slice(-6,-3),lines=[['TOTAL',tot],...Object.entries(agg).sort((a,b)=>sum(b[1])-sum(a[1])).slice(0,+o.top||300)],
 ss=(x,a)=>a.reduce((s,m)=>s+(x[m]||0),0),
 cell=(x,i,isT)=>{const c=x[ms[i]]||0,d=i?c-(x[ms[i-1]]||0):0,pm=isT?(c?100:0):pc2(c,tot[ms[i]]||0),dt=d?` (${d>0?'+':'-'}${Math.abs(d)})`:'';
  return o.vw==='p'?[pm+'%',pm+'%']:o.vw==='b'?[`${c} <small class="mu">(${pm}%)</small>${dTag(d)}`,`${c} (${pm}%)${dt}`]:[c+dTag(d),c+dt]},
 tail=(x,isT)=>{const s=sum(x),l=ss(x,L3),p=P3.length?ss(x,P3):null,ch=p===null?'–':p?(l>=p?'+':'')+pc2(l-p,p)+'%':(l?'new':'0%');
  return[s,f1(s/n),(isT?100:pc2(s,T))+'%',l,p===null?'–':p,ch,G?pc2(s,G)+'%':'–']},
 head=[lab,...ms,'Total','Avg / month','% of total','Last 3M','Prev 3M','Change','% of grounded'],
 uArr=ms.map(m=>(uq[m]||new Set()).size),uTot=allU.size;
 const body=[],txt=[];
 lines.forEach(([v,x],li)=>{const isT=!li,t=tail(x,isT);
  body.push(`<tr${isT?' class="tot"':''}><td><b>${esc(v)}</b></td>${ms.map((_,i)=>`<td>${cell(x,i,isT)[0]}</td>`).join('')}${t.map((a,i)=>`<td${i===0?' class="b"':''}>${i===5&&typeof a==='string'&&a[0]==='+'?'<span style="color:#d71920">'+a+'</span>':i===5&&typeof a==='string'&&a[0]==='-'?'<span style="color:#16a34a">'+a+'</span>':a}</td>`).join('')}</tr>`);
  txt.push([v,...ms.map((_,i)=>cell(x,i,isT)[1]),...t]);
  if(isT){body.push(`<tr class="sub"><td><i>Unique batteries failed</i></td>${uArr.map(u=>`<td>${u}</td>`).join('')}<td class="b">${uTot}</td><td>${f1(uTot/n)}</td><td></td><td></td><td></td><td></td><td>${G?pc2(uTot,G)+'%':'–'}</td></tr>`);
   txt.push(['Unique batteries failed',...uArr,uTot,f1(uTot/n),'','','','',G?pc2(uTot,G)+'%':'–']);
   body.push(`<tr class="sub"><td><i>Failure % of grounded (unique ÷ ${G?G.toLocaleString():'?'})</i>${G||!isA()?'':' <a class="lk" onclick="grM()">set grounded</a>'}</td>${uArr.map(u=>`<td>${G?pc2(u,G)+'%':'–'}</td>`).join('')}<td class="b">${G?pc2(uTot,G)+'%':'–'}</td><td>${G?pc2(uTot/n,G)+'%':'–'}</td><td></td><td></td><td></td><td></td><td></td></tr>`);
   txt.push(['Failure % of grounded (unique ÷ grounded '+(G||'not set')+')',...uArr.map(u=>G?pc2(u,G)+'%':'–'),G?pc2(uTot,G)+'%':'–',G?pc2(uTot/n,G)+'%':'–','','','','',''])}});
 const pk=ms.reduce((b,m,i)=>(tot[m]||0)>(tot[ms[b]]||0)?i:b,0),last=tot[ms[n-1]]||0,prev=n>1?tot[ms[n-2]]||0:0,
 cards=`<div class="cards sm"><div class="card"><b>${T.toLocaleString()}</b><span>entries (${esc(winTxt(W))})</span></div><div class="card"><b>${f1(T/n)}</b><span>average per month</span></div><div class="card"><b>${tot[ms[pk]]||0}</b><span>peak month (${ms[pk]})</span></div><div class="card"><b>${last}${n>1?dTag(last-prev):''}</b><span>latest month (${ms[n-1]}) vs previous</span></div><div class="card"><b>${G?pc2(uTot,G)+'%':'–'}</b><span>${uTot.toLocaleString()} batteries failed of ${G?G.toLocaleString()+' grounded':'grounded (not set)'}</span></div></div>`,
 sub=`${DS[ds].n} | ${winTxt(W)} | By: ${lab} | (+) more / (-) fewer than previous month`;
 X[id]={t:`${DS[ds].n} - ${lab} by month`,sub,h:head,r:txt,cv:'cv_'+id,raw:[rawFor(ds,rs)]};
 const top5=lines.slice(1,6),col=i=>PAL[i%PAL.length];
 draw.push(()=>mkMix(id,ms,[{type:'bar',label:'TOTAL',data:ms.map(m=>tot[m]||0),backgroundColor:'#d7192040',borderColor:'#d71920',borderWidth:1,order:5},{type:'line',label:'Average ('+f1(T/n)+')',data:ms.map(()=>f1(T/n)),borderColor:'#111827',borderDash:[6,4],pointRadius:0,borderWidth:1.5,order:1},...top5.map(([v,x],i)=>({type:'line',label:v,data:ms.map(m=>x[m]||0),borderColor:col(i),backgroundColor:col(i),tension:.3,order:2+i}))]));
 return`<div class="sec"><span>${DS[ds].n}</span>${xb(id)}</div>${cards}<div class="tw stk" style="max-height:78vh"><table><tr>${head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${body.join('')}</table></div><div class="cv" style="margin-bottom:18px"><h4><span>${DS[ds].n}: total, average and top-5 issues by month</span></h4><div class="cw" style="height:300px"><canvas id="cv_${id}"></canvas></div></div>`}
async function trend(){const f=S.tf||'ri',per=S.tp||'yr',o={vw:S.tv||'n',top:S.tn||'300'},W=await loadWin(GB,per),draw=[];
 main(`<div class="top"><h2>Monthly issue trend</h2>${sel(Object.entries(TL),f,"S.tf=this.value;render()")}${sel(PER,per,"S.tp=this.value;render()")}${per==='yr'?yrSel():''}${sel([['n','Count + change'],['p','% of month'],['b','Count + % of month']],o.vw,"S.tv=this.value;render()")}${sel([['10','Top 10'],['25','Top 25'],['50','Top 50'],['300','All']],o.top,"S.tn=this.value;render()")}${isA()?'<button onclick="grM()">Grounded batteries</button>':''}</div>
 <p class="mu">Entries per month for each issue, with the change from the previous month: <span style="color:#d71920">▲ more issues</span>, <span style="color:#16a34a">▼ fewer issues</span>. Window: <b>${esc(winTxt(W))}</b>. Extra columns: average per month, % share of all issues, last 3 months vs previous 3 months, and % of grounded batteries.</p>${GB.map(d=>trendTbl(d,f,TL[f],W,o,draw)).join('')}`);draw.forEach(fn=>fn())}
/* ---------- Failure dashboard: monthly failures, average, % of grounded, per battery type ---------- */
const GRL={INC:'INC',LG:'LG (Livguard)',TK:'Trontek (TK)',BSS:'BSS stations'},grN=d=>+GR[d]||0;
async function loadGR(){try{const d=await db.collection('config').doc('grounded').get();GR=d.exists?(d.data().v||{}):{}}catch(e){GR={};console.warn('config/grounded not readable - deploy the new firestore.rules',e)}}
function grM(){if(!isA())return alert('Only an admin can change this.');M(`<h3>Grounded batteries (running in the field)</h3><p class="mu">Enter how many batteries / stations are currently grounded (installed in the field) for each type. Failure % = failed batteries ÷ this number. It is saved in Firebase for all users.</p><div class="fg">${DSK().map(d=>`<div><label>${esc(GRL[d])}</label><input type="number" min="0" id="gr_${d}" value="${grN(d)||''}"></div>`).join('')}</div><p><button class="p" onclick="saveGR()">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
async function saveGR(){const v={};DSK().forEach(d=>v[d]=Math.max(0,Math.round(+$('#gr_'+d).value||0)));
 try{await db.collection('config').doc('grounded').set({v,at:Date.now(),by:S.user.email});GR=v;closeM();toast('Saved');render()}catch(e){alert(e.message+'\n\nDeploy the updated firestore.rules first (it adds the config collection).')}}
async function fail(){const dl=['INC','LG','TK','BSS'],per=S.fp||'yr',W=await loadWin(dl,per),ms=W.ms,n=ms.length||1,D={},draw=[];
 dl.forEach(d=>{const rs=W.R[d]||[],m={},u={},us=new Set();rs.forEach(r=>{const y=ymOf(r),k=r.sn||r.id;m[y]=(m[y]||0)+1;(u[y]=u[y]||new Set()).add(k);us.add(k)});
  const arr=ms.map(k=>m[k]||0),ua=ms.map(k=>(u[k]||new Set()).size),pk=arr.reduce((b,v,i)=>v>arr[b]?i:b,0);
  D[d]={rs,arr,ua,tot:rs.length,uniq:us.size,avg:rs.length/n,G:grN(d),pk,ma:arr.map((_,i)=>{const s=arr.slice(Math.max(0,i-2),i+1);return f1(s.reduce((a,b)=>a+b,0)/s.length)})}});
 const sub=`${winTxt(W)} | all battery types`,raw=l=>l.map(d=>rawFor(d,D[d].rs)),unit=d=>d==='BSS'?'stations':'batteries',withG=dl.filter(d=>D[d].G),col=d=>PAL[dl.indexOf(d)];
 let h=`<div class="top"><h2>Failure dashboard</h2>${sel(PER,per,"S.fp=this.value;render()")}${per==='yr'?yrSel():''}${isA()?'<button class="p" onclick="grM()">Grounded batteries</button>':''}</div>
 <p class="mu">Failures per month, average failure and failure % out of the grounded (field) batteries, for every battery type. Window: <b>${esc(winTxt(W))}</b>. <b>Failed batteries</b> = distinct battery serial numbers with an entry in the window.${withG.length?'':' <b style="color:#d71920">Grounded numbers are not set yet – use the "Grounded batteries" button to get failure %.</b>'}</p>
 <div class="cards">${dl.map(d=>{const x=D[d];return`<div class="card"><span>${GRL[d]}</span><b>${x.G?pc2(x.uniq,x.G)+'%':'–'}</b><span>${x.uniq.toLocaleString()} failed ${unit(d)} of ${x.G?x.G.toLocaleString()+' grounded':'grounded (not set)'}</span><br><span>${x.tot.toLocaleString()} entries · avg ${f1(x.avg)}/month · peak ${ms[x.pk]||'-'} (${x.arr[x.pk]||0})</span></div>`}).join('')}</div><div class="grid">`;
 const gb=GB;
 h+=cvH('fm','Monthly failures – all battery types (bars) with average (dashed)',sub,['Month',...gb.flatMap(d=>[DS[d].n+' entries',DS[d].n+' unique'])],ms.map((k,i)=>[k,...gb.flatMap(d=>[D[d].arr[i],D[d].ua[i]])]),raw(gb));
 draw.push(()=>mkMix('fm',ms,[...gb.map(d=>({type:'bar',label:DS[d].n,data:D[d].arr,backgroundColor:col(d),order:3})),...gb.map(d=>({type:'line',label:DS[d].n+' avg '+f1(D[d].avg),data:ms.map(()=>f1(D[d].avg)),borderColor:col(d),borderDash:[6,4],pointRadius:0,borderWidth:1.5,order:1}))]));
 h+=withG.length?cvH('fp','Monthly failure % of grounded (unique batteries ÷ grounded)',sub,['Month',...withG.map(d=>GRL[d]+' %')],ms.map((k,i)=>[k,...withG.map(d=>pc2(D[d].ua[i],D[d].G))]),raw(withG))
  :`<div class="cv"><h4><span>Monthly failure % of grounded</span></h4><p class="mu">Set the grounded numbers to see this chart.</p></div>`;
 if(withG.length)draw.push(()=>mkMix('fp',ms,withG.map(d=>({type:'line',label:GRL[d],data:ms.map((_,i)=>pc2(D[d].ua[i],D[d].G)),borderColor:col(d),backgroundColor:col(d),tension:.3})),true));
 h+=cvH('fs','Share of failures by battery type',sub,['Battery type','Entries','% share'],gb.map(d=>[DS[d].n,D[d].tot,pc2(D[d].tot,gb.reduce((s,x)=>s+D[x].tot,0))]),raw(gb));
 draw.push(()=>{CHS.fs=new Chart($('#cv_fs'),{type:'doughnut',data:{labels:gb.map(d=>DS[d].n),datasets:[{data:gb.map(d=>D[d].tot),backgroundColor:gb.map(col)}]},options:{maintainAspectRatio:false}})});
 h+=withG.length?cvH('fg','Failed vs healthy – out of total grounded',sub,['Battery type','Grounded','Failed (unique)','Failed %','Healthy (not failed)','Healthy %'],withG.map(d=>[GRL[d],D[d].G,D[d].uniq,pc2(D[d].uniq,D[d].G),Math.max(0,D[d].G-D[d].uniq),pc2(Math.max(0,D[d].G-D[d].uniq),D[d].G)]),raw(withG))
  :`<div class="cv"><h4><span>Failed vs healthy – out of total grounded</span></h4><p class="mu">Set the grounded numbers to see this chart.</p></div>`;
 if(withG.length)draw.push(()=>{CHS.fg=new Chart($('#cv_fg'),{type:'bar',data:{labels:withG.map(d=>GRL[d]),datasets:[{label:'Failed %',data:withG.map(d=>pc2(D[d].uniq,D[d].G)),backgroundColor:'#d71920'},{label:'Healthy %',data:withG.map(d=>pc2(Math.max(0,D[d].G-D[d].uniq),D[d].G)),backgroundColor:'#16a34a66'}]},options:{maintainAspectRatio:false,indexAxis:'y',scales:{x:{stacked:true,max:100},y:{stacked:true}},plugins:{legend:{display:true}}}})});
 dl.forEach(d=>{const x=D[d],id='fd'+d;
  h+=cvH(id,GRL[d]+' – monthly failures, average and 3-month average',sub,['Month','Entries','Unique '+unit(d),'% of grounded','Average / month','3-month moving avg'],ms.map((k,i)=>[k,x.arr[i],x.ua[i],x.G?pc2(x.ua[i],x.G):'',f1(x.avg),x.ma[i]]),raw([d]));
  draw.push(()=>mkMix(id,ms,[{type:'bar',label:'Entries',data:x.arr,backgroundColor:col(d),order:3},{type:'line',label:'Unique '+unit(d),data:x.ua,borderColor:'#111827',backgroundColor:'#111827',tension:.3,order:2},{type:'line',label:'Average '+f1(x.avg),data:ms.map(()=>f1(x.avg)),borderColor:'#f59e0b',borderDash:[6,4],pointRadius:0,borderWidth:2,order:1},{type:'line',label:'3-month avg',data:x.ma,borderColor:'#8b5cf6',tension:.3,pointRadius:0,order:1}]))});
 h+='</div>';
 const fh=['Month',...dl.flatMap(d=>[DS[d].n+' entries',DS[d].n+' unique',DS[d].n+' % grounded'])],
 fr=ms.map((k,i)=>[k,...dl.flatMap(d=>[D[d].arr[i],D[d].ua[i],D[d].G?pc2(D[d].ua[i],D[d].G)+'%':'–'])]);
 fr.push(['Average / month',...dl.flatMap(d=>[f1(D[d].avg),f1(D[d].uniq/n),D[d].G?pc2(D[d].uniq/n,D[d].G)+'%':'–'])]);
 fr.push(['TOTAL (window)',...dl.flatMap(d=>[D[d].tot,D[d].uniq,D[d].G?pc2(D[d].uniq,D[d].G)+'%':'–'])]);
 h+=tblH('fall','Monthly failure table – all types',fh,fr,sub,raw(dl));
 main(h);draw.forEach(fn=>fn())}
/* ---------- Data check: rows that need fixing, per serial number ---------- */
const CK={nodate:'No / unreadable date',mism:'Months column ≠ date',nosn:'Serial / ID missing',nori:'Reported issue blank',nosh:'Shout blank',spell:'Shout spelling differs',dup:'Duplicate (same serial + date)',futr:'Date in the future',mfgl:'Mfg date after issue date',nofi:'Finding blank',nomf:'Mfg date missing',nost:'Status blank (BSS)'};
const CKD={nodate:1,mism:1,nosn:1,nori:1,nosh:1,spell:1,dup:1,futr:1,mfgl:1,nost:1};
function probs(ds,r,dup,sp){const p=[],mc=DS[ds].c.find(c=>c[2]==='month'),b=isB(ds);
 if(!r.sn)p.push('nosn');
 if(!r.ts)p.push('nodate');else{if(r.ts>Date.now()+864e5)p.push('futr');if(mc&&r[mc[0]]){const m=mi(r[mc[0]]);if(m&&m!==new Date(r.ts).getMonth()+1)p.push('mism')}}
 if(b){if(!r.ri)p.push('nori');if(!r.sh)p.push('nosh');else if(sp[nm(r.sh)]&&sp[nm(r.sh)].best!==r.sh)p.push('spell');if(!r.fi)p.push('nofi');if(!r.mt)p.push('nomf');else if(r.ts&&r.mt>r.ts)p.push('mfgl');if(r.sn&&r.ts&&dup[r.sn+'|'+r.ts]>1)p.push('dup')}
 else if(!r.st)p.push('nost');return p}
const ckS=(k,v)=>{S.ck[k]=v;S.ck.pg=0;render()},ckT=(k,v)=>{S.ck.on[k]=v?1:0;S.ck.pg=0;render()};
async function chk(){const dl=DSK();await ensure(dl,'all');const C=S.ck=S.ck||{ds:'',ty:'',q:'',pg:0,on:{...CKD}},all=[];
 dl.forEach(d=>{const rs=[...(ROWS[d]||new Map()).values()],dup=dict(),sp=dict();
  if(isB(d)){rs.forEach(r=>{if(r.sn&&r.ts){const k=r.sn+'|'+r.ts;dup[k]=(dup[k]||0)+1}if(r.sh){const k=nm(r.sh),o=sp[k]=sp[k]||{c:dict(),best:''};o.c[r.sh]=(o.c[r.sh]||0)+1}});
   Object.keys(sp).forEach(k=>{const e=Object.entries(sp[k].c);if(e.length<2)delete sp[k];else sp[k].best=e.sort((a,b)=>b[1]-a[1])[0][0]})}
  rs.forEach(r=>{const p=probs(d,r,dup,sp).filter(k=>C.on[k]);if(p.length)all.push({d,r,p})})});
 DCN=all.length;const cnt={};all.filter(x=>!C.ds||x.d===C.ds).forEach(x=>x.p.forEach(k=>cnt[k]=(cnt[k]||0)+1));
 const q=C.q.toLowerCase(),ord=Object.fromEntries(dl.map((d,i)=>[d,i])),
 rs=all.filter(x=>(!C.ds||x.d===C.ds)&&(!C.ty||x.p.includes(C.ty))&&(!q||String(x.r.sn).toLowerCase().includes(q))).sort((a,b)=>ord[a.d]-ord[b.d]||(a.r.ts||0)-(b.r.ts||0)),
 txt=x=>x.p.map(k=>CK[k]).join('; '),cols=x=>{const r=x.r;return[r.dt||'',r.mo||'',r.ri||r.nm||'',r.sh||r.st||'',r.fi||r.rm||'',r.mf||'']},
 PS=100,pages=Math.max(1,Math.ceil(rs.length/PS));if(C.pg>=pages)C.pg=0;
 X.chk={t:'Data check - pending rows',sub:`Datasets: ${C.ds?DS[C.ds].n:'all'} | Problem: ${C.ty?CK[C.ty]:'all'} | ${rs.length} rows | Generated ${fDT(new Date())}`,h:['Dataset','Serial / ID','Pending problem(s)','Date','Months col','Reported issue / name','Shout / status','Finding / remarks','Mfg date'],r:rs.map(x=>[DS[x.d].n,x.r.sn||'(blank)',txt(x),...cols(x)])};
 main(`<div class="top"><h2>Data check <span class="badge">${all.length.toLocaleString()}</span></h2>${sel(dl.map(d=>[d,DS[d].n]),C.ds,"ckS('ds',this.value)",'All datasets')}${sel(Object.entries(CK).filter(([k])=>C.on[k]).map(([k,v])=>[k,v+' ('+(cnt[k]||0)+')']),C.ty,"ckS('ty',this.value)",'All problems')}<input placeholder="Search serial no…" value="${esc(C.q)}" onchange="ckS('q',this.value)">${xb('chk')}</div>
 <p class="mu">Every entry that has something to fix, listed by serial number. Click <b>Edit</b> to correct it – once fixed, it disappears from this list. Total <b>${all.length.toLocaleString()}</b> rows with a pending problem across all datasets (a row with two problems is counted once).</p>
 <div class="cards sm">${Object.entries(CK).filter(([k])=>C.on[k]).map(([k,v])=>`<div class="card ${C.ty===k?'sel':''}" style="cursor:pointer" onclick="ckS('ty','${C.ty===k?'':k}')"><b>${(cnt[k]||0).toLocaleString()}</b><span>${v}</span></div>`).join('')}</div>
 <div class="panel"><b>Checks to run:</b> ${Object.entries(CK).map(([k,v])=>`<label class="ck"><input type="checkbox" ${C.on[k]?'checked':''} onchange="ckT('${k}',this.checked)"> ${v}</label>`).join('')}</div>
 <div class="tw stk" style="max-height:72vh"><table><tr><th>#</th><th>Dataset</th><th>Serial / ID</th><th>Pending problem(s)</th><th>Date</th><th>Months col</th><th>Reported issue / name</th><th>Shout / status</th><th>Finding / remarks</th><th>Action</th></tr>
 ${rs.slice(C.pg*PS,C.pg*PS+PS).map((x,i)=>`<tr><td>${C.pg*PS+i+1}</td><td>${DS[x.d].n}</td><td><b>${esc(x.r.sn||'(blank)')}</b></td><td style="white-space:normal">${x.p.map(k=>`<span class="chip w">${CK[k]}</span>`).join('')}</td>${cols(x).slice(0,5).map(v=>`<td>${esc(v)}</td>`).join('')}<td>${can('write')?`<button onclick="editM('${x.d}','${x.r.id}')">Edit</button>`:''}${can('del')?` <button class="d" onclick="delRow('${x.d}','${x.r.id}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td colspan="10">Nothing pending for this filter 🎉</td></tr>'}</table></div>
 <div class="top"><button onclick="S.ck.pg=Math.max(0,S.ck.pg-1);render()">Prev</button><span>Page ${C.pg+1} of ${pages}</span><button onclick="S.ck.pg=Math.min(${pages-1},S.ck.pg+1);render()">Next</button></div>`);nav()}
/* =====================================================================
   Safety helpers, editable columns, custom dashboards (pivot)
   ===================================================================== */
const dict=()=>Object.create(null),
 sc=v=>typeof v==='string'&&/^[=+\-@\t\r]/.test(v)&&!/^[+-]?\d+([.,]\d+)*$/.test(v.trim())?"'"+v:v,   /* stops spreadsheet formula injection in exports */
 sa=r=>r.map(a=>a.map(sc)),
 KEYRE=/^x[a-z0-9]{3,20}$/,TYPES=[['text','Text'],['num','Number'],['date','Date'],['list','Dropdown list']],
 AGG=[['count','Count'],['sum','Sum'],['avg','Average'],['min','Min'],['max','Max'],['distinct','Distinct count']],AGGL=Object.fromEntries(AGG),
 CP=[...PAL,'#ec4899','#84cc16','#0ea5e9','#a855f7','#f97316','#14b8a6'];
/* ---------- Generic column editor (used for CRM tables and for own dashboard tables) ---------- */
let CM=null;
function colModal(title,cols,onSave,note,max){CM={title,cols:cols.map(c=>({...c,o:(c.o||[]).slice()})),onSave,note,max:max||25};cmR()}
function cmR(){const C=CM;M(`<h3>${esc(C.title)}</h3><p class="mu">${esc(C.note||'')}</p><div class="tw" style="max-height:55vh"><table><tr><th>#</th><th>Column name</th><th>Type</th><th>Dropdown choices (comma separated)</th><th></th></tr>${C.cols.map((c,i)=>`<tr><td>${i+1}</td><td><input maxlength="40" value="${esc(c.n)}" onchange="cmS(${i},'n',this.value)"></td><td>${c.fixed?'<span class="mu">Built-in</span>':sel(TYPES,c.t,`cmS(${i},'t',this.value)`)}</td><td>${(c.t==='list'&&!c.fixed)||(c.fixed&&!c.t)?`<input style="width:100%" value="${esc((c.o||[]).join(', '))}" onchange="cmS(${i},'o',this.value)">`:''}</td><td>${c.fixed?'':`<button class="d" onclick="cmD(${i})">Delete</button>`}</td></tr>`).join('')||'<tr><td colspan="5">No columns yet.</td></tr>'}</table></div><p><button onclick="cmA()">+ Add column</button></p><p><button class="p" onclick="cmOk()">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
function cmS(i,k,v){const c=CM.cols[i];if(!c)return;if(k==='n')c.n=String(v).trim().slice(0,40);else if(k==='o')c.o=[...new Set(String(v).split(',').map(x=>x.trim().slice(0,40)).filter(Boolean))].slice(0,30);else if(k==='t'){c.t=TYPES.some(t=>t[0]===v)?v:'text';cmR()}}
function cmA(){if(CM.cols.filter(c=>!c.fixed).length>=CM.max)return alert('Maximum '+CM.max+' added columns.');CM.cols.push({k:'x'+rid(),n:'New column',t:'text',o:[]});cmR()}
function cmD(i){const c=CM.cols[i];if(c&&confirm('Delete the column "'+c.n+'"?')){CM.cols.splice(i,1);cmR()}}
async function cmOk(){const seen=new Set();for(const c of CM.cols){if(!c.n)return alert('Every column needs a name.');if(seen.has(c.n.toLowerCase()))return alert('Duplicate column name: '+c.n);seen.add(c.n.toLowerCase());if(c.t==='list'&&!c.fixed&&!c.o.length)return alert('Add at least one dropdown choice for "'+c.n+'".')}
 try{await CM.onSave(CM.cols)}catch(e){alert(e.message)}}
/* ---------- Editable columns for the CRM tables (INC / LG / TK / BSS) ---------- */
const BASE=Object.fromEntries(Object.keys(DS).map(d=>[d,DS[d].c.map(c=>[...c])])),CF={};
function applyCols(){Object.keys(DS).forEach(d=>{const cf=CF[d]||{},ren=cf.r||{},add=Array.isArray(cf.a)?cf.a:[];
 DS[d].c=[...BASE[d].map(([k,n,t])=>[k,String(ren[k]||n),t,(cf.dd&&Array.isArray(cf.dd[k])&&cf.dd[k].length&&!t)?cf.dd[k]:null,n]),...add.filter(x=>x&&KEYRE.test(x.k)&&x.n&&TYPES.some(t=>t[0]===x.t)).map(x=>[x.k,String(x.n),'c'+x.t,x.o||null,x.n])]})}
async function loadCols(){try{const d=await db.collection('config').doc('columns').get(),v=d.exists?d.data().v:null;Object.keys(CF).forEach(k=>delete CF[k]);if(v&&typeof v==='object')Object.keys(DS).forEach(k=>{if(v[k]&&typeof v[k]==='object')CF[k]=v[k]})}catch(e){console.warn('Column settings not readable - deploy firestore.rules',e)}applyCols()}
const cfld=(k,t,op,v,mfg,sg)=>t==='cnum'?`<input type="number" step="any" data-k="${k}" value="${esc(v||'')}">`:t==='cdate'?`<input type="date" data-k="${k}" value="${esc(v||'')}">`:(t==='clist'||(!t&&op&&op.length))?`<select data-k="${k}"><option value=""></option>${(op||[]).map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}${v&&!(op||[]).includes(v)?`<option selected>${esc(v)}</option>`:''}</select>`:`<input data-k="${k}" maxlength="500" value="${esc(v||'')}" ${mfg?'placeholder="dd/mm/yyyy"':''}${sg&&!mfg?` list="dl_${k}"`:''}>${sg&&!mfg?`<datalist id="dl_${k}">${sg.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}`;
function colsM(ds){if(!isA())return;const cols=DS[ds].c.map(c=>{const cu=KEYRE.test(c[0]);return{k:c[0],n:c[1],t:cu?c[2].slice(1):c[2],o:c[3]||[],fixed:!cu}});
 colModal('Columns - '+DS[ds].n,cols,async list=>{const a=[],r={};const dd={};list.forEach(c=>{if(c.fixed){const o=BASE[ds].find(b=>b[0]===c.k);if(o&&o[1]!==c.n)r[c.k]=c.n;if(!c.t&&c.o&&c.o.length)dd[c.k]=c.o.slice(0,30)}else a.push({k:c.k,n:c.n,t:c.t,o:c.t==='list'?c.o:[]})});
  const prev=CF[ds];CF[ds]={a,r,dd};try{await db.collection('config').doc('columns').set({v:CF,at:Date.now(),by:S.user.email});applyCols();closeM();toast('Columns saved');render()}catch(e){if(prev)CF[ds]=prev;else delete CF[ds];alert(e.message+'\n\nDeploy the updated firestore.rules first.')}},
  'Built-in columns can be renamed but not removed. New columns appear in the table, the add / edit form, bulk import, exports, dashboards and pivots. Deleting an added column hides its data.',25)}
/* =====================================================================
   Custom dashboards: own editable table OR live CRM data -> pivot table + chart
   ===================================================================== */
const BMAX={rows:20000,cols:40,cell:300},DER=[['ym','Issue month'],['wk','Issue week'],['mfm','Manufacturing month'],['tb','TAT band']];
let BD={list:[],cur:null,rows:[],saved:[],loaded:false,bad:false,crm:[],P:null,saving:false,again:false,tm:null,pt:null,pg:0,impGrid:null,fv:[]};
const PVD=()=>({rows:[],cols:[],vals:[{f:'#',a:'count'}],flt:[],tot:1,pct:'',hm:0,sort:'lab',top:0,ch:'col'}),
 canEd=b=>!!b&&!!S.user&&(b.by===S.user.uid||isA()),setBst=t=>{const e=$('#bst');if(e)e.textContent=t},num=v=>{const x=parseFloat(String(v).replace(/,/g,''));return Number.isFinite(x)?x:NaN},
 okCols=a=>(Array.isArray(a)?a:[]).filter(c=>c&&typeof c.k==='string'&&KEYRE.test(c.k)&&typeof c.n==='string'&&c.n).slice(0,BMAX.cols).map(c=>({k:c.k,n:c.n.slice(0,40),t:TYPES.some(t=>t[0]===c.t)?c.t:'text',o:Array.isArray(c.o)?c.o.filter(s=>typeof s==='string').slice(0,30):[]})),
 clone=o=>JSON.parse(JSON.stringify(o));
function bFlushNow(){if(BD.tm){clearTimeout(BD.tm);BD.tm=null;bFlush()}}
window.addEventListener('beforeunload',e=>{if(BD.tm||BD.saving){e.preventDefault();e.returnValue=''}});
/* rows are packed into chunk documents (max 500 rows / 600 KB each); only changed chunks are written */
function chunkRows(rows){const out=[];let cur=[],len=0;rows.forEach(r=>{const s=JSON.stringify(r);if(cur.length&&(cur.length>=500||len+s.length>600000)){out.push(cur);cur=[];len=0}cur.push(r);len+=s.length});if(cur.length||!out.length)out.push(cur);return out.map(a=>({j:JSON.stringify(a),n:a.length}))}
async function writeChunks(id,rows,saved){const ch=chunkRows(rows),ops=[];ch.forEach((c,i)=>{if(saved[i]!==c.j)ops.push(['s',i,c])});for(let i=ch.length;i<saved.length;i++)ops.push(['d',i]);
 for(let k=0;k<ops.length;k+=100){const w=db.batch();ops.slice(k,k+100).forEach(([t,i,c])=>{const ref=db.collection('bdata').doc(id+'_'+i);t==='s'?w.set(ref,{b:id,i,n:c.n,j:c.j,at:Date.now()}):w.delete(ref)});await w.commit()}return ch.map(c=>c.j)}
async function bFlush(){const b=BD.cur;if(!b||!canEd(b))return;if(BD.saving){BD.again=true;return}BD.tm=null;
 if(BD.bad){setBst('Not saved: part of this table could not be read. Reload the page.');return}
 BD.saving=true;setBst('Saving…');const rows=BD.rows,saved=BD.saved,own=b.src==='own'&&BD.loaded;
 try{if(own){const ns=await writeChunks(b.id,rows,saved);if(BD.cur===b)BD.saved=ns;b.nr=rows.length}b.at=Date.now();
  await db.collection('boards').doc(b.id).update({t:b.t,src:b.src,ds:b.ds,cols:clone(b.cols),pv:clone(b.pv),fl:clone(b.fl),nr:b.nr||0,at:b.at});setBst('All changes saved ✓')}
 catch(e){console.error(e);setBst('Save failed: '+e.message);toast('Save failed - check your connection and the Firestore rules')}
 BD.saving=false;if(BD.again){BD.again=false;bFlush()}}
function bTouch(noRender){const b=BD.cur;if(!b)return;if(!canEd(b)){setBst('View only - changes are not saved');if(!noRender)pvSoft();return}
 setBst('Unsaved changes…');clearTimeout(BD.tm);BD.tm=setTimeout(bFlush,800);if(!noRender)pvSoft()}
function pvSoft(){clearTimeout(BD.pt);BD.pt=setTimeout(pvRender,250)}
/* ---------- list of dashboards ---------- */
async function boardList(){const s=await db.collection('boards').get();BD.list=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0));
 main(`<div class="top"><h2>Custom dashboards <span class="badge">${BD.list.length}</span></h2>${can('boards')?'<button class="p" onclick="bNew()">+ New dashboard</button>':''}</div><p class="mu">Build your own dashboards. Each one has a data source - <b>your own editable table</b> or <b>live CRM data</b> - and below it a fully editable pivot table with a chart that updates automatically.</p>
 <div class="tw"><table><tr><th>Name</th><th>Data source</th><th>Rows</th><th>Owner</th><th>Last change</th><th></th></tr>${BD.list.map(b=>`<tr><td><b>${esc(b.t)}</b></td><td>${b.src==='crm'?'CRM: '+esc(b.ds==='ALL'?'All batteries':(DS[b.ds]||{n:b.ds}).n):'Own table'}</td><td>${b.src==='crm'?'live':(+b.nr||0).toLocaleString()}</td><td>${esc(b.em||'')}</td><td>${b.at?fDT(new Date(b.at)):''}</td><td><button class="p" onclick="bOpen('${esc(b.id)}')">Open</button> <button onclick="bDup('${esc(b.id)}')">Duplicate</button>${canEd(b)?` <button class="d" onclick="bDel('${esc(b.id)}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6">No dashboards yet. Click "+ New dashboard".</td></tr>'}</table></div>`)}
function bNew(){M(`<h3>New dashboard</h3><div class="fg"><div><label>Name</label><input id="bn_t" maxlength="80"></div><div><label>Data source</label><select id="bn_s"><option value="own">Option 1: My own data (editable table)</option><option value="crm">Option 2: CRM data (live)</option></select></div></div><p><button class="p" onclick="bCreate()">Create</button> <button onclick="closeM()">Cancel</button></p>`)}
async function bCreate(){const t=($('#bn_t').value||'').trim().slice(0,80);if(!t)return alert('Please enter a name.');const src=$('#bn_s').value==='crm'?'crm':'own',pv=PVD();if(src==='crm')pv.rows=['ri'];
 try{const r=await db.collection('boards').add({t,src,ds:'ALL',cols:[],pv,fl:{yr:'all',mo:''},by:S.user.uid,em:S.user.email,at:Date.now(),ct:Date.now(),nr:0});closeM();S.bd=r.id;BD.cur=null;render()}catch(e){alert(e.message)}}
const bOpen=id=>{S.bd=id;BD.cur=null;render()};
async function bDup(id){try{const d=await db.collection('boards').doc(id).get();if(!d.exists)return;const o=d.data(),rows=[];
  if(o.src==='own'){const s=await db.collection('bdata').where('b','==',id).get();s.docs.map(x=>x.data()).sort((a,b)=>a.i-b.i).forEach(c=>{try{JSON.parse(c.j).forEach(r=>rows.push(r))}catch(e){}})}
  const r=await db.collection('boards').add({t:('Copy of '+o.t).slice(0,80),src:o.src,ds:o.ds||'ALL',cols:okCols(o.cols),pv:o.pv||PVD(),fl:o.fl||{yr:'all',mo:''},by:S.user.uid,em:S.user.email,at:Date.now(),ct:Date.now(),nr:rows.length});
  if(o.src==='own')await writeChunks(r.id,rows,[]);toast('Dashboard duplicated');S.v='boards';S.bd=r.id;BD.cur=null;render()}catch(e){alert(e.message)}}
async function bDel(id){const b=BD.list.find(x=>x.id===id)||BD.cur;if(!confirm('Delete the dashboard'+(b?' "'+b.t+'"':'')+' and all of its data? This cannot be undone.'))return;
 try{if(BD.cur&&BD.cur.id===id){clearTimeout(BD.tm);BD.tm=null}const s=await db.collection('bdata').where('b','==',id).get();for(let i=0;i<s.docs.length;i+=100){const w=db.batch();s.docs.slice(i,i+100).forEach(d=>w.delete(d.ref));await w.commit()}
  await db.collection('boards').doc(id).delete();toast('Dashboard deleted');S.bd=null;BD.cur=null;render()}catch(e){alert(e.message)}}
/* ---------- one dashboard ---------- */
async function bLoadOwn(){const b=BD.cur,s=await db.collection('bdata').where('b','==',b.id).get(),ch=s.docs.map(x=>x.data()).sort((a,c)=>a.i-c.i);BD.rows=[];BD.saved=[];BD.bad=false;
 ch.forEach(c=>{try{const a=JSON.parse(c.j);if(!Array.isArray(a))throw new Error('not a list');a.forEach(r=>BD.rows.push(r))}catch(e){BD.bad=true;console.error('Unreadable chunk',e)}BD.saved[c.i]=c.j});BD.loaded=true}
async function bLoadCrm(){const b=BD.cur,dl=b.ds==='ALL'?GB:[b.ds],yr=b.fl.yr||'all';await ensure(dl,yr);BD.crm=dl.flatMap(d=>rowsF(d,yr,b.fl.mo||'').map(r=>[d,r]))}
const bSrcRows=()=>BD.cur.src==='own'?BD.rows:BD.crm;
function bFields(){const b=BD.cur,o=[['#','Row count']];
 if(b.src==='own'){b.cols.forEach(c=>o.push([c.k,c.n]));b.cols.filter(c=>c.t==='date').forEach(c=>o.push([c.k+'@m',c.n+' (month)'],[c.k+'@y',c.n+' (year)']));return o}
 const dl=b.ds==='ALL'?GB:[b.ds],seen=new Set();if(dl.length>1)o.push(['ds','Battery type']);
 dl.forEach(d=>DS[d].c.forEach(c=>{if(!seen.has(c[0])){seen.add(c[0]);o.push([c[0],c[1]+(KEYRE.test(c[0])?' ('+DS[d].n+')':'')])}}));(b.ds==='BSS'?DER.slice(0,2):DER).forEach(x=>o.push(x));return o}
const bGet=b=>b.src==='own'?(r,f)=>{const m=/^(x[a-z0-9]+)@([my])$/.exec(f);if(m){const v=String(r[m[1]]??'');return m[2]==='m'?v.slice(0,7):v.slice(0,4)}return f==='#'?'':String(r[f]??'')}:(p,f)=>f==='ds'?DS[p[0]].n:f==='#'?'':gv(p[1],f);
function sanitizePv(){const b=BD.cur,F=new Set(bFields().map(x=>x[0])),pv=Object.assign(PVD(),b.pv||{}),ok=a=>(Array.isArray(a)?a:[]).filter(f=>typeof f==='string'&&F.has(f)&&f!=='#');
 pv.rows=ok(pv.rows);pv.cols=ok(pv.cols).filter(f=>!pv.rows.includes(f));
 pv.vals=(Array.isArray(pv.vals)?pv.vals:[]).filter(v=>v&&F.has(v.f)&&AGG.some(a=>a[0]===v.a)).map(v=>({f:v.f,a:v.f==='#'?'count':v.a})).slice(0,6);if(!pv.vals.length)pv.vals=[{f:'#',a:'count'}];
 pv.flt=(Array.isArray(pv.flt)?pv.flt:[]).filter(x=>x&&F.has(x.f)&&x.f!=='#').map(x=>({f:x.f,v:Array.isArray(x.v)?x.v.filter(s=>typeof s==='string').map(s=>s.slice(0,200)).slice(0,500):[]})).slice(0,10);
 pv.tot=pv.tot?1:0;pv.hm=pv.hm?1:0;if(!['','row','col','tot'].includes(pv.pct))pv.pct='';if(!['lab','tot','tota'].includes(pv.sort))pv.sort='lab';pv.top=[0,10,20,50,100].includes(+pv.top)?+pv.top:0;if(!['none','col','stk','bar','line','pie'].includes(pv.ch))pv.ch='col';b.pv=pv}
async function boardPage(){let b=BD.cur&&BD.cur.id===S.bd?BD.cur:null;
 if(!b){const d=await db.collection('boards').doc(S.bd).get();if(!d.exists){S.bd=null;return boardList()}b=BD.cur={id:d.id,...d.data()};b.cols=okCols(b.cols);b.fl=Object.assign({yr:'all',mo:''},b.fl||{});b.ds=b.ds==='ALL'||DS[b.ds]?b.ds:'ALL';b.src=b.src==='crm'?'crm':'own';BD.rows=[];BD.saved=[];BD.loaded=false;BD.bad=false;BD.pg=0}
 if(b.src==='own'&&!BD.loaded)await bLoadOwn();if(b.src==='crm')await bLoadCrm();sanitizePv();const ed=canEd(b);
 main(`<div class="top"><button onclick="bFlushNow();S.bd=null;BD.cur=null;render()">← All dashboards</button><input id="bt" value="${esc(b.t)}" maxlength="80" style="flex:1;min-width:200px;font-size:18px;font-weight:600" ${ed?'':'disabled'} onchange="bRen(this.value)"><span class="mu" id="bst">${ed?'All changes saved ✓':'View only - owned by '+esc(b.em||'')}</span>${ed?`<button class="d" onclick="bDel('${esc(b.id)}')">Delete dashboard</button>`:`<button onclick="bDup('${esc(b.id)}')">Duplicate to edit</button>`}</div>
 <div class="panel"><div class="top" style="margin:0 0 8px"><b>Step 1 - Data source</b>${ed?sel([['own','Option 1: My own data (editable table)'],['crm','Option 2: CRM data (live)']],b.src,"bSrc(this.value)"):'<span class="badge">'+(b.src==='own'?'Own table':'CRM data')+'</span>'}</div><div id="bsrc"></div></div>
 <div class="panel"><div class="top" style="margin:0 0 8px"><b>Step 2 - Pivot table</b><span class="mu">Everything below updates automatically when the data or the settings change.</span></div><div id="pvz"></div></div>`);
 bSrcRender();pvRender()}
const bRen=v=>{const b=BD.cur;if(!b||!canEd(b))return;v=String(v).trim().slice(0,80);if(v){b.t=v;bTouch(true)}};
async function bSrc(v){const b=BD.cur;if(!canEd(b)||v===b.src)return;if((b.pv.rows.length||b.pv.cols.length)&&!confirm('Switching the data source resets the pivot settings. Your own table stays saved. Continue?'))return render();
 try{b.src=v==='crm'?'crm':'own';b.pv=PVD();if(b.src==='own'&&!BD.loaded)await bLoadOwn();if(b.src==='crm'){await bLoadCrm();b.pv.rows=['ri']}bTouch(true);render()}catch(e){alert(e.message)}}
async function bCrm(k,v){const b=BD.cur;if(k==='ds')b.ds=v==='ALL'||DS[v]?v:'ALL';else b.fl[k]=v;try{await bLoadCrm();sanitizePv();bTouch(true);bSrcRender();pvRender()}catch(e){alert(e.message)}}
function bSrcRender(){const b=BD.cur,e=$('#bsrc');if(!e)return;const ed=canEd(b);
 if(b.src==='own'){e.innerHTML=(ed?`<div class="top" style="margin:0 0 8px"><button onclick="gAdd()">+ Row</button><button onclick="bColsM()">Columns</button><button onclick="bImpM()">Paste / import</button><button class="d" onclick="gClear()">Clear all rows</button><span class="mu">Type directly in the cells - every change is saved automatically.</span></div>`:'')+'<div id="bgrid"></div>';bData()}
 else e.innerHTML=`<div class="fb">Dataset ${sel([['ALL','All batteries (INC + LG + TK)'],...Object.keys(DS).map(d=>[d,DS[d].n])],b.ds,"bCrm('ds',this.value)")} Year ${sel([['all','All years'],...years(),['nodate','No date']],b.fl.yr,"bCrm('yr',this.value)")} ${sel(MO.map((m,i)=>[p2(i+1),cap(m)]),b.fl.mo,"bCrm('mo',this.value)",'All months')} <span class="mu">${BD.crm.length.toLocaleString()} rows loaded</span></div><p class="mu">Live data from the CRM. Add or edit entries in the CRM pages and this dashboard follows.</p>`}
/* ---------- own table (editable grid) ---------- */
const gcell=(i,c,v,ed)=>{const d=ed?'':' disabled',x=esc(v??''),h=`onchange="gS(${i},'${c.k}',this.value)"`;return c.t==='num'?`<input type="number" step="any" value="${x}"${d} ${h}>`:c.t==='date'?`<input type="date" value="${x}"${d} ${h}>`:c.t==='list'?`<select${d} ${h}><option value=""></option>${(c.o||[]).map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}${v&&!(c.o||[]).includes(v)?`<option selected>${esc(v)}</option>`:''}</select>`:`<input maxlength="${BMAX.cell}" value="${x}"${d} ${h}>`};
function bData(){const e=$('#bgrid');if(!e)return;const b=BD.cur,cs=b.cols,ed=canEd(b),PS=50,pages=Math.max(1,Math.ceil(BD.rows.length/PS));if(BD.pg>=pages)BD.pg=pages-1;
 if(!cs.length){e.innerHTML='<p class="mu">No columns yet. Click <b>Columns</b> to create them, or <b>Paste / import</b> a table (its first row becomes the column names).</p>';return}
 const from=BD.pg*PS;e.innerHTML=`<div class="tw" style="max-height:62vh" id="gtw"><table><tr><th>#</th>${cs.map(c=>`<th>${esc(c.n)}</th>`).join('')}<th></th></tr>${BD.rows.slice(from,from+PS).map((r,j)=>{const i=from+j;return`<tr><td>${i+1}</td>${cs.map(c=>`<td>${gcell(i,c,r[c.k],ed)}</td>`).join('')}<td>${ed?`<button class="d" onclick="gDel(${i})" title="Delete this row">✕</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="${cs.length+2}">No rows yet. Click "+ Row" or paste / import data.</td></tr>`}</table></div><div class="top"><button onclick="BD.pg=Math.max(0,BD.pg-1);bData()">Prev</button><span>Page ${BD.pg+1} of ${pages} · ${BD.rows.length.toLocaleString()} rows</span><button onclick="BD.pg=Math.min(${pages-1},BD.pg+1);bData()">Next</button></div>`}
function gS(i,k,v){const r=BD.rows[i];if(!r||!canEd(BD.cur)||!KEYRE.test(k))return;v=String(v).slice(0,BMAX.cell);if(v)r[k]=v;else delete r[k];bTouch()}
function gAdd(){if(!BD.cur.cols.length)return alert('Create the columns first (Columns button).');if(BD.rows.length>=BMAX.rows)return alert('Row limit reached ('+BMAX.rows.toLocaleString()+').');BD.rows.push({id:rid()});BD.pg=Math.floor((BD.rows.length-1)/50);bData();bTouch()}
function gDel(i){if(!BD.rows[i]||!confirm('Delete row '+(i+1)+'?'))return;BD.rows.splice(i,1);bData();bTouch()}
function gClear(){if(BD.rows.length&&confirm('Delete ALL '+BD.rows.length.toLocaleString()+' rows of this table? The columns stay.')){BD.rows=[];BD.pg=0;bData();bTouch()}}
function bColsM(){const b=BD.cur;if(!canEd(b))return;colModal('Columns - '+b.t,b.cols,list=>{b.cols=okCols(list);const keep=new Set(b.cols.map(c=>c.k));BD.rows.forEach(r=>Object.keys(r).forEach(k=>{if(k!=='id'&&!keep.has(k))delete r[k]}));closeM();sanitizePv();bData();pvRender();bTouch(true)},'Create, rename and delete the columns of this table. Deleting a column removes its values. Use "Dropdown list" to give the cells a list of allowed choices.',BMAX.cols)}
function bImpM(){const b=BD.cur;if(!canEd(b))return;BD.impGrid=null;M(`<h3>Paste or import data</h3><p class="mu">Paste cells copied from Excel / Google Sheets, or choose an Excel / CSV file. ${b.cols.length?'Columns are matched by name; if the first row is not a header the columns are filled in order.':'The first row becomes the column names.'} New rows are added below the existing ones (limit ${BMAX.rows.toLocaleString()} rows).</p><input type="file" accept=".xlsx,.xls,.csv" onchange="bImpFile(this.files[0])"><textarea id="bpt" rows="6" style="width:100%;margin-top:8px" placeholder="…or paste here"></textarea><p>Date order for ambiguous dates <select id="bio"><option value="DM">DD/MM/YYYY</option><option value="MD">MM/DD/YYYY</option></select></p><p><button class="p" onclick="bImpGo()">Add to table</button> <button onclick="closeM()">Cancel</button></p>`)}
function bImpFile(f){if(!f)return;if(f.size>1e7)return alert('File is too large (max 10 MB).');const rd=new FileReader();rd.onerror=()=>alert('Could not read the file.');rd.onload=e=>{try{const wb=XLSX.read(e.target.result,{type:'array'});BD.impGrid=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});toast('File loaded: '+BD.impGrid.length+' rows')}catch(x){alert('Could not read this file: '+x.message)}};rd.readAsArrayBuffer(f)}
function bImpGo(){const t=$('#bpt').value;let g=BD.impGrid;if(t.trim())g=t.split('\n').map(l=>l.replace(/\r$/,'').split('\t'));BD.impGrid=null;if(!g||!g.length)return alert('Nothing to import.');
 let n=0;try{n=bIngest(g,$('#bio').value)}catch(e){return alert('Import failed: '+e.message)}closeM();toast(n+' rows added');sanitizePv();bData();pvRender();bTouch(true)}
function bIngest(g,ord){const b=BD.cur;g=g.map(r=>(Array.isArray(r)?r:[r]).map(v=>String(v??'').trim().slice(0,BMAX.cell))).filter(r=>r.some(v=>v));if(!g.length)return 0;
 let hdr=false,map=[];const fresh=[];
 if(!b.cols.length){hdr=true;const used=new Set();g[0].forEach((h,j)=>{if(b.cols.length>=BMAX.cols)return;const n=(h||'Column '+(j+1)).slice(0,40);let m=n,k=2;while(used.has(m.toLowerCase()))m=n.slice(0,36)+' '+k++;used.add(m.toLowerCase());b.cols.push({k:'x'+rid(),n:m,t:'text',o:[]});map[j]=b.cols.length-1;fresh.push(b.cols.length-1)})}
 else{const idx=g[0].map(h=>b.cols.findIndex(c=>nm(c.n)===nm(h)));if(idx.filter(i=>i>=0).length>=Math.max(1,Math.ceil(g[0].length/2))){hdr=true;map=idx}else map=g[0].map((_,j)=>j<b.cols.length?j:-1)}
 const body=(hdr?g.slice(1):g),room=Math.max(0,BMAX.rows-BD.rows.length),take=body.slice(0,room);if(take.length<body.length)alert('Only '+take.length+' rows were added (limit '+BMAX.rows.toLocaleString()+' rows).');
 const rows=take.map(r=>{const o={id:rid()};r.forEach((v,j)=>{const ci=map[j];if(ci!==undefined&&ci>=0&&v!=='')o[b.cols[ci].k]=v});return o});
 fresh.forEach(ci=>{const c=b.cols[ci],vs=rows.map(r=>r[c.k]).filter(v=>v!==undefined);if(!vs.length)return;
  if(vs.every(v=>/^-?\d{1,3}(,\d{3})*(\.\d+)?$|^-?\d+(\.\d+)?$/.test(v)))c.t='num';else if(vs.every(v=>/\d/.test(v)&&/[\/\-. ]/.test(v)&&pdt(v,0,ord)))c.t='date'});
 const nv=(c,v)=>{if(c.t==='num')return v.replace(/,/g,'');if(c.t==='date'){const d=pdt(v,0,ord);return d?d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()):v}return v};
 rows.forEach(r=>{b.cols.forEach(c=>{if(r[c.k]!==undefined)r[c.k]=nv(c,r[c.k])});BD.rows.push(r)});return rows.length}
/* ---------- pivot engine ---------- */
const SEP='\u0001',pvFs=(pv,get)=>{const fs=pv.flt.filter(f=>f.v&&f.v.length).map(f=>({f:f.f,s:new Set(f.v)}));return r=>!fs.some(x=>!x.s.has(get(r,x.f)||'(blank)'))},
 pvKey=(pv,get)=>r=>[pv.rows.map(f=>get(r,f)||'(blank)').join(SEP),pv.cols.map(f=>get(r,f)||'(blank)').join(SEP)];
function pvCalc(rows,pv,get){const V=pv.vals,acc=()=>V.map(v=>({n:0,s:0,mn:Infinity,mx:-Infinity,set:v.a==='distinct'&&v.f!=='#'?new Set():null})),
 add=(a,row)=>V.forEach((v,i)=>{const x=a[i];if(v.f==='#'){x.n++;return}const raw=get(row,v.f);if(raw==='')return;if(v.a==='distinct'){x.set.add(raw);return}if(v.a==='count'){x.n++;return}const n=num(raw);if(n!==n)return;x.n++;x.s+=n;if(n<x.mn)x.mn=n;if(n>x.mx)x.mx=n}),
 fin=a=>a.map((x,i)=>{const v=V[i];if(v.f==='#'||v.a==='count')return x.n;if(v.a==='distinct')return x.set.size;if(v.a==='sum')return x.n?x.s:null;if(v.a==='avg')return x.n?x.s/x.n:null;return x.n?(v.a==='min'?x.mn:x.mx):null}),
 keep=pvFs(pv,get),key=pvKey(pv,get),cells=new Map(),rowT=new Map(),colT=new Map(),grand=acc();let n=0;
 rows.forEach(row=>{if(!keep(row))return;n++;const[rk,ck]=key(row);let rc=cells.get(rk);if(!rc){rc=new Map();cells.set(rk,rc);rowT.set(rk,acc())}let a=rc.get(ck);if(!a){a=acc();rc.set(ck,a)}add(a,row);add(rowT.get(rk),row);let t=colT.get(ck);if(!t){t=acc();colT.set(ck,t)}add(t,row);add(grand,row)});
 const nat=(a,b)=>a.localeCompare(b,undefined,{numeric:true});let rk=[...cells.keys()];const ck=[...colT.keys()].sort(nat);
 if(pv.sort==='lab')rk.sort(nat);else{const tv=k=>{const x=fin(rowT.get(k))[0];return x===null?-Infinity:x};rk.sort((a,b)=>pv.sort==='tot'?tv(b)-tv(a):tv(a)-tv(b))}
 const total=rk.length;if(pv.top)rk=rk.slice(0,pv.top);const cut=!pv.top&&rk.length>2000;if(cut)rk=rk.slice(0,2000);
 return{rk,ck,cells,rowT,colT,grand,fin,n,total,cut}}
function pvTable(P,pv,lab){const{rk,ck,cells,rowT,colT,grand,fin}=P,V=pv.vals,R=pv.rows,C=pv.cols,pc=pv.pct,isP=i=>pc&&(V[i].f==='#'||['count','sum'].includes(V[i].a)),
 vl=v=>v.f==='#'?'Row count':(AGGL[v.a]||v.a)+' of '+(lab[v.f]||v.f),fm=n=>n===null||n===undefined?'':Number.isInteger(n)?n.toLocaleString():n.toLocaleString(undefined,{maximumFractionDigits:2}),
 FG=fin(grand),FR=new Map(rk.map(k=>[k,fin(rowT.get(k))])),FC=new Map(ck.map(k=>[k,fin(colT.get(k))])),
 pcv=(x,i,rd,cd)=>{if(x===null||x===undefined)return null;if(!isP(i))return x;const d=pc==='row'?rd:pc==='col'?cd:FG[i];return d?Math.round(10000*x/d)/100:0},
 cols=[];ck.forEach(k=>V.forEach((v,vi)=>cols.push({k,vi,h:(C.length?k.split(SEP).join(' / '):'')+(V.length>1||!C.length?(C.length?' · ':'')+vl(v):'')})));
 if(pv.tot&&C.length)V.forEach((v,vi)=>cols.push({k:null,vi,h:'Total'+(V.length>1?' · '+vl(v):'')}));
 const cellV=(k,c)=>{const rt=FR.get(k);if(c.k===null)return pcv(rt[c.vi],c.vi,rt[c.vi],FG[c.vi]);const a=cells.get(k).get(c.k);return a?pcv(fin(a)[c.vi],c.vi,rt[c.vi],FC.get(c.k)[c.vi]):null},
 grid=rk.map(k=>cols.map(c=>cellV(k,c))),mx=V.map((_,vi)=>Math.max(0,...grid.flatMap(r=>r.filter((x,j)=>cols[j].vi===vi&&cols[j].k!==null&&x!==null))));
 const bot=pv.tot?cols.map(c=>c.k===null?pcv(FG[c.vi],c.vi,FG[c.vi],FG[c.vi]):pcv(FC.get(c.k)[c.vi],c.vi,FG[c.vi],FC.get(c.k)[c.vi])):null,
 lbl=k=>R.length?k.split(SEP):['All rows'],hd=R.length?R.map(f=>lab[f]||f):[''],unit=c=>pc&&isP(c.vi)?'%':'',
 body=rk.map((k,ri)=>`<tr>${lbl(k).map(x=>`<td><b>${esc(x)}</b></td>`).join('')}${cols.map((c,j)=>{const v=grid[ri][j],ci=c.k===null?-1:ck.indexOf(c.k),bg=pv.hm&&c.k!==null&&v>0&&mx[c.vi]>0?` style="background:rgba(215,25,32,${(.08+.55*v/mx[c.vi]).toFixed(2)})"`:'';return`<td class="pc${c.k===null?' b':''}"${bg} onclick="pvDrill(${ri},${ci})">${v===null?'':esc(fm(v))+unit(c)}</td>`}).join('')}</tr>`).join(''),
 foot=bot?`<tr class="tot"><td colspan="${hd.length}"><b>Total</b></td>${bot.map((v,j)=>`<td class="pc b" onclick="pvDrill(-1,${cols[j].k===null?-1:ck.indexOf(cols[j].k)})">${v===null?'':esc(fm(v))+unit(cols[j])}</td>`).join('')}</tr>`:'';
 const html=rk.length?`<div class="tw stk" style="max-height:70vh"><table><tr>${hd.map(h=>`<th>${esc(h)}</th>`).join('')}${cols.map(c=>`<th>${esc(c.h)}</th>`).join('')}</tr>${body}${foot}</table></div>${P.cut?`<p class="mu">Showing the first 2,000 of ${P.total.toLocaleString()} rows - add filters or use "Rows shown".</p>`:P.total>rk.length?`<p class="mu">Showing ${rk.length} of ${P.total.toLocaleString()} rows (Rows shown setting).</p>`:''}`:'<p class="mu">No data for the current settings. Add data, or adjust the filters.</p>',
 h=[...hd,...cols.map(c=>c.h+(unit(c)?' (%)':''))],r=rk.map((k,ri)=>[...lbl(k),...grid[ri].map(x=>x===null?'':x)]);if(bot)r.push(['Total',...hd.slice(1).map(()=>''),...bot.map(x=>x===null?'':x)]);
 return{html,h,r,grid,cols,lbl:rk.map(k=>lbl(k).join(' / '))}}
function pvChart(T,pv){const cv=$('#cv_pv');if(!cv)return;const n=Math.min(T.lbl.length,40),labels=T.lbl.slice(0,n),idx=T.cols.map((c,j)=>[c,j]).filter(([c])=>c.k!==null&&(pv.cols.length?c.vi===0:true)),ser=idx.slice(0,12).map(([c,j],i)=>({label:c.h,data:T.grid.slice(0,n).map(r=>r[j]),backgroundColor:CP[i%CP.length],borderColor:CP[i%CP.length],tension:.3})),t=pv.ch;
 const pie=t==='pie',o={maintainAspectRatio:false,indexAxis:t==='bar'?'y':'x',plugins:{legend:{display:pie||ser.length>1}},scales:pie?{}:{x:{stacked:t==='stk'},y:{stacked:t==='stk',beginAtZero:true}}};
 CHS.pv=new Chart(cv,{type:pie?'doughnut':t==='line'?'line':'bar',data:{labels,datasets:pie?[{data:ser[0]?ser[0].data:[],backgroundColor:labels.map((_,i)=>CP[i%CP.length])}]:ser},options:o})}
function pvRender(){const z=$('#pvz');if(!z||!BD.cur)return;const b=BD.cur;sanitizePv();const pv=b.pv,lab=Object.fromEntries(bFields()),rows=bSrcRows(),P=BD.P=pvCalc(rows,pv,bGet(b)),T=pvTable(P,pv,lab),showCh=pv.ch!=='none'&&P.rk.length>0;
 X.pv={t:b.t+' - pivot',sub:`${b.src==='own'?'Own table':'CRM data'} | ${P.n.toLocaleString()} of ${rows.length.toLocaleString()} rows used`,h:T.h,r:T.r,cv:showCh?'cv_pv':'',raw:bRaw()};
 if(CHS.pv){CHS.pv.destroy();delete CHS.pv}
 z.innerHTML=pvCfgH()+`<div class="sec"><span>Pivot table <small class="mu">(${P.n.toLocaleString()} of ${rows.length.toLocaleString()} rows used · click a number to see its rows)</small></span>${xb('pv')}</div>${T.html}${showCh?'<div class="cv" style="margin-top:12px"><div class="cw" style="height:340px"><canvas id="cv_pv"></canvas></div></div>':''}`;if(showCh)pvChart(T,pv)}
function bRaw(){const b=BD.cur;if(b.src==='own')return[[b.t.slice(0,25)||'Data',b.cols.map(c=>c.n),BD.rows.map(r=>b.cols.map(c=>r[c.k]??''))]];return(b.ds==='ALL'?GB:[b.ds]).map(d=>rawFor(d,BD.crm.filter(p=>p[0]===d).map(p=>p[1])))}
function pvCfgH(){const b=BD.cur,pv=b.pv,F=bFields(),lab=Object.fromEntries(F),used=new Set([...pv.rows,...pv.cols]),dims=F.filter(x=>x[0]!=='#'),
 chips=(z,a)=>a.map((f,i)=>`<span class="chip">${esc(lab[f]||f)} <a class="lk" onclick="pvRem('${z}',${i})">✕</a></span>`).join(''),O=(k,v,o)=>sel(o,v,`pvOpt('${k}',this.value)`);
 return`<div class="pvg"><div class="pvb"><b>Rows</b><div>${chips('rows',pv.rows)}</div>${sel(dims.filter(x=>!used.has(x[0])),'',"pvAdd('rows',this.value)",'+ add row field')}</div>
 <div class="pvb"><b>Columns</b><div>${chips('cols',pv.cols)}</div>${sel(dims.filter(x=>!used.has(x[0])),'',"pvAdd('cols',this.value)",'+ add column field')}</div>
 <div class="pvb"><b>Values</b>${pv.vals.map((v,i)=>`<div class="fb">${sel(F,v.f,`pvVal(${i},'f',this.value)`)}${v.f==='#'?'':sel(AGG,v.a,`pvVal(${i},'a',this.value)`)}${pv.vals.length>1?`<a class="lk" onclick="pvValRem(${i})">✕</a>`:''}</div>`).join('')}${pv.vals.length<6?'<button onclick="pvValAdd()">+ add value</button>':''}</div>
 <div class="pvb"><b>Filters</b><div>${pv.flt.map((x,i)=>`<span class="chip"><a class="lk" onclick="pvFlt(${i})">${esc(lab[x.f]||x.f)}: ${x.v&&x.v.length?x.v.length+' selected':'all'}</a> <a class="lk" onclick="pvRem('flt',${i})">✕</a></span>`).join('')}</div>${pv.flt.length<10?sel(dims,'',"pvFltAdd(this.value)",'+ add filter'):''}</div></div>
 <div class="fb" style="margin:8px 0"><label class="ck"><input type="checkbox" ${pv.tot?'checked':''} onchange="pvOpt('tot',this.checked)"> Totals</label><label class="ck"><input type="checkbox" ${pv.hm?'checked':''} onchange="pvOpt('hm',this.checked)"> Heat map</label> Values as ${O('pct',pv.pct,[['','Numbers'],['row','% of row total'],['col','% of column total'],['tot','% of grand total']])} Sort rows ${O('sort',pv.sort,[['lab','A → Z'],['tot','Largest first'],['tota','Smallest first']])} Rows shown ${O('top',String(pv.top),[['0','All'],['10','Top 10'],['20','Top 20'],['50','Top 50'],['100','Top 100']])} Chart ${O('ch',pv.ch,[['none','No chart'],['col','Columns'],['stk','Stacked columns'],['bar','Horizontal bars'],['line','Lines'],['pie','Pie']])}</div>`}
function pvChg(){pvRender();bTouch(true)}
function pvAdd(z,f){const pv=BD.cur.pv;if(!f||!['rows','cols'].includes(z))return;pv[z].push(f);pvChg()}
function pvRem(z,i){const pv=BD.cur.pv;if(['rows','cols','flt'].includes(z)&&pv[z][i]!==undefined){pv[z].splice(i,1);pvChg()}}
function pvVal(i,k,v){const x=BD.cur.pv.vals[i];if(!x||!['f','a'].includes(k))return;x[k]=v;if(x.f==='#')x.a='count';pvChg()}
function pvValAdd(){const pv=BD.cur.pv;if(pv.vals.length<6){pv.vals.push({f:'#',a:'count'});pvChg()}}
function pvValRem(i){const pv=BD.cur.pv;if(pv.vals.length>1){pv.vals.splice(i,1);pvChg()}}
function pvOpt(k,v){const pv=BD.cur.pv;if(!['tot','hm','pct','sort','top','ch'].includes(k))return;pv[k]=k==='tot'||k==='hm'?(v?1:0):k==='top'?+v:v;pvChg()}
function pvFltAdd(f){if(!f)return;const pv=BD.cur.pv;pv.flt.push({f,v:[]});pvRender();bTouch(true);pvFlt(pv.flt.length-1)}
function pvFlt(i){const b=BD.cur,x=b.pv.flt[i];if(!x)return;const get=bGet(b),m=dict(),lab=Object.fromEntries(bFields());bSrcRows().forEach(r=>{const v=get(r,x.f)||'(blank)';m[v]=(m[v]||0)+1});
 const vs=Object.entries(m).sort((a,c)=>a[0].localeCompare(c[0],undefined,{numeric:true})).slice(0,300),on=new Set(x.v&&x.v.length?x.v:vs.map(a=>a[0]));BD.fv=vs.map(a=>a[0]);
 M(`<h3>Filter: ${esc(lab[x.f]||x.f)}</h3><p class="mu">Tick the values to include.${Object.keys(m).length>300?' Only the first 300 values are listed.':''}</p><p><button onclick="document.querySelectorAll('.fv').forEach(c=>c.checked=true)">Select all</button> <button onclick="document.querySelectorAll('.fv').forEach(c=>c.checked=false)">Clear</button></p><div class="tw" style="max-height:50vh;padding:8px">${vs.map(([v,n],j)=>`<label class="ck" style="display:block"><input type="checkbox" class="fv" value="${j}" ${on.has(v)?'checked':''}> ${esc(v)} <span class="mu">(${n})</span></label>`).join('')||'<span class="mu">No values.</span>'}</div><p><button class="p" onclick="pvFltOk(${i})">Apply</button> <button onclick="closeM()">Cancel</button></p>`)}
function pvFltOk(i){const x=BD.cur.pv.flt[i];if(!x)return;const ch=[...document.querySelectorAll('.fv')].filter(c=>c.checked).map(c=>BD.fv[+c.value]);x.v=ch.length===BD.fv.length?[]:ch.slice(0,500);closeM();pvChg()}
function pvDrill(ri,ci){const P=BD.P,b=BD.cur;if(!P)return;const get=bGet(b),keep=pvFs(b.pv,get),key=pvKey(b.pv,get),rk=ri>=0?P.rk[ri]:null,ck=ci>=0?P.ck[ci]:null,
 rs=bSrcRows().filter(r=>{if(!keep(r))return false;const k=key(r);return(rk===null||k[0]===rk)&&(ck===null||k[1]===ck)}),
 cols=b.src==='own'?b.cols.map(c=>c.n):['Dataset','Serial / ID','Date','Reported issue / name','Shout / status','Finding / remarks'],
 line=r=>b.src==='own'?b.cols.map(c=>r[c.k]??''):[DS[r[0]].n,r[1].sn,r[1].dt,r[1].ri||r[1].nm,r[1].sh||r[1].st,r[1].fi||r[1].rm];
 M(`<h3>${rs.length.toLocaleString()} rows behind this number</h3><div class="tw" style="max-height:60vh"><table><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${rs.slice(0,200).map(r=>`<tr>${line(r).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>${rs.length>200?'<p class="mu">Showing the first 200 rows.</p>':''}<p><button onclick="closeM()">Close</button></p>`)}

/* =====================================================================
   Battery master (auto-fill), permissions, CRM settings, deployment report
   ===================================================================== */
const DSK=()=>Object.keys(DS).filter(d=>d!=='MST'),SUG=['ri','fi','sh','sd','bf','fb','iv','hn','st','pa','ci','fw','cf'];
let PERM={},DEP={},MI={m:new Map(),n:-1,r:null};
const can=p=>isA()||(p==='del'?PERM.del===true:PERM[p]!==false);
async function loadPerm(){try{const d=await db.collection('config').doc('perms').get();PERM=d.exists&&d.data().v&&typeof d.data().v==='object'?d.data().v:{}}catch(e){PERM={};console.warn('Permissions not readable - deploy firestore.rules',e)}}
async function loadDep(){try{const d=await db.collection('config').doc('deploy').get();DEP=d.exists&&d.data().v&&typeof d.data().v==='object'?d.data().v:{}}catch(e){DEP={};console.warn('Deployment numbers not readable - deploy firestore.rules',e)}}
/* ---------- Battery master: find a battery, auto-fill an entry, import / update ---------- */
function mstFind(v){const R=ROWS.MST;if(!R)return null;if(MI.r!==R||MI.n!==R.size){MI={m:new Map(),n:R.size,r:R};R.forEach(r=>{if(r.sn)MI.m.set(nm(r.sn),r)})}return MI.m.get(nm(v))||null}
const mstNote=t=>{const e=$('#mnote');if(e)e.textContent=t};
async function afill(ds){const e=$('#mb [data-k="sn"]');if(!e||!isB(ds))return;const v=String(e.value||'').trim();if(v.length<4)return;
 try{await ensure(['MST'],'all')}catch(x){return}
 const m=mstFind(v);if(!m){mstNote('This battery is not in the Battery master yet - fill the details manually.');return}
 let n=0;DS.MST.c.forEach(c=>{if(c[0]==='sn'||!m[c[0]])return;const t=DS[ds].c.find(x=>x[0]===c[0]||nm(x[1])===nm(c[1]));if(!t||t[2]==='date')return;const inp=$('#mb [data-k="'+t[0]+'"]');if(inp&&!inp.value){inp.value=m[c[0]];n++}});
 mstNote(n?'Filled '+n+' detail(s) from the Battery master.':'Found in the Battery master - nothing new to fill.')}
async function mstUpsert(rows,bid){await ensure(['MST'],'all');const R=ROWS.MST||(ROWS.MST=new Map()),by=new Map(),keys=[...DS.MST.c.map(c=>c[0]),'mt'],touched=new Set(),fresh=[];
 R.forEach(r=>{if(r.sn)by.set(nm(r.sn),r)});
 rows.forEach(n=>{if(!n.sn)return;const k=nm(n.sn),o=by.get(k);if(o){let ch=false;keys.forEach(f=>{if(f!=='sn'&&n[f]&&n[f]!==o[f]){o[f]=n[f];ch=true}});if(ch&&o._c)touched.add(o._c)}else{fresh.push(n);by.set(k,n)}});
 const grp=new Map();R.forEach(r=>{if(touched.has(r._c)){(grp.get(r._c)||grp.set(r._c,[]).get(r._c)).push(strip(r))}});const ids=[...grp.keys()];
 for(let i=0;i<ids.length;i+=15){const b=db.batch();ids.slice(i,i+15).forEach(id=>{const a=grp.get(id);b.update(db.collection('chunks').doc(id),{j:JSON.stringify(a),n:a.length,at:Date.now()})});await b.commit()}
 if(fresh.length)await saveRows('MST',fresh,bid);reset('MST');MI.n=-1;return{added:fresh.length,updated:grp.size?[...grp.values()].reduce((s,a)=>s+a.length,0):0}}
/* dropdown suggestions for text fields (existing values) */
function sugg(ds,k){if(!SUG.includes(k)&&!KEYRE.test(k))return null;const m=dict();(ROWS[ds]?[...ROWS[ds].values()]:[]).forEach(r=>{const v=r[k];if(v)m[v]=(m[v]||0)+1});const a=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,150).map(e=>e[0]);return a.length?a:null}
/* ---------- CRM settings (admin) ---------- */
async function cset(){if(!isA())return main('Admin only.');await ensure(['MST'],'all');const n=(ROWS.MST||new Map()).size;
 main(`<div class="top"><h2>CRM settings</h2></div>
 <div class="panel"><b>1. What can a normal user do?</b> <span class="mu">(admins can always do everything)</span><br><br>
 <label class="ck"><input type="checkbox" id="pm_w" ${PERM.write!==false?'checked':''}> Add, edit and bulk-import entries</label><br>
 <label class="ck"><input type="checkbox" id="pm_d" ${PERM.del===true?'checked':''}> Delete entries</label><br>
 <label class="ck"><input type="checkbox" id="pm_b" ${PERM.boards!==false?'checked':''}> Create custom dashboards</label>
 <p class="mu">These are also enforced by the Firestore rules, not only hidden in the screen. Disable or remove a user in <b>Users</b>.</p><p><button class="p" onclick="savePerm()">Save permissions</button></p></div>
 <div class="panel"><b>2. Columns and dropdowns</b><p class="mu">Open a data page and use its <b>Columns</b> button to add, rename or delete columns, and to give a column a dropdown list of allowed choices. Text fields without a list still suggest the values already used.</p>
 <p>${Object.keys(DS).map(d=>`<button onclick="go('${d}')">${esc(DS[d].n)}</button>`).join(' ')}</p></div>
 <div class="panel"><b>3. Battery master (auto-fill)</b><p class="mu"><b>${n.toLocaleString()}</b> batteries in the master. Keep each battery's serial no, mfg date, Fr. ver, SW ver, config ver and IoT ver here. Use <b>Bulk import</b> (with the <b>Template</b>) to add or update batteries - columns missing from your file are skipped and existing batteries are updated, not duplicated. When you add a new entry and type the serial number, the details are filled in automatically. Use <b>Columns</b> to add more master columns.</p><p><button class="p" onclick="go('MST')">Open Battery master</button></p></div>
 <div class="panel"><b>4. Numbers used by the reports</b><p><button onclick="grM()">Grounded batteries</button> <button onclick="go('depl')">Deployment report (monthly deployed batteries)</button></p></div>`)}
async function savePerm(){const v={write:$('#pm_w').checked,del:$('#pm_d').checked,boards:$('#pm_b').checked};try{await db.collection('config').doc('perms').set({v,at:Date.now(),by:S.user.email});PERM=v;toast('Permissions saved')}catch(e){alert(e.message+'\n\nDeploy the updated firestore.rules first.')}}
/* ---------- Deployment report: issues per month with % of deployed batteries ---------- */
const DR0=()=>({ds:'LG',end:'',n:3,pb:'dep',tb:'latest',f:'sh',top:0,dec:1,title:'Last 3 month Reported issue with battery deployment',scope:''}),
 heat=(v,max)=>{if(v===null||v===undefined||!max)return'';const t=Math.min(1,v/max);return t<.5?`background:rgba(22,163,74,${(.55*(1-2*t)).toFixed(2)})`:`background:rgba(215,25,32,${(.6*(2*t-1)).toFixed(2)})`},
 mLab=m=>cap(MO[+m.slice(5)-1])+' '+m.slice(2,4);
function drGet(){if(!S.dr){let o=null;try{o=JSON.parse(localStorage.getItem('crm_dr'))}catch(e){}S.dr=Object.assign(DR0(),o&&typeof o==='object'?o:{})}return S.dr}
function drSet(k,v){const d=drGet();d[k]=['n','top','dec'].includes(k)?+v:String(v).slice(0,150);try{localStorage.setItem('crm_dr',JSON.stringify(d))}catch(e){}render()}
async function depSet(ds,ym,val){if(!isA()||!GB.includes(ds)||!/^\d{4}-\d{2}$/.test(ym))return;const n=Math.max(0,Math.round(+val||0)),o=DEP[ds]||{},prev=JSON.stringify(DEP);const nd={...DEP,[ds]:{...o}};if(n)nd[ds][ym]=n;else delete nd[ds][ym];
 try{await db.collection('config').doc('deploy').set({v:nd,at:Date.now(),by:S.user.email});DEP=nd;toast('Saved');render()}catch(e){DEP=JSON.parse(prev);alert(e.message+'\n\nDeploy the updated firestore.rules first.');render()}}
async function depl(){const D=drGet(),dl=D.ds==='ALL'?GB:[GB.includes(D.ds)?D.ds:'LG'],cur=new Date().getFullYear()*12+new Date().getMonth(),endIx=/^\d{4}-\d{2}$/.test(D.end)?mIx(D.end):cur,N=Math.min(12,Math.max(1,+D.n||3)),ms=[];
 for(let i=endIx-N+1;i<=endIx;i++)ms.push(mK(i));for(const y of new Set(ms.map(k=>k.slice(0,4))))await ensure(dl,y);
 const st=new Set(ms),F=TL[D.f]?D.f:'sh',rs=dl.flatMap(d=>[...(ROWS[d]||new Map()).values()].filter(r=>r.ts&&st.has(ymOf(r))).map(r=>[d,r])),cnt=dict(),tot=dict();
 rs.forEach(([d,r])=>{const v=String(r[F]||'').trim()||'(blank)',y=ymOf(r);(cnt[v]=cnt[v]||dict())[y]=(cnt[v][y]||0)+1;tot[y]=(tot[y]||0)+1});
 const dep=m=>dl.reduce((s,d)=>s+((DEP[d]||{})[m]||0),0),base=m=>D.pb==='iss'?(tot[m]||0):dep(m),allIss=sum(tot),dm=ms.filter(m=>dep(m));
 const tb=D.tb==='latest'?dep(ms[N-1]):D.tb==='avg'?(dm.length?dm.reduce((s,m)=>s+dep(m),0)/dm.length:0):D.tb==='sum'?ms.reduce((s,m)=>s+dep(m),0):allIss,
 pf=x=>x===null?'–':(Math.round(x*100*10**D.dec)/10**D.dec)+'%',pn=x=>x===null?'':Math.round(x*100*10**D.dec)/10**D.dec,
 lines=Object.entries(cnt).map(([v,o])=>({v,o,t:sum(o)})).sort((a,b)=>b.t-a.t).slice(0,D.top||1e9),
 cellP=(c,m)=>{const b=base(m);return b?c/b:null},lastP=t=>tb?t/tb:null,
 mx=Math.max(0,...lines.flatMap(l=>ms.map(m=>cellP(l.o[m]||0,m)||0))),mxL=Math.max(0,...lines.map(l=>lastP(l.t)||0)),
 span=2*N+3,nm0=D.ds==='ALL'?'All batteries':DS[dl[0]].n,ed=isA()&&D.ds!=='ALL',
 depCell=m=>ed?`<input type="number" min="0" style="width:100%" value="${dep(m)||''}" onchange="depSet('${dl[0]}','${m}',this.value)">`:`<b>${dep(m)?dep(m).toLocaleString():'–'}</b>`,
 rowT={v:'TOTAL',o:tot,t:allIss};
 const tr=(l,b)=>`<tr${b?' class="tot"':''}><td><b>${esc(l.v)}</b></td>${ms.map(m=>{const c=l.o[m]||0,p=b?(base(m)?c/base(m):null):cellP(c,m);return`<td class="n">${c||''}</td><td class="n" style="${b?'':heat(p,mx)}">${pf(p)}</td>`}).join('')}<td class="n"><b>${l.t}</b></td><td class="n" style="${b?'':heat(lastP(l.t),mxL)}"><b>${pf(lastP(l.t))}</b></td></tr>`;
 const h=['Reported issue',...ms.flatMap(m=>[mLab(m),mLab(m)+' %']),'Last '+N+' months','Issues %'],r=[['Deployed batteries',...ms.flatMap(m=>[dep(m)||'','']),'',''],...[...lines,rowT].map(l=>[l.v,...ms.flatMap(m=>[l.o[m]||0,pn(l===rowT?(base(m)?(l.o[m]||0)/base(m):null):cellP(l.o[m]||0,m))]),l.t,pn(lastP(l.t))])],
 sub=`${nm0} | ${mLab(ms[0])} to ${mLab(ms[N-1])} | By: ${TL[F]} | Monthly % of ${D.pb==='iss'?'total issues':'deployed batteries'} | Issues % of ${{latest:'latest month deployed',avg:'average deployed',sum:'sum of deployed',iss:'total issues'}[D.tb]}`,
 top10=lines.slice(0,10);
 X.rp={t:'Deployment report - '+nm0,sub,h,r,cv:top10.length?'cv_rp':'',raw:dl.map(d=>rawFor(d,rs.filter(p=>p[0]===d).map(p=>p[1])))};
 const mo=[...Array(24)].map((_,i)=>mK(cur-i)).map(k=>[k,mLab(k)]);
 main(`<div class="top"><h2>Deployment report</h2>${xb('rp')}</div><p class="mu">Reported issues per month (counted from the entries, using the column you pick - Shout by default) compared with the batteries deployed. Change the filters, the % basis and the deployed numbers below; everything is calculated automatically.</p>
 <div class="panel"><div class="fb">Battery type ${sel([['ALL','All batteries'],...GB.map(d=>[d,DS[d].n])],D.ds,"drSet('ds',this.value)")} Up to month ${sel([['','Current month'],...mo],D.end,"drSet('end',this.value)")} Months shown ${sel([1,2,3,4,6,9,12].map(x=>[x,x+' month'+(x>1?'s':'')]),N,"drSet('n',this.value)")} Issue column ${sel(Object.entries(TL),F,"drSet('f',this.value)")} Rows ${sel([[0,'All issues'],[10,'Top 10'],[20,'Top 20']],D.top,"drSet('top',this.value)")} Decimals ${sel([[0,'0'],[1,'1'],[2,'2']],D.dec,"drSet('dec',this.value)")}</div>
 <div class="fb" style="margin-top:6px">Monthly % = issues ÷ ${sel([['dep','deployed batteries of that month'],['iss','total issues of that month']],D.pb,"drSet('pb',this.value)")} Last-${N}-months % = total ÷ ${sel([['latest','latest month deployed'],['avg','average deployed'],['sum','sum of deployed'],['iss','total issues']],D.tb,"drSet('tb',this.value)")}</div>
 <div class="fb" style="margin-top:6px">Title <input style="min-width:320px" value="${esc(D.title)}" onchange="drSet('title',this.value)"> Work scope <input value="${esc(D.scope)}" onchange="drSet('scope',this.value)"></div>${D.pb==='dep'||D.tb!=='iss'?`<p class="mu">${ed?'Type the deployed batteries for each month in the yellow-bordered boxes - they are saved in Firebase for everyone.':D.ds==='ALL'?'Deployed numbers are the sum of INC, LG and TK. Pick one battery type to edit them.':'Only an admin can edit the deployed numbers.'}</p>`:''}</div>
 <div class="tw rp"><table><tr><th class="y" colspan="${span}">${esc(D.title)}</th></tr>
 <tr><th class="g">Total ${esc(nm0)} deployed</th>${ms.map(m=>`<th class="g" colspan="2">${mLab(m)}</th>`).join('')}<th class="g" colspan="2"></th></tr>
 <tr><td><b>Deployed batteries</b></td>${ms.map(m=>`<td colspan="2" class="n${ed?' dp':''}">${depCell(m)}</td>`).join('')}<td colspan="2"></td></tr>
 <tr><th class="g" colspan="${span}">${N} month${N>1?'s':''} reported issues (${ms.map(m=>mLab(m)).join(' / ')}) - by ${esc(TL[F])}</th></tr>
 ${D.scope?`<tr><th class="bl" colspan="${span}">${esc(D.scope)}</th></tr>`:''}
 <tr><th class="y">Reported issue</th>${ms.map(m=>`<th class="y">${mLab(m)}</th><th class="y">%</th>`).join('')}<th class="y">Last ${N} month${N>1?'s':''}</th><th class="y">Issues %</th></tr>
 ${lines.map(l=>tr(l,false)).join('')||`<tr><td colspan="${span}">No entries in this period.</td></tr>`}${lines.length?tr(rowT,true):''}</table></div>
 ${top10.length?'<div class="cv" style="margin-top:12px"><h4><span>Top issues in the last '+N+' month'+(N>1?'s':'')+'</span></h4><div class="cw" style="height:320px"><canvas id="cv_rp"></canvas></div></div>':''}`);
 if(top10.length)CHS.rp=new Chart($('#cv_rp'),{type:'bar',data:{labels:top10.map(l=>l.v),datasets:[{label:'Entries',data:top10.map(l=>l.t),backgroundColor:'#d71920'}]},options:{maintainAspectRatio:false,indexAxis:'y',plugins:{legend:{display:false}}}})}

/* ---------- Bulk import ---------- */
function impM(ds){IMP={ds,grid:null,rows:[]};M(`<h3>Bulk import – ${DS[ds].n}</h3><p class="mu">Upload an Excel/CSV file or paste rows copied from Excel (with the header row). Columns are matched by header name; if there is no header they are read in template order. Blank cells are allowed – only fully empty rows are skipped.</p>
 <p>Date order for ambiguous dates (like 04/06/2026) when the Months column cannot decide: <select id="io" onchange="impRun()"><option value="MD">MM/DD/YYYY</option><option value="DM">DD/MM/YYYY</option></select> <label><input type="checkbox" id="idp" onchange="impRun()"> Skip duplicate rows in file (same serial + date)</label></p>
 <input type="file" accept=".xlsx,.xls,.csv" onchange="impFile(this.files[0])"><textarea id="pt" rows="5" style="width:100%;margin-top:8px" placeholder="…or paste here" oninput="IMP.grid=this.value.split('\\n').map(l=>l.replace(/\\r$/,'').split('\\t'));impRun()"></textarea><div id="ps"></div>
 <p><button class="p" id="ib" onclick="impGo()" disabled>Import</button> <button onclick="closeM()">Cancel</button></p>`)}
function impFile(f){if(!f)return;const rd=new FileReader();rd.onload=e=>{const wb=XLSX.read(e.target.result,{type:'array'});IMP.grid=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});IMP.label=f.name;IMP.note=wb.SheetNames.length>1?`Workbook has ${wb.SheetNames.length} sheets, only the first (${wb.SheetNames[0]}) is read.`:'';impRun()};rd.readAsArrayBuffer(f)}
function impRun(){if(!IMP.grid)return;const ds=IMP.ds,cs=DS[ds].c,g=IMP.grid.map((r,i)=>({r,n:i+1})).filter(x=>x.r.some(v=>String(v).trim()));if(!g.length)return;const blankRows=IMP.grid.length-g.length;
 const mp=g[0].r.map(x=>nm(x)).map(x=>cs.findIndex(c=>nm(c[1])===x||nm(c[4]||'')===x||(AL[c[0]]||[]).includes(x))),hdr=mp.filter(i=>i>=0).length>=Math.min(3,cs.length/2);
 const map=hdr?mp:g[0].r.map((_,j)=>j<cs.length?j:-1),body=hdr?g.slice(1):g,ord=$('#io').value,dup=$('#idp').checked,seen=new Set(),iss=[],rows=[];let blanks=0;
 body.forEach(({r,n})=>{const o={};r.forEach((v,j)=>{if(map[j]>=0)o[cs[map[j]][0]]=v});const{r:row,w}=norm(ds,o,ord);w.forEach(x=>iss.push([n,row.sn,x]));
  if(cs.some(c=>!row[c[0]]))blanks++;if(dup){const k=row.sn+'|'+(row.ts||'');if(seen.has(k)){iss.push([n,row.sn,'Duplicate – skipped']);return}seen.add(k)}rows.push(row)});
 IMP.rows=rows;IMP.iss=iss;const m={};rows.forEach(r=>{const y=ymOf(r);m[y]=(m[y]||0)+1});
 $('#ps').innerHTML=`<p>File has <b>${body.length.toLocaleString()}</b> data rows (${blankRows} fully blank rows ignored) → <b>${rows.length.toLocaleString()}</b> will be imported. ${IMP.note||''} · header ${hdr?'matched ('+map.filter(i=>i>=0).length+' of '+cs.length+' columns)':'not found, using template order'} · ${blanks} rows have at least one blank cell (kept) · ${iss.length} warnings<br><span class="mu">Months: ${Object.entries(m).sort().map(([k,v])=>k+' = '+v).join(', ')}</span></p>
 ${iss.length?`<div class="tw" style="max-height:200px"><table><tr><th>Row</th><th>Serial</th><th>Warning</th></tr>${iss.slice(0,50).map(a=>`<tr><td>${a[0]}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')}</table></div><button onclick="impRep()">Download full warning report</button>`:''}`;$('#ib').disabled=!rows.length}
const impRep=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Row','Serial','Warning'],...IMP.iss]),'Warnings');XLSX.writeFile(wb,'import_warnings.xlsx')};
async function impGo(){$('#ib').disabled=true;const bid='b'+rid(),{ds,rows}=IMP;
 try{if(ds==='MST')await mstUpsert(rows,bid);else await saveRows(ds,rows,bid);await db.collection('batches').doc(bid).set({ds,label:IMP.label||'Pasted data',at:Date.now(),n:rows.length,by:S.user.email});reset(ds);await loadST();closeM();toast(rows.length+' entries imported');render()}catch(e){alert(e.message);$('#ib').disabled=false}}
/* ---------- Data manager: delete by bulk import or by month ---------- */
async function mgr(){if(!isA())return main('Admin only.');const ds=S.ds||'INC',s=await db.collection('batches').where('ds','==',ds).get(),b=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.at-a.at),m=Object.entries(sumMap([ds],'m')).sort().reverse();
 main(`<div class="top"><h2>Data manager</h2>${sel(Object.keys(DS).map(d=>[d,DS[d].n]),ds,"S.ds=this.value;render()")}<button onclick="rebuild('${ds}')">Rebuild totals</button><button onclick="verMonths('${ds}')">Verify months</button></div>
 <div class="sec">Bulk imports</div><div class="tw"><table><tr><th>Imported on</th><th>File / source</th><th>Rows</th><th>By</th><th></th></tr>${b.map(x=>`<tr><td>${fDT(new Date(x.at))}</td><td>${esc(x.label)}</td><td>${x.n}</td><td>${esc(x.by)}</td><td><button class="d" onclick="delBatch('${ds}','${x.id}')">Delete this import</button></td></tr>`).join('')||'<tr><td>No bulk imports</td></tr>'}</table></div>
 <div class="sec">Entries by month</div><div class="tw"><table><tr><th>Month</th><th>Entries</th><th></th></tr>${m.map(([k,v])=>`<tr><td>${k}</td><td>${v.toLocaleString()}</td><td><button class="d" onclick="delMonth('${ds}','${k}')">Delete month</button></td></tr>`).join('')||'<tr><td>No data</td></tr>'}</table></div>`)}
async function delBatch(ds,id){if(!confirm('Delete every row from this bulk import?'))return;const n=await delChunks(ds,await db.collection('chunks').where('bid','==',id).get());await db.collection('batches').doc(id).delete();toast(n+' entries deleted');render()}
async function delMonth(ds,k){if(!confirm(`Delete all ${DS[ds].n} entries of ${k}?`))return;toast((await delChunks(ds,await db.collection('chunks').where('dm','==',ds+'|'+k).get()))+' entries deleted');render()}
async function rebuild(ds){if(!confirm('Re-count all entries of '+DS[ds].n+'? This reads every block once.'))return;const s=await db.collection('chunks').where('ds','==',ds).get(),all=[];s.forEach(d=>all.push(...JSON.parse(d.data().j)));await db.collection('stats').doc(ds).delete();await bump(ds,all,1);await loadST();toast('Totals rebuilt');render()}
async function verMonths(ds){const mc=DS[ds].c.find(c=>c[2]==='month'),dc=DS[ds].c.find(c=>c[2]==='date');if(!mc)return alert('This dataset has no Months column.');toast('Reading all rows…');
 const s=await db.collection('chunks').where('ds','==',ds).get(),rows=[];s.forEach(d=>rows.push(...JSON.parse(d.data().j)));let ok=0,nom=0,nod=0;const bad=[];
 rows.forEach(r=>{if(!r.ts){nod++;return}const m=mi(r[mc[0]]);if(!m){nom++;return}m===new Date(r.ts).getMonth()+1?ok++:bad.push([r.sn,r[mc[0]],r[dc[0]]])});
 M(`<h3>Month check – ${DS[ds].n}</h3><p><b>${rows.length.toLocaleString()}</b> rows checked. Months column matches the date: <b>${ok}</b> · does not match: <b>${bad.length}</b> · Months column blank: ${nom} · no readable date: ${nod}</p>${bad.length?`<div class="tw" style="max-height:300px"><table><tr><th>Battery sr. no</th><th>Months column</th><th>Date</th></tr>${bad.slice(0,200).map(a=>`<tr>${a.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Every Months value agrees with its date.</p>'}<p><button onclick="closeM()">Close</button></p>`)}
/* ---------- Users ---------- */
let U={};async function users(){const s=await db.collection('users').get();U={};s.forEach(d=>U[d.id]=d.data());
 main(`<div class="top"><h2>Users</h2><button class="p" onclick="userM()">+ New user</button><button onclick="pwM()">Change my password</button></div><div class="tw"><table><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr>${Object.entries(U).map(([id,u])=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td>${u.active===false?'Disabled':'Active'}</td><td><button onclick="userM('${id}')">Edit</button> <button onclick="resetPw('${id}')">Send password reset</button> <button class="d" onclick="delUser('${id}')">Delete</button></td></tr>`).join('')}</table></div>`)}
function userM(id){const u=id?U[id]:{};M(`<h3>${id?'Edit user':'New user'}</h3><div class="fg"><div><label>Name</label><input id="un" value="${esc(u.name||'')}"></div>${id?'':'<div><label>Email</label><input id="ue"></div><div><label>Password (6+ characters)</label><input id="up"></div>'}<div><label>Role</label><select id="ur"><option ${u.role==='user'?'selected':''}>user</option><option ${u.role==='admin'?'selected':''}>admin</option></select></div><div><label>Status</label><select id="ua"><option value="1">Active</option><option value="0" ${u.active===false?'selected':''}>Disabled</option></select></div></div><p><button class="p" onclick="saveU('${id||''}')">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
async function saveU(id){try{const d={name:$('#un').value,role:$('#ur').value,active:$('#ua').value==='1'};
 if(id)await db.collection('users').doc(id).update(d);else{const sec=firebase.apps.find(a=>a.name==='sec')||firebase.initializeApp(firebaseConfig,'sec'),c=await sec.auth().createUserWithEmailAndPassword($('#ue').value,$('#up').value);await db.collection('users').doc(c.user.uid).set({...d,email:$('#ue').value});await sec.auth().signOut()}closeM();toast('Saved');users()}catch(e){alert(e.message)}}
async function resetPw(id){try{await auth.sendPasswordResetEmail(U[id].email);toast('Password reset email sent')}catch(e){alert(e.message)}}
async function delUser(id){if(id===S.user.uid)return alert('You cannot delete yourself.');if(confirm('Remove this user\'s access?')){await db.collection('users').doc(id).delete();users()}}
function pwM(){M(`<h3>Change my password</h3><div class="fg"><div><label>Current password</label><input id="p0" type="password"></div><div><label>New password (6+)</label><input id="p1" type="password"></div></div><p><button class="p" onclick="chPw()">Update</button> <button onclick="closeM()">Cancel</button></p>`)}
async function chPw(){try{await S.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(S.user.email,$('#p0').value));await S.user.updatePassword($('#p1').value);closeM();toast('Password updated')}catch(e){alert(e.message)}}
