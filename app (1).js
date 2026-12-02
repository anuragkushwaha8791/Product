

firebase.initializeApp(firebaseConfig);const auth=firebase.auth(),db=firebase.firestore(),stg=firebase.storage(),FV=firebase.firestore.FieldValue;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),p2=n=>String(n).padStart(2,'0');
const MO=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],cap=s=>s?s[0].toUpperCase()+s.slice(1):'',nm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,''),rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2800)},main=h=>$('#main').innerHTML=h;
Chart.defaults.color='#8a94a6';window.addEventListener('unhandledrejection',e=>{console.error(e.reason);if(S.user&&/permission|insufficient/i.test(String(e.reason&&e.reason.message)))main('<p><b>Permission denied.</b> Update Firestore Rules (see below) and reload.</p>')});
/* ---------- Datasets (fixed keys, so data never goes "missing") ---------- */
const INC=[['sn','Battery sr. no'],['ri','Reported issues'],['fb','Fr. Ver, bms name'],['bf','BMS_fw_Version'],['bv','Batt. Volt'],['dt','Date','date'],['fi','Finding'],['sh','Shout'],['mo','Months','month'],['sd','Source of data'],['c2','Column2'],['mf','Manufacturing date','mfg'],['iv','Iot fw. Ver.'],['cf','Config ver'],['bt','Battery type',undefined,{kd:'dropdown',o:['45Ah']}]];
const LGC=[['sn','Battery sr. no'],['ri','Reported issues'],['hn','Sr. no hint'],['iv','Iot fw. Ver.'],['bf','BMS_fw_Version'],['bv','Batt. Volt'],['dt','Issue date','date'],['mo','Months','month'],['fi','Eng remark Findings'],['sh','Shout'],['sd','Source of data'],['js','Job sheet no'],['mf','MFG Date','mfg'],['fb','Fr. Ver'],['cf','Config ver'],['bt','Battery type',undefined,{kd:'dropdown',o:['45Ah']}]];
const DS={INC:{n:'INC',c:INC},LG:{n:'LG (Livguard)',c:LGC},TK:{n:'Trontek (TK)',c:LGC},BSS:{n:'BSS',c:[['sn','Station ID'],['nm','Station name'],['pa','Partner'],['ci','City'],['fw','Firmware'],['dt','Last packet','date'],['sv','Station volt'],['st','Status'],['rm','Remarks']]}};
const BASE={};Object.keys(DS).forEach(k=>BASE[k]={n:DS[k].n,c:DS[k].c.map(c=>c.slice())});let SC={},PVB=[];
const GB=['INC','LG','TK'],isB=ds=>GB.includes(ds),AL={ri:['reportedissuesdate'],dt:['date','issuedate','lastpacket'],mo:['month'],fi:['finding','findings','engremark'],mf:['manufacturingdate','mfgdate']};
const NAV0=[['Batteries',[['dashB','Dashboard','📊'],['pivot','Pivot dashboard','🧮'],['INC','INC','INC'],['LG','LG (Livguard)','LG'],['TK','Trontek (TK)','TK'],['trend','Monthly issue trend','📈'],['fail','Failure dashboard','⚠️'],['cmp','Compare batteries','⚖️'],['rep','Repeat batteries','🔁'],['bat','Manufacturing batch analysis','🏭']]],['Data check',[['chk','Pending / data check','✅']]],['BSS',[['dashS','BSS dashboard','📊'],['BSS','BSS data','BSS']]],['Master',[['master','Battery master','🔋']]],['Photos',[['photos','Photo dashboard','🖼️']]],['Admin',[['mgr','Data manager','🗂️'],['users','Users','👥'],['set','CRM settings','⚙️']]]];
let S={role:'user',user:null,v:'dashB',yr:String(new Date().getFullYear()),mo:'',ds:'',pg:0,q:'',rp:'week'},ST={},ROWS={},LD={},CHS={},X={},IMP={};const isA=()=>S.role==='admin';let DCN=null,GR={};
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
  r[k]=v});
 if(mc&&!r[mc[0]]&&r.ts)r[mc[0]]=cap(MO[new Date(r.ts).getMonth()]);return{r,w}}
/* ---------- Stats (small docs: totals per month / week / mfg month, so dashboards stay cheap at 1M+ rows) ---------- */
function bump(ds,rows,s){const m={},w={},f={};rows.forEach(r=>{const y=ymOf(r);m[y]=(m[y]||0)+1;if(r.ts){const k=wkOf(new Date(r.ts));w[k]=(w[k]||0)+1}if(r.mt){const d=new Date(r.mt),k=d.getFullYear()+'-'+p2(d.getMonth()+1);f[k]=(f[k]||0)+1}});
 const inc=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,FV.increment(s*v)]));return db.collection('stats').doc(ds).set({m:inc(m),w:inc(w),f:inc(f)},{merge:true})}
async function loadST(){const s=await db.collection('stats').get();ST={};s.forEach(d=>ST[d.id]=d.data())}
const sumMap=(dl,k)=>{const o={};dl.forEach(ds=>Object.entries((ST[ds]||{})[k]||{}).forEach(([a,v])=>o[a]=(o[a]||0)+v));Object.keys(o).forEach(a=>o[a]>0||delete o[a]);return o};
const years=()=>{const y=new Set([String(new Date().getFullYear())]);Object.keys(sumMap(Object.keys(DS),'m')).forEach(k=>k!=='nodate'&&y.add(k.slice(0,4)));return[...y].sort().reverse()};
/* ---------- Row storage: rows are packed 400 per document (chunks) ---------- */
const su=u=>/^https:\/\//.test(String(u))?u:'#',strip=r=>{const o={...r};delete o._c;return o},cdoc=(ds,ym,bid,a)=>({ds,ym,dy:ds+'|'+(ym==='nodate'?ym:ym.slice(0,4)),dm:ds+'|'+ym,bid,n:a.length,j:JSON.stringify(a),at:Date.now()});
async function ensure(dl,y=S.yr){for(const ds of dl){LD[ds]=LD[ds]||new Set();if(LD[ds].has('all')||LD[ds].has(y))continue;
 const s=await(y==='all'?db.collection('chunks').where('ds','==',ds):db.collection('chunks').where('dy','==',ds+'|'+y)).get();ROWS[ds]=ROWS[ds]||new Map();
 s.forEach(d=>JSON.parse(d.data().j).forEach(r=>{r._c=d.id;ROWS[ds].set(r.id,r)}));LD[ds].add(y)}}
const rowsF=(ds,yr,mo)=>[...(ROWS[ds]||new Map()).values()].filter(r=>(yr==='all'||yrOf(r)===yr)&&(!mo||ymOf(r).slice(5)===mo)),rowsOf=ds=>rowsF(ds,S.yr,S.mo),reset=ds=>{delete LD[ds];delete ROWS[ds]};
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
 S.role=d.data().role;S.user=u;$('#who').textContent=d.data().name+' ('+S.role+')';$('#login').style.display='none';$('#side').style.display='';$('#main').style.display='';sbApply();await loadGR();await loadCfg();try{await loadST()}catch(e){nav();main('<div class="card" style="max-width:640px"><b style="font-size:18px">Firestore permission error</b><p>'+esc(e.message)+'</p><p>Open Firebase console &gt; Firestore Database &gt; Rules and allow signed-in users to read/write the collections <code>stats</code>, <code>chunks</code>, <code>batches</code>, <code>users</code> and <code>config</code>. Then reload this page.</p></div>');return}render()});
const nBadge=()=>DCN!=null?DCN:Object.keys(DS).reduce((a,d)=>a+Math.max(0,((ST[d]||{}).m||{}).nodate||0),0);
const NAVF=()=>NAV0.map(([g,it])=>{const a=it.slice(),cu=Object.keys(DS).filter(d=>!BASE[d]);
 if(g==='Batteries'){const i=a.findIndex(x=>x[0]==='TK');a.splice(i+1,0,...cu.filter(isB).map(d=>[d,DS[d].n,d.slice(0,3)]))}
 if(g==='BSS')a.push(...cu.filter(d=>!isB(d)).map(d=>[d,DS[d].n,d.slice(0,3)]));
 return[g,a.map(x=>BASE[x[0]]&&DS[x[0]]?[x[0],DS[x[0]].n,x[2]]:x)]});
function nav(){const nb=nBadge();$('#nav').innerHTML=NAVF().map(([g,it])=>g==='Admin'&&!isA()?'':`<div class="gt">${g}</div>`+it.map(([k,n,ic])=>`<a class="${k===S.v?'on':''}" title="${esc(n)}" onclick="go('${k}')"><i class="ic">${ic}</i><span class="tx">${n}</span>${k==='chk'&&nb>0?`<span class="badge nb">${nb.toLocaleString()}</span>`:''}</a>`).join('')).join('')}
const go=v=>{S.v=v;S.pg=0;S.q='';S.ds='';render()};
async function render(){if(!S.user)return;nav();Object.values(CHS).forEach(c=>c.destroy());CHS={};X={};main('<p class="mu">Loading…</p>');
 try{if(DS[S.v])await tablePage(S.v);else await({dashB:()=>dash('B'),dashS:()=>dash('S'),rep,bat,mgr,users,trend,photos,cmp,fail,chk,pivot:pvPage,master,set:setPage}[S.v])()}catch(e){main('<p>Error: '+esc(e.message)+'</p>');console.error(e)}}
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
  if(t==='r'&&c.raw)c.raw.forEach(([n,h,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h,...r]),shn(n,u)));else XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([c.h,...c.r.map(a=>a.map(numy))]),shn(c.t,u));
  XLSX.writeFile(wb,fn(c)+(t==='r'?' - raw data':' - data')+'.xlsx');return}
 if(t==='x'){const img=cvImg(c.cv);
  if(!window.ExcelJS){const wb=XLSX.utils.book_new(),u=new Set();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[c.t],[c.sub],[],c.h,...c.r.map(a=>a.map(numy))]),shn('Summary',u));(c.raw||[]).forEach(([n,h,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h,...r]),shn('Raw - '+n,u)));XLSX.writeFile(wb,fn(c)+'.xlsx');toast('Chart picture library not loaded - exported tables only');return}
  toast('Preparing Excel…');const wb=new ExcelJS.Workbook(),u=new Set(),ws=wb.addWorksheet(shn(img?'Chart & data':'Data',u));
  ws.addRow([c.t]).font={bold:true,size:14};ws.addRow([c.sub+'  |  Generated '+fDT(new Date())]);
  if(img){const im=wb.addImage({base64:img,extension:'png'});ws.addImage(im,{tl:{col:0,row:3},ext:{width:760,height:Math.round(760*$('#'+c.cv).height/$('#'+c.cv).width)}});while(ws.rowCount<26)ws.addRow([])}else ws.addRow([]);
  const hr=ws.addRow(c.h);hr.font={bold:true,color:{argb:'FFFFFFFF'}};hr.eachCell(x=>{x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF9F0F14'}}});
  c.r.forEach(r=>ws.addRow(r.map(numy)));ws.getColumn(1).width=40;for(let i=2;i<=c.h.length;i++)ws.getColumn(i).width=16;
  (c.raw||[]).forEach(([n,h,r])=>{const w=wb.addWorksheet(shn('Raw - '+n,u));w.addRow(h).font={bold:true};w.addRows(r);w.views=[{state:'frozen',ySplit:1}];w.autoFilter={from:{row:1,column:1},to:{row:1,column:h.length}};h.forEach((_,i)=>w.getColumn(i+1).width=18)});
  dlBlob(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),fn(c)+'.xlsx');return}
 const d=new jspdf.jsPDF({orientation:'landscape'});d.setFontSize(14);d.text(c.t,14,14);d.setFontSize(9);d.text(c.sub+'  |  Generated '+fDT(new Date()),14,20);let y=26;const img=cvImg(c.cv);
 if(img){d.addImage(img,'PNG',14,y,130,65);y+=70}d.autoTable({head:[c.h],body:c.r,startY:y,styles:{fontSize:8},headStyles:{fillColor:[159,15,20]}});d.save(fn(c)+'.pdf')}
function mkChart(id,type,e){const pal=['#d71920','#2563eb','#16a34a','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#84cc16'];
 CHS[id]=new Chart($('#cv_'+id),{type:type==='col'?'bar':type,data:{labels:e.map(x=>x[0]),datasets:[{data:e.map(x=>x[1]),backgroundColor:type==='line'?'#d7192033':e.map((_,i)=>pal[i%8]),borderColor:'#d71920',tension:.3,fill:type==='line'}]},options:{maintainAspectRatio:false,indexAxis:type==='bar'?'y':'x',plugins:{legend:{display:type==='doughnut'||type==='pie'}}}})}
const cardH=(id,t,type,e,sub,raw)=>{X[id]={t,sub,h:['Item','Count'],r:e,cv:'cv_'+id,type,e,raw};return`<div class="cv"><h4>${t}${xb(id)}</h4><div class="cw"><canvas id="cv_${id}"></canvas></div></div>`};
const tblH=(id,t,h,r,sub,raw)=>{X[id]={t,sub,h,r,raw};return`<div class="sec"><span>${t}</span>${xb(id)}</div><div class="tw"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map((v,i)=>`<td>${i?v:'<b>'+esc(v)+'</b>'}</td>`).join('')}</tr>`).join('')||'<tr><td>No data</td></tr>'}</table></div>`}
const topN=(rs,k,n=12)=>{const m={};rs.forEach(r=>{const v=String(r[k]??'').trim();if(v)m[v]=(m[v]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n)};
/* ---------- Dashboard: every chart has its own filters, column and chart type ---------- */
const GF={B:[['ri','Reported issues'],['fi','Finding'],['sh','Shout'],['sd','Source of data'],['bf','BMS_fw_Version'],['fb','Fr. Ver, bms name'],['hn','Sr. no hint'],['iv','Iot fw. Ver.'],['js','Job sheet no'],['mo','Months column'],['ym','Issue month'],['wk','Issue week'],['mfm','Manufacturing month'],['tb','TAT band']],S:[['st','Status'],['pa','Partner'],['ci','City'],['fw','Firmware'],['ym','Month'],['wk','Week']]};
const CT=[['bar','Bar (horizontal)'],['col','Column (vertical)'],['line','Line'],['pie','Pie'],['doughnut','Doughnut']],TBO=['0-90 days','91-180 days','181-365 days','Over 365 days'],CFG={};
function gv(r,f){if(f==='ym')return r.ts?ymOf(r):'';if(f==='wk')return r.ts?wkOf(new Date(r.ts)):'';if(f==='mfm'){if(!r.mt)return'';const d=new Date(r.mt);return d.getFullYear()+'-'+p2(d.getMonth()+1)}
 if(f==='tb'){const t=tat(r);return t===''?'':t<=90?TBO[0]:t<=180?TBO[1]:t<=365?TBO[2]:TBO[3]}return String(r[f]??'').trim()}
const dflt=g=>(g==='B'?[['Issues per month','ym','line'],['Top reported issues','ri','bar'],['Top findings','fi','bar'],['Shout','sh','doughnut'],['Source of data','sd','pie']]:[['Status','st','doughnut'],['Partner','pa','bar'],['City','ci','bar'],['Firmware','fw','bar']]).map(([t,f,ty],i)=>({id:g+i,t,f,ty,ds:'',yr:S.yr,mo:'',n:'15',on:true}));
const cfg=g=>CFG[g]||(CFG[g]=dflt(g)),saveCfg=g=>{cset('charts',CFG)};
const cc=(g,id,k,v)=>{cfg(g).find(x=>x.id===id)[k]=v;saveCfg(g);render()};
function addC(g){const t=prompt('Chart name');if(!t)return;cfg(g).push({id:g+rid(),t,f:GF[g][0][0],ty:'bar',ds:'',yr:S.yr,mo:'',n:'15',on:true});saveCfg(g);render()}
function delC(g,id){if(confirm('Remove this chart?')){CFG[g]=cfg(g).filter(x=>x.id!==id);saveCfg(g);render()}}
function resetC(g){if(confirm('Restore the default charts?')){delete CFG[g];saveCfg(g);render()}}
function ent(rs,f,n){const m={};rs.forEach(r=>{const v=gv(r,f);if(v)m[v]=(m[v]||0)+1});let e=Object.entries(m);
 if(['ym','wk','mfm'].includes(f))e.sort((a,b)=>a[0]<b[0]?-1:1);else if(f==='tb')e.sort((a,b)=>TBO.indexOf(a[0])-TBO.indexOf(b[0]));else{e.sort((a,b)=>b[1]-a[1]);if(+n)e=e.slice(0,+n)}return e}
const rawOf=(dl,yr,mo)=>dl.map(ds=>[DS[ds].n,[...vc(ds).map(c=>c[1]),...(isB(ds)?['TAT (days)']:[])],rowsF(ds,yr,mo).sort((a,b)=>(a.ts||0)-(b.ts||0)).map(r=>[...vc(ds).map(c=>r[c[0]]),...(isB(ds)?[tat(r)]:[])])]);
async function dash(g){const dl=g==='B'?GB:['BSS'],C=cfg(g),pick=dl.includes(S.ds)?[S.ds]:dl;for(const c of C.filter(c=>c.on))await ensure(c.ds?[c.ds]:dl,c.yr);
 const mAll=sumMap(pick,'m'),Y={};Object.entries(mAll).forEach(([k,v])=>{if(k==='nodate')return;const[a,b]=k.split('-');(Y[a]=Y[a]||Array(12).fill(0))[+b-1]+=v});
 const wy=S.wy||years()[0],wk=Object.entries(sumMap(pick,'w')).filter(([k])=>k.startsWith(wy+'-')).sort(),
 ws=k=>{const[y,w]=k.split('-W'),j=new Date(+y,0,4),s=new Date(j.getTime()-((j.getDay()||7)-1)*864e5+(w-1)*6048e5),e=new Date(s.getTime()+6*864e5);return fD(s).slice(0,5)+' – '+fD(e).slice(0,5)},sub0=pick.map(d=>DS[d].n).join(', '),draw=[];
 let h=`<div class="top"><h2>${g==='B'?'Battery dashboard':'BSS dashboard'}</h2>${sel(dl.map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",g==='B'?'All batteries (totals & tables)':'BSS')}<button onclick="addC('${g}')">+ Add chart</button><button onclick="resetC('${g}')">Reset charts</button></div>
 <div class="cards">${dl.map(d=>`<div class="card"><b>${sum(sumMap([d],'m')).toLocaleString()}</b><span>${DS[d].n} total entries (all years)</span></div>`).join('')}<div class="card"><b>${(mAll.nodate||0).toLocaleString()}</b><span>Entries without a readable date (select Year = No date to see them)</span></div></div>
 <div class="panel"><b>Charts to show:</b> ${C.map(c=>`<label class="ck"><input type="checkbox" ${c.on?'checked':''} onchange="cc('${g}','${c.id}','on',this.checked)"> ${esc(c.t)}</label>`).join('')}</div><div class="grid">`;
 C.filter(c=>c.on).forEach(c=>{const ds=c.ds?[c.ds]:dl,rs=ds.flatMap(d=>rowsF(d,c.yr,c.mo)),e=ent(rs,c.f,c.n),u=k=>`cc('${g}','${c.id}','${k}',this.value)`,
  sub=`${ds.map(d=>DS[d].n).join(', ')} | Year: ${c.yr} | Month: ${c.mo||'All'} | By: ${(GF[g].find(x=>x[0]===c.f)||[,''])[1]}`;
  {const den=rs.filter(r=>gv(r,c.f)).length;X[c.id]={t:c.t,sub,h:['Item','Count','% share'],r:e.map(([k,v])=>[k,v,pc2(v,den)]),cv:'cv_'+c.id,raw:rawOf(ds,c.yr,c.mo)}}draw.push([c.id,c.ty,e]);
  h+=`<div class="cv"><h4><span>${esc(c.t)} <small class="mu">(${rs.length.toLocaleString()} entries)</small></span><span>${xb(c.id)}<button class="d" style="padding:2px 8px;font-size:12px;margin-left:4px" onclick="delC('${g}','${c.id}')">✕</button></span></h4>
  <div class="fb">${sel(GF[g],c.f,u('f'))}${sel(CT,c.ty,u('ty'))}${sel(dl.map(d=>[d,DS[d].n]),c.ds,u('ds'),g==='B'?'All batteries':'BSS')}${sel([['all','All years'],...years(),['nodate','No date']],c.yr,u('yr'))}${sel(MO.map((m,i)=>[p2(i+1),cap(m)]),c.mo,u('mo'),'All months')}${sel([['10','Top 10'],['15','Top 15'],['30','Top 30'],['0','All']],c.n||'15',u('n'))}</div><div class="cw"><canvas id="cv_${c.id}"></canvas></div></div>`});
 h+=`</div>`+tblH('yt','Total issues by month, year-wise ('+sub0+')',['Year',...MO.map(cap),'Total'],[...Object.keys(Y).sort().map(y=>[y,...Y[y],sum(Y[y])]),...(mAll.nodate?[['No date',...Array(12).fill(''),mAll.nodate]]:[])],sub0)
 +`<div class="top" style="margin-top:14px">Weekly table year ${sel(years().map(y=>[y,y]),wy,"S.wy=this.value;render()")}</div>`+tblH('wt','Total issues by week, '+wy,['Week','Dates','Issues'],wk.map(([k,v])=>[k.slice(5),ws(k),v]),sub0);
 main(h);draw.forEach(c=>mkChart(c[0],c[1],c[2]))}
/* ---------- Compare batteries: match any column of each battery type ---------- */
const PAL=['#d71920','#2563eb','#16a34a','#f59e0b','#8b5cf6','#06b6d4'];
const cm=(k,d,v)=>{const C=S.cmp;d?C[k][d]=v:C[k]=v;render()};
async function cmp(){const C=S.cmp=S.cmp||{on:{INC:true,LG:true,TK:true},col:{INC:'ri',LG:'ri',TK:'ri'},yr:S.yr,mo:'',ty:'col',ci:true,n:'20',pc:false};GB.forEach(d=>{if(C.on[d]==null)C.on[d]=false;C.col[d]=C.col[d]||'ri'});const use=GB.filter(d=>C.on[d]);await ensure(use,C.yr);
 const agg={},tot={},lab={},cn=d=>(DS[d].c.find(c=>c[0]===C.col[d])||[,{ym:'Issue month',wk:'Issue week',mfm:'Manufacturing month',tb:'TAT band'}[C.col[d]]])[1];
 use.forEach(d=>{agg[d]={};tot[d]=0;rowsF(d,C.yr,C.mo).forEach(r=>{const v=gv(r,C.col[d])||'(blank)',k=C.ci?v.toLowerCase():v;lab[k]=lab[k]||v;agg[d][k]=(agg[d][k]||0)+1;tot[d]++})});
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
async function rep(){const dl=S.ds&&GB.includes(S.ds)?[S.ds]:GB;await ensure(dl);const rs=dl.flatMap(rowsOf),m={},tot={};
 rs.forEach(r=>{if(!r.sn||!r.ts)return;const d=new Date(r.ts),p=S.rp==='week'?wkOf(d):d.getFullYear()+'-'+p2(d.getMonth()+1),k=r.sn+'\t'+p;m[k]=(m[k]||0)+1;tot[r.sn]=(tot[r.sn]||0)+1});
 const out=Object.entries(m).filter(e=>e[1]>1).map(([k,v])=>{const[s,p]=k.split('\t');return[s,p,v,tot[s]]}).sort((a,b)=>b[2]-a[2]||b[3]-a[3]),sub=`${dl.map(d=>DS[d].n).join(', ')} | Year: ${S.yr}`;
 main(`<div class="top"><h2>Repeat batteries</h2>${sel(GB.map(d=>[d,DS[d].n]),S.ds,"S.ds=this.value;render()",'All batteries')}${sel([['week','Weekly'],['month','Monthly']],S.rp,"S.rp=this.value;render()")}${yrSel()}</div><p class="mu">Batteries that came back with an issue more than once in the same ${S.rp}.</p>${tblH('rp','Repeat batteries – '+S.rp+'ly',['Battery sr. no',S.rp==='week'?'Week':'Month','Times in this period','Times in selected year'],out.slice(0,3000),sub)}`)}
/* ---------- Data table ---------- */
async function tablePage(ds){await ensure([ds]);const cs=vc(ds),b=isB(ds),q=S.q.toLowerCase();let rs=rowsOf(ds).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const cnt={};if(b)rs.forEach(r=>cnt[r.sn]=(cnt[r.sn]||0)+1);if(q)rs=rs.filter(r=>cs.some(c=>String(r[c[0]]).toLowerCase().includes(q)));
 const PS=50,pages=Math.max(1,Math.ceil(rs.length/PS));if(S.pg>=pages)S.pg=0;
 main(`<div class="top"><h2>${DS[ds].n} <span class="badge">${rs.length.toLocaleString()}</span></h2><input placeholder="Search…" value="${esc(S.q)}" onchange="S.q=this.value;S.pg=0;render()">${yrSel()} ${moSel()}
 <button class="p" onclick="editM('${ds}')">+ Add</button><button onclick="impM('${ds}')">Bulk import</button><button onclick="tpl('${ds}')">Template</button><button onclick="expT('${ds}')">Export</button></div>
 <div class="tw"><table><tr><th>#</th><th>Photo</th>${cs.map(c=>`<th>${esc(c[1])}</th>`).join('')}${b?'<th>TAT (days)</th><th>Times reported</th>':''}<th>Action</th></tr>
 ${rs.slice(S.pg*PS,S.pg*PS+PS).map((r,i)=>`<tr><td>${S.pg*PS+i+1}</td><td>${r.ph?`<a href="${esc(su(r.ph))}" target="_blank" rel="noopener">View</a>`:''}</td>${cs.map(c=>`<td>${esc(r[c[0]])}</td>`).join('')}${b?`<td>${tat(r)}</td><td>${cnt[r.sn]||''}</td>`:''}<td><button onclick="editM('${ds}','${r.id}')">Edit</button>${isA()?` <button class="d" onclick="delRow('${ds}','${r.id}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td>No data for this filter</td></tr>'}</table></div>
 <div class="top"><button onclick="S.pg=Math.max(0,S.pg-1);render()">Prev</button><span>Page ${S.pg+1} of ${pages}</span><button onclick="S.pg=Math.min(${pages-1},S.pg+1);render()">Next</button></div>`)}
function expT(ds){const cs=vc(ds),b=isB(ds),rs=rowsOf(ds);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[...cs.map(c=>c[1]),...(b?['TAT']:[])],...rs.map(r=>[...cs.map(c=>r[c[0]]),...(b?[tat(r)]:[])])]),'Data');XLSX.writeFile(wb,DS[ds].n+'_'+S.yr+'.xlsx')}
function tpl(ds){const s={INC:['INCBZB5145M0407','Temp Sens Fault','LAFC-CAN-SOC_METER_GENERIC-F1V2','','44.5','04/06/2026, 09:54:14 AM','temp sense fault','Temp/Pcb sense fault','Apr','','INC','03-07-2025'],LG:['ML3AJPFODA02020','Cell Unbalance Protection','ML3','VCPOG401','3190S','52.053','06/01/2026, 12:00:06 AM','June','Cell Unbalance Protection ON','Cell unbalance/String issue','','','03-07-2025']};
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([vc(ds).map(c=>c[1]),s[ds==='TK'?'LG':ds]||[]]),'Template');XLSX.writeFile(wb,DS[ds].n+'_template.xlsx')}
/* ---------- Add / edit ---------- */
const loc=ts=>{const d=new Date(ts);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
function M(h){$('#mb').innerHTML=h;$('#modal').classList.add('on')}const closeM=()=>$('#modal').classList.remove('on');$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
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
const rawFor=(ds,rs)=>[DS[ds].n,[...vc(ds).map(c=>c[1]),...(isB(ds)?['TAT (days)']:[])],rs.slice().sort((a,b)=>(a.ts||0)-(b.ts||0)).map(r=>[...vc(ds).map(c=>r[c[0]]),...(isB(ds)?[tat(r)]:[])])];
const winTxt=W=>W.ms.length?W.ms[0]+' to '+W.ms[W.ms.length-1]:'no data',dTag=d=>d?` <small style="color:${d>0?'#d71920':'#16a34a'}">${d>0?'▲':'▼'}${Math.abs(d)}</small>`:'';
const mkMix=(id,ms,ser,pct)=>{CHS[id]=new Chart($('#cv_'+id),{type:'bar',data:{labels:ms,datasets:ser},options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:{y:{beginAtZero:true,ticks:{callback:v=>pct?v+'%':v}}},plugins:{legend:{display:true}}}})};
const cvH=(id,t,sub,h,r,raw,hg)=>{X[id]={t,sub,h,r,cv:'cv_'+id,raw};return`<div class="cv"><h4><span>${esc(t)}</span>${xb(id)}</h4><div class="cw" style="height:${hg||280}px"><canvas id="cv_${id}"></canvas></div></div>`};
/* ---------- Monthly issue trend: counts, up/down vs previous month, % share, average, 3-month change, % of grounded ---------- */
const TL={ri:'Reported issues',sh:'Shout',fi:'Finding',sd:'Source of data',bf:'BMS_fw_Version'};
function trendTbl(ds,f,lab,W,o,draw){const rs=W.R[ds]||[],ms=W.ms,n=ms.length;
 if(!rs.length)return`<div class="sec"><span>${DS[ds].n}</span></div><p class="mu">No data for this filter.</p>`;
 const id='tr'+ds,agg={},tot={},uq={},allU=new Set();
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
function grM(){if(!isA())return alert('Only an admin can change this.');M(`<h3>Grounded batteries (running in the field)</h3><p class="mu">Enter how many batteries / stations are currently grounded (installed in the field) for each type. Failure % = failed batteries ÷ this number. It is saved in Firebase for all users.</p><div class="fg">${Object.keys(DS).map(d=>`<div><label>${esc(GRL[d])}</label><input type="number" min="0" id="gr_${d}" value="${grN(d)||''}"></div>`).join('')}</div><p><button class="p" onclick="saveGR()">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
async function saveGR(){const v={};Object.keys(DS).forEach(d=>v[d]=Math.max(0,Math.round(+$('#gr_'+d).value||0)));
 try{await db.collection('config').doc('grounded').set({v,at:Date.now(),by:S.user.email});GR=v;closeM();toast('Saved');render()}catch(e){alert(e.message+'\n\nDeploy the updated firestore.rules first (it adds the config collection).')}}
async function fail(){const dl=[...GB,'BSS'],per=S.fp||'yr',W=await loadWin(dl,per),ms=W.ms,n=ms.length||1,D={},draw=[];
 dl.forEach(d=>{const rs=W.R[d]||[],m={},u={},us=new Set();rs.forEach(r=>{const y=ymOf(r),k=r.sn||r.id;m[y]=(m[y]||0)+1;(u[y]=u[y]||new Set()).add(k);us.add(k)});
  const arr=ms.map(k=>m[k]||0),ua=ms.map(k=>(u[k]||new Set()).size),pk=arr.reduce((b,v,i)=>v>arr[b]?i:b,0);
  D[d]={rs,arr,ua,tot:rs.length,uniq:us.size,avg:rs.length/n,G:grN(d),pk,ma:arr.map((_,i)=>{const s=arr.slice(Math.max(0,i-2),i+1);return f1(s.reduce((a,b)=>a+b,0)/s.length)})}});
 const sub=`${winTxt(W)} | all battery types`,raw=l=>l.map(d=>rawFor(d,D[d].rs)),unit=d=>d==='BSS'?'stations':'batteries',withG=dl.filter(d=>D[d].G),col=d=>PAL[dl.indexOf(d)%PAL.length];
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
async function chk(){const dl=Object.keys(DS);await ensure(dl,'all');const C=S.ck=S.ck||{ds:'',ty:'',q:'',pg:0,on:{...CKD}},all=[];
 dl.forEach(d=>{const rs=[...(ROWS[d]||new Map()).values()],dup={},sp={};
  if(isB(d)){rs.forEach(r=>{if(r.sn&&r.ts){const k=r.sn+'|'+r.ts;dup[k]=(dup[k]||0)+1}if(r.sh){const k=nm(r.sh),o=sp[k]=sp[k]||{c:{},best:''};o.c[r.sh]=(o.c[r.sh]||0)+1}});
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
 ${rs.slice(C.pg*PS,C.pg*PS+PS).map((x,i)=>`<tr><td>${C.pg*PS+i+1}</td><td>${DS[x.d].n}</td><td><b>${esc(x.r.sn||'(blank)')}</b></td><td style="white-space:normal">${x.p.map(k=>`<span class="chip w">${CK[k]}</span>`).join('')}</td>${cols(x).slice(0,5).map(v=>`<td>${esc(v)}</td>`).join('')}<td><button onclick="editM('${x.d}','${x.r.id}')">Edit</button>${isA()?` <button class="d" onclick="delRow('${x.d}','${x.r.id}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td colspan="10">Nothing pending for this filter 🎉</td></tr>'}</table></div>
 <div class="top"><button onclick="S.ck.pg=Math.max(0,S.ck.pg-1);render()">Prev</button><span>Page ${C.pg+1} of ${pages}</span><button onclick="S.ck.pg=Math.min(${pages-1},S.ck.pg+1);render()">Next</button></div>`);nav()}
/* ---------- Bulk import ---------- */
function impM(ds){IMP={ds,grid:null,rows:[]};M(`<h3>Bulk import – ${DS[ds].n}</h3><p class="mu">Upload an Excel/CSV file or paste rows copied from Excel (with the header row). Columns are matched by header name; if there is no header they are read in template order. Blank cells are allowed – only fully empty rows are skipped.</p>
 <p>Date order for ambiguous dates (like 04/06/2026) when the Months column cannot decide: <select id="io" onchange="impRun()"><option value="MD">MM/DD/YYYY</option><option value="DM">DD/MM/YYYY</option></select> <label><input type="checkbox" id="idp" onchange="impRun()"> Skip duplicate rows in file (same serial + date)</label></p>
 <input type="file" accept=".xlsx,.xls,.csv" onchange="impFile(this.files[0])"><textarea id="pt" rows="5" style="width:100%;margin-top:8px" placeholder="…or paste here" oninput="IMP.grid=this.value.split('\\n').map(l=>l.replace(/\\r$/,'').split('\\t'));impRun()"></textarea><div id="ps"></div>
 <p><button class="p" id="ib" onclick="impGo()" disabled>Import</button> <button onclick="closeM()">Cancel</button></p>`)}
function impFile(f){if(!f)return;const rd=new FileReader();rd.onload=e=>{const wb=XLSX.read(e.target.result,{type:'array'});IMP.grid=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});IMP.label=f.name;IMP.note=wb.SheetNames.length>1?`Workbook has ${wb.SheetNames.length} sheets, only the first (${wb.SheetNames[0]}) is read.`:'';impRun()};rd.readAsArrayBuffer(f)}
function impRun(){if(!IMP.grid)return;const ds=IMP.ds,cs=DS[ds].c,g=IMP.grid.map((r,i)=>({r,n:i+1})).filter(x=>x.r.some(v=>String(v).trim()));if(!g.length)return;const blankRows=IMP.grid.length-g.length;
 const mp=g[0].r.map(x=>nm(x)).map(x=>cs.findIndex(c=>nm(c[1])===x||(AL[c[0]]||[]).includes(x))),hdr=mp.filter(i=>i>=0).length>=Math.min(3,cs.length/2);
 const map=hdr?mp:g[0].r.map((_,j)=>j<cs.length?j:-1),body=hdr?g.slice(1):g,ord=$('#io').value,dup=$('#idp').checked,seen=new Set(),iss=[],rows=[];let blanks=0;
 body.forEach(({r,n})=>{const o={};r.forEach((v,j)=>{if(map[j]>=0)o[cs[map[j]][0]]=v});const{r:row,w}=norm(ds,o,ord);w.forEach(x=>iss.push([n,row.sn,x]));
  if(cs.some(c=>!row[c[0]]))blanks++;if(dup){const k=row.sn+'|'+(row.ts||'');if(seen.has(k)){iss.push([n,row.sn,'Duplicate – skipped']);return}seen.add(k)}rows.push(row)});
 IMP.rows=rows;IMP.iss=iss;const m={};rows.forEach(r=>{const y=ymOf(r);m[y]=(m[y]||0)+1});
 $('#ps').innerHTML=`<p>File has <b>${body.length.toLocaleString()}</b> data rows (${blankRows} fully blank rows ignored) → <b>${rows.length.toLocaleString()}</b> will be imported. ${IMP.note||''} · header ${hdr?'matched ('+map.filter(i=>i>=0).length+' of '+cs.length+' columns)':'not found, using template order'} · ${blanks} rows have at least one blank cell (kept) · ${iss.length} warnings<br><span class="mu">Months: ${Object.entries(m).sort().map(([k,v])=>k+' = '+v).join(', ')}</span></p>
 ${iss.length?`<div class="tw" style="max-height:200px"><table><tr><th>Row</th><th>Serial</th><th>Warning</th></tr>${iss.slice(0,50).map(a=>`<tr><td>${a[0]}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')}</table></div><button onclick="impRep()">Download full warning report</button>`:''}`;$('#ib').disabled=!rows.length}
const impRep=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Row','Serial','Warning'],...IMP.iss]),'Warnings');XLSX.writeFile(wb,'import_warnings.xlsx')};
async function impGo(){$('#ib').disabled=true;const bid='b'+rid(),{ds,rows}=IMP;
 try{await saveRows(ds,rows,bid);await db.collection('batches').doc(bid).set({ds,label:IMP.label||'Pasted data',at:Date.now(),n:rows.length,by:S.user.email});reset(ds);await loadST();closeM();toast(rows.length+' entries imported');render()}catch(e){alert(e.message);$('#ib').disabled=false}}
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


/* =====================================================================
   VERSION 2 ADDITIONS
   - every setting is saved in Firebase (config/schema, config/charts, config/pivot)
   - Column manager (add / rename / hide / dropdown / required / default) for every sheet
   - New data sheets, Battery master (auto-fill), Pivot dashboard, CRM settings
   ===================================================================== */
const vc=ds=>DS[ds].c.filter(c=>!(c[3]&&c[3].h));
const KDS=[['text','Text'],['number','Number'],['dropdown','Dropdown (list)'],['date','Date'],['long','Long text']];
const c2a=o=>[o.k,o.n,o.t||undefined,{kd:o.kd||'text',o:o.o||[],h:!!o.h,r:!!o.r,d:o.d||''}];
const a2c=c=>({k:c[0],n:c[1],t:c[2]||'',kd:(c[3]&&c[3].kd)||'text',o:((c[3]&&c[3].o)||[]).slice(),h:!!(c[3]&&c[3].h),r:!!(c[3]&&c[3].r),d:(c[3]&&c[3].d)||''});
const iso=s=>{const d=pdt(s,0,'DM');return d?`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`:''};
const colName=f=>(GF.B.find(x=>x[0]===f)||[0,f])[1];
const isoOf=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:iso(v);

/* ---------- Firebase settings storage ---------- */
async function cget(id){try{const d=await db.collection('config').doc(id).get();return d.exists?(d.data().v||{}):{}}catch(e){console.warn('config/'+id+' not readable',e);return{}}}
async function cset(id,v){try{await db.collection('config').doc(id).set({v:JSON.parse(JSON.stringify(v)),at:Date.now(),by:S.user.email});return true}
 catch(e){alert('Could not save ('+id+'): '+e.message+'\n\nPublish the new firestore.rules in Firebase and reload.');return false}}
async function loadCfg(){SC=await cget('schema');applySchema();const c=await cget('charts');Object.keys(c).forEach(k=>CFG[k]=c[k]);const p=await cget('pivot');PVB=Array.isArray(p.boards)?p.boards:[]}
function applySchema(){Object.keys(DS).forEach(k=>delete DS[k]);GB.length=0;
 Object.entries(BASE).forEach(([k,v])=>{DS[k]={n:(SC.nm&&SC.nm[k])||v.n,c:v.c.map(c=>c.slice())}});
 Object.entries(SC.ds||{}).forEach(([k,v])=>{DS[k]={n:v.n,c:[]}});
 Object.keys(DS).forEach(k=>{if(SC.cols&&Array.isArray(SC.cols[k])&&SC.cols[k].length)DS[k].c=SC.cols[k].map(c2a)});
 ['INC','LG','TK',...Object.keys(SC.ds||{}).filter(k=>SC.ds[k].b)].forEach(k=>{if(DS[k])GB.push(k)});
 Object.keys(DS).forEach(d=>{if(!GRL[d])GRL[d]=DS[d].n});['INC','LG','TK','BSS'].forEach(d=>{if(SC.nm&&SC.nm[d])GRL[d]=SC.nm[d]});
 GF.B0=GF.B0||GF.B.slice();GF.B=GF.B0.slice();
 GB.forEach(d=>DS[d].c.forEach(c=>{if(c[2]!=='date'&&c[2]!=='mfg'&&c[0]!=='sn'&&!GF.B.some(x=>x[0]===c[0]))GF.B.push([c[0],c[1]])}))}

/* ---------- Battery master columns ---------- */
const MC0=[['sn','Battery sr. no','text'],['bt','Battery type','text'],['mf','Manufacturing date','date'],['fb','Fr. Ver','text'],['bf','SW ver (BMS fw)','text'],['cf','Config ver','text'],['iv','IoT ver','text']];
const mcols=()=>(SC.mst&&SC.mst.length?SC.mst:MC0.map(([k,n,kd])=>({k,n,kd}))).map(c=>({...c,o:(c.o||[]).slice()}));
const mid=s=>{let t=String(s??'').trim().toUpperCase().replace(/[\/\\\s.#\[\]?'"`<>]/g,'_').slice(0,150);if(/^__.*__$/.test(t))t='S'+t;return t};
const entryKeys=()=>{const m=new Map();Object.keys(DS).forEach(d=>DS[d].c.forEach(c=>{if(!m.has(c[0]))m.set(c[0],c[1])}));return[...m.entries()]};

/* ---------- Column manager (entry sheets and master) ---------- */
let WC=[],WT='';
function colM(t){if(!isA())return alert('Only an admin can change columns.');WT=t;WC=t==='MST'?mcols():DS[t].c.map(a2c);colR()}
const sysLbl={date:'Issue date & time',month:'Month (auto)',mfg:'Mfg date'};
function colR(){const mst=WT==='MST',isBase=k=>!mst&&BASE[WT]&&BASE[WT].c.some(x=>x[0]===k);
 M(`<h3>Columns – ${mst?'Battery master':esc(DS[WT].n)}</h3><p class="mu">Rename, re-order, hide, make required, or turn a column into a dropdown. New columns appear in the entry form, table, import / export and dashboard filters. Hiding a column never deletes its data.</p>
 <div class="tw" style="max-height:52vh"><table><tr><th>Label</th><th>Type</th><th>Dropdown options (comma separated)</th>${mst?'<th>Auto-fill into entry column</th>':'<th>Default (type <i>today</i> for date)</th><th>Required</th>'}<th>Show</th><th>Order</th><th></th></tr>
 ${WC.map((c,i)=>{const sy=!mst&&c.t,core=i===0||(!mst&&c.t==='date');return`<tr><td><input value="${esc(c.n)}" maxlength="60" onchange="WC[${i}].n=this.value.trim()||WC[${i}].n"></td>
 <td>${sy?`<span class="mu">${sysLbl[c.t]||c.t}</span>`:`<select onchange="WC[${i}].kd=this.value;colR()">${KDS.map(([a,b])=>`<option value="${a}" ${c.kd===a?'selected':''}>${b}</option>`).join('')}</select>`}</td>
 <td>${!sy&&c.kd==='dropdown'?`<input style="width:100%;min-width:200px" value="${esc((c.o||[]).join(', '))}" onchange="WC[${i}].o=this.value.split(',').map(x=>x.trim()).filter(Boolean)">`:''}</td>
 ${mst?`<td><select onchange="WC[${i}].m=this.value"><option value="">Same key (${esc(c.k)})</option>${entryKeys().map(([k,n])=>`<option value="${esc(k)}" ${c.m===k?'selected':''}>${esc(n)} (${esc(k)})</option>`).join('')}</select></td>`
 :`<td>${sy?'':`<input value="${esc(c.d||'')}" maxlength="60" onchange="WC[${i}].d=this.value.trim()">`}</td><td><input type="checkbox" ${c.r?'checked':''} onchange="WC[${i}].r=this.checked"></td>`}
 <td><input type="checkbox" ${c.h?'':'checked'} ${core?'disabled':''} onchange="WC[${i}].h=!this.checked"></td>
 <td><button ${i<1?'disabled':''} onclick="colMv(${i},-1)">↑</button><button ${i>=WC.length-1?'disabled':''} onclick="colMv(${i},1)">↓</button></td>
 <td>${core||isBase(c.k)||(mst&&MC0.some(x=>x[0]===c.k))?'':`<button class="d" onclick="colDel(${i})">✕</button>`}</td></tr>`}).join('')}</table></div>
 <p><button onclick="colAdd()">+ Add column</button> <button class="p" onclick="colSave()">Save columns</button> <button onclick="closeM()">Cancel</button></p>`)}
function colMv(i,d){const j=i+d;if(j<0||j>=WC.length)return;[WC[i],WC[j]]=[WC[j],WC[i]];colR()}
function colAdd(){const n=(prompt('New column name')||'').trim().slice(0,60);if(!n)return;if(WC.some(c=>nm(c.n)===nm(n)))return alert('A column with this name already exists.');WC.push({k:'x'+rid(),n,t:'',kd:'text',o:[],h:false,r:false,d:''});colR()}
function colDel(i){if(!confirm('Remove column "'+WC[i].n+'"? Existing values stay in the database but are no longer shown.'))return;WC.splice(i,1);colR()}
async function colSave(){const nms=WC.map(c=>nm(c.n));if(new Set(nms).size!==nms.length)return alert('Two columns have the same name.');
 const keep=SC.cols;SC.cols=SC.cols||{};const old=WT==='MST'?SC.mst:SC.cols[WT];if(WT==='MST')SC.mst=WC;else SC.cols[WT]=WC;
 if(await cset('schema',SC)){applySchema();closeM();toast('Columns saved');render()}else{if(WT==='MST')SC.mst=old;else if(old)SC.cols[WT]=old;else delete SC.cols[WT]}}
async function addOpt(ds,k,v){SC.cols=SC.cols||{};if(ds==='MST'){SC.mst=SC.mst||mcols();const c=SC.mst.find(x=>x.k===k);if(c&&!(c.o||[]).includes(v))c.o=[...(c.o||[]),v]}
 else if(DS[ds]){SC.cols[ds]=SC.cols[ds]||DS[ds].c.map(a2c);const c=SC.cols[ds].find(x=>x.k===k);if(c&&!(c.o||[]).includes(v))c.o=[...(c.o||[]),v]}
 if(await cset('schema',SC))applySchema()}
function ddNew(s,k){if(s.value!=='__new')return;const v=(prompt('New option')||'').trim().slice(0,100);if(!v){s.value=s.dataset.prev||'';return}
 const o=document.createElement('option');o.value=o.textContent=v;s.insertBefore(o,s.lastElementChild);s.value=v;if(isA())addOpt(ED.ds,k,v)}

/* ---------- Add / edit entry (auto date, dropdowns, required, master auto-fill) ---------- */
let ED={};
function fld(c,r,isNew,first,dt){const[k,n,t,m0]=c,m=m0||{},v=r[k]??'',a=`data-k="${esc(k)}"`;let inp;
 if(t==='date')inp=`<input type="datetime-local" ${a} value="${r.ts?loc(r.ts):(isNew?loc(Date.now()):'')}">`;
 else if(t==='month')inp=`<select ${a}>${['',...MO].map(x=>`<option value="${x?cap(x):''}" ${(x&&String(v).toLowerCase().startsWith(x))||(!x&&!v)?'selected':''}>${x?cap(x):'—'}</option>`).join('')}</select>`;
 else{let dv=v;if(isNew&&!v&&m.d)dv=String(m.d).toLowerCase()==='today'?fD(new Date()):m.d;
  if(m.kd==='dropdown'){const o=[...(m.o||[])];if(dv&&!o.includes(dv))o.push(dv);inp=`<select ${a} data-dd="1" onfocus="this.dataset.prev=this.value" onchange="ddNew(this,'${esc(k)}')"><option value=""></option>${o.map(x=>`<option value="${esc(x)}" ${x===dv?'selected':''}>${esc(x)}</option>`).join('')}<option value="__new">＋ Add new option…</option></select>`}
  else if(m.kd==='date')inp=`<input type="date" ${a} value="${isoOf(dv)}">`;
  else if(m.kd==='number')inp=`<input type="number" step="any" ${a} value="${esc(dv)}">`;
  else if(m.kd==='long')inp=`<textarea ${a} rows="2" maxlength="2000" style="width:100%">${esc(dv)}</textarea>`;
  else inp=`<input ${a} maxlength="300" autocomplete="off" value="${esc(dv)}" ${t==='mfg'?'placeholder="dd/mm/yyyy"':''} ${first?`onchange="fillM(this.value)"`:''}>`}
 return`<div><label>${esc(n)}${m.r?' *':''}</label>${inp}</div>`}
function editM(ds,id){const r=id?ROWS[ds].get(id):{},cs=vc(ds);ED={ds};
 M(`<h3>${id?'Edit':'Add'} entry – ${esc(DS[ds].n)}</h3><div class="fg">${cs.map((c,i)=>fld(c,r,!id,i===0)).join('')}<div><label>Photo (optional)</label><input type="file" id="ph" accept="image/*">${r.ph?'<label><input type="checkbox" id="rp" style="width:auto"> Remove current photo</label>':''}</div></div>
 <p class="mu" id="mfs">Type the battery serial number – details found in <b>Battery master</b> are filled automatically.</p>
 <p><button class="p" id="sv" onclick="saveM('${ds}','${id||''}')">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
function setV(i,v){if(i.tagName==='SELECT'){if(![...i.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=o.textContent=v;i.insertBefore(o,i.dataset.dd?i.lastElementChild:null)}i.value=v}else if(i.type==='date')i.value=isoOf(v);else i.value=v}
async function fillM(v){const st=$('#mfs');if(!st)return;if(!String(v).trim()||!mid(v)){st.textContent='';return}
 try{const d=await db.collection('master').doc(mid(v)).get();if(!d.exists){st.textContent='Serial number not found in Battery master – fill the details manually.';return}
  const m=d.data().d||{},got=[];mcols().forEach(c=>{const val=m[c.k];if(!val)return;const i=document.querySelector(`#mb [data-k="${(c.m||c.k).replace(/"/g,'')}"]`);if(!i)return;if(i.value&&i.dataset.af!=='1')return;setV(i,val);i.dataset.af='1';got.push(c.n)});
  st.textContent=got.length?'Auto-filled from Battery master: '+got.join(', '):'Found in Battery master, but nothing to fill (fields already filled).'}catch(e){st.textContent='Battery master lookup failed: '+e.message}}
async function saveM(ds,id){const b=$('#sv');b.disabled=true;const o={},old=id?ROWS[ds].get(id):null,cs=DS[ds].c,miss=[];
 document.querySelectorAll('#mb [data-k]').forEach(i=>{let v=i.value.trim();if(v==='__new')v='';if(i.type==='datetime-local'&&v){const d=new Date(v);v=isNaN(d)?'':fDT(d)}if(i.type==='date'&&v){const d=new Date(v+'T00:00');v=isNaN(d)?'':fD(d)}o[i.dataset.k]=v});
 if(old)cs.forEach(c=>{if(!(c[0] in o))o[c[0]]=old[c[0]]});
 cs.forEach(c=>{if(c[3]&&c[3].r&&!String(o[c[0]]??'').trim())miss.push(c[1])});
 if(miss.length){alert('Required: '+miss.join(', '));b.disabled=false;return}
 const{r,w}=norm(ds,o,'DM');if(old){r.id=old.id;r.ph=old.ph;r.pp=old.pp}
 if(w.length&&!confirm('Warnings:\n'+w.join('\n')+'\n\nSave anyway?')){b.disabled=false;return}
 try{const f=$('#ph').files[0];if(f||($('#rp')&&$('#rp').checked)){await rmPhoto(old);r.ph='';r.pp=''}if(f){const p=await upImg(f);r.ph=p.u;r.pp=p.p}
  await saveRow(ds,old,r);await savePhotoDoc(ds,r);await loadST();closeM();toast('Saved');render()}catch(e){alert(e.message);b.disabled=false}}

/* ---------- Battery master (one document per battery serial number) ---------- */
const MS={pg:0,cur:[null],q:'',rows:[]};let MI={};
async function master(){const cs=mcols().filter(c=>!c.h),FP=firebase.firestore.FieldPath.documentId(),q=S.q.trim();
 if(MS.q!==q){MS.q=q;MS.pg=0;MS.cur=[null]}
 let ref=db.collection('master').orderBy(FP);if(q){const k=mid(q);ref=ref.where(FP,'>=',k).where(FP,'<',k+'\uf8ff')}
 if(MS.cur[MS.pg])ref=ref.startAfter(MS.cur[MS.pg]);
 const s=await ref.limit(50).get();MS.cur[MS.pg+1]=s.size===50?s.docs[49]:null;MS.rows=s.docs.map(d=>({id:d.id,...d.data()}));
 let total='';try{const c=await db.collection('master').count().get();total=c.data().count}catch(e){}
 main(`<div class="top"><h2>Battery master ${total!==''?`<span class="badge">${Number(total).toLocaleString()}</span>`:''}</h2><input placeholder="Search by serial no (starting letters)…" value="${esc(S.q)}" onchange="S.q=this.value;render()">
 <button class="p" onclick="mEdit(-1)">+ Add battery</button><button onclick="mImpM()">Bulk import</button><button onclick="mTpl()">Template</button>${isA()?'<button onclick="colM(\'MST\')">Columns</button>':''}</div>
 <p class="mu">Keep every battery's serial number, manufacturing date, firmware / software / config / IoT versions here. When you type a serial number in any entry form, these details are filled in automatically. Add more columns with <b>Columns</b> – columns you do not have can simply stay blank.</p>
 <div class="tw"><table><tr><th>#</th>${cs.map(c=>`<th>${esc(c.n)}</th>`).join('')}<th>Action</th></tr>
 ${MS.rows.map((x,i)=>`<tr><td>${MS.pg*50+i+1}</td>${cs.map((c,j)=>`<td>${esc(j?(x.d||{})[c.k]:x.sn)}</td>`).join('')}<td><button onclick="mEdit(${i})">Edit</button>${isA()?` <button class="d" onclick="mDel(${i})">Delete</button>`:''}</td></tr>`).join('')||'<tr><td>No batteries yet. Use Add battery or Bulk import.</td></tr>'}</table></div>
 <div class="top"><button ${MS.pg?'':'disabled'} onclick="MS.pg--;render()">Prev</button><span>Page ${MS.pg+1}</span><button ${MS.cur[MS.pg+1]?'':'disabled'} onclick="MS.pg++;render()">Next</button></div>`)}
function mField(c,v){const a=`data-m="${esc(c.k)}"`;v=v??'';
 if(c.kd==='dropdown'){const o=[...(c.o||[])];if(v&&!o.includes(v))o.push(v);return`<select ${a} onfocus="this.dataset.prev=this.value" onchange="ddNew(this,'${esc(c.k)}')"><option value=""></option>${o.map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${esc(x)}</option>`).join('')}<option value="__new">＋ Add new option…</option></select>`}
 if(c.kd==='date')return`<input type="date" ${a} value="${isoOf(v)}">`;if(c.kd==='number')return`<input type="number" step="any" ${a} value="${esc(v)}">`;
 if(c.kd==='long')return`<textarea ${a} rows="2" maxlength="2000" style="width:100%">${esc(v)}</textarea>`;return`<input ${a} maxlength="300" value="${esc(v)}">`}
function mEdit(i){const cs=mcols(),x=i>=0?MS.rows[i]:{sn:'',d:{}};ED={ds:'MST'};
 M(`<h3>${i>=0?'Edit':'Add'} battery – master</h3><div class="fg"><div><label>${esc(cs[0].n)} *</label><input id="msn" maxlength="100" value="${esc(x.sn)}" ${i>=0?'disabled':''}></div>${cs.slice(1).filter(c=>!c.h).map(c=>`<div><label>${esc(c.n)}</label>${mField(c,(x.d||{})[c.k])}</div>`).join('')}</div>
 <p><button class="p" onclick="mSave(${i})">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
async function mSave(i){const old=i>=0?MS.rows[i]:null,sn=old?old.sn:$('#msn').value.trim();if(!sn||!mid(sn))return alert('Battery sr. no is required.');
 const d={...(old?old.d:{})};document.querySelectorAll('#mb [data-m]').forEach(el=>{let v=el.value.trim();if(v==='__new')v='';if(el.type==='date'&&v){const t=new Date(v+'T00:00');v=isNaN(t)?'':fD(t)}if(v)d[el.dataset.m]=v.slice(0,300);else delete d[el.dataset.m]});
 try{const ref=db.collection('master').doc(mid(sn));if(!old&&(await ref.get()).exists&&!confirm('This serial number already exists in the master. Overwrite it?'))return;
  await ref.set({sn:sn.slice(0,100),d,at:Date.now(),by:S.user.email});closeM();toast('Saved');render()}catch(e){alert(e.message)}}
async function mDel(i){if(!isA())return;const x=MS.rows[i];if(!confirm('Delete '+x.sn+' from the master?'))return;try{await db.collection('master').doc(x.id).delete();toast('Deleted');render()}catch(e){alert(e.message)}}
function mTpl(){const cs=mcols(),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([cs.map(c=>c.n),cs.map(c=>c.k==='sn'?'ML3AJPFODA02020':c.k==='mf'?'03/07/2025':'')]),'Battery master');XLSX.writeFile(wb,'battery_master_template.xlsx')}
function mImpM(){MI={};M(`<h3>Import Battery master</h3><p class="mu">Upload an Excel / CSV file or paste rows copied from Excel (with the header row). Columns are matched by name. Columns missing from your file are skipped, blank cells never erase existing details, and existing serial numbers are updated.</p>
 <input type="file" accept=".xlsx,.xls,.csv" onchange="mFile(this.files[0])"><textarea rows="5" style="width:100%;margin-top:8px" placeholder="…or paste here (with header row)" oninput="MI.grid=this.value.split('\\n').map(l=>l.replace(/\\r$/,'').split('\\t'));mRun()"></textarea><div id="ps"></div>
 <p><button class="p" id="mib" onclick="mGo()" disabled>Import</button> <button onclick="mTpl()">Download template</button> <button onclick="closeM()">Cancel</button></p>`)}
function mFile(f){if(!f)return;const rd=new FileReader();rd.onload=e=>{const wb=XLSX.read(e.target.result,{type:'array'});MI.grid=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});mRun()};rd.readAsArrayBuffer(f)}
function mRun(){if(!MI.grid)return;const cs=mcols(),g=MI.grid.filter(r=>r.some(v=>String(v).trim())),ps=$('#ps');
 if(g.length<2){ps.innerHTML='<p class="mu">A header row and at least one data row are needed.</p>';return}
 const mp=g[0].map(h=>cs.findIndex(c=>nm(c.n)===nm(h)||nm(c.k)===nm(h))),si=mp.indexOf(0);
 if(si<0){ps.innerHTML=`<p style="color:var(--r)">Column "${esc(cs[0].n)}" was not found in the header row.</p>`;$('#mib').disabled=true;return}
 const seen=new Map();let skip=0;g.slice(1).forEach(r=>{const sn=String(r[si]??'').trim();if(!sn||!mid(sn)){skip++;return}const d={};
  mp.forEach((ci,j)=>{if(ci<=0)return;let v=String(r[j]??'').trim();if(!v)return;const c=cs[ci];if(c.kd==='date'){const x=pdt(v,0,'DM');if(x)v=fD(x)}d[c.k]=v.slice(0,300)});
  const k=mid(sn),p=seen.get(k);seen.set(k,{sn:sn.slice(0,100),d:{...(p?p.d:{}),...d}})});
 MI.rows=[...seen.values()];const used=mp.filter(i=>i>0).map(i=>cs[i].n),unk=g[0].filter((h,j)=>mp[j]<0&&String(h).trim());
 ps.innerHTML=`<p><b>${MI.rows.length.toLocaleString()}</b> batteries will be imported/updated (${skip} rows without serial skipped).<br>Matched columns: ${used.length?esc(used.join(', ')):'none (only serial numbers)'}${unk.length?`<br><span class="mu">Ignored columns not in master: ${esc(unk.join(', '))}</span>`:''}</p>`;$('#mib').disabled=!MI.rows.length}
async function mGo(){$('#mib').disabled=true;const rows=MI.rows,t=Date.now();
 try{for(let i=0;i<rows.length;i+=400){const b=db.batch();rows.slice(i,i+400).forEach(x=>b.set(db.collection('master').doc(mid(x.sn)),{sn:x.sn,d:x.d,at:t,by:S.user.email},{merge:true}));await b.commit();$('#ps').textContent=`Saving… ${Math.min(i+400,rows.length)}/${rows.length}`}
  closeM();toast(rows.length+' batteries saved');render()}catch(e){alert(e.message);$('#mib').disabled=false}}

/* ---------- CRM settings ---------- */
async function setPage(){if(!isA())return main('Admin only.');
 const tot=d=>sum(sumMap([d],'m')),mc=mcols();
 main(`<div class="top"><h2>CRM settings</h2><button class="p" onclick="newDS()">+ New data sheet</button></div>
 <p class="mu">Everything here is saved in Firebase and applies to all users. Add, rename, hide or re-order columns of any sheet, create dropdown lists, set required fields and defaults.</p>
 <div class="sec"><span>Data sheets</span></div><div class="tw"><table><tr><th>Sheet</th><th>Columns</th><th>Entries</th><th></th></tr>
 ${Object.keys(DS).map(d=>`<tr><td><b>${esc(DS[d].n)}</b> ${BASE[d]?'':'<span class="chip">custom</span>'}</td><td>${DS[d].c.length} (${DS[d].c.filter(c=>c[3]&&c[3].h).length} hidden)</td><td>${tot(d).toLocaleString()}</td>
 <td><button onclick="colM('${d}')">Columns</button> <button onclick="renDS('${d}')">Rename</button> ${BASE[d]?`<button onclick="resetCols('${d}')">Reset columns</button>`:`<button class="d" onclick="delDS('${d}')">Delete sheet</button>`}</td></tr>`).join('')}</table></div>
 <div class="sec"><span>Battery master</span></div><div class="tw"><table><tr><th>Columns</th><th>Auto-fill into entry forms</th><th></th></tr><tr><td>${esc(mc.map(c=>c.n).join(', '))}</td><td>${esc(mc.slice(1).map(c=>c.n+' → '+(entryKeys().find(e=>e[0]===(c.m||c.k))||[0,'(no matching entry column)'])[1]).join(' · '))}</td>
 <td><button onclick="colM('MST')">Columns</button> <button onclick="go('master')">Open master</button> <button class="d" onclick="resetMst()">Reset columns</button></td></tr></table></div>
 <div class="sec"><span>Other</span></div><p><button onclick="grM()">Grounded batteries</button> <button onclick="go('users')">Users</button> <button onclick="go('mgr')">Data manager</button></p>`)}
async function renDS(d){const n=(prompt('Sheet name',DS[d].n)||'').trim().slice(0,40);if(!n)return;SC.nm=SC.nm||{};SC.ds=SC.ds||{};if(SC.ds[d])SC.ds[d].n=n;else SC.nm[d]=n;if(await cset('schema',SC)){applySchema();render()}}
async function resetCols(d){if(!confirm('Restore the original column list of '+DS[d].n+'? Extra columns will no longer be shown (data stays).'))return;if(SC.cols)delete SC.cols[d];if(await cset('schema',SC)){applySchema();render()}}
async function resetMst(){if(!confirm('Restore the original master columns?'))return;delete SC.mst;if(await cset('schema',SC)){applySchema();render()}}
async function newDS(){const n=(prompt('Name of the new data sheet')||'').trim().slice(0,40);if(!n)return;const b=confirm('OK = Battery type sheet (issue dashboards, TAT, repeat batteries).\nCancel = General sheet (simple table).'),id='D'+rid().slice(-6).toUpperCase();
 SC.ds=SC.ds||{};SC.cols=SC.cols||{};SC.ds[id]={n,b};
 SC.cols[id]=b?BASE.LG.c.map(c=>a2c(c)):[{k:'sn',n:'ID',t:'',kd:'text',o:[],h:false,r:false,d:''},{k:'nm',n:'Name',t:'',kd:'text',o:[],h:false,r:false,d:''},{k:'dt',n:'Date',t:'date',kd:'text',o:[],h:false,r:false,d:''},{k:'rm',n:'Remarks',t:'',kd:'long',o:[],h:false,r:false,d:''}];
 if(await cset('schema',SC)){applySchema();toast('Sheet created');render()}}
async function delDS(d){if(sum(sumMap([d],'m'))>0)return alert('This sheet still has entries. Delete them first in Data manager.');if(!confirm('Delete the sheet "'+DS[d].n+'"?'))return;delete SC.ds[d];if(SC.cols)delete SC.cols[d];if(await cset('schema',SC)){applySchema();render()}}

/* ---------- Pivot dashboard ---------- */
const PVD={};let PVN=0,PVL=null;
const pv0=()=>({id:rid(),n:'Board 1',title:'Last 3 month Reported issue with battery deployment',dl:'Total deployed',scope:'Three months reported issues',work:'Work Scope',ds:GB.slice(),field:'ri',base:'dep',from:'',to:'',last:3,top:'15',oth:true,dec:1,ldiv:'last',heat:true,useGrp:true,dep:{},flt:[],grp:[],
 pv:{r:'ri',c:'ym',v:'cnt',sh:'n',top:'30',tot:true,heat:true}});
function pvB(){if(!PVB.length){PVB.push(pv0());pvSave()}let b=PVB.find(x=>x.id===S.pb);if(!b){b=PVB[0];S.pb=b.id}if(!b.pv)b.pv=pv0().pv;if(!b.dep)b.dep={};if(!b.flt)b.flt=[];if(!b.grp)b.grp=[];return b}
const pvSave=()=>cset('pivot',{boards:PVB}),pvS=(k,v)=>{pvB()[k]=v;pvSave();render()},pvP=(k,v)=>{pvB().pv[k]=v;pvSave();render()};
const pvDep=(m,v)=>{const B=pvB(),n=Math.max(0,Math.round(+v||0));if(n)B.dep[m]=n;else delete B.dep[m];pvSave();render()};
const pvDs=(d,on)=>{const B=pvB();B.ds=B.ds.filter(x=>x!==d);if(on)B.ds.push(d);if(!B.ds.length)B.ds=[d];pvSave();render()};
function pvNew(){const b={...pv0(),id:rid(),n:'Board '+(PVB.length+1)};PVB.push(b);S.pb=b.id;pvSave();render()}
function pvDup(){const b=JSON.parse(JSON.stringify(pvB()));b.id=rid();b.n+=' copy';PVB.push(b);S.pb=b.id;pvSave();render()}
function pvRen(){const B=pvB(),n=(prompt('Board name',B.n)||'').trim().slice(0,40);if(n){B.n=n;pvSave();render()}}
function pvDel(){if(!confirm('Delete this board?'))return;PVB=PVB.filter(x=>x.id!==S.pb);S.pb='';pvSave();render()}
function pvAddF(){const B=pvB(),c=S.pfc||'bt',v=$('#pfv')&&$('#pfv').value;if(!v)return;let f=B.flt.find(x=>x.c===c);if(!f)B.flt.push(f={c,v:[]});if(!f.v.includes(v))f.v.push(v);pvSave();render()}
function pvDelF(i,j){const B=pvB(),f=B.flt[i];f.v.splice(j,1);if(!f.v.length)B.flt.splice(i,1);pvSave();render()}
function pvNamer(B){const gk=B.useGrp===false?[]:(B.grp||[]).map(g=>({n:g.n,k:String(g.kw||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean)}));
 return v=>{v=String(v??'').trim();if(!v)return'(blank)';const n=v.toLowerCase();for(const g of gk)if(g.k.some(k=>n.includes(k)))return g.n;return v}}
async function pvData(B){const dl=B.ds.filter(d=>DS[d]),mm=Object.keys(sumMap(dl,'m')).filter(k=>k!=='nodate').sort(),now=new Date(),nowK=now.getFullYear()+'-'+p2(now.getMonth()+1);
 let to=B.to||mm[mm.length-1]||nowK,from=B.from||mK(mIx(to)-Math.max(1,+B.last||3)+1);if(mIx(from)>mIx(to))[from,to]=[to,from];if(mIx(to)-mIx(from)>59)from=mK(mIx(to)-59);
 const ms=[];for(let i=mIx(from);i<=mIx(to);i++)ms.push(mK(i));for(const y of new Set(ms.map(k=>k.slice(0,4))))await ensure(dl,y);
 const st=new Set(ms),base=[];dl.forEach(d=>(ROWS[d]||new Map()).forEach(r=>{if(r.ts&&st.has(ymOf(r)))base.push({d,r})}));
 const fl=(B.flt||[]).filter(f=>f.c&&(f.v||[]).length),rs=base.filter(x=>fl.every(f=>f.v.some(v=>String(v).toLowerCase()===String(gv(x.r,f.c)).toLowerCase())));
 return{dl,ms,base,rs,mm,from,to}}
const pcn=(n,d,dec)=>d>0?+(n/d*100).toFixed(dec):null,hs=(p,mx,on)=>on===false||p==null?'':` style="background:hsl(${Math.round((1-Math.sqrt(Math.min(1,p/(mx||1))))*120)} 65% 84%);color:#111"`;
const monL=(m,multi)=>cap(MO[+m.slice(5)-1])+(multi?" '"+m.slice(2,4):'');
function pvDr(id){const a=PVD[id]||[];M(`<h3>${a.length.toLocaleString()} entries</h3><div class="tw" style="max-height:60vh"><table><tr><th>Sheet</th><th>Battery sr. no</th><th>Date</th><th>Reported issue</th><th>Shout</th><th></th></tr>${a.slice(0,500).map(x=>`<tr><td>${esc(DS[x.d].n)}</td><td><b>${esc(x.r.sn)}</b></td><td>${esc(x.r.dt)}</td><td>${esc(x.r.ri)}</td><td>${esc(x.r.sh)}</td><td><button onclick="editM('${x.d}','${x.r.id}')">Edit</button></td></tr>`).join('')}</table></div>${a.length>500?'<p class="mu">First 500 shown. Use Excel → Raw to get all.</p>':''}<p><button onclick="closeM()">Close</button></p>`)}
function pvTable(B,D,mode,PN,raw){const{ms,rs}=D,N=Math.max(1,Math.min(+B.last||3,ms.length)),L=ms.slice(-N),dec=+B.dec>=0&&B.dec!==''?+B.dec:1,multi=new Set(ms.map(m=>m.slice(0,4))).size>1,agg={},tot={};
 rs.forEach(x=>{const n=PN(x.r[B.field]),y=ymOf(x.r);((agg[n]=agg[n]||{})[y]=agg[n][y]||[]).push(x);(tot[y]=tot[y]||[]).push(x)});
 const cnt=(o,y)=>o&&o[y]?o[y].length:0,sl=o=>L.reduce((s,y)=>s+cnt(o,y),0),tl=o=>ms.reduce((s,y)=>s+cnt(o,y),0);
 let names=Object.keys(agg).sort((a,b)=>sl(agg[b])-sl(agg[a])||tl(agg[b])-tl(agg[a])||a.localeCompare(b));const tn=+B.top||0;let oth=null,nOth=0;
 if(tn&&names.length>tn){const rest=names.slice(tn);names=names.slice(0,tn);if(B.oth!==false){oth={};nOth=rest.length;rest.forEach(n=>ms.forEach(y=>{if(agg[n][y])(oth[y]=oth[y]||[]).push(...agg[n][y])}))}}
 const dep=ms.map(m=>+B.dep[m]||0),dmode=mode==='dep';
 const lastDen=dmode?(()=>{const a=L.map(m=>+B.dep[m]||0);if(B.ldiv==='sum')return a.reduce((s,v)=>s+v,0);if(B.ldiv==='avg'){const z=a.filter(Boolean);return z.length?z.reduce((s,v)=>s+v,0)/z.length:0}for(let i=ms.length-1;i>=0;i--)if(dep[i])return dep[i];return 0})():sl(tot);
 const den=(i,y)=>dmode?dep[i]:cnt(tot,y);
 const rowsO=[...names.map(n=>({n,o:agg[n]})),...(oth?[{n:`Others (${nOth} more)`,o:oth}]:[]),{n:'Total',o:tot,t:1}];
 let mxM=0,mxL=0;rowsO.forEach(r=>{if(r.t)return;ms.forEach((y,i)=>{mxM=Math.max(mxM,pcn(cnt(r.o,y),den(i,y),dec)||0)});mxL=Math.max(mxL,pcn(sl(r.o),lastDen,dec)||0)});
 const cs=2+2*ms.length,id='pv'+mode,ttl=mode==='dep'?'Percent of total batteries deployed':'Percent of total issues',lastH=`Last ${N} month`,hd=['Reported issue',...ms.flatMap(m=>[monL(m,multi),'%']),lastH,'Issues %'],xr=[];
 let h=`<div class="sec"><span>${esc(ttl)}</span>${'<span id="xbx_'+id+'"></span>'}</div><div class="tw pvw"><table class="pvt"><tr><th class="y" colspan="${cs}"><input class="ed" value="${esc(B.title)}" onchange="pvS('title',this.value)"></th></tr>`;
 h+=`<tr><td class="gr"><input class="ed" value="${esc(B.dl)}" onchange="pvS('dl',this.value)"></td>${ms.map(m=>`<td class="gr" colspan="2">${monL(m,multi)}</td>`).join('')}<td class="gr" colspan="2"></td></tr>`;
 if(dmode){h+=`<tr><td></td>${ms.map(m=>`<td colspan="2"><input class="ed num" type="number" min="0" placeholder="enter" value="${B.dep[m]||''}" onchange="pvDep('${m}',this.value)"></td>`).join('')}<td colspan="2"></td></tr>`;xr.push([B.dl,...ms.flatMap(m=>[B.dep[m]||'','']),'',''])}
 h+=`<tr><td class="gr" colspan="${cs}"><input class="ed" value="${esc(B.scope)}" onchange="pvS('scope',this.value)"></td></tr><tr><td class="bl" colspan="${cs}"><input class="ed" style="text-align:left" value="${esc(B.work)}" onchange="pvS('work',this.value)"></td></tr>`;
 h+=`<tr>${hd.map((x,i)=>`<th class="y"${i===0?' style="text-align:left"':''}>${esc(x)}</th>`).join('')}</tr>`;
 rowsO.forEach(r=>{const cells=[],x=[r.n];ms.forEach((y,i)=>{const c=cnt(r.o,y),p=r.t&&!dmode?(c?100:0):pcn(c,den(i,y),dec),pid=c?++PVN:0;if(pid)PVD[pid]=r.o[y];
   cells.push(`<td${r.t?' class="gr"':''}>${c?`<a class="cl" onclick="pvDr(${pid})">${c}</a>`:(r.t?'0':'')}</td><td${r.t?' class="gr"':hs(p,mxM,B.heat)}>${p==null?'–':p+'%'}</td>`);x.push(c,p==null?'':p+'%')});
  const s=sl(r.o),p=r.t&&!dmode?(s?100:0):pcn(s,lastDen,dec),pid=s?++PVN:0;if(pid)PVD[pid]=L.flatMap(y=>r.o[y]||[]);
  cells.push(`<td${r.t?' class="gr"':''}><b>${s?`<a class="cl" onclick="pvDr(${pid})">${s}</a>`:0}</b></td><td${r.t?' class="gr"':hs(p,mxL,B.heat)}><b>${p==null?'–':p+'%'}</b></td>`);x.push(s,p==null?'':p+'%');xr.push(x);
  h+=`<tr><td class="l${r.t?' gr':''}">${esc(r.n)}</td>${cells.join('')}</tr>`});
 h+=`</table></div>`;X[id]={t:B.title+' ('+ttl+')',sub:`${B.scope} | ${ms[0]} to ${ms[ms.length-1]} | ${D.dl.map(d=>DS[d].n).join(', ')}${B.flt.length?' | Filters: '+B.flt.map(f=>colName(f.c)+' = '+f.v.join('/')).join('; '):''}`,h:hd,r:xr,raw};
 return h.replace(`<span id="xbx_${id}"></span>`,xb(id))}
function pvBuild(B,D,PN,raw){const P=B.pv,rf=P.r,cf=P.c,none=cf==='none',uq=P.v==='uniq',val=(x,f)=>f===B.field?PN(x.r[f]):(String(gv(x.r,f)).trim()||'(blank)'),cells={},ra={},ca={},all=[];
 D.rs.forEach(x=>{const a=val(x,rf),b=none?'Total':val(x,cf);((cells[a]=cells[a]||{})[b]=cells[a][b]||[]).push(x);(ra[a]=ra[a]||[]).push(x);(ca[b]=ca[b]||[]).push(x);all.push(x)});
 const v=a=>a?(uq?new Set(a.map(x=>x.r.sn||x.r.id)).size:a.length):0,tm=['ym','wk','mfm'];
 let cols=cf==='ym'?D.ms.slice():Object.keys(ca).sort((a,b)=>tm.includes(cf)?(a<b?-1:1):v(ca[b])-v(ca[a])||a.localeCompare(b));if(cols.length>40)cols=cols.slice(0,40);
 let rows=Object.keys(ra).sort((a,b)=>tm.includes(rf)?(a<b?-1:1):v(ra[b])-v(ra[a])||a.localeCompare(b));const tn=+P.top||0;if(tn&&rows.length>tn)rows=rows.slice(0,tn);
 const G=v(all),multi=new Set(D.ms.map(m=>m.slice(0,4))).size>1,cl=c=>cf==='ym'?monL(c,multi):c,dep=c=>cf==='ym'?+B.dep[c]||0:0,dec=+B.dec>=0&&B.dec!==''?+B.dec:1,sh=P.sh==='dp'&&cf!=='ym'?'gp':P.sh;
 const f=(a,rowA,colA,c)=>{const n=v(a);if(sh==='n')return[n,n,n+''];let d=sh==='rp'?v(rowA):sh==='cp'?v(colA):sh==='gp'?G:dep(c);const p=pcn(n,d,dec);return[n,p||0,p==null?'–':p+'%']};
 const pf=(n,d)=>{const p=pcn(n,d,dec);return p==null?'–':p+'%'},hd=[colName(rf),...cols.map(cl),...(P.tot?['Total']:[])],xr=[];let mx=0;
 rows.forEach(r=>cols.forEach(c=>{mx=Math.max(mx,f(cells[r]&&cells[r][c],ra[r],ca[c],c)[1])}));
 let h=`<table class="pvt"><tr>${hd.map((x,i)=>`<th class="y"${i?'':' style="text-align:left"'}>${esc(x)}</th>`).join('')}</tr>`;
 rows.forEach(r=>{const x=[r];h+=`<tr><td class="l">${esc(r)}</td>`;cols.forEach(c=>{const a=cells[r]&&cells[r][c],[n,p,t]=f(a,ra[r],ca[c],c),pid=a&&a.length?++PVN:0;if(pid)PVD[pid]=a;x.push(t);h+=`<td${hs(p,mx,P.heat)}>${pid?`<a class="cl" onclick="pvDr(${pid})">${t}</a>`:(sh==='n'?'':t)}</td>`});
  if(P.tot){const t=sh==='n'?v(ra[r]):(sh==='dp'?'':pf(v(ra[r]),G)),pid=++PVN;PVD[pid]=ra[r];x.push(t);h+=`<td class="gr"><a class="cl" onclick="pvDr(${pid})">${t}</a></td>`}xr.push(x);h+='</tr>'});
 if(P.tot){const x=['Total'];h+=`<tr><td class="l gr">Total</td>`;cols.forEach(c=>{const a=ca[c],t=sh==='n'?v(a):(sh==='dp'?pf(v(a),dep(c)):pf(v(a),G));x.push(t);h+=`<td class="gr">${t}</td>`});x.push(sh==='n'?G:(sh==='dp'?'':'100%'));h+=`<td class="gr">${sh==='n'?G:(sh==='dp'?'':'100%')}</td></tr>`;xr.push(x)}
 h+='</table>';X.pvb={t:'Pivot – '+colName(rf)+(none?'':' by '+colName(cf)),sub:`${B.title} | ${D.ms[0]} to ${D.ms[D.ms.length-1]} | ${uq?'unique batteries':'entries'}`,h:hd,r:xr,raw};return h}
async function pvPage(){const B=pvB(),D=await pvData(B),PN=pvNamer(B);Object.keys(PVD).forEach(k=>delete PVD[k]);PVN=0;
 const raw=D.dl.map(d=>rawFor(d,D.rs.filter(x=>x.d===d).map(x=>x.r))),allM=Object.keys(sumMap(B.ds.filter(d=>DS[d]),'m')).filter(k=>k!=='nodate').sort(),
 fo=[...GF.B],pc=GF.B.some(x=>x[0]===(S.pfc||'bt'))?(S.pfc||'bt'):GF.B[0][0],dv={};D.base.forEach(x=>{const v=String(gv(x.r,pc)).trim();if(v)dv[v]=(dv[v]||0)+1});
 const raws={};D.rs.forEach(x=>{const v=String(x.r[B.field]??'').trim();if(v&&PN(v)===v)raws[v]=(raws[v]||0)+1});PVL={unm:Object.entries(raws).sort((a,b)=>b[1]-a[1]).slice(0,25).map(e=>e[0])};
 const P=B.pv,bt=pvBuild(B,D,PN,raw);let h=`<div class="top"><h2>Pivot dashboard</h2>${sel(PVB.map(b=>[b.id,b.n]),B.id,"S.pb=this.value;render()")}<button onclick="pvNew()">+ New board</button><button onclick="pvDup()">Duplicate</button><button onclick="pvRen()">Rename</button><button class="d" onclick="pvDel()">Delete</button></div>
 <p class="mu">Everything is automatic: issues are counted from the entry sheets (Battery sheets → Add / Import) and appear here instantly. Click any number to see the entries behind it. All titles, deployed numbers and settings are editable and saved in Firebase.</p>
 <div class="panel"><div><b>Data from:</b> ${Object.keys(DS).map(d=>`<label class="ck"><input type="checkbox" ${B.ds.includes(d)?'checked':''} onchange="pvDs('${d}',this.checked)"> ${esc(DS[d].n)}</label>`).join('')}</div>
 <div class="fb" style="margin-top:8px;align-items:center">Issue column ${sel(fo,B.field,"pvS('field',this.value)")} Show % as ${sel([['dep','% of total batteries deployed'],['iss','% of total issues'],['both','Both tables']],B.base,"pvS('base',this.value)")}
 From ${sel(allM,B.from,"pvS('from',this.value)",'Auto')} To ${sel(allM,B.to,"pvS('to',this.value)",'Latest month')} Last-period months ${sel([1,2,3,4,5,6,9,12],B.last,"pvS('last',this.value)")} Rows ${sel([['5','Top 5'],['10','Top 10'],['15','Top 15'],['25','Top 25'],['50','Top 50'],['0','All']],B.top,"pvS('top',this.value)")}
 Decimals ${sel([0,1,2],B.dec,"pvS('dec',this.value)")} Last-period % divided by ${sel([['last','Latest month deployed'],['avg','Average deployed'],['sum','Total deployed']],B.ldiv,"pvS('ldiv',this.value)")}</div>
 <div class="fb" style="margin-top:6px"><label class="ck"><input type="checkbox" ${B.heat!==false?'checked':''} onchange="pvS('heat',this.checked)"> Colour scale</label><label class="ck"><input type="checkbox" ${B.oth!==false?'checked':''} onchange="pvS('oth',this.checked)"> “Others” row</label><label class="ck"><input type="checkbox" ${B.useGrp!==false?'checked':''} onchange="pvS('useGrp',this.checked)"> Use issue groups</label><button onclick="pvGrp()">Edit issue groups (${(B.grp||[]).length})</button></div>
 <div class="fb" style="margin-top:6px;align-items:center"><b>Filter:</b> ${sel(fo,pc,"S.pfc=this.value;render()")}<select id="pfv"><option value=""></option>${Object.entries(dv).sort((a,b)=>b[1]-a[1]).slice(0,300).map(([k,n])=>`<option value="${esc(k)}">${esc(k)} (${n})</option>`).join('')}</select><button onclick="pvAddF()">Add filter</button>
 ${B.flt.map((f,i)=>f.v.map((v,j)=>`<span class="chip">${esc(colName(f.c))}: ${esc(v)} <a class="lk" onclick="pvDelF(${i},${j})">✕</a></span>`).join('')).join('')||'<span class="mu">no filter – e.g. choose “Battery type” and a value like 45Ah</span>'}</div></div>
 <div class="cards sm"><div class="card"><b>${D.rs.length.toLocaleString()}</b><span>entries (${D.ms[0]} to ${D.ms[D.ms.length-1]})</span></div><div class="card"><b>${new Set(D.rs.map(x=>x.d+'|'+x.r.sn)).size.toLocaleString()}</b><span>unique batteries</span></div></div>`;
 if(B.base==='dep'||B.base==='both')h+=pvTable(B,D,'dep',PN,raw);if(B.base==='iss'||B.base==='both')h+=pvTable(B,D,'iss',PN,raw);
 h+=`<div class="sec"><span>Pivot table builder</span>${xb('pvb')}</div><div class="panel"><div class="fb" style="align-items:center">Rows ${sel(fo,P.r,"pvP('r',this.value)")} Columns ${sel([...fo,['none','— none —']],P.c,"pvP('c',this.value)")} Value ${sel([['cnt','Number of entries'],['uniq','Unique batteries']],P.v,"pvP('v',this.value)")} Show ${sel([['n','Numbers'],['rp','% of row'],['cp','% of column'],['gp','% of grand total'],['dp','% of deployed (month columns)']],P.sh,"pvP('sh',this.value)")} Rows ${sel([['10','Top 10'],['30','Top 30'],['100','Top 100'],['0','All']],P.top,"pvP('top',this.value)")}
 <label class="ck"><input type="checkbox" ${P.tot?'checked':''} onchange="pvP('tot',this.checked)"> Totals</label><label class="ck"><input type="checkbox" ${P.heat!==false?'checked':''} onchange="pvP('heat',this.checked)"> Colour scale</label></div></div><div class="tw pvw">${bt}</div>`;
 main(h)}
function pvGrp(){const B=pvB();pvGR(B)}
function pvGR(B){M(`<h3>Issue groups</h3><p class="mu">Combine different spellings of the same problem into one row. If an entry's issue text <b>contains</b> any keyword (comma separated, not case-sensitive), it is counted under the group name. The first matching group wins; anything that matches no group stays as typed.</p>
 <div class="tw" style="max-height:34vh"><table><tr><th>Group name (shown in the table)</th><th>Keywords</th><th></th></tr>${B.grp.map((g,i)=>`<tr><td><input value="${esc(g.n)}" maxlength="60" onchange="pvB().grp[${i}].n=this.value.trim()"></td><td><input style="width:100%;min-width:260px" value="${esc(g.kw)}" maxlength="300" onchange="pvB().grp[${i}].kw=this.value"></td><td><button class="d" onclick="pvGDel(${i})">✕</button></td></tr>`).join('')||'<tr><td colspan="3">No groups yet</td></tr>'}</table></div>
 <p><button onclick="pvB().grp.push({n:'New group',kw:''});pvGR(pvB())">+ Add group</button></p>
 ${PVL&&PVL.unm.length?`<p class="mu">Not grouped yet (click to make a group):</p><div>${PVL.unm.map((v,i)=>`<a class="chip" style="cursor:pointer" onclick="pvGU(${i})">${esc(v)}</a>`).join('')}</div>`:''}
 <p><button class="p" onclick="pvSave();closeM();render()">Save</button> <button onclick="closeM()">Cancel</button></p>`)}
function pvGDel(i){const B=pvB();B.grp.splice(i,1);pvGR(B)}
function pvGU(i){const B=pvB(),v=PVL.unm[i];B.grp.push({n:v.slice(0,60),kw:v.toLowerCase().slice(0,100)});PVL.unm.splice(i,1);pvGR(B)}
