const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CATS={pothole:{n:"Pothole",i:"🕳️",d:"Roads Dept",c:"#8b6ee8",b:55,k:["pothole","crack","road","hole","asphalt","pit"]},
garbage:{n:"Garbage",i:"🗑️",d:"Sanitation",c:"#c084fc",b:40,k:["garbage","trash","waste","dump","litter","smell","bin"]},
light:{n:"Streetlight",i:"💡",d:"Electrical",c:"#a78bfa",b:45,k:["light","lamp","bulb","pole","wire","dark"]},
water:{n:"Water leak",i:"💧",d:"Water Works",c:"#7c9cff",b:60,k:["water","leak","pipe","burst","tap"]},
drain:{n:"Drainage",i:"🌊",d:"Drainage Cell",c:"#e879f9",b:58,k:["drain","sewer","overflow","manhole","clog","flood"]}};
const ST=["Reported","Assigned","In progress","Resolved"];
const WARDS=["Old Quarter","Riverside","Tech Park","Greenfield"];
const ward=(x,y)=>WARDS[(x<300?0:1)+(y<200?0:2)];
const lvl=s=>s>=75?"Critical":s>=50?"High":s>=30?"Medium":"Low";
const sla=s=>s>=75?"24 hours":s>=50?"3 days":"7 days";
const slaD=s=>s>=75?1:s>=50?3:7;
let seed=[["pothole",120,90,82,3,5,41,"Deep pothole near school gate"],["garbage",420,110,48,1,2,12,"Overflowing bins"],["water",250,300,71,2,1,33,"Pipe burst flooding lane"],["light",480,300,44,3,6,9,"Streetlight dead for a week"],["drain",150,260,66,1,3,21,"Clogged drain, mosquito risk"],["pothole",330,150,58,2,2,17,"Road crack widening"],["garbage",90,330,39,3,4,6,"Dump behind market"],["water",520,90,55,0,0,8,"Leaking tap at junction"],["drain",380,330,77,0,0,26,"Manhole open near hospital"],["light",200,150,35,3,5,4,"Flickering lamp"],["pothole",470,210,63,1,1,15,"Pothole near bus stop"],["garbage",300,250,52,2,3,11,"Illegal dumping"],["water",60,190,42,3,6,5,"Slow leak on main road"],["drain",540,250,49,0,0,7,"Water logging after rain"]];
let S={role:null,live:false,cat:"all",heat:true,issues:null,pin:null,img:null,res:null};
try{S.issues=JSON.parse(localStorage.getItem("cl2")||"null")}catch(e){}
if(!S.issues)S.issues=seed.map((r,i)=>({id:"CL-"+(1001+i),cat:r[0],x:r[1],y:r[2],sev:r[3],st:r[4],age:r[5],votes:r[6],desc:r[7]}));
const save=()=>{try{localStorage.setItem("cl2",JSON.stringify(S.issues.map(i=>({...i,img:undefined,after:undefined}))))}catch(e){}};
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("show"),2800)};
const countUp=(el,to,suf="")=>{const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(f)})(t0)};
const tip=$("#tip");
document.addEventListener("mousemove",e=>{tip.style.left=e.clientX+14+"px";tip.style.top=e.clientY+14+"px"});

/* ---------- MAP ---------- */
function mapHTML(list,o={}){
 let h=`<svg class="map" viewBox="0 0 600 400" id="${o.id||""}"><defs><radialGradient id="hg"><stop offset="0" stop-color="#8b6ee8" stop-opacity=".9"/><stop offset="1" stop-color="#8b6ee8" stop-opacity="0"/></radialGradient></defs>
 <path d="M0 220 C150 170 250 290 400 230 S560 190 600 210" stroke="#b79df5" stroke-opacity=".35" stroke-width="34" fill="none"/>
 <g stroke="var(--road)" stroke-width="9" fill="none" stroke-linecap="round"><path d="M0 100H600M0 330H600M130 0V400M300 0V400M470 0V400"/><path d="M0 40L600 360" stroke-width="5"/></g>
 <g fill="var(--mut)" font-size="11" opacity=".55" font-family="Sora"><text x="14" y="22">${WARDS[0]}</text><text x="500" y="22">${WARDS[1]}</text><text x="14" y="390">${WARDS[2]}</text><text x="490" y="390">${WARDS[3]}</text></g>`;
 if(S.heat&&!o.noheat)list.forEach(i=>h+=`<circle cx="${i.x}" cy="${i.y}" r="${22+i.sev*.45}" fill="url(#hg)" opacity="${i.st==3?.12:i.sev/130}" style="mix-blend-mode:multiply"/>`);
 h+=predHTML(list,o);list.forEach(i=>{const c=CATS[i.cat].c,done=i.st==3;
  h+=`<g class="pin" data-id="${i.id}" style="cursor:pointer">${i.sev>=75&&!done?`<circle cx="${i.x}" cy="${i.y}" r="6" fill="${c}"><animate attributeName="r" values="6;22;6" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0;.6" dur="2s" repeatCount="indefinite"/></circle>`:""}
  <circle cx="${i.x}" cy="${i.y}" r="${done?5:7}" fill="${done?"#9be7c4":c}" stroke="#fff" stroke-width="2.5"><animate attributeName="r" from="0" to="${done?5:7}" dur=".5s"/></circle></g>`});
 if(o.pin)h+=`<circle cx="${o.pin[0]}" cy="${o.pin[1]}" r="10" fill="none" stroke="#6a4bd4" stroke-width="3"><animate attributeName="r" values="6;14;10" dur=".6s"/></circle><circle cx="${o.pin[0]}" cy="${o.pin[1]}" r="4" fill="#6a4bd4"/>`;
 return h+"</svg>"}
function bindMap(root,list){$$(".pin",root).forEach(p=>{const i=list.find(x=>x.id==p.dataset.id);p.onmouseenter=()=>{tip.innerHTML=`<b>${CATS[i.cat].i} ${CATS[i.cat].n}</b><br>${esc(i.desc)}<br>${lvl(i.sev)} · ${ST[i.st]} · ▲${i.votes}`;tip.style.opacity=1};p.onmouseleave=()=>tip.style.opacity=0})}

/* ---------- AI TRIAGE (on-device heuristic demo) ---------- */
function imgStats(img){const c=document.createElement("canvas");c.width=c.height=40;const x=c.getContext("2d");x.drawImage(img,0,0,40,40);const d=x.getImageData(0,0,40,40).data;let dk=0,bl=0,n=1600;
 for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];if(l<70)dk++;if(d[i+2]>d[i]+25&&d[i+2]>d[i+1])bl++}return{dark:dk/n,blue:bl/n}}
function triage(text,st,pin){
 const t=text.toLowerCase();let best=null,sc=0;
 for(const k in CATS){const s=CATS[k].k.filter(w=>t.includes(w)).length;if(s>sc){sc=s;best=k}}
 let conf=sc?Math.min(97,78+sc*8):0;
 if(!best){best=st.blue>.2?"water":st.dark>.12?"pothole":"garbage";conf=64+Math.round(Math.random()*8)}
 let sev=CATS[best].b+Math.round(st.dark*30);
 const boost=["deep","huge","accident","school","hospital","overflow","dangerous","open","burst","child","flood"].filter(w=>t.includes(w));sev+=boost.length*7;
 const dup=S.issues.find(i=>i.cat==best&&i.st<3&&Math.hypot(i.x-pin[0],i.y-pin[1])<45);if(dup)sev+=5;
 sev=Math.min(98,Math.max(12,sev));
 return{cat:best,sev,conf,boost,dup,ward:ward(...pin)}}
function complaint(r,text,pin){const c=CATS[r.cat];return `To: The Executive Engineer, ${c.d}\nSubject: ${c.n} at ${r.ward} – ${lvl(r.sev)} priority (${r.sev}/100)\n\nRespected Sir/Madam,\nA citizen reports a ${c.n.toLowerCase()} near map point (${pin[0]}, ${pin[1]}) in ${r.ward}.${text?" Details: "+text.trim()+".":""} AI triage recommends resolution within ${sla(r.sev)}.\n\nKindly acknowledge and update the status.`}

/* ---------- VIEWS ---------- */
function sample(type){const c=document.createElement("canvas");c.width=400;c.height=260;const x=c.getContext("2d");
 const g=x.createLinearGradient(0,0,0,260);g.addColorStop(0,type=="leak"?"#9db4e8":"#9a95a8");g.addColorStop(1,type=="leak"?"#5c7fd0":"#6d6880");x.fillStyle=g;x.fillRect(0,0,400,260);
 if(type=="pothole"){x.fillStyle="#1d1828";x.beginPath();x.ellipse(200,150,90,40,.15,0,7);x.fill()}
 else if(type=="garbage"){for(let i=0;i<60;i++){x.fillStyle=["#d88a5a","#e8d9a8","#8cc17d","#c56a8d"][i%4];x.fillRect(80+Math.random()*240,110+Math.random()*100,10+Math.random()*24,8+Math.random()*14)}}
 else{x.fillStyle="#3f63c9";x.beginPath();x.ellipse(200,170,150,55,0,0,7);x.fill()}
 return c.toDataURL()}
const SAMPLES={pothole:"Deep pothole near the school gate, dangerous for bikes",garbage:"Garbage dump overflowing on the roadside, bad smell",leak:"Water pipe burst, leak flooding the lane"};

function vReport(){
 const a=$("#app");a.innerHTML=`<div class="view"><div class="lbl">AI for Sustainability &amp; Social Impact</div>
 <h1>See it. Snap it.<br><span>Get it fixed.</span></h1><p class="sub">Photograph a civic problem. CivicLens classifies it, scores its urgency, spots duplicates, routes it to the right department and drafts the complaint for you.</p>
 <div class="grid g2" style="margin-top:22px"><div class="card"><div class="lbl">1 · Evidence</div>
 <div class="drop" id="drop"><div id="ph">📷<br>Tap to upload a photo</div><img id="pv" hidden alt="Preview"><div class="scan"></div></div><input type="file" id="file" accept="image/*" hidden>
 <div class="chips"><span class="lbl" style="margin:6px 4px 0 0">Or try</span>${Object.keys(SAMPLES).map(k=>`<button class="chip" data-s="${k}">${k=="leak"?"💧":k=="garbage"?"🗑️":"🕳️"} ${k}</button>`).join("")}</div>
 <div class="chips"><button class="chip" id="mic">🎙️ Speak</button><select id="lang" class="chip"><option value="en-IN">English</option><option value="hi-IN">हिन्दी</option><option value="mr-IN">मराठी</option></select></div><textarea id="desc" placeholder="Describe the issue (optional)…"></textarea>
 <div class="lbl" style="margin-top:14px">2 · Tap the map to place the pin</div><div id="pmap">${mapHTML(S.issues.filter(i=>i.st<3),{pin:S.pin,noheat:1})}</div></div>
 <div class="card" id="ai"><div class="lbl">3 · AI triage</div><div id="aib" class="sub">Add a photo and drop a pin, then run the analysis.</div></div></div>
 <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="run" disabled>✦ Analyse with AI</button></div></div>`;
 const setImg=src=>{S.img=src;$("#pv").src=src;$("#pv").hidden=false;$("#ph").hidden=true;chk()};
 const chk=()=>$("#run").disabled=!(S.img&&S.pin);
 $("#drop").onclick=()=>$("#file").click();
 $("#file").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>setImg(r.result);r.readAsDataURL(f)};
 $$("[data-s]").forEach(b=>b.onclick=()=>{setImg(sample(b.dataset.s));$("#desc").value=SAMPLES[b.dataset.s]});
 const bm=()=>{const m=$("#pmap svg");m.onclick=e=>{const r=m.getBoundingClientRect();S.pin=[Math.round((e.clientX-r.left)/r.width*600),Math.round((e.clientY-r.top)/r.height*400)];$("#pmap").innerHTML=mapHTML(S.issues.filter(i=>i.st<3),{pin:S.pin,noheat:1});bm();chk()}};bm();
 if(S.img){$("#pv").src=S.img;$("#pv").hidden=false;$("#ph").hidden=true;chk()}
 $("#run").onclick=runAI;initMic()}

async function runAI(){
 const text=$("#desc").value,pin=S.pin,box=$("#aib"),wait=ms=>new Promise(r=>setTimeout(r,ms));
 $("#run").disabled=true;$("#drop").classList.add("scanning");
 const steps=["Detecting objects in photo","Classifying issue type","Scoring severity & risk","Checking nearby duplicates","Routing to department","Drafting formal complaint"];
 box.className="";box.innerHTML=steps.map(s=>`<div class="step"><i>✓</i>${s}</div>`).join("");
 const el=$$(".step",box);for(const s of el){s.classList.add("on");await wait(520);s.classList.add("done")}
 $("#drop").classList.remove("scanning");
 const im=new Image();im.src=S.img;await new Promise(r=>im.complete?r():im.onload=r);
 const r=await getTriage(text,imgStats(im),pin),c=CATS[r.cat];S.res={r,text,pin};
 const C=2*Math.PI*50;
 box.innerHTML=`<div class="row" style="justify-content:flex-start;gap:18px"><div class="ring"><svg width="110" height="110"><circle cx="55" cy="55" r="50" stroke="var(--line)"/><circle id="rc" cx="55" cy="55" r="50" stroke="url(#rg)" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#b79df5"/><stop offset="1" stop-color="#6a4bd4"/></linearGradient></defs></svg><b id="rn">0</b></div>
 <div><div style="font-size:22px;font-weight:800">${c.i} ${c.n}</div><div class="sub" style="font-size:13px">${lvl(r.sev)} priority · fix within ${sla(r.sev)}</div></div></div>
 <div style="margin:12px 0"><span class="tag">${r.conf}% confidence</span><span class="tag">🧠 ${r.src||"on-device"}</span><span class="tag">→ ${c.d}</span><span class="tag">📍 ${r.ward}</span>${r.boost.map(b=>`<span class="tag">⚠ ${esc(b)}</span>`).join("")}</div>
 ${r.dup?`<div class="card" style="padding:12px;margin-bottom:8px;font-size:13px">🔁 Likely duplicate of <b>${r.dup.id}</b> (${esc(r.dup.desc)}). Submitting will add your report as a vote and escalate it.</div>`:""}
 <details style="margin:8px 0;font-size:13px"><summary style="cursor:pointer;color:var(--p3);font-weight:600">Why this score?</summary><ul style="margin:8px 0;padding-left:18px;line-height:1.7"><li>Base risk for ${c.n.toLowerCase()}: ${c.b}</li>${r.boost.map(w=>`<li>+${r.src=="Gemini vision"?4:7} risk word “${esc(w)}”</li>`).join("")}${r.dup?"<li>+5 duplicate cluster nearby</li>":""}${r.reason?`<li>AI note: ${esc(r.reason)}</li>`:""}<li>Photo darkness nudges severity slightly</li></ul></details><pre id="cp"></pre><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="sub">Submit report</button><button class="btn ghost" id="cpy">Copy complaint</button></div>`;
 requestAnimationFrame(()=>{$("#rc").style.strokeDashoffset=C*(1-r.sev/100)});countUp($("#rn"),r.sev);
 const full=complaint(r,text,pin);let i=0;const tw=setInterval(()=>{const p=$("#cp");if(!p)return clearInterval(tw);p.textContent=full.slice(0,i+=4);if(i>full.length)clearInterval(tw)},12);
 $("#cpy").onclick=()=>{navigator.clipboard?.writeText(full).then(()=>toast("Complaint copied"),()=>toast("Select the text to copy"))};
 $("#sub").onclick=()=>{
  if(r.dup){r.dup.votes++;r.dup.sev=Math.min(98,r.dup.sev+3);toast("Merged into "+r.dup.id+" · escalated")}
  else{const id="CL-"+(1001+S.issues.length);S.issues.unshift({id,cat:r.cat,x:pin[0],y:pin[1],sev:r.sev,st:0,age:0,votes:1,desc:text||c.n,img:S.img});toast("Report "+id+" submitted to "+c.d);const{img,...pub}=S.issues[0];fetch("/api/issues",{method:"POST",headers:authHeaders(),body:JSON.stringify(pub)}).catch(()=>{})}
  trackMine(r.dup?r.dup.id:S.issues[0].id);save();addPts(r.dup?5:10);confetti();S.img=null;S.pin=null;go("dashboard")}
 $("#run").disabled=false}

function stats(){const L=S.issues,open=L.filter(i=>i.st<3),res=L.length-open.length;
 const overdue=i=>i.st<3&&i.age>slaD(i.sev);
 return{open:open.length,pct:Math.round(res/L.length*100),crit:open.filter(i=>i.sev>=75).length,avg:Math.round(L.filter(i=>i.st==3).reduce((a,i)=>a+Math.max(1,i.age*.6),0)/Math.max(1,res)*10)/10,overdue}}
function vDash(){
 const L=S.issues,s=stats(),f=S.cat=="all"?L:L.filter(i=>i.cat==S.cat);
 const open=L.filter(i=>i.st<3),C=2*Math.PI*40;let off=0;
 const tot=open.length||1,arcs=Object.keys(CATS).map(k=>{const n=open.filter(i=>i.cat==k).length,len=n/tot*C,o=off;off+=len;return{k,n,len,o}});
 const days=[6,5,4,3,2,1,0].map(d=>({d,rep:L.filter(i=>i.age==d).length,res:L.filter(i=>i.age==d&&i.st==3).length})),mx=Math.max(...days.map(x=>x.rep),1);
 const ws=WARDS.map(w=>{const a=L.filter(i=>ward(i.x,i.y)==w),r=a.filter(i=>i.st==3).length,od=a.filter(s.overdue).length;return{w,n:a.length,sc:Math.max(0,Math.min(100,Math.round(100*r/Math.max(1,a.length)-od*7+20)))}}).sort((a,b)=>b.sc-a.sc);
 $("#app").innerHTML=`<div class="view"><div class="row" style="flex-wrap:wrap;margin-top:18px"><div><div class="lbl">${S.role=="authority"?"City command centre":"Public transparency"}</div><h1 style="margin:0;font-size:clamp(28px,5vw,44px)">Live <span>impact</span> dashboard</h1></div>
 ${S.role=="authority"?`<div class="sw"><button class="tg ${S.live?"on":""}" id="live" aria-label="Live feed"></button>Simulate live feed</div>`:""}</div>
 ${slaStrip()}<div class="grid g4" style="margin:18px 0">${[["Open issues",s.open,"","needing action"],["Resolved",s.pct,"%","of all reports"],["Critical",s.crit,"","severity ≥ 75"],["Avg fix time",s.avg,"d","days to resolve"]].map(k=>`<div class="card kpi"><div class="lbl">${k[0]}</div><b data-n="${k[1]}" data-s="${k[2]}">0</b><small>${k[3]}</small></div>`).join("")}</div>
 <div class="grid g3"><div class="card"><div class="row"><div class="lbl">Heatmap · ${f.length} issues</div><div class="sw">Heat<button class="tg ${S.heat?"on":""}" id="heat" aria-label="Heat"></button>${S.role=="authority"?`&nbsp;Predict<button class="tg ${S.pred?"on":""}" id="pred" aria-label="Predict risk"></button>`:""}</div></div>
 <div class="chips"><button class="chip ${S.cat=="all"?"on":""}" data-c="all">All</button>${Object.keys(CATS).map(k=>`<button class="chip ${S.cat==k?"on":""}" data-c="${k}">${CATS[k].i} ${CATS[k].n}</button>`).join("")}</div><div id="dmap">${mapHTML(f)}</div></div>
 <div class="grid" style="align-content:start"><div class="card"><div class="lbl">Open by type</div><div class="row"><svg width="130" height="130" viewBox="0 0 100 100" style="transform:rotate(-90deg);flex:none"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" stroke-width="14"/>${arcs.map(a=>`<circle class="arc" data-l="${a.len}" cx="50" cy="50" r="40" fill="none" stroke="${CATS[a.k].c}" stroke-width="14" stroke-dasharray="0 ${C}" stroke-dashoffset="${-a.o}" style="transition:stroke-dasharray 1.2s cubic-bezier(.2,.8,.2,1)"/>`).join("")}</svg>
 <div style="font-size:12px;display:grid;gap:4px">${arcs.map(a=>`<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${CATS[a.k].c};margin-right:6px"></i>${CATS[a.k].n} · ${a.n}</span>`).join("")}</div></div></div>
 <div class="card"><div class="lbl">Last 7 days</div><svg viewBox="0 0 210 90" style="width:100%">${days.map((d,i)=>`<rect x="${i*30+4}" y="${80-d.rep/mx*70}" width="22" height="${d.rep/mx*70}" rx="6" fill="var(--p2)" opacity=".5"><animate attributeName="height" from="0" to="${d.rep/mx*70}" dur=".9s"/><animate attributeName="y" from="80" to="${80-d.rep/mx*70}" dur=".9s"/></rect><rect x="${i*30+4}" y="${80-d.res/mx*70}" width="22" height="${d.res/mx*70}" rx="6" fill="var(--p4)"/>`).join("")}</svg><div class="sw"><span class="tag">reported</span><span class="tag" style="background:var(--p4);color:#fff">resolved</span></div></div></div></div>
 ${impactHTML()}<div class="card" style="margin-top:14px"><div class="lbl">Ward accountability score</div>${ws.map((w,i)=>`<div style="margin:12px 0"><div class="row" style="font-size:13px"><span>${["🥇","🥈","🥉","▫️"][i]} ${w.w} <small style="color:var(--mut)">· ${w.n} issues</small></span><b>${w.sc}</b></div><div class="bar"><i data-w="${w.sc}"></i></div></div>`).join("")}</div></div>`;
 $$("[data-n]").forEach(e=>countUp(e,+e.dataset.n,e.dataset.s));
 requestAnimationFrame(()=>{$$(".arc").forEach(a=>a.setAttribute("stroke-dasharray",`${Math.max(0,a.dataset.l-1.5)} ${C}`));$$("[data-w]").forEach(b=>b.style.width=b.dataset.w+"%")});
 bindMap($("#dmap"),f);
 $$("[data-c]").forEach(b=>b.onclick=()=>{S.cat=b.dataset.c;vDash()});
 $("#heat").onclick=()=>{S.heat=!S.heat;vDash()};
 if($("#pred"))$("#pred").onclick=()=>{S.pred=!S.pred;vDash();if(S.pred)toast("Dashed zones = predicted next hotspots")};
 if($("#live"))$("#live").onclick=()=>{S.live=!S.live;liveTimer();vDash()}}

function ago(d){return d==0?"today":d==1?"yesterday":d+" days ago"}
function vIssues(){S.role=="authority"?vAuth():vCit()}
function bindActions(){
 $$("[data-v]",$("#app")).forEach(b=>b.onclick=()=>{const i=S.issues.find(x=>x.id==b.dataset.v);i.votes++;i.sev=Math.min(98,i.sev+1);save();addPts(1);vIssues()});
 $$("[data-sh]").forEach(b=>b.onclick=()=>{const i=S.issues.find(x=>x.id==b.dataset.sh),c=CATS[i.cat];window.open("https://wa.me/?text="+encodeURIComponent(c.n+" reported in "+ward(i.x,i.y)+" ("+lvl(i.sev)+" priority, "+i.id+"). Help get it fixed! "+location.href),"_blank")});
 $$("[data-a]").forEach(b=>b.onclick=()=>{const i=S.issues.find(x=>x.id==b.dataset.a);if(i.st==0)i.assignee=pickOfficer(i);i.st++;save();logA(i.id+" moved to "+ST[i.st]+(i.assignee?" · "+i.assignee:""));toast(i.id+" → "+ST[i.st]);vIssues()});
 $$("[data-p]").forEach(b=>b.onclick=()=>{const f=document.createElement("input");f.type="file";f.accept="image/*";f.onchange=()=>{const fr=new FileReader();fr.onload=()=>{const i=S.issues.find(x=>x.id==b.dataset.p);i.after=fr.result;i.st=3;save();logA(i.id+" resolved with photo proof");toast(i.id+" resolved with proof");vIssues()};fr.readAsDataURL(f.files[0])};f.click()});
 $$(".ba input").forEach(r=>r.oninput=()=>r.parentNode.style.setProperty("--s",r.value+"%"))}

/* CITIZEN: merged, searchable community board */
function vCit(){
 const w=S.iw||"all",so=S.so||"hot";
 const inW=i=>w=="all"||ward(i.x,i.y)==w;
 const done=S.issues.filter(i=>i.st==3&&inW(i)).slice(0,4);
 $("#app").innerHTML=`<div class="view"><div class="lbl" style="margin-top:18px">Community board</div><h1 style="margin:0 0 10px;font-size:clamp(28px,5vw,44px)">Issues <span>near you</span></h1>
 <p class="sub">Similar reports are merged into one card so nothing repeats. Back the ones that matter to you.</p>${noticeHTML()}
 <div class="row" style="flex-wrap:wrap;margin:16px 0 4px"><input class="srch" id="q" placeholder="Search issues…" value="${esc(S.q||"")}"><div class="chips" style="margin:0">${[["hot","🔥 Most backed"],["new","🆕 Newest"],["urgent","⚡ Most urgent"]].map(s=>`<button class="chip ${so==s[0]?"on":""}" data-so="${s[0]}">${s[1]}</button>`).join("")}</div></div>
 <div class="chips">${["all",...WARDS].map(x=>`<button class="chip ${w==x?"on":""}" data-w="${x}">${x=="all"?"All wards":x}</button>`).join("")}</div>
 <div class="grid g2" id="ilist"></div>
 ${done.length?`<div class="lbl" style="margin:26px 0 10px">✅ Fixed recently · drag to compare</div><div class="grid g2">${done.map(i=>`<div class="card issue"><b>${CATS[i.cat].i} ${esc(i.desc)}</b>${baHTML(i)}<small style="color:var(--mut)">${ward(i.x,i.y)} · resolved</small></div>`).join("")}</div>`:""}</div>`;
 const paint=()=>{const q=(S.q||"").toLowerCase(),G={};
  S.issues.filter(i=>i.st<3&&inW(i)&&(!q||(i.desc+CATS[i.cat].n).toLowerCase().includes(q))).forEach(i=>{(G[i.cat+"|"+ward(i.x,i.y)]=G[i.cat+"|"+ward(i.x,i.y)]||[]).push(i)});
  const gs=Object.values(G).map(a=>{a.sort((x,y)=>y.sev-x.sev);return{t:a[0],n:a.length,v:a.reduce((s,i)=>s+i.votes,0)}});
  gs.sort(so=="new"?(a,b)=>a.t.age-b.t.age:so=="urgent"?(a,b)=>b.t.sev-a.t.sev:(a,b)=>b.v-a.v);
  $("#ilist").innerHTML=gs.length?gs.map(g=>{const i=g.t,c=CATS[i.cat];return `<div class="card issue"><div class="row"><b>${c.i} ${c.n}</b><span class="tag" style="${i.sev>=75?"background:#6a4bd4;color:#fff":""}">${lvl(i.sev)}</span></div><div style="font-size:13px">${esc(i.desc)}</div>
  <div class="row" style="font-size:12px;color:var(--mut)"><span>📍 ${ward(i.x,i.y)} · ${ago(i.age)} · ${ST[i.st]}${g.n>1?` · <b>${g.n-1} similar merged</b>`:""}</span><span style="display:flex;gap:6px"><button class="mini" data-v="${i.id}">▲ ${g.v}</button><button class="mini" data-sh="${i.id}" title="Share on WhatsApp">↗</button></span></div></div>`}).join(""):`<div class="card sub">No open issues match. 🎉</div>`;
  bindActions()};
 $("#q").oninput=e=>{S.q=e.target.value;paint()};
 $$("[data-so]").forEach(b=>b.onclick=()=>{S.so=b.dataset.so;vCit()});$$("[data-w]").forEach(b=>b.onclick=()=>{S.iw=b.dataset.w;vCit()});
 paint()}

/* AUTHORITY: workload + kanban queue */
function vAuth(){
 const L=S.issues,open=L.filter(i=>i.st<3),od=i=>i.st<3&&i.age>slaD(i.sev);
 const depts=[...new Set(Object.values(CATS).map(c=>c.d))],mx=Math.max(1,...depts.map(d=>open.filter(i=>CATS[i.cat].d==d).length));
 const NX=["Assign →","Start work →","Mark resolved"];
 const col=k=>{const a=L.filter(i=>i.st==k).sort((x,y)=>y.sev-x.sev),show=k==3?a.slice(-3).reverse():a.slice(0,5);
  return `<div class="col"><div class="lbl">${ST[k]} · ${a.length}</div>${show.map(i=>{const c=CATS[i.cat];return `<div class="card issue" style="padding:14px;gap:6px"><div class="row"><b style="font-size:13px">${c.i} ${i.id}</b><span class="tag" style="${i.sev>=75?"background:#6a4bd4;color:#fff":""}">${i.sev}</span></div>
  <div style="font-size:12px">${esc(i.desc)}</div><div style="font-size:11px;color:var(--mut)">${c.d} · ${ward(i.x,i.y)}${i.assignee?" · 👷 "+i.assignee:""}${k<3?(od(i)?" · <b style='color:#c0396b'>overdue</b>":" · due in "+sla(i.sev)):""}</div>
  ${k<3?`<div style="display:flex;gap:6px;flex-wrap:wrap">${k==2?`<button class="mini" data-p="${i.id}">📸 Resolve + proof</button>`:""}<button class="mini" data-a="${i.id}">${NX[k]}</button></div>`:""}</div>`}).join("")||`<div class="sub" style="font-size:12px">Nothing here</div>`}${a.length>show.length&&k<3?`<div class="sub" style="font-size:12px">+${a.length-show.length} more in queue</div>`:""}</div>`};
 $("#app").innerHTML=`<div class="view"><div class="lbl" style="margin-top:18px">Authority workspace</div><h1 style="margin:0 0 16px;font-size:clamp(28px,5vw,44px)">Triage <span>queue</span></h1>
 <div class="grid g4">${[["Unassigned",L.filter(i=>i.st==0).length],["Overdue",open.filter(od).length],["Critical open",open.filter(i=>i.sev>=75).length],["Resolved",L.filter(i=>i.st==3).length]].map(k=>`<div class="card kpi"><div class="lbl">${k[0]}</div><b data-n="${k[1]}" data-s="">0</b></div>`).join("")}</div>
 <div class="card" style="margin:14px 0"><div class="lbl">Department workload (open tickets)</div>${depts.map(d=>{const n=open.filter(i=>CATS[i.cat].d==d).length;return `<div style="margin:9px 0"><div class="row" style="font-size:12px"><span>${d}</span><b>${n}</b></div><div class="bar"><i data-w="${Math.round(n/mx*100)}"></i></div></div>`}).join("")}</div>
 <div class="kb">${[0,1,2,3].map(col).join("")}</div></div>`;
 $$("[data-n]").forEach(e=>countUp(e,+e.dataset.n,e.dataset.s));requestAnimationFrame(()=>$$("[data-w]").forEach(b=>b.style.width=b.dataset.w+"%"));
 bindActions()}

/* ---------- ROUTER / CHROME ---------- */
const V={report:vReport,mine:vMine,issues:vCit,dashboard:vDash,queue:vAuth,control:vOps};
function go(v){location.hash=v;draw()}
function draw(){if(!S.role){gate();return}const R=ROUTES[S.role],h=location.hash.slice(1),v=R.some(r=>r[0]==h)?h:R[0][0];$$("nav [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==v));tip.style.opacity=0;V[v]();stagger();window.scrollTo({top:0,behavior:"smooth"})}
function stagger(){document.body.dataset.route=1;$$(".card,h1,.sub").forEach((c,i)=>c.style.setProperty("--i",Math.min(i,12)));clearTimeout(stagger.t);stagger.t=setTimeout(()=>{delete document.body.dataset.route},1500)}

$("#role").onclick=()=>signOut();
$("#theme").onclick=()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme=="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark";if(location.hash=="#dashboard")vDash()};
let lt;function liveTimer(){clearInterval(lt);if(!S.live)return;lt=setInterval(()=>{const k=Object.keys(CATS),c=k[Math.floor(Math.random()*k.length)],x=30+Math.round(Math.random()*540),y=30+Math.round(Math.random()*340),sev=Math.min(95,CATS[c].b+Math.round(Math.random()*35));
 S.issues.unshift({id:"CL-"+(1001+S.issues.length),cat:c,x,y,sev,st:0,age:0,votes:1,desc:LIVE[c][Math.floor(Math.random()*3)]});save();toast(CATS[c].i+" New "+CATS[c].n.toLowerCase()+" in "+ward(x,y)+" · "+lvl(sev));if(location.hash=="#dashboard")vDash()},4500)}
window.addEventListener("hashchange",draw);
document.addEventListener("click",e=>{const b=e.target.closest(".btn,.chip,.mini,nav button");if(!b)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement("span");d.className="rip";d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(d);setTimeout(()=>d.remove(),700)});
document.addEventListener("mousemove",e=>{const c=e.target.closest&&e.target.closest(".card");if(c){const r=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-r.left+"px");c.style.setProperty("--my",e.clientY-r.top+"px")}});
if(matchMedia("(pointer:fine)").matches){const g=document.createElement("div");g.id="glow";document.body.prepend(g);let gx=innerWidth/2,gy=200,tx=gx,ty=gy;document.addEventListener("mousemove",e=>{tx=e.clientX;ty=e.clientY});(function f(){gx+=(tx-gx)*.08;gy+=(ty-gy)*.08;g.style.transform=`translate3d(${gx}px,${gy}px,0)`;requestAnimationFrame(f)})()}

/* ---------- BACKEND CALL (falls back to on-device rules if /api is unavailable) ---------- */
async function getTriage(text,st,pin){
 let r;
 try{
  const im=$("#pv"),k=Math.min(1,512/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
  c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  const res=await fetch("/api/triage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,stats:st,image:c.toDataURL("image/jpeg",.7)})});
  if(!res.ok)throw new Error("api");
  r=await res.json();r.ward=ward(...pin);
  r.dup=S.issues.find(i=>i.cat==r.cat&&i.st<3&&Math.hypot(i.x-pin[0],i.y-pin[1])<45);
  if(r.dup)r.sev=Math.min(98,r.sev+5);
 }catch(e){r=triage(text,st,pin)}
 return r}



/* ================= v2 INNOVATIONS ================= */
function initMic(){const b=$("#mic"),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){b.style.display="none";$("#lang").style.display="none";return}
 b.onclick=()=>{const r=new SR();r.lang=$("#lang").value;r.interimResults=false;b.textContent="🔴 Listening…";
  r.onresult=e=>{$("#desc").value=($("#desc").value+" "+e.results[0][0].transcript).trim()};
  r.onend=()=>b.textContent="🎙️ Speak";r.onerror=()=>toast("Mic unavailable. Check browser permission.");r.start()}}
(function(){const HK={pothole:["gadda","gaddha","khadda","गड्ढा","खड्डा"],garbage:["kachra","kachara","कचरा"],light:["batti","bijli","बत्ती","दिवा"],water:["pani","paani","पानी","पाणी"],drain:["naali","nali","gutter","नाली","गटार"]};for(const k in HK)CATS[k].k.push(...HK[k])})();
var PTS=0;try{PTS=+localStorage.getItem("cl2pts")||0}catch(e){}
function LV(p){return p<20?"Newcomer":p<60?"Street Guardian":p<150?"City Champion":"Civic Hero"}
function addPts(n){PTS+=n;try{localStorage.setItem("cl2pts",PTS)}catch(e){}const b=$("#pts");b.textContent="⭐ "+PTS;
 if(n){b.animate([{transform:"scale(1.5)"},{transform:"scale(1)"}],{duration:600,easing:"cubic-bezier(.2,.8,.2,1)"});if(n>=5)setTimeout(()=>toast("+"+n+" impact points · "+LV(PTS)),1600)}}
$("#pts").onclick=()=>toast("Level: "+LV(PTS)+" · "+PTS+" points");addPts(0);
function confetti(){const c=document.createElement("canvas");c.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:60";c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
 const x=c.getContext("2d"),col=["#b79df5","#8b6ee8","#6a4bd4","#e8d9ff","#e879f9"],P=Array.from({length:130},()=>({x:innerWidth/2,y:innerHeight*.65,vx:(Math.random()-.5)*15,vy:-Math.random()*17-4,s:5+Math.random()*6,c:col[Math.floor(Math.random()*5)],r:Math.random()*6}));let t=0;
 (function f(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});if(++t<110)requestAnimationFrame(f);else c.remove()})()}
function beforeImg(t){beforeImg.m=beforeImg.m||{};return beforeImg.m[t]||(beforeImg.m[t]=sample(t))}
function afterImg(){if(!afterImg.u){const c=document.createElement("canvas");c.width=400;c.height=260;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,260);g.addColorStop(0,"#d3e0cf");g.addColorStop(1,"#8fb08a");x.fillStyle=g;x.fillRect(0,0,400,260);x.fillStyle="rgba(255,255,255,.55)";x.fillRect(0,128,400,6);afterImg.u=c.toDataURL()}return afterImg.u}
function baHTML(i){if(i.st==3){const t=i.cat=="garbage"?"garbage":(i.cat=="water"||i.cat=="drain")?"leak":"pothole";
 return `<div class="ba"><img src="${i.img||beforeImg(t)}" alt="Before"><img class="aft" src="${i.after||afterImg()}" alt="After"><input type="range" min="5" max="95" value="50" aria-label="Before and after slider"><span class="bl">Before</span><span class="bl r">After</span></div>`}
 return i.img?`<img src="${i.img}" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:14px">`:""}
function predHTML(list,o){if(!S.pred||o.noheat)return"";const cells=[];
 for(let gx=0;gx<6;gx++)for(let gy=0;gy<4;gy++){const cx=gx*100+50,cy=gy*100+50;let r=0;list.forEach(i=>{r+=i.sev*(i.age<=3?1.4:.8)*Math.exp(-((i.x-cx)**2+(i.y-cy)**2)/12800)*(i.st==3?.5:1)});cells.push({cx,cy,r})}
 return cells.sort((a,b)=>b.r-a.r).slice(0,3).map(c=>`<g><rect x="${c.cx-46}" y="${c.cy-46}" width="92" height="92" rx="18" fill="#e879f9" fill-opacity=".12" stroke="#c026d3" stroke-width="2" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" from="0" to="-22" dur="1.5s" repeatCount="indefinite"/></rect><text x="${c.cx}" y="${c.cy+4}" text-anchor="middle" font-size="11" fill="#a21caf" font-weight="700">⚠ risk ${Math.min(99,Math.round(c.r/2.2))}%</text></g>`).join("")}
function impactHTML(){const IMP={pothole:[0,0,15],garbage:[0,120,60],light:[0,0,30],water:[1500,0,2],drain:[800,0,1]},
 GREEN={pothole:"patch with recycled asphalt",garbage:"segregate at source and compost wet waste",light:"swap to solar LED streetlights",water:"fit smart leak sensors on mains",drain:"add rainwater-harvesting pits"};
 let L=0,K=0,C=0;S.issues.filter(i=>i.st==3).forEach(i=>{const m=IMP[i.cat];L+=m[0];K+=m[1];C+=m[2]});
 const oc={};S.issues.filter(i=>i.st<3).forEach(i=>oc[i.cat]=(oc[i.cat]||0)+1);const top=Object.keys(oc).sort((a,b)=>oc[b]-oc[a])[0];
 return `<div class="grid g4" style="margin-top:14px"><div class="card kpi"><div class="lbl">Water saved</div><b data-n="${L}" data-s=" L">0</b><small>est. from fixed leaks &amp; drains</small></div><div class="card kpi"><div class="lbl">Waste cleared</div><b data-n="${K}" data-s=" kg">0</b><small>est. from cleared dumps</small></div><div class="card kpi"><div class="lbl">CO₂ avoided</div><b data-n="${C}" data-s=" kg">0</b><small>est. fuel, methane &amp; energy</small></div><div class="card kpi"><div class="lbl">🌱 Green fix tip</div><div style="font-size:13px;margin-top:6px">${top?CATS[top].n+": "+GREEN[top]:"All clear"}</div></div></div>`}

var LIVE={pothole:["Fresh pothole on service road","Road surface caved in after rain","Crater near the crossing"],garbage:["Bags piled outside the market","Bin overflowing since morning","Waste burning near the lane"],light:["Lamp out on the stairway","Street dark after sunset","Exposed wire on a light pole"],water:["Tap running day and night","Mains leaking at the corner","Muddy water on the footpath"],drain:["Drain choked with plastic","Sewer smell near the school","Manhole cover missing"]};


/* ================= v4 ROLE-BASED ACCESS ================= */
var ROUTES={citizen:[["report","Report"],["mine","My reports"],["issues","Community"],["dashboard","Impact"]],authority:[["dashboard","Command"],["queue","Queue"],["control","Control"]]};
var OFFICERS={"Roads Dept":["A. Patil","R. Sharma"],"Sanitation":["S. Kulkarni","M. Khan"],"Electrical":["V. Joshi"],"Water Works":["N. Deshmukh","P. Iyer"],"Drainage Cell":["T. Bhosale"]};
function persist(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function load(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function logA(m){S.log.unshift({t:Date.now(),m});S.log=S.log.slice(0,30);persist("cl2log",S.log)}
function trackMine(id){if(!S.mine.includes(id)){S.mine.push(id);persist("cl2mine",S.mine)}}
function pickOfficer(i){const os=OFFICERS[CATS[i.cat].d],n=o=>S.issues.filter(x=>x.st<3&&x.assignee==o).length;return os.slice().sort((a,b)=>n(a)-n(b))[0]}
function noticeHTML(){return S.notice?`<div class="card" style="margin:14px 0;border-color:var(--p3)">📢 <b>City notice</b> · ${esc(S.notice.m)} <small style="color:var(--mut)">· ${new Date(S.notice.t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</small></div>`:""}
function slaStrip(){if(S.role!="authority")return"";const o=S.issues.filter(i=>i.st<3),od=o.filter(i=>i.age>slaD(i.sev)).length,un=o.filter(i=>i.st==0&&i.sev>=75).length;
 return `<div class="card" style="margin-top:14px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-color:#e879f9"><span>🚨 <b>${od} overdue</b> · ${un} critical unassigned</span><button class="mini" data-go="queue">Open queue →</button></div>`}
function liveTimerStop(){S.live=false;liveTimer()}
function buildNav(){const nav=$("nav");$$("nav [data-v]").forEach(b=>b.remove());
 (S.role?ROUTES[S.role]:[]).forEach(r=>{const b=document.createElement("button");b.dataset.v=r[0];b.textContent=r[1];b.onclick=()=>go(r[0]);nav.insertBefore(b,$("#pts"))});
 $("#pts").style.display=S.role=="citizen"?"":"none";$("#role").textContent=S.role?(S.role=="authority"?"🏛️ ":"👤 ")+((S.me&&S.me.name)||"User").split(" ")[0]+" · Sign out":"🔑 Sign in"}
function setRole(r){S.role=r;try{localStorage.setItem("cl2role",r)}catch(e){}document.body.dataset.role=r;S.pred=false;liveTimerStop();buildNav();
 const h=ROUTES[r][0][0];if(location.hash=="#"+h)draw();else location.hash=h}
function vMine(){const L=S.mine.map(id=>S.issues.find(i=>i.id==id)).filter(Boolean);
 const msg=i=>["Received. Waiting for assignment.","Assigned to "+(i.assignee||CATS[i.cat].d)+".","Work in progress. Expected within "+sla(i.sev)+".","Resolved. Thank you for helping!"][i.st];
 $("#app").innerHTML=`<div class="view"><div class="lbl" style="margin-top:18px">Your activity</div><h1 style="margin:0 0 10px;font-size:clamp(28px,5vw,44px)">My <span>reports</span></h1>${noticeHTML()}
 ${L.length?`<div class="grid g2">${L.map(i=>{const c=CATS[i.cat];return `<div class="card issue"><div class="row"><b>${c.i} ${c.n} <small style="color:var(--mut);font-weight:300">${i.id}</small></b><span class="tag">${ST[i.st]}</span></div><div style="font-size:13px">${esc(i.desc)}</div><div class="stp">${ST.map((s,k)=>`<i class="${k<=i.st?"f":""}"></i>`).join("")}</div><div style="font-size:12px;color:var(--mut)">${msg(i)}</div>${baHTML(i)}</div>`}).join("")}</div>`:`<div class="card" style="text-align:center"><p class="sub" style="margin:0 auto 14px">You haven’t reported anything yet.</p><button class="btn" id="go-r">Report an issue</button></div>`}</div>`;
 const g=$("#go-r");if(g)g.onclick=()=>go("report");bindActions()}
function vOps(){const open=S.issues.filter(i=>i.st<3),od=open.filter(i=>i.age>slaD(i.sev)),
 rows=Object.entries(OFFICERS).flatMap(([d,os])=>os.map(o=>({d,o,n:open.filter(i=>i.assignee==o).length}))),mx=Math.max(1,...rows.map(r=>r.n));
 $("#app").innerHTML=`<div class="view"><div class="lbl" style="margin-top:18px">Authority only</div><h1 style="margin:0 0 16px;font-size:clamp(28px,5vw,44px)">Control <span>room</span></h1>
 <div class="grid g2"><div class="card"><div class="lbl">Bulk actions</div><div style="display:grid;gap:10px"><button class="btn" id="esc" ${od.length?"":"disabled"}>🚨 Escalate ${od.length} overdue ticket${od.length==1?"":"s"}</button><button class="btn ghost" id="csv">⬇ Export all issues (CSV)</button><button class="btn ghost" id="rst">↺ Reset demo data</button></div></div>
 <div class="card"><div class="lbl">Broadcast to citizens</div><textarea id="nt" placeholder="e.g. Water supply paused in Riverside 2–4 PM for repairs"></textarea><button class="btn" id="bc" style="margin-top:10px">📢 Publish notice</button></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="card"><div class="lbl">Officer workload</div>${rows.map(r=>`<div style="margin:9px 0"><div class="row" style="font-size:12px"><span>${r.o} <small style="color:var(--mut)">· ${r.d}</small></span><b>${r.n}</b></div><div class="bar"><i data-w="${Math.round(r.n/mx*100)}"></i></div></div>`).join("")}</div>
 <div class="card"><div class="lbl">Audit log</div>${S.log.length?S.log.slice(0,9).map(l=>`<div style="font-size:12px;padding:6px 0;border-bottom:1px solid var(--line)"><span style="color:var(--mut)">${new Date(l.t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span> · ${esc(l.m)}</div>`).join(""):`<div class="sub" style="font-size:13px">No actions yet. Move a ticket in the queue.</div>`}</div></div></div>`;
 requestAnimationFrame(()=>$$("[data-w]").forEach(b=>b.style.width=b.dataset.w+"%"));
 $("#esc").onclick=()=>{od.forEach(i=>i.sev=Math.min(98,i.sev+10));logA("Escalated "+od.length+" overdue tickets");save();toast("Escalated "+od.length+" tickets");vOps()};
 $("#csv").onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"',t="id,category,severity,status,ward,department,assignee,age_days,votes,description\n"+S.issues.map(i=>[i.id,i.cat,i.sev,ST[i.st],ward(i.x,i.y),CATS[i.cat].d,i.assignee||"",i.age,i.votes,i.desc].map(q).join(",")).join("\n"),
  a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv"}));a.download="civiclens-issues.csv";a.click();logA("Exported CSV");toast("CSV exported")};
 $("#bc").onclick=()=>{const m=$("#nt").value.trim();if(!m)return toast("Write a notice first");S.notice={m,t:Date.now()};persist("cl2notice",S.notice);logA("Broadcast: "+m);toast("Notice published to citizens");vOps()};
 $("#rst").onclick=()=>{try{["cl2","cl2pts","cl2mine","cl2log","cl2notice"].forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()}}
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)go(g.dataset.go)});
/* init */
S.mine=load("cl2mine",["CL-1003","CL-1008"]);S.log=load("cl2log",[]);S.notice=load("cl2notice",null);
S.issues.forEach((i,n)=>{if(i.st>=1&&!i.assignee){const os=OFFICERS[CATS[i.cat].d];i.assignee=os[n%os.length]}});


/* ================= v5 REAL LOGIN ================= */
var AUTH={cfg:null,sess:null};
function authHeaders(){const h={"Content-Type":"application/json"};if(AUTH.sess&&AUTH.sess.token)h.Authorization="Bearer "+AUTH.sess.token;return h}
async function authCfg(){if(!AUTH.cfg){try{const r=await fetch("/api/config",{signal:AbortSignal.timeout(6000)});AUTH.cfg=r.ok?await r.json():{configured:false}}catch(e){AUTH.cfg={configured:false}}}return AUTH.cfg}
async function sbPost(path,body,tok){const c=await authCfg(),r=await fetch(c.url+path,{method:"POST",signal:AbortSignal.timeout(15000),headers:{apikey:c.anonKey,"Content-Type":"application/json",...(tok?{Authorization:"Bearer "+tok}:{})},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error_description||j.msg||j.message||"Request failed");return j}
async function sha(s){if(!(window.crypto&&crypto.subtle))throw new Error("Demo login needs https or localhost");const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("civiclens:"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function localUsers(){let u=load("cl2users",null);if(!u){u=[{email:"officer@city.gov",name:"City Officer",role:"authority",hash:await sha("officer@city.gov:city123")}];persist("cl2users",u)}return u}
function enter(s){AUTH.sess=s;S.me=s;persist("cl2sess",s);setRole(s.role);toast("Welcome, "+(s.name||s.email).split(" ")[0])}
function fromSb(j){const u=j.user||{},m=u.user_metadata||{};return{mode:"supabase",token:j.access_token,refresh:j.refresh_token,email:u.email,name:m.name||(u.email||"").split("@")[0],role:(u.app_metadata||{}).role==="authority"?"authority":"citizen"}}
async function signIn(email,pw){const c=await authCfg();
 if(c.configured)return enter(fromSb(await sbPost("/auth/v1/token?grant_type=password",{email,password:pw})));
 const u=(await localUsers()).find(x=>x.email==email);if(!u||u.hash!==await sha(email+":"+pw))throw new Error("Wrong email or password");
 enter({mode:"local",email:u.email,name:u.name,role:u.role})}
async function signUp(name,email,pw){const c=await authCfg();
 if(c.configured){const j=await sbPost("/auth/v1/signup",{email,password:pw,data:{name}});if(j.access_token)return enter(fromSb(j));return"confirm"}
 const us=await localUsers();if(us.some(x=>x.email==email))throw new Error("An account with this email already exists");
 us.push({email,name,role:"citizen",hash:await sha(email+":"+pw)});persist("cl2users",us);enter({mode:"local",email,name,role:"citizen"})}
function signOut(){const s=AUTH.sess;if(s&&s.mode=="supabase")authCfg().then(c=>fetch(c.url+"/auth/v1/logout",{method:"POST",headers:{apikey:c.anonKey,Authorization:"Bearer "+s.token}})).catch(()=>{});
 AUTH.sess=null;S.me=null;S.role=null;try{localStorage.removeItem("cl2sess")}catch(e){}document.body.removeAttribute("data-role");liveTimerStop();buildNav();draw()}
async function bootAuth(){const s=load("cl2sess",null);
 if(!s){buildNav();draw();return}
 $("#app").innerHTML='<div class="sub" style="text-align:center;margin-top:90px">Signing you in…</div>';
 try{
  if(s.mode=="supabase"){let r=await fetch("/api/me",{signal:AbortSignal.timeout(6000),headers:{Authorization:"Bearer "+s.token}});
   if(!r.ok&&s.refresh){const n=fromSb(await sbPost("/auth/v1/token?grant_type=refresh_token",{refresh_token:s.refresh}));r=await fetch("/api/me",{signal:AbortSignal.timeout(6000),headers:{Authorization:"Bearer "+n.token}});if(!r.ok)throw 0;return enter(n)}
   if(!r.ok)throw 0;const u=await r.json();return enter({...s,role:u.role})}
  const u=(await localUsers()).find(x=>x.email==s.email);if(!u)throw 0;enter({mode:"local",email:u.email,name:u.name,role:u.role})
 }catch(e){signOut()}}
function gate(){document.body.removeAttribute("data-role");let mode="in";
 const render=()=>{
  $("#app").innerHTML=`<div class="view authwrap"><div><div class="lbl">CivicLens</div><h1 style="margin:6px 0 10px">Fix your city,<br><span>together.</span></h1><p class="sub">Report problems by photo or voice, watch them get triaged by AI, and hold your city accountable. Authorities get their own console.</p><div class="chips" style="margin-top:16px"><span class="tag">📸 AI triage</span><span class="tag">🗺️ Live heatmap</span><span class="tag">🗣️ Hindi &amp; Marathi</span></div></div>
  <form class="card authcard" id="af" novalidate><div class="chips" style="margin:0"><button type="button" class="chip ${mode=="in"?"on":""}" data-m="in">Sign in</button><button type="button" class="chip ${mode=="up"?"on":""}" data-m="up">Create account</button></div>
  ${mode=="up"?`<label class="fl">Full name<input class="fi" id="nm" autocomplete="name"></label>`:""}
  <label class="fl">Email<input class="fi" id="em" type="email" autocomplete="email" placeholder="you@example.com"></label>
  <label class="fl">Password<span class="pw"><input class="fi" id="pw" type="password" autocomplete="${mode=="up"?"new-password":"current-password"}" placeholder="${mode=="up"?"At least 8 characters":"Your password"}"><button type="button" class="mini" id="eye" aria-label="Show password">👁</button></span></label>
  ${mode=="up"?`<div class="meter"><i id="mt"></i></div><small class="sub" id="mtx" style="font-size:11px">Use 8+ characters with a mix of letters and numbers.</small>`:""}
  <div id="amsg" role="alert" style="min-height:18px;font-size:13px"></div><button class="btn" id="sb" type="submit" style="width:100%">${mode=="up"?"Create account":"Sign in"}</button><p class="sub" id="note" style="font-size:12px;margin:4px 0 0"></p></form></div>`;
  $$("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;render()});
  $("#eye").onclick=()=>{const p=$("#pw");p.type=p.type=="password"?"text":"password"};
  if(mode=="up")$("#pw").oninput=e=>{const v=e.target.value;let s=0;if(v.length>=8)s++;if(v.length>=12)s++;if(/[a-z]/.test(v)&&/[A-Z]/.test(v))s++;if(/\d/.test(v))s++;if(/[^\w]/.test(v))s++;$("#mt").style.width=s*20+"%";$("#mtx").textContent=["Too short","Weak","Fair","Good","Strong","Excellent"][s]};
  authCfg().then(c=>{const n=$("#note");if(n)n.innerHTML=c.configured?"🔒 Secure sign-in. Authority accounts are issued by the city administrator.":"Demo mode: accounts are stored in this browser.<br>Authority demo → <b>officer@city.gov</b> / <b>city123</b>"});
  $("#af").onsubmit=async e=>{e.preventDefault();const m=$("#amsg"),b=$("#sb"),em=$("#em").value.trim().toLowerCase(),pw=$("#pw").value,nm=mode=="up"?$("#nm").value.trim():"";
   m.style.color="#c0396b";m.textContent="";
   if(mode=="up"&&nm.length<2)return m.textContent="Please enter your name.";
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return m.textContent="Enter a valid email address.";
   if(mode=="up"&&pw.length<8)return m.textContent="Password must be at least 8 characters.";
   if(!pw)return m.textContent="Enter your password.";
   b.disabled=true;b.textContent="Please wait…";
   try{if(mode=="in")await signIn(em,pw);else if(await signUp(nm,em,pw)=="confirm"){mode="in";render();const x=$("#amsg");x.style.color="var(--p4)";x.textContent="Account created. Check your email to confirm, then sign in.";return}}
   catch(err){m.textContent=err.message;b.disabled=false;b.textContent=mode=="up"?"Create account":"Sign in";$("#af").animate([{transform:"translateX(-8px)"},{transform:"translateX(8px)"},{transform:"translateX(0)"}],{duration:300})}}};
 render();stagger()}

/* start the app only after everything above has loaded */
bootAuth();
