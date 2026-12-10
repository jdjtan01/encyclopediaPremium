/* The Gallery (#/gallery, #/gallery/<room>, #/artwork/<id>): public-domain artworks hung in six rooms.
   Pictures load from Wikimedia Commons (or from data/art/ when a bundled copy is listed in GALB) and the
   service worker keeps every picture that has been seen. Key works are saved for offline on the first visit. */
(()=>{
if(typeof R=="undefined"||!window.GALLERY)return;
const V=document.getElementById("v"),G=GALLERY,RO={};GROOMS.forEach((r,i)=>RO[r[0]]={id:r[0],n:r[1],per:r[2],d:r[3],wd:r[4],wl:r[5],wa:r[6],i});
const byId={};G.forEach(w=>byId[w.id]=w);
const es=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const enc=encodeURIComponent,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const inRoom=r=>G.filter(w=>w.r==r);
const ttl=s=>{const t=s+" · Encyclopedia Premium";document.title=t;setTimeout(()=>{document.title=t},0)};
const sc=()=>{try{window.setCat&&setCat("Arts and Culture")}catch(e){}scrollTo(0,0)};
// Picture addresses: bundled copy, then a Commons thumbnail, then Commons' own redirect (copes with renamed files).
const thumb=(w,px)=>{const f=enc(w.f),ext=/\.(tiff?)$/i.test(w.f)?".jpg":"";return`https://upload.wikimedia.org/wikipedia/commons/thumb/${w.h}/${f}/${px}px-${f}${ext}`};
const viaPath=(w,px)=>`https://commons.wikimedia.org/wiki/Special:FilePath/${enc(w.f)}?width=${px}`;
const bund=w=>GALB[w.id]?"data/art/"+GALB[w.id]:null;
const srcs=(w,px)=>{const a=[],b=bund(w);if(b&&px<=500)a.push(b);a.push(thumb(w,px),viaPath(w,px));if(b&&px>500)a.push(b);return a};
const fileUrl=w=>"https://commons.wikimedia.org/wiki/File:"+enc(w.f);
const img=(w,px,cls,eager)=>{const s=srcs(w,px);return`<img class="gx-img ${cls||""}" src="${es(s[0])}" data-alt="${es(s.slice(1).join(" "))}" alt="${es(w.t+", by "+w.a)}"${eager?"":' loading="lazy"'} decoding="async">`};
document.addEventListener("error",e=>{const t=e.target;if(!(t instanceof HTMLImageElement)||!t.classList.contains("gx-img"))return;
const rest=(t.dataset.alt||"").split(" ").filter(Boolean);if(rest.length){t.dataset.alt=rest.slice(1).join(" ");t.src=rest[0]}else{t.closest(".gx-mat,.gx-zimg")?.classList.add("gx-miss");t.removeAttribute("src")}},true);
const wallVars=r=>{const o=RO[r];return`--wd:${o.wd};--wl:${o.wl};--wa:${o.wa}`};
const framed=(w,px,eager)=>`<span class="gx-frame"><span class="gx-mat" data-t="${es(w.t)}">${img(w,px,"",eager)}</span></span>`;
const lbl=w=>`<span class="gx-lbl"><i>${es(w.t)}</i><b>${es(w.a)}</b><small>${es(w.d)}</small></span>`;
const tabs=cur=>`<nav class="gx-tabs" aria-label="Gallery rooms"><a href="#/gallery"${!cur?' class="on" aria-current="page"':""}>All rooms</a>${GROOMS.map(r=>`<a href="#/gallery/${r[0]}" style="--wa:${r[6]}"${cur==r[0]?' class="on" aria-current="page"':""}><i></i>${es(r[1])}</a>`).join("")}</nav>`;

/* ---------- favorites and the explore bar ---------- */
const FK="ep-gal-fav",favs=()=>{try{return(JSON.parse(localStorage.getItem(FK)||"[]")||[]).filter(i=>byId[i])}catch(e){return[]}};
const setFavs=a=>{try{localStorage.setItem(FK,JSON.stringify(a))}catch(e){}};
const ways=cur=>{const n=favs().length;return`<nav class="gx-ways" aria-label="Ways to explore the gallery">${[["","Rooms"],["tours","Tours"],["map","Map"],["timeline","Timeline"],["compare","Compare"],["games","Games"],["favorites","Favorites"+(n?" ("+n+")":"")]].map(([k,t])=>`<a href="#/gallery${k?"/"+k:""}"${cur==k?' class="on" aria-current="page"':""}>${t}</a>`).join("")}</nav>`};
const page=(cur,title,intro,body)=>{sc();ttl(title+" · The Gallery");V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery">‹ The Gallery</a>${ways(cur)}<div class="gx-hd sm"><h2>${es(title)}</h2><p>${intro}</p></div>${body}</div>`};

/* ---------- offline pictures ---------- */
const SW=()=>"caches" in window&&navigator.serviceWorker&&navigator.serviceWorker.controller;
async function isSaved(w,px){try{for(const u of srcs(w,px))if(await caches.match(u))return true}catch(e){}return false}
async function saveOne(w,px){if(bund(w)&&px<=500){try{await fetch(bund(w));return true}catch(e){return false}}
try{const r=await fetch(thumb(w,px),{mode:"cors"});if(r.ok)return true}catch(e){}
try{await fetch(viaPath(w,px),{mode:"no-cors"});return true}catch(e){return false}}
let saving=false;
async function saveSet(list,sizes,onStep){if(saving)return;saving=true;let n=0;for(const w of list){for(const px of sizes){if(!(await isSaved(w,px)))await saveOne(w,px)}n++;onStep&&onStep(n,list.length)}saving=false}
async function countSaved(){let n=0;for(const w of G)if(await isSaved(w,500))n++;return n}
function autoSave(){if(!SW()||!navigator.onLine||(navigator.connection&&navigator.connection.saveData))return;
let done=false;try{done=localStorage.getItem("ep-gal-key")=="1"}catch(e){}if(done)return;
const run=()=>saveSet(G.filter(w=>w.k),[500]).then(()=>{try{localStorage.setItem("ep-gal-key","1")}catch(e){}updOff()});
(window.requestIdleCallback||setTimeout)(run,1500)}
async function updOff(){const box=V.querySelector(".gx-off");if(!box)return;const st=box.querySelector(".gx-ost"),b=box.querySelector("button");
const nb=G.filter(bund).length,base=nb>=G.length?`All ${G.length} pictures are built into the encyclopedia and work offline. `:"";
if(!SW()){st.textContent=base+"Larger versions for zooming load from Wikimedia Commons when you are online.";b.hidden=true;return}
let n=0;for(const w of G)if(await isSaved(w,960))n++;if(!V.contains(box))return;st.textContent=base+(n>=G.length?"The large versions for zooming are saved too.":`${n} of ${G.length} large versions for zooming are saved on this device; each one you open is saved automatically.`);b.hidden=n>=G.length&&!saving}

/* ---------- #/gallery ---------- */
const dayPick=()=>{const d=new Date(),s=new Date(d.getFullYear(),0,0),n=Math.floor((d-s)/864e5);return G[(n*7+3)%G.length]};
function home(){sc();ttl("The Gallery");const aw=dayPick(),ar=RO[aw.r];
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/cat/${enc("Arts and Culture")}">‹ Arts and Culture</a>
<section class="gx-hero" style="${GROOMS.map((r,i)=>`--c${i}:${r[6]}`).join(";")}"><div class="gx-htx"><h2>The Gallery</h2><p>${G.length} famous artworks from five thousand years and every inhabited continent, hung in six rooms. Every work here is old enough to be in the public domain. Open any picture to zoom in, read its story and find related articles.</p></div>
<div class="gx-hang" aria-hidden="true">${["monalisa","wave","pearl","jahangir"].map((id,i)=>`<a href="#/artwork/${id}" tabindex="-1" style="--i:${i}">${framed(byId[id],500,true)}</a>`).join("")}</div></section>
${ways("")}<nav class="gx-plan" aria-label="Rooms of the gallery">${GROOMS.map(r=>{const ws=inRoom(r[0]),w=ws.find(x=>x.k)||ws[0];return`<a class="gx-door" href="#/gallery/${r[0]}" style="${wallVars(r[0])};--i:${GROOMS.indexOf(r)}"><span class="gx-arch">${framed(w,500)}</span><b>${es(r[1])}</b><small>${es(r[2])}</small><small>${ws.length} works</small></a>`}).join("")}</nav>
<section class="gx-day" style="${wallVars(aw.r)}" aria-labelledby="gxday"><div class="gx-dayart"><a href="#/artwork/${aw.id}" aria-label="Open ${es(aw.t)}">${framed(aw,960)}</a></div>
<div class="gx-daytx"><p class="gx-kick" id="gxday">Artwork of the day</p><h3><a href="#/artwork/${aw.id}">${es(aw.t)}</a></h3><p class="gx-by">${es(aw.a)}, ${es(aw.d)}</p><p>${es(aw.s)}</p><a class="gx-btn" href="#/artwork/${aw.id}">Look closer</a> <a class="gx-btn alt" href="#/gallery/${aw.r}">Visit ${es(ar.n)}</a></div></section>
<section class="gx-off" aria-live="polite"><h3>Pictures offline</h3><p class="gx-ost">Checking saved pictures…</p><button type="button" class="gx-btn">Save the large versions for offline zooming</button><p class="gx-note">Saving the large versions downloads up to about 15 MB. Images come from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a>; each artwork page links to its source file.</p></section></div>`;
const b=V.querySelector(".gx-off button");b.onclick=()=>{b.disabled=true;const st=V.querySelector(".gx-ost");
saveSet(G,[960],(n,t)=>{if(V.contains(st))st.textContent=`Saving pictures: ${n} of ${t}…`}).then(()=>{b.disabled=false;updOff()})};
updOff();autoSave()}

/* ---------- #/gallery/<room> ---------- */
function room(id){const r=RO[id];sc();ttl(r.n+" · The Gallery");const ws=inRoom(id),nx=GROOMS[(r.i+1)%GROOMS.length];
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery">‹ The Gallery</a>${tabs(id)}
<section class="gx-room" style="${wallVars(id)}"><div class="gx-rh"><p class="gx-kick">${es(r.per)}</p><h2>${es(r.n)}</h2><p>${es(r.d)}</p></div>
<div class="gx-wall">${ws.map((w,i)=>`<a class="gx-piece" href="#/artwork/${w.id}" style="--d:${(i%3)*110}ms">${framed(w,500)}${lbl(w)}</a>`).join("")}</div></section>
<p class="gx-next"><a href="#/gallery/${nx[0]}">Next room: ${es(nx[1])} ›</a></p></div>`;lights()}
// Rooms "turn the lights on" picture by picture as they scroll into view.
function lights(){const ps=V.querySelectorAll(".gx-piece");if(still||!("IntersectionObserver" in window)){ps.forEach(p=>p.classList.add("lit"));return}
V.querySelector(".gx").classList.add("gx-anim");const io=new IntersectionObserver(es_=>es_.forEach(e=>{if(e.isIntersecting){e.target.classList.add("lit");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});ps.forEach(p=>io.observe(p))}

R.gallery=function(raw){const sub=String(raw||"").split("/")[1],x=String(raw||"").split("/")[0];if(RO[x])room(x);else if(x=="tours")tours();else if(x=="map")gmap();else if(x=="timeline")tline();else if(x=="favorites")favPage();else if(x=="compare")compare(sub);else if(x=="color")colorPage(sub);else if(x=="games")games(sub);else home()};

/* ---------- colors ---------- */
const PAL={},hex=c=>"#"+c.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,"0")).join(""),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function palette(w){if(PAL[w.id])return Promise.resolve(PAL[w.id]);const b=bund(w);if(!b)return Promise.resolve(null);
return new Promise(res=>{const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=48;c.height=Math.max(8,Math.round(48*im.height/im.width));const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
const d=x.getImageData(0,0,c.width,c.height).data,bk={};for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4),o=bk[k]||(bk[k]={n:0,r:0,g:0,b:0});o.n++;o.r+=d[i];o.g+=d[i+1];o.b+=d[i+2]}
const cs=Object.values(bk).map(o=>[o.r/o.n,o.g/o.n,o.b/o.n,o.n]).sort((a,b)=>b[3]-a[3]),out=[];for(const q of cs){if(out.every(o=>Math.hypot(o[0]-q[0],o[1]-q[1],o[2]-q[2])>52))out.push(q);if(out.length==6)break}
res(PAL[w.id]=out.map(hex))}catch(e){res(null)}};im.onerror=()=>res(null);im.src=b})}
const sat=h=>{const[r,g,b]=rgb(h),mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx?(mx-mn)/mx*(mx/255):0};
const SWATCH=[["Gold","#c9a227"],["Ultramarine","#2a4fa8"],["Crimson","#a3202e"],["Emerald","#2e7d4f"],["Ochre","#c07a2c"],["Sky blue","#86aed6"],["Rose","#d98c9a"],["Ivory","#ece3cf"],["Charcoal","#2b2826"]];
function colorPage(h){h=/^[0-9a-f]{6}$/i.test(h||"")?"#"+h.toLowerCase():SWATCH[0][1];const t=rgb(h),nm=(SWATCH.find(x=>x[1]==h)||[])[0];
page("color","Find art by color",`Works in the gallery that use this color, closest match first. Choose another color below, or tap a swatch on any artwork page.`,
`<div class="gx-colhd" style="--sw:${h}"><span class="gx-big"></span><div><b>${nm||h.toUpperCase()}</b><div class="gx-swrow">${SWATCH.map(x=>`<a href="#/gallery/color/${x[1].slice(1)}" style="--sw:${x[1]}" aria-label="${x[0]}"${x[1]==h?' aria-current="true"':""}></a>`).join("")}</div></div></div><div class="gx-colres"><p class="gx-mhint">Mixing colors…</p></div>`);
Promise.all(G.map(w=>palette(w).then(p=>{if(!p)return null;let best=1e9,bc=p[0];p.forEach(c=>{const v=rgb(c),dd=Math.hypot(v[0]-t[0],v[1]-t[1],v[2]-t[2]);if(dd<best){best=dd;bc=c}});return{w,best,bc,p}}))).then(rs=>{const box=V.querySelector(".gx-colres");if(!box)return;
rs=rs.filter(Boolean).sort((a,b)=>a.best-b.best).slice(0,12);box.innerHTML=`<div class="gx-tlrow">${rs.map((o,i)=>`<a class="gx-tli gx-colw" href="#/artwork/${o.w.id}" style="--wa:${o.bc};--i:${i}">${framed(o.w,500)}<span class="gx-chips">${o.p.map(c=>`<i style="background:${c}"></i>`).join("")}</span><span>${es(o.w.t)}</span><small>${es(o.w.a)}</small></a>`).join("")}</div>`})}

/* ---------- audio guide ---------- */
const canSay=()=>"speechSynthesis" in window;
function say(btn,parts,done){if(!canSay()){btn.hidden=true;return}const on=btn.getAttribute("aria-pressed")=="true";speechSynthesis.cancel();
if(on){btn.setAttribute("aria-pressed","false");btn.textContent=btn.dataset.l||"Listen";return}
const u=new SpeechSynthesisUtterance(parts.join(" "));u.lang="en-US";u.rate=.97;btn.dataset.l=btn.dataset.l||btn.textContent;
u.onend=()=>{if(!btn.isConnected)return;btn.setAttribute("aria-pressed","false");btn.textContent=btn.dataset.l;done&&done()};
speechSynthesis.speak(u);btn.setAttribute("aria-pressed","true");btn.textContent="Stop"}

/* ---------- tours ---------- */
function tours(){page("tours","Tours","Short guided walks through the gallery. Each one follows a single idea across different times and places.",
`<div class="gx-tours">${GTOURS.map(t=>`<a class="gx-tour" href="#/tour/${t[0]}" style="--wa:${t[3]}"><span class="gx-tthumbs">${t[4].slice(0,4).map(s=>framed(byId[s[0]],500)).join("")}</span><b>${es(t[1])}</b><span>${es(t[2])}</span><small>${t[4].length} stops</small></a>`).join("")}</div>`)}
R.tour=function(a){const[tid,ns]=String(a||"").split("/"),t=GTOURS.find(x=>x[0]==tid);if(!t){tours();return}
const N=t[4].length,n=Math.min(N,Math.max(1,parseInt(ns)||1)),st=t[4][n-1],w=byId[st[0]],lk=st[2]!=null&&w.sp?w.sp[st[2]]:null;sc();ttl(t[1]+" · Tours");
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery/tours">‹ All tours</a>
<section class="gx-stage gx-tstage" style="${wallVars(w.r)}"><p class="gx-tprog"><b>${es(t[1])}</b> · Stop ${n} of ${N}</p>
<a class="gx-tart" href="#/artwork/${w.id}" aria-label="Open ${es(w.t)}">${framed(w,960,true)}</a>
<div class="gx-tnote"><h2>${es(w.t)}</h2><p class="gx-by">${es(w.a)}, ${es(w.d)}</p><p class="gx-tsay">${es(st[1])}</p>${lk?`<p class="gx-tlook"><b>Look for: ${es(lk[2])}</b> ${es(lk[3])}</p>`:""}</div>
<nav class="gx-tnav" aria-label="Tour stops">${n>1?`<a class="gx-btn alt" href="#/tour/${tid}/${n-1}" data-k="prev">‹ Back</a>`:"<span></span>"}<span class="gx-dots">${t[4].map((s,i)=>`<a href="#/tour/${tid}/${i+1}" aria-label="Stop ${i+1}: ${es(byId[s[0]].t)}"${i+1==n?' aria-current="step"':""}></a>`).join("")}</span>${n==N?`<a class="gx-btn" href="#/gallery/tours">Finish tour</a>`:`<a class="gx-btn" href="#/tour/${tid}/${n+1}" data-k="next">Next stop ›</a>`}</nav></section>
<p class="gx-tmore"><button type="button" class="gx-say" aria-pressed="false">Listen</button> <button type="button" class="gx-say gx-auto" aria-pressed="false">Play the whole tour</button><br><a href="#/artwork/${w.id}">Read the full story of ${es(w.t)} ›</a></p></div>`;
if(lk){const im=V.querySelector('.gx-tart img');if(im){const pc=document.createElement('span');pc.className='gx-tpic';im.replaceWith(pc);pc.append(im);pc.insertAdjacentHTML('beforeend',`<span class="gx-tmk" style="left:${lk[0]}%;top:${lk[1]}%" aria-hidden="true"></span>`)}}
const words=[`Stop ${n}. ${w.t}, by ${w.a}.`,st[1],...(lk?[`Look for ${lk[2]}. ${lk[3]}`]:[])],next=()=>{if(n<N)location.hash="#/tour/"+tid+"/"+(n+1);else{try{sessionStorage.removeItem("gx-auto")}catch(e){}}};
const [b1,b2]=V.querySelectorAll(".gx-tmore .gx-say");if(!canSay()){b1.hidden=b2.hidden=true}
b1.onclick=()=>say(b1,words);
b2.onclick=()=>{const on=b2.getAttribute("aria-pressed")=="true";try{on?sessionStorage.removeItem("gx-auto"):sessionStorage.setItem("gx-auto",tid)}catch(e){}say(b2,words,next)};
let auto=null;try{auto=sessionStorage.getItem("gx-auto")}catch(e){}if(auto==tid&&canSay())setTimeout(()=>{if(b2.isConnected)say(b2,words,next)},350)};
addEventListener("keydown",e=>{if(!/^#\/tour\//.test(location.hash)||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||""))return;
const k=e.key=="ArrowRight"?"next":e.key=="ArrowLeft"?"prev":null,a=k&&V.querySelector(`.gx-tnav [data-k="${k}"]`);if(a){e.preventDefault();location.hash=a.getAttribute("href").slice(1)}});

/* ---------- map ---------- */
const K=182.78964407016807,proj=(la,lo)=>{const p=la*Math.PI/180,l=lo*Math.PI/180,p2=p*p,p4=p2*p2;return[500+K*l*(.8707-.131979*p2+p4*(-.013791+p4*p2*(.003971-.001529*p2))),260-K*p*(1.007226+p2*(.015085+p4*(-.044475+.028874*p2-.005916*p4)))]};
const VIEWS=[["world","World",[0,0,1000,520]],["europe","Europe",[452,61,170,88]],["asia","Asia",[588,103,320,166]],["americas","Americas",[91,63,348,181]]];
function gmap(){let mode="made",view="world";
page("map","Map of the gallery","See where each work was made, or where you can see it today. Choose a circle to list the works in that place; a number shows how many works are there.",
`<div class="gx-mapbar"><div class="gx-seg" role="group" aria-label="Show"><button type="button" data-m="made" aria-pressed="true">Where it was made</button><button type="button" data-m="now" aria-pressed="false">Where it is now</button></div>
<div class="gx-seg" role="group" aria-label="Area">${VIEWS.map(v=>`<button type="button" data-v="${v[0]}" aria-pressed="${v[0]=="world"}">${v[1]}</button>`).join("")}</div></div>
<div class="gx-map"><svg viewBox="0 0 1000 520" role="img" aria-label="World map of the gallery's artworks">${window.WMAP?`<path d="${WMAP.sphere}" class="gx-sea"/><path d="${WMAP.land}" class="gx-land"/>`:`<rect width="1000" height="520" class="gx-sea"/>`}<g class="gx-pts"></g></svg></div>
<div class="gx-mlist" aria-live="polite"><p class="gx-mhint">Choose a circle on the map.</p></div>`);
const svg=V.querySelector(".gx-map svg"),g=svg.querySelector(".gx-pts"),list=V.querySelector(".gx-mlist");let groups=[];
const draw=()=>{const vb=VIEWS.find(v=>v[0]==view)[2],k=vb[2]/1000,thr=15*k;svg.setAttribute("viewBox",vb.join(" "));groups=[];
G.forEach(w=>{const p=mode=="made"?proj(w.la,w.lo):proj(w.nl,w.no);const c=groups.find(q=>Math.hypot(q.x-p[0],q.y-p[1])<thr);if(c){c.ws.push(w);c.x=(c.x*(c.ws.length-1)+p[0])/c.ws.length;c.y=(c.y*(c.ws.length-1)+p[1])/c.ws.length}else groups.push({x:p[0],y:p[1],ws:[w]})});
groups=groups.filter(q=>q.x>=vb[0]&&q.x<=vb[0]+vb[2]&&q.y>=vb[1]&&q.y<=vb[1]+vb[3]);g.innerHTML=groups.map((q,i)=>{const n=q.ws.length,r=(5.5+2.2*Math.sqrt(n-1))*Math.max(k,.22),col=q.ws.every(w=>w.r==q.ws[0].r)?RO[q.ws[0].r].wa:"#c9a227";
return`<g class="gx-pt" data-i="${i}" tabindex="0" role="button" aria-label="${es(names(q))}: ${n} work${n>1?"s":""}"><circle cx="${q.x.toFixed(2)}" cy="${q.y.toFixed(2)}" r="${r.toFixed(2)}" fill="${col}" stroke-width="${(1.4*Math.max(k,.22)).toFixed(2)}"/>${n>1?`<text x="${q.x.toFixed(2)}" y="${q.y.toFixed(2)}" font-size="${(r*1.1).toFixed(2)}" dy=".35em" text-anchor="middle">${n}</text>`:""}</g>`}).join("");
g.querySelectorAll(".gx-pt").forEach(el=>{const go=()=>show(+el.dataset.i,el);el.onclick=go;el.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();go()}}})};
const names=q=>[...new Set(q.ws.map(w=>mode=="made"?w.p:w.mu))].join("; ");
const show=(i,el)=>{const q=groups[i];g.querySelectorAll(".gx-pt").forEach(x=>x.classList.toggle("on",x==el));
list.innerHTML=`<h3>${es(names(q))}</h3><div class="gx-mini">${q.ws.map(w=>`<a href="#/artwork/${w.id}">${framed(w,500)}<span>${es(w.t)}</span><small>${es(mode=="made"?w.mu:w.p)}</small></a>`).join("")}</div>`};
V.querySelectorAll(".gx-mapbar button").forEach(b=>b.onclick=()=>{if(b.dataset.m)mode=b.dataset.m;if(b.dataset.v)view=b.dataset.v;
V.querySelectorAll(".gx-mapbar button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.m?x.dataset.m==mode:x.dataset.v==view));list.innerHTML=`<p class="gx-mhint">Choose a circle on the map.</p>`;draw()});
draw()}

/* ---------- timeline ---------- */
const BANDS=[[-3000,-1,"Before 1 CE"],[1,999,"1 to 999 CE"],[1000,1399,"1000 to 1399"],[1400,1499,"The 1400s"],[1500,1599,"The 1500s"],[1600,1699,"The 1600s"],[1700,1799,"The 1700s"],[1800,1899,"The 1800s"],[1900,1999,"The 1900s"]];
function tline(){const ws=[...G].sort((a,b)=>a.y-b.y);
page("timeline","Timeline of the gallery","All the works in date order, from Mesopotamia about 4,500 years ago to Vienna in 1908. Colors show each work's room.",
`<ol class="gx-tl">${BANDS.map(b=>{const in_=ws.filter(w=>w.y>=b[0]&&w.y<=b[1]);if(!in_.length)return"";return`<li><h3>${b[2]}</h3><div class="gx-tlrow">${in_.map(w=>`<a class="gx-tli" href="#/artwork/${w.id}" style="--wa:${RO[w.r].wa}">${framed(w,500)}<b>${es(w.d)}</b><span>${es(w.t)}</span><small>${es(w.p)}</small></a>`).join("")}</div></li>`}).join("")}</ol>`)}

/* ---------- compare ---------- */
const PAIRS=[["wave","temeraire","Two seas, two traditions: a Japanese print and an English oil painting."],["monalisa","pearl","Two of the most famous faces in art, painted 160 years apart."],["arnolfini","meninas","Mirrors at the back of the room that show who else is there."],["adam","calling","Caravaggio's Jesus points with the same hand as Michelangelo's Adam."],["sunrise","lilies","Monet at 32 and at 66: harbor haze and his own lily pond."],["fankuan","wanderer","Huge landscapes and one small human figure, eight centuries apart."],["leyster","artemisia","Two women painters show themselves at work."],["justinian","kiss","Byzantine gold mosaics and the gold leaf they inspired in Klimt."]];
function compare(arg){let[a,b]=String(arg||"").split(",");if(!byId[a]){const p=PAIRS[0];a=p[0];b=p[1]}if(!byId[b]||b==a)b=(PAIRS.find(p=>p[0]==a||p[1]==a)||[])[a==(PAIRS.find(p=>p[0]==a||p[1]==a)||[])[0]?1:0]||(a=="wave"?"temeraire":"wave");
const opts=cur=>GROOMS.map(r=>`<optgroup label="${es(r[1])}">${inRoom(r[0]).map(w=>`<option value="${w.id}"${w.id==cur?" selected":""}>${es(w.t)}</option>`).join("")}</optgroup>`).join("");
const pane=(w,k)=>`<div class="gx-cpane" style="${wallVars(w.r)}"><label><span>${k=="a"?"Left":"Right"} work</span><select data-k="${k}">${opts(w.id)}</select></label><a href="#/artwork/${w.id}" class="gx-carea">${framed(w,960)}</a><p><b>${es(w.t)}</b><br>${es(w.a)}, ${es(w.d)}<br><small>${es(w.m)}. ${es(w.mu)}.</small></p></div>`;
page("compare","Compare two works","Put any two works side by side. Pick from the lists, or start from one of the suggested pairs below.",
`<div class="gx-cmpw">${pane(byId[a],"a")}<button type="button" class="gx-swap" aria-label="Swap the two works">⇄</button>${pane(byId[b],"b")}</div>
<h3 class="gx-h3">Suggested pairs</h3><div class="gx-pairs">${PAIRS.map(p=>`<a href="#/gallery/compare/${p[0]},${p[1]}"${p[0]==a&&p[1]==b?' aria-current="true"':""}><b>${es(byId[p[0]].t)} and ${es(byId[p[1]].t)}</b><span>${es(p[2])}</span></a>`).join("")}</div>`);
history.replaceState(null,"","#/gallery/compare/"+a+","+b);
V.querySelectorAll(".gx-cpane select").forEach(s=>s.onchange=()=>{const na=s.dataset.k=="a"?s.value:a,nb=s.dataset.k=="b"?s.value:b;location.hash="#/gallery/compare/"+na+","+nb});
V.querySelector(".gx-swap").onclick=()=>{location.hash="#/gallery/compare/"+b+","+a}}

/* ---------- games ---------- */
const GK="ep-gal-games",best=()=>{try{return JSON.parse(localStorage.getItem(GK)||"{}")||{}}catch(e){return{}}};
const GAMES=[["artist","Guess the artist","Look at the picture and choose who made it."],["century","Which century?","Guess when each work was made."],["ispy","I spy","Find a detail in a famous picture. Tap where you think it is."]];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const eraOf=y=>BANDS.find(b=>y>=b[0]&&y<=b[1])[2];
function games(mode){if(!GAMES.find(g=>g[0]==mode)){const bs=best();
page("games","Art games","Three games played with the pictures in the gallery. Every answer links to the artwork, so you can find out more.",
`<div class="gx-tours">${GAMES.map((g,i)=>`<a class="gx-tour" href="#/gallery/games/${g[0]}" style="--wa:${["#d0605a","#6f8fd8","#59ad85"][i]}"><b>${es(g[1])}</b><span>${es(g[2])}</span><small>${bs[g[0]]!=null?`Best score: ${bs[g[0]]} of ${g[0]=="ispy"?8:10}`:"Not played yet"}</small></a>`).join("")}</div>`);return}
const N=mode=="ispy"?8:10;let qs;
if(mode=="artist"){const pool=G.filter(w=>!/^(Unknown|Attributed|Builders)/.test(w.a));const artists=[...new Set(pool.map(w=>w.a))];qs=shuf(pool).slice(0,N).map(w=>({w,ans:w.a,opts:shuf([w.a,...shuf(artists.filter(a=>a!=w.a)).slice(0,3)])}))}
else if(mode=="century"){const eras=BANDS.map(b=>b[2]).filter(e=>G.some(w=>eraOf(w.y)==e));qs=shuf(G).slice(0,N).map(w=>{const e=eraOf(w.y);return{w,ans:e,opts:shuf([e,...shuf(eras.filter(x=>x!=e)).slice(0,3)])}})}
else{const sp=[];G.forEach(w=>(w.sp||[]).forEach(p=>{if(p[4])sp.push({w,p})}));const seen=new Set();qs=shuf(sp).filter(q=>!seen.has(q.w.id)&&seen.add(q.w.id)).slice(0,N)}
let i=0,score=0;const g=GAMES.find(x=>x[0]==mode);
const show=()=>{const q=qs[i];sc();ttl(g[1]+" · Art games");
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery/games">‹ Art games</a><div class="gx-game" style="${wallVars(q.w.r)}"><p class="gx-gprog"><b>${es(g[1])}</b> · Question ${i+1} of ${qs.length} · Score ${score}</p>
<h2 class="gx-gq">${mode=="artist"?"Who made this?":mode=="century"?"When was this made?":"Find "+es(q.p[4])}</h2>
<div class="gx-gart">${mode=="ispy"?`<span class="gx-frame"><span class="gx-mat"><span class="gx-pic gx-tap" role="button" tabindex="0" aria-label="Picture: tap to choose a spot">${img(q.w,960,"",true)}</span></span></span>`:framed(q.w,960,true)}</div>
${mode=="ispy"?`<p class="gx-ghint">Tap the picture where you see it.</p>`:`<div class="gx-opts">${q.opts.map(o=>`<button type="button">${es(o)}</button>`).join("")}</div>`}<div class="gx-gres" aria-live="polite"></div></div></div>`;
const res=V.querySelector(".gx-gres");
const after=(ok,msg)=>{if(ok)score++;if(!still){const gm=V.querySelector(".gx-game");if(ok){const cols=GROOMS.map(r=>r[6]);gm.insertAdjacentHTML("beforeend",`<span class="gx-conf" aria-hidden="true">${Array.from({length:26},(_,k)=>`<i style="--x:${(Math.random()*2-1)*46}vw;--y:${-20-Math.random()*40}vh;--r:${Math.random()*720-360}deg;--c:${cols[k%6]};--dl:${Math.random()*120}ms"></i>`).join("")}</span>`);setTimeout(()=>{const c=gm.querySelector(".gx-conf");c&&c.remove()},1600);const pg=V.querySelector(".gx-gprog");pg&&pg.classList.add("bump")}else{const a=V.querySelector(".gx-gart");a&&a.classList.add("shake")}}res.innerHTML=`<p class="${ok?"ok":"no"}"><b>${ok?"Correct!":"Not quite."}</b> ${msg}</p><p><a href="#/artwork/${q.w.id}">${es(q.w.t)}</a>, ${es(q.w.a)}, ${es(q.w.d)}</p><button type="button" class="gx-btn">${i+1<qs.length?"Next question":"See your score"}</button>`;
const nb=res.querySelector("button");nb.focus();nb.onclick=()=>{i++;i<qs.length?show():end()}};
if(mode=="ispy"){const t=V.querySelector(".gx-tap");const pick=(fx,fy)=>{if(t.dataset.done)return;t.dataset.done=1;const r=t.getBoundingClientRect(),dx=(fx-q.p[0])/100*r.width,dy=(fy-q.p[1])/100*r.height,ok=Math.hypot(dx,dy)<=Math.max(r.width,r.height)*.11;
t.insertAdjacentHTML("beforeend",`<i class="gx-mark you" style="left:${fx}%;top:${fy}%"></i><i class="gx-mark ans" style="left:${q.p[0]}%;top:${q.p[1]}%"></i>`);after(ok,q.p[3])};
t.onclick=e=>{const r=t.getBoundingClientRect();pick((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)};
t.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();pick(50,50)}}}
else V.querySelectorAll(".gx-opts button").forEach(b=>b.onclick=()=>{if(res.innerHTML)return;const ok=b.textContent==q.ans;V.querySelectorAll(".gx-opts button").forEach(x=>{x.disabled=true;if(x.textContent==q.ans)x.classList.add("ok");else if(x==b)x.classList.add("no")});
after(ok,mode=="artist"?`It is by ${es(q.w.a)}.`:`It was made ${es(q.w.d.toLowerCase().startsWith("about")||/^(early|late|before)/i.test(q.w.d)?q.w.d.charAt(0).toLowerCase()+q.w.d.slice(1):"in "+q.w.d)}.`)})};
const end=()=>{const bs=best();if(bs[mode]==null||score>bs[mode]){bs[mode]=score;try{localStorage.setItem(GK,JSON.stringify(bs))}catch(e){}}
page("games",g[1],`You scored ${score} out of ${qs.length}.`,`<div class="gx-empty"><p>${score==qs.length?"A perfect score!":score>=qs.length*.7?"Great eye!":"Every artwork links to its story, so you can learn more and try again."}</p><a class="gx-btn" href="#/gallery/games/${mode}" id="gxagain">Play again</a> <a class="gx-btn alt" href="#/gallery/games">All games</a></div>`);
V.querySelector("#gxagain").onclick=e=>{e.preventDefault();games(mode)}};
show()}

/* ---------- favorites ---------- */
function favPage(){const f=favs().map(i=>byId[i]);
page("favorites","Your favorites","Artworks you have saved with the heart button. They are kept in this browser on this device.",
f.length?`<section class="gx-room gx-favwall" style="--wd:#2b2723;--wl:#ebe6de;--wa:#d4a24c"><div class="gx-wall">${f.map(w=>`<div class="gx-piece"><a href="#/artwork/${w.id}">${framed(w,500)}${lbl(w)}</a><button type="button" class="gx-unfav" data-id="${w.id}" aria-label="Remove ${es(w.t)} from favorites">Remove</button></div>`).join("")}</div></section>`:
`<div class="gx-empty"><p>No favorites yet. Open any artwork and press <b>Save to favorites</b> to keep it here.</p><a class="gx-btn" href="#/gallery">Go to the rooms</a> <a class="gx-btn alt" href="#/gallery/tours">Take a tour</a></div>`);
V.querySelectorAll(".gx-unfav").forEach(b=>b.onclick=()=>{setFavs(favs().filter(i=>i!=b.dataset.id));favPage()})}

/* ---------- #/artwork/<id> ---------- */
R.artwork=function(id){const w=byId[id];if(!w){home();return}const r=RO[w.r],ws=inRoom(w.r),i=ws.indexOf(w),pv=ws[(i-1+ws.length)%ws.length],nx=ws[(i+1)%ws.length];sc();ttl(w.t);
const gt=a=>typeof get=="function"?get(a):null;const rel=w.l.map(gt).filter(Boolean);const twin=G.filter(o=>o!=w&&o.a==w.a&&!/^Unknown/.test(w.a));
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery/${w.r}">‹ ${es(r.n)}</a>
<section class="gx-stage" style="${wallVars(w.r)}"><div class="gx-sw"><span class="gx-frame"><span class="gx-mat" data-t="${es(w.t)}"><span class="gx-pic">${img(w,960,"",true)}${(w.sp||[]).map((p,i)=>`<button type="button" class="gx-spot" data-s="${i}" style="left:${p[0]}%;top:${p[1]}%;--n:${i}" aria-label="Look closer ${i+1}: ${es(p[2])}">${i+1}</button>`).join("")}</span></span></span>
<button type="button" class="gx-zbtn gx-zhint" aria-label="Zoom into ${es(w.t)}">Zoom</button></div><p class="gx-cap" aria-live="polite" hidden></p></section>
<div class="gx-info"><div class="gx-tomb"><h2>${es(w.t)}</h2><button type="button" class="gx-fav" aria-pressed="false"></button><dl><dt>Artist</dt><dd>${es(w.a)}</dd><dt>Date</dt><dd>${es(w.d)}</dd><dt>Materials</dt><dd>${es(w.m)}</dd><dt>Made in</dt><dd>${es(w.p)}</dd><dt>Where it is now</dt><dd>${es(w.mu)}</dd></dl>
<div class="gx-pal" hidden><h3>Colors in this work</h3><div class="gx-sws"></div></div><p class="gx-cred">Image: <a href="${fileUrl(w)}" target="_blank" rel="noopener">Wikimedia Commons</a>. The artwork is in the public domain.</p></div>
<div class="gx-story"><p>${es(w.s)}</p><p class="gx-tools"><button type="button" class="gx-say" aria-pressed="false">Listen</button> <a class="gx-cmp" href="#/gallery/compare/${w.id}">Compare with another work</a></p>
<aside class="gx-look" style="--wa:${r.wa}"><b>Look closer</b><p>${es(w.lk)}</p>${w.sp?`<ol class="gx-splist">${w.sp.map((p,i)=>`<li><button type="button" data-s="${i}"><b>${es(p[2])}</b> ${es(p[3])}</button></li>`).join("")}</ol><button type="button" class="gx-whole" hidden>Show the whole picture</button>`:""}</aside>
${rel.length?`<h3>Read more</h3><p class="gx-rel">${rel.map(a=>`<a href="#/art/${a.id}">${es(a.t)}</a>`).join("")}</p>`:""}
${twin.length?`<h3>Also by ${es(w.a)}</h3><div class="gx-mini">${twin.map(o=>`<a href="#/artwork/${o.id}">${framed(o,500)}<span>${es(o.t)}</span></a>`).join("")}</div>`:""}</div></div>
<nav class="gx-pn" aria-label="More in this room"><a href="#/artwork/${pv.id}">‹ ${es(pv.t)}</a><a href="#/artwork/${nx.id}">${es(nx.t)} ›</a></nav></div>`;
V.querySelector(".gx-zbtn").onclick=e=>zoom(w,e.currentTarget);
const pic=V.querySelector(".gx-pic"),cap=V.querySelector(".gx-cap"),whole=V.querySelector(".gx-whole");pic.querySelector("img").addEventListener("click",()=>{if(!pic.classList.contains("zm"))zoom(w,V.querySelector(".gx-zbtn"))});
const look=i=>{const p=w.sp[i];V.querySelectorAll("[data-s]").forEach(b=>b.classList.toggle("on",+b.dataset.s==i));pic.style.transformOrigin=p[0]+"% "+p[1]+"%";pic.classList.add("zm");cap.hidden=false;cap.innerHTML=`<b>${i+1}. ${es(p[2])}</b> ${es(p[3])}`;if(whole)whole.hidden=false;
if(innerWidth<760)V.querySelector(".gx-stage").scrollIntoView({behavior:still?"auto":"smooth",block:"start"})};
const unlook=()=>{pic.classList.remove("zm");cap.hidden=true;if(whole)whole.hidden=true;V.querySelectorAll("[data-s]").forEach(b=>b.classList.remove("on"))};
V.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const i=+b.dataset.s;b.classList.contains("on")?unlook():look(i)});if(whole)whole.onclick=unlook;
const sb=V.querySelector(".gx-say");sb.onclick=()=>say(sb,[w.t+", by "+w.a+", "+w.d.replace(/–/g," to ")+".",w.s,"Look closer. "+w.lk,...(w.sp||[]).map(p=>p[2]+". "+p[3])]);
const fb=V.querySelector(".gx-fav"),paint=()=>{const on=favs().includes(w.id);fb.setAttribute("aria-pressed",on);fb.innerHTML=on?"<i>♥</i> In your favorites":"<i>♡</i> Save to favorites"};paint();
fb.onclick=()=>{const f=favs();setFavs(f.includes(w.id)?f.filter(i=>i!=w.id):[...f,w.id]);paint();if(!still&&favs().includes(w.id)){fb.classList.remove("pop");void fb.offsetWidth;fb.classList.add("pop")}};
palette(w).then(p=>{if(!p||!V.contains(fb))return;const st=V.querySelector(".gx-stage"),vivid=[...p].sort((a,b)=>sat(b)-sat(a));st.style.setProperty("--g1",vivid[0]);st.style.setProperty("--g2",vivid[1]||vivid[0]);st.classList.add("tinted");
const pl=V.querySelector(".gx-pal");pl.querySelector(".gx-sws").innerHTML=p.map((c,i)=>`<a href="#/gallery/color/${c.slice(1)}" style="--sw:${c};--i:${i}" title="Find art with this color" aria-label="Find art with the color ${c}"></a>`).join("");pl.hidden=false})};

/* ---------- zoom viewer ---------- */
function zoom(w,from){const o=document.createElement("div");o.className="gx-zoom";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",w.t+", zoom view");
const s=srcs(w,1920);o.innerHTML=`<div class="gx-zimg"><img class="gx-img" src="${es(s[0])}" data-alt="${es([...s.slice(1),...srcs(w,960)].join(" "))}" alt="${es(w.t+", by "+w.a)}" draggable="false"></div>
<div class="gx-zbar"><span>${es(w.t)}</span><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit">Fit</button><button type="button" data-z="x" aria-label="Close">✕</button></div>`;
document.body.appendChild(o);document.documentElement.classList.add("gx-lock");
const im=o.querySelector("img"),box=o.querySelector(".gx-zimg");let k=1,x=0,y=0;
const ap=()=>{im.style.transform=`translate(${x}px,${y}px) scale(${k})`};
const at=(nk,cx,cy)=>{nk=Math.min(8,Math.max(1,nk));const b=box.getBoundingClientRect(),px=cx-b.left-b.width/2,py=cy-b.top-b.height/2;x=px-(px-x)*nk/k;y=py-(py-y)*nk/k;k=nk;if(k==1){x=0;y=0}ap()};
const mid=()=>{const b=box.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};
box.addEventListener("wheel",e=>{e.preventDefault();at(k*Math.exp(-e.deltaY*.0018),e.clientX,e.clientY)},{passive:false});
const pts=new Map();let d0=0,k0=1;
box.addEventListener("pointerdown",e=>{box.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){const[a,b]=[...pts.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);k0=k}});
box.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);
if(pts.size==1){if(k>1){x+=e.clientX-p[0];y+=e.clientY-p[1];ap()}}else if(pts.size==2){pts.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...pts.values()];at(k0*Math.hypot(a[0]-b[0],a[1]-b[1])/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);return}
pts.set(e.pointerId,[e.clientX,e.clientY])});
const up=e=>pts.delete(e.pointerId);box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
box.addEventListener("dblclick",e=>at(k>1?1:2.5,e.clientX,e.clientY));
let shut=0;const close=()=>{if(shut)return;shut=1;o.remove();document.documentElement.classList.remove("gx-lock");removeEventListener("keydown",kd);from&&from.focus()};
const kd=e=>{if(e.key=="Escape")close();else if(e.key=="+"||e.key=="=")at(k*1.4,...mid());else if(e.key=="-")at(k/1.4,...mid());
else if(e.key=="Tab"){const f=[...o.querySelectorAll("button")];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i==f.length-1){e.preventDefault();f[0].focus()}}};
addEventListener("keydown",kd);
o.querySelector(".gx-zbar").onclick=e=>{const z=e.target.dataset&&e.target.dataset.z;if(!z)return;if(z=="x")close();else if(z=="fit")at(1,...mid());else at(z=="in"?k*1.5:k/1.5,...mid())};
addEventListener("hashchange",close,{once:true});o.querySelector('[data-z="x"]').focus()}

/* ---------- links from articles and the Arts and Culture page ---------- */
const ARTY=["museums","fresco","mosaic","tapestry","ukiyoe","impress","renais","baroque","romanticism","expressionism","artnouveau","islamicart","calligraphy"];
const forArt=id=>id=="museums"?G.filter(w=>w.k).slice(0,8):G.filter(w=>w.l.includes(id));
const idNow=()=>{const m=location.hash.match(/^#\/art\/([^/?#]+)/);return m?decodeURIComponent(m[1]):null};
function strip(){const id=idNow();if(!id)return;const ws=forArt(id);if(!ws.length)return;const body=V.querySelector(".body");if(!body||body.querySelector(".gx-strip"))return;
const h=`<aside class="gx-strip"><h3><a href="#/gallery">In the Gallery</a></h3><div class="gx-mini">${ws.slice(0,8).map(w=>`<a href="#/artwork/${w.id}">${framed(w,500)}<span>${es(w.t)}</span></a>`).join("")}</div></aside>`;
const lead=body.querySelector(":scope>p.lead")||body.querySelector(":scope>p");
if(ARTY.includes(id)||ws.some(w=>w.a&&new RegExp(w.a.split(" ").pop(),"i").test(((typeof get=="function"&&get(id))||{}).t||""))){if(lead)lead.insertAdjacentHTML("afterend",h);else body.insertAdjacentHTML("afterbegin",h)}
else body.insertAdjacentHTML("beforeend",h);css()}
let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(idNow())strip()})}).observe(V,{childList:true,subtree:false});
const oc=R.cat;if(oc)R.cat=function(c){oc.apply(this,arguments);if(String(c||"").split("/")[0]!="Arts and Culture"||String(c).includes("/"))return;const op=V.querySelector(".opener");if(!op||V.querySelector(".gx-promo"))return;
const ws=["starry","wave","pearl","jahangir"].map(i=>byId[i]);
op.insertAdjacentHTML("afterend",`${css()}<a class="gx-promo" href="#/gallery"><span class="gx-ptx"><b>The Gallery</b><span>${G.length} famous artworks in six rooms, from the Standard of Ur to Klimt's Kiss.</span></span><span class="gx-pimgs">${ws.map(w=>framed(w,500)).join("")}</span></a>`)};

const os=R.saved;if(os)R.saved=function(){os.apply(this,arguments);const box=V.querySelector("#pxb");if(!box||V.querySelector(".gx-libfav"))return;css();const f=favs().map(i=>byId[i]);
box.insertAdjacentHTML("afterend",`<section class="gx-libfav"><h3><a href="#/gallery/favorites">Favorite artworks</a></h3>${f.length?`<div class="gx-mini">${f.map(w=>`<a href="#/artwork/${w.id}">${framed(w,500)}<span>${es(w.t)}</span></a>`).join("")}</div>`:`<p>Press <b>Save to favorites</b> on any artwork in <a href="#/gallery">the Gallery</a> to keep it here.</p>`}</section>`)};

// The artwork of the day on the home page is part of the Discover section (ui/explore.js).

const om=R.maze;if(om)R.maze=function(m){om.apply(this,arguments);if(m)return;const hero=V.querySelector(".qx-hero");if(!hero||V.querySelector(".gx-qpromo"))return;css();
hero.insertAdjacentHTML("afterend",`<a class="gx-promo gx-qpromo" href="#/gallery/games"><span class="gx-ptx"><b>Art games</b><span>Guess the artist, guess the century, or play I spy with famous paintings.</span></span><span class="gx-pimgs">${["wave","meninas","starry"].map(i=>framed(byId[i],500)).join("")}</span></a>`)};

/* ---------- styles ---------- */
function css(){if(!document.getElementById("gx-css"))document.head.insertAdjacentHTML("beforeend",CSS);return""}
const CSS=`<style id="gx-css">
.gx{--wt:#f3eee5;--wm:rgba(243,238,229,.72);--lab:#f2efe9;--labt:#23201c;--matc:#e6e1d8;--spot:rgba(255,232,190,.16);--fr1:#3b2f26;--fr2:#18120e}
:root[data-theme=light] .gx{--wt:#1d1a17;--wm:rgba(29,26,23,.7);--lab:#fff;--matc:#f4f1ec;--spot:rgba(255,255,255,.55)}
@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx{--wt:#1d1a17;--wm:rgba(29,26,23,.7);--lab:#fff;--matc:#f4f1ec;--spot:rgba(255,255,255,.55)}}
.gx-room,.gx-stage,.gx-day,.gx-arch{--wall:var(--wd)}:root[data-theme=light] :is(.gx-room,.gx-stage,.gx-day,.gx-arch){--wall:var(--wl)}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) :is(.gx-room,.gx-stage,.gx-day,.gx-arch){--wall:var(--wl)}}
.gx{max-width:1180px;margin:0 auto}.gx a{text-decoration:none}
.gx-bk{display:inline-block;margin:4px 0 10px;color:var(--mu);font-weight:600}.gx-bk:hover{color:var(--hd)}
.gx-hd{margin:6px 0 22px}.gx-hd h2{font:900 clamp(40px,7vw,76px)/.95 var(--disp);letter-spacing:-.02em;margin:0 0 12px;color:var(--hd)}.gx-hd p{max-width:62ch;font-size:17px;line-height:1.6;color:var(--tx2);margin:0}
.gx-kick{font-weight:700;font-size:14px;color:var(--wm);margin:0 0 4px}
.gx-plan{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;align-items:start;margin-bottom:30px}
.gx-door{display:flex;flex-direction:column;color:var(--hd)!important}.gx-door b{font:800 16px/1.2 var(--disp);margin-top:10px}.gx-door small{color:var(--mu);font-size:13px;margin-top:2px}
.gx-arch{display:grid;place-items:center;aspect-ratio:3/4;padding:18% 14% 12%;border-radius:50% 50% 8px 8px/36% 36% 8px 8px;background:radial-gradient(ellipse 70% 40% at 50% 0,var(--spot),transparent 70%),var(--wall);box-shadow:inset 0 -14px 24px -18px rgba(0,0,0,.5);transition:transform .25s}
.gx-door:hover .gx-arch,.gx-door:focus-visible .gx-arch{transform:translateY(-4px)}.gx-door:focus-visible{outline:none}.gx-door:focus-visible b{text-decoration:underline}
.gx-arch .gx-frame{max-height:100%}.gx-arch .gx-mat{padding:6px}.gx-arch img{max-height:min(150px,22vw);width:auto;max-width:100%}
.gx-frame{display:inline-block;padding:5px;background:linear-gradient(150deg,var(--fr1),var(--fr2));box-shadow:0 18px 26px -16px rgba(0,0,0,.75),inset 0 0 0 1px rgba(255,255,255,.07);max-width:100%;vertical-align:top}
.gx-mat{display:block;padding:clamp(6px,3%,16px);background:var(--matc);position:relative}.gx-mat img{display:block;max-width:100%;height:auto;background:color-mix(in srgb,var(--wa) 25%,#d8d2c8);min-height:60px}
.gx-miss{min-width:140px;min-height:110px;display:grid;place-items:center;background:linear-gradient(150deg,color-mix(in srgb,var(--wa) 55%,#fff),color-mix(in srgb,var(--wa) 80%,#000))}
.gx-miss img{display:none}.gx-miss::after{content:attr(data-t);font:italic 600 14px/1.3 system-ui,sans-serif;color:#fff;text-align:center;padding:10px;max-width:22ch}
.gx-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}.gx-tabs a{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:99px;border:1px solid var(--bd);color:var(--tx);font-weight:600;font-size:14px;background:var(--sf)}
.gx-tabs a i{width:10px;height:10px;border-radius:50%;background:var(--wa)}.gx-tabs a.on{background:var(--hd);color:var(--bg);border-color:var(--hd)}.gx-tabs a:hover:not(.on){border-color:var(--mu)}
.gx-room,.gx-stage,.gx-day{background:radial-gradient(ellipse 60% 50% at 50% 0,var(--spot),transparent 70%),var(--wall);color:var(--wt);border-radius:16px}
.gx-room{padding:clamp(22px,4vw,48px)}.gx-rh{max-width:60ch;margin-bottom:28px}.gx-room h2{font:900 clamp(32px,5vw,54px)/1 var(--disp);margin:0 0 10px;color:var(--wt)}.gx-rh p{color:var(--wm);line-height:1.6;margin:0}.gx-room .gx-kick{margin-bottom:6px}
.gx-wall{columns:3 260px;column-gap:clamp(20px,3vw,40px)}
.gx-piece{display:block;break-inside:avoid;margin:0 0 34px;padding-top:26px;position:relative;text-align:center;color:inherit!important}
.gx-piece::before{content:"";position:absolute;left:8%;right:8%;top:0;height:70%;background:radial-gradient(ellipse 50% 60% at 50% 0,var(--spot),transparent 75%);pointer-events:none}
.gx-piece .gx-frame{transition:transform .25s,box-shadow .25s}.gx-piece:hover .gx-frame,.gx-piece:focus-visible .gx-frame{transform:translateY(-3px);box-shadow:0 26px 34px -18px rgba(0,0,0,.8)}
.gx-piece:focus-visible{outline:none}.gx-piece:focus-visible .gx-lbl{outline:2px solid var(--wt);outline-offset:2px}
.gx-lbl{display:inline-block;text-align:left;margin-top:14px;padding:8px 11px;background:var(--lab);color:var(--labt);border-radius:3px;box-shadow:0 2px 6px -3px rgba(0,0,0,.4);max-width:92%}
.gx-lbl i{display:block;font-weight:700;font-size:14px;line-height:1.3}.gx-lbl b{display:block;font-weight:500;font-size:13px}.gx-lbl small{display:block;font-size:12px;opacity:.72}
.gx-next{text-align:right;margin:16px 4px 0;font-weight:700}.gx-next a{color:var(--ac)}
.gx-day{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(18px,4vw,48px);align-items:center;padding:clamp(22px,4vw,44px);margin-bottom:26px}
.gx-dayart{text-align:center}.gx-dayart img{max-height:440px;width:auto}.gx-daytx h3{font:900 clamp(26px,3.4vw,40px)/1.05 var(--disp);margin:0 0 6px}.gx-daytx h3 a{color:var(--wt)}.gx-by{color:var(--wm);margin:0 0 12px;font-weight:600}.gx-daytx p{line-height:1.6}
.gx-btn{display:inline-block;padding:10px 16px;border-radius:10px;border:0;background:var(--wt);color:var(--wall)!important;font:700 15px system-ui,sans-serif;cursor:pointer;margin:6px 6px 0 0}.gx-btn.alt{background:transparent;color:var(--wt)!important;box-shadow:inset 0 0 0 1.5px var(--wm)}
.gx-off{border:1px solid var(--bd);background:var(--sf);border-radius:16px;padding:18px 20px;margin-bottom:20px}.gx-off h3{margin:0 0 6px;font:800 19px var(--disp);color:var(--hd)}.gx-off p{margin:0 0 8px;color:var(--tx2);line-height:1.5}.gx-off .gx-btn{background:var(--hd);color:var(--bg)!important}.gx-off .gx-btn:disabled{opacity:.6;cursor:progress}.gx-note{font-size:14px;color:var(--mu)!important;margin-top:10px!important}.gx-note a{color:var(--ac)}
.gx-stage{text-align:center;padding:clamp(28px,5vw,60px) 16px}.gx-zbtn{all:unset;cursor:zoom-in;display:inline-block;position:relative;max-width:100%}.gx-zbtn:focus-visible{outline:3px solid var(--wt);outline-offset:6px}
.gx-stage img{max-height:min(68vh,720px);width:auto}.gx-zhint{position:absolute;right:14px;bottom:14px;background:rgba(0,0,0,.62);color:#fff;font:700 13px system-ui,sans-serif;padding:6px 11px;border-radius:99px}
.gx-info{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.4fr);gap:clamp(18px,4vw,44px);margin:26px 2px}
.gx-tomb h2{font:900 clamp(28px,3.6vw,42px)/1.05 var(--disp);margin:0 0 14px;color:var(--hd)}.gx-tomb dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:0}.gx-tomb dt{color:var(--mu);font-size:14px;font-weight:600}.gx-tomb dd{margin:0;color:var(--tx);overflow-wrap:anywhere;hyphens:auto}
.gx-cred{font-size:13px;color:var(--mu);margin-top:16px}.gx-cred a{color:var(--ac)}
.gx-story>p{font-size:18px;line-height:1.7;margin:0 0 18px;color:var(--tx)}.gx-look{border-left:4px solid var(--wa);background:var(--sf);border-radius:0 12px 12px 0;padding:12px 16px;margin-bottom:18px}.gx-look b{font:800 16px var(--disp);color:var(--hd)}.gx-look p{margin:4px 0 0;line-height:1.55}
.gx-story h3{font:800 18px var(--disp);margin:18px 0 8px;color:var(--hd)}.gx-rel{display:flex;flex-wrap:wrap;gap:8px}.gx-rel a{padding:7px 12px;border-radius:99px;background:var(--sf2);border:1px solid var(--bd);color:var(--tx);font-weight:600;font-size:14px}.gx-rel a:hover{border-color:var(--mu)}
.gx-mini{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x proximity}.gx-mini a{flex:0 0 auto;width:132px;scroll-snap-align:start;color:var(--tx)!important;font-size:13px;font-weight:600;line-height:1.3;text-decoration:none!important}
.gx-mini .gx-frame{display:block;padding:3px}.gx-mini .gx-mat{padding:4px;height:110px;display:grid;place-items:center;overflow:hidden}.gx-mini img{max-height:102px;width:auto;max-width:100%;min-height:0}.gx-mini span:last-child{display:block;margin-top:6px}
.gx-pn{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--bd);padding:14px 2px 6px;font-weight:700}.gx-pn a{color:var(--ac);max-width:48%}.gx-pn a:last-child{text-align:right}
.gx-strip{--wa:#8a6a3a;--matc:#efebe4;--fr1:#3b2f26;--fr2:#18120e;margin:16px 0 20px;padding:14px 16px 6px;border:1px solid var(--bd);border-radius:14px;background:var(--sf)}.gx-strip h3{margin:0 0 8px;font:800 17px var(--disp)}.gx-strip h3 a{color:var(--hd);text-decoration:none}
.gx-promo{--wall:#2e1f38;--wt:#f3eee5;--matc:#e6e1d8;--fr1:#3b2f26;--fr2:#18120e;--spot:rgba(255,232,190,.16);display:flex;align-items:center;gap:18px;justify-content:space-between;margin:18px 0 24px;padding:18px 22px;border-radius:20px;background:radial-gradient(ellipse 60% 70% at 70% 0,var(--spot),transparent 70%),var(--wall);color:var(--wt)!important;text-decoration:none!important;overflow:hidden}
:root[data-theme=light] .gx-promo{--wall:#e7dcec;--wt:#1d1a17;--spot:rgba(255,255,255,.55)}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx-promo{--wall:#e7dcec;--wt:#1d1a17;--spot:rgba(255,255,255,.55)}}
.gx-ptx b{display:block;font:900 26px var(--disp);margin-bottom:4px}.gx-ptx span{display:block;max-width:34ch;line-height:1.45;font-weight:600;opacity:.85}
.gx-pimgs{display:flex;gap:12px;align-items:flex-end}.gx-pimgs .gx-mat{padding:4px}.gx-pimgs img{height:88px;width:auto;min-height:0}.gx-promo:hover .gx-frame{transform:translateY(-3px)}.gx-pimgs .gx-frame{transition:transform .25s}
.gx-zoom{position:fixed;inset:0;z-index:200;background:rgba(8,7,6,.94);display:flex;flex-direction:column}.gx-zimg{flex:1;overflow:hidden;display:grid;place-items:center;touch-action:none;cursor:grab}.gx-zimg:active{cursor:grabbing}
.gx-zimg img{max-width:96vw;max-height:calc(100vh - 80px);transform-origin:center;user-select:none;-webkit-user-drag:none}.gx-zimg.gx-miss::after{content:"This picture is not saved for offline use yet."}
.gx-zbar{display:flex;align-items:center;gap:8px;padding:10px 14px;color:#f3eee5;background:#000}.gx-zbar span{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-zbar button{min-width:44px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:700 17px system-ui,sans-serif;cursor:pointer}.gx-zbar button:focus-visible{outline:2px solid #fff;outline-offset:2px}
html.gx-lock{overflow:hidden}
@media(max-width:980px){.gx-plan{grid-template-columns:repeat(3,1fr);row-gap:20px}}
@media(max-width:760px){.gx-day,.gx-info{grid-template-columns:minmax(0,1fr)}.gx-dayart img{max-height:340px}.gx-promo{flex-direction:column;align-items:flex-start}.gx-pimgs img{height:70px}.gx-pimgs{max-width:100%;overflow:hidden}}
@media(max-width:520px){.gx-plan{grid-template-columns:repeat(2,1fr);gap:12px}.gx-wall{columns:1}.gx-room{padding:20px 14px}.gx-lbl{max-width:100%}.gx-stage{padding:22px 10px}.gx-pimgs .gx-frame:nth-child(n+4){display:none}}
@media (prefers-reduced-motion:reduce){.gx *{transition:none!important}}
.gx-off [hidden]{display:none}

.gx-sw{position:relative;display:inline-block;max-width:100%}.gx-sw .gx-zhint{cursor:pointer;border:0;z-index:3}.gx-sw .gx-zbtn{all:unset;position:absolute;right:14px;bottom:14px;background:rgba(0,0,0,.62);color:#fff;font:700 13px system-ui,sans-serif;padding:6px 11px;border-radius:99px;cursor:zoom-in;z-index:3}.gx-sw .gx-zbtn:focus-visible{outline:2px solid #fff}
.gx-stage .gx-mat{overflow:hidden}.gx-pic{position:relative;display:block;transition:transform .45s ease}.gx-pic>img{cursor:zoom-in}.gx-pic.zm{transform:scale(2.3)}.gx-pic.zm>img{cursor:default}
.gx-spot{position:absolute;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:50%;border:2px solid #fff;background:rgba(20,16,12,.72);color:#fff;font:800 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.5);padding:0;z-index:2}
.gx-spot.on,.gx-spot:hover{background:var(--wa);color:#14110e}.gx-spot:focus-visible{outline:3px solid #fff;outline-offset:2px}.gx-pic.zm .gx-spot{transform:translate(-50%,-50%) scale(.43)}.gx-pic.zm .gx-spot:not(.on){opacity:0;pointer-events:none}
.gx-cap{max-width:62ch;margin:16px auto 0;color:var(--wt);font-size:16px;line-height:1.5}.gx-cap b{color:var(--wt)}
.gx-splist{margin:10px 0 0;padding:0;list-style:none;counter-reset:s}.gx-splist li{counter-increment:s}.gx-splist button{all:unset;display:block;cursor:pointer;padding:7px 8px 7px 36px;position:relative;border-radius:8px;line-height:1.45;color:var(--tx)}.gx-splist button::before{content:counter(s);position:absolute;left:4px;top:7px;width:22px;height:22px;border-radius:50%;background:var(--wa);color:#14110e;font:800 12px/22px system-ui,sans-serif;text-align:center}
.gx-splist button:hover,.gx-splist button.on{background:var(--sf2)}.gx-splist button:focus-visible{outline:2px solid var(--hd)}.gx-splist b{color:var(--hd)}
.gx-whole{margin-top:8px;border:0;background:none;color:var(--ac);font:700 14px system-ui,sans-serif;cursor:pointer;text-decoration:underline}
.gx-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px!important;font-size:15px!important}.gx-say{border:1.5px solid var(--bd);background:var(--sf);color:var(--tx);border-radius:99px;padding:8px 15px;font:700 14px system-ui,sans-serif;cursor:pointer}.gx-say::before{content:"▶ ";font-size:11px}.gx-say[aria-pressed=true]::before{content:"■ "}.gx-say[aria-pressed=true]{border-color:var(--hd)}
.gx-cmp{color:var(--ac);font-weight:700}.gx-tmore .gx-say{margin:0 4px 10px}
.gx-cmpw{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:start;margin-bottom:24px}
.gx-cpane{--wall:var(--wd);background:radial-gradient(ellipse 60% 50% at 50% 0,var(--spot),transparent 70%),var(--wall);color:var(--wt);border-radius:16px;padding:16px;text-align:center}:root[data-theme=light] .gx-cpane{--wall:var(--wl)}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx-cpane{--wall:var(--wl)}}
.gx-cpane label{display:flex;flex-direction:column;gap:4px;text-align:left;font-weight:700;font-size:13px;color:var(--wm);margin-bottom:14px}.gx-cpane{min-width:0}.gx-cpane select{width:100%;font:600 15px system-ui,sans-serif;padding:8px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx);max-width:100%}
.gx-carea{display:block;margin:6px 0 12px}.gx-carea img{max-height:min(52vh,520px);width:auto}.gx-cpane p{margin:0;line-height:1.5}.gx-cpane small{color:var(--wm)}
.gx-swap{align-self:center;width:44px;height:44px;border-radius:50%;border:1px solid var(--bd);background:var(--sf);color:var(--tx);font-size:20px;cursor:pointer}
.gx-h3{font:800 20px var(--disp);color:var(--hd);margin:0 0 12px}.gx-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:24px}.gx-pairs a{display:block;padding:12px 14px;border-radius:12px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)!important}.gx-pairs a[aria-current]{border-color:var(--hd)}.gx-pairs b{display:block;color:var(--hd);margin-bottom:3px}.gx-pairs span{font-size:14px;color:var(--tx2);line-height:1.45}
.gx-game{--wall:var(--wd);background:radial-gradient(ellipse 60% 50% at 50% 0,var(--spot),transparent 70%),var(--wall);color:var(--wt);border-radius:16px;padding:clamp(18px,4vw,40px);text-align:center;margin-bottom:20px}:root[data-theme=light] .gx-game{--wall:var(--wl)}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx-game{--wall:var(--wl)}}
.gx-gprog{margin:0 0 6px;color:var(--wm)}.gx-gprog b{color:var(--wt)}.gx-gq{font:900 clamp(24px,3.4vw,36px)/1.1 var(--disp);margin:0 0 16px;color:var(--wt)}.gx-gart img{max-height:min(54vh,560px);width:auto}.gx-gart .gx-mat{overflow:visible}
.gx-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;max-width:760px;margin:18px auto 0}.gx-opts button{padding:13px 14px;border-radius:12px;border:1.5px solid var(--wm);background:transparent;color:var(--wt);font:700 16px system-ui,sans-serif;cursor:pointer}.gx-opts button:hover:not(:disabled){background:rgba(127,127,127,.15)}
.gx-opts button.ok{background:#2f8f5b;border-color:#2f8f5b;color:#fff}.gx-opts button.no{background:#b4443e;border-color:#b4443e;color:#fff}.gx-ghint{color:var(--wm);margin:12px 0 0}
.gx-tap{cursor:crosshair}.gx-tap:focus-visible{outline:3px solid var(--wt)}.gx-mark{position:absolute;width:30px;height:30px;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}.gx-mark.you{border:3px dashed #fff;box-shadow:0 0 0 2px rgba(0,0,0,.5)}.gx-mark.ans{border:4px solid #3ddc84;box-shadow:0 0 0 3px rgba(0,0,0,.55),0 0 18px #3ddc84;width:44px;height:44px}
.gx-gres{max-width:62ch;margin:14px auto 0}.gx-gres p{margin:0 0 8px;line-height:1.5}.gx-gres a{color:var(--wt);font-weight:700}.gx-gres .ok b{color:#3ddc84}.gx-gres .no b{color:#ff8a80}:root[data-theme=light] .gx-gres .ok b{color:#1f7a47}:root[data-theme=light] .gx-gres .no b{color:#a3322c}
@media(max-width:760px){.gx-cmpw{grid-template-columns:1fr}.gx-swap{justify-self:center;transform:rotate(90deg)}}
.gx-homeday{--wall:var(--wd);--wt:#f3eee5;--wm:rgba(243,238,229,.72);--matc:#e6e1d8;--fr1:#3b2f26;--fr2:#18120e;--spot:rgba(255,232,190,.16);display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:center;margin:22px 0;padding:clamp(18px,3vw,30px);border-radius:20px;background:radial-gradient(ellipse 50% 70% at 20% 0,var(--spot),transparent 70%),var(--wall);color:var(--wt)}
:root[data-theme=light] .gx-homeday{--wall:var(--wl);--wt:#1d1a17;--wm:rgba(29,26,23,.7);--matc:#f4f1ec;--spot:rgba(255,255,255,.55)}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx-homeday{--wall:var(--wl);--wt:#1d1a17;--wm:rgba(29,26,23,.7);--matc:#f4f1ec;--spot:rgba(255,255,255,.55)}}
.gx-hdart img{max-height:190px;width:auto;max-width:min(280px,38vw);min-height:0}.gx-homeday h3{font:900 clamp(22px,3vw,32px)/1.1 var(--disp);margin:0 0 4px}.gx-homeday h3 a{color:var(--wt);text-decoration:none}.gx-homeday p{margin:0 0 8px;line-height:1.5}.gx-homeday .gx-by{color:var(--wm);font-weight:600}.gx-hdlink{color:var(--wt)!important;font-weight:800;text-decoration:underline}
@media(max-width:520px){.gx-homeday{grid-template-columns:1fr}.gx-hdart{text-align:center}.gx-hdart img{max-width:100%}}
.gx-ways{display:flex;flex-wrap:wrap;gap:4px;padding:4px;margin:0 0 22px;border-radius:14px;background:var(--sf);border:1px solid var(--bd);width:max-content;max-width:100%}
.gx-ways a{padding:8px 15px;border-radius:10px;font-weight:700;font-size:15px;color:var(--tx)}.gx-ways a.on{background:var(--hd);color:var(--bg)}.gx-ways a:hover:not(.on){background:var(--sf2)}
.gx-hd.sm h2{font-size:clamp(34px,5.4vw,56px)}
.gx-tlook{margin:14px 0 0;padding:10px 14px;border-radius:12px;border-left:4px solid var(--wa,#c98b4a);background:color-mix(in srgb,var(--wa,#c98b4a) 14%,transparent);line-height:1.5}.gx-tlook b{display:block;margin-bottom:2px}
.gx-tpic{position:relative;display:block;line-height:0}.gx-tpic>img{display:block}
.gx-tmk{position:absolute;width:34px;height:34px;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 3px rgba(0,0,0,.45),0 0 18px rgba(255,255,255,.6);pointer-events:none;animation:gx-tmk 1.8s ease-in-out infinite}@keyframes gx-tmk{50%{transform:translate(-50%,-50%) scale(1.25);opacity:.75}}
@media (prefers-reduced-motion:reduce){.gx-tmk{animation:none}}
.gx-tours{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px;margin-bottom:20px}
.gx-tour{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;border-radius:16px;background:var(--sf);border:1px solid var(--bd);border-top:6px solid var(--wa);color:var(--tx)!important;transition:transform .2s}
.gx-tour:hover,.gx-tour:focus-visible{transform:translateY(-3px)}.gx-tour b{font:800 21px var(--disp);color:var(--hd);margin-top:6px}.gx-tour>span{line-height:1.5;color:var(--tx2)}.gx-tour small{color:var(--mu);font-weight:700}
.gx-tthumbs{display:flex;gap:8px;align-items:flex-end;height:96px;overflow:hidden}.gx-tthumbs .gx-frame{padding:3px}.gx-tthumbs .gx-mat{padding:3px}.gx-tthumbs img{height:76px;width:auto;min-height:0;max-width:none}
.gx-tstage{display:flex;flex-direction:column;align-items:center;gap:18px}.gx-tprog{margin:0;color:var(--wm);font-weight:600}.gx-tprog b{color:var(--wt)}
.gx-tart{display:inline-block;max-width:100%}.gx-tart:focus-visible{outline:3px solid var(--wt);outline-offset:6px}.gx-tstage img{max-height:min(56vh,600px)}
.gx-tnote{max-width:62ch;text-align:center}.gx-tnote h2{font:900 clamp(26px,3.6vw,40px)/1.05 var(--disp);margin:0 0 6px;color:var(--wt)}.gx-tsay{font-size:clamp(18px,2.2vw,21px);line-height:1.55;margin:10px 0 0}
.gx-tnav{border:0!important;padding:0!important;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;max-width:720px}.gx-tnav .gx-btn{margin:0}
.gx-dots{display:flex;flex-wrap:wrap;justify-content:center;gap:2px}.gx-dots a{width:24px;height:24px;display:grid;place-items:center}.gx-dots a::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--wm);opacity:.5}.gx-dots a[aria-current]::before{opacity:1;background:var(--wt);width:12px;height:12px}
.gx-tmore{text-align:center;font-weight:700;margin:14px 0}.gx-tmore a{color:var(--ac)}
.gx-mapbar{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;margin-bottom:12px}
.gx-seg{display:inline-flex;flex-wrap:wrap;gap:3px;padding:3px;border-radius:12px;background:var(--sf);border:1px solid var(--bd)}.gx-seg button{border:0;background:none;color:var(--tx);font:700 14px system-ui,sans-serif;padding:8px 12px;border-radius:9px;cursor:pointer}.gx-seg button[aria-pressed=true]{background:var(--hd);color:var(--bg)}
.gx-map{border-radius:16px;overflow:hidden;border:1px solid var(--bd);background:var(--sf)}.gx-map svg{display:block;width:100%;height:auto}
.gx-sea{fill:color-mix(in srgb,#38bdf8 12%,var(--sf))}.gx-land{fill:color-mix(in srgb,var(--tx) 15%,var(--sf));stroke:var(--sf);stroke-width:.5}
.gx-pt{cursor:pointer;outline:none}.gx-pt circle{stroke:var(--bg);transition:opacity .2s}.gx-pt text{fill:#14110e;font-weight:800;font-family:system-ui,sans-serif;pointer-events:none}
.gx-pt:hover circle,.gx-pt.on circle,.gx-pt:focus-visible circle{stroke:var(--hd)}
.gx-mlist{margin:14px 2px 20px;min-height:60px}.gx-mlist h3{font:800 19px var(--disp);margin:0 0 10px;color:var(--hd)}.gx-mhint{color:var(--mu)}.gx-mini small{display:block;color:var(--mu);font-weight:500;font-size:12px;margin-top:2px}
.gx-tl{list-style:none;margin:0 0 20px;padding:0 0 0 22px;border-left:3px solid var(--bd)}.gx-tl li{position:relative;margin-bottom:26px}
.gx-tl h3{font:800 20px var(--disp);color:var(--hd);margin:0 0 12px}.gx-tl h3::before{content:"";position:absolute;left:-32px;top:5px;width:14px;height:14px;border-radius:50%;background:var(--hd);border:3px solid var(--bg)}
.gx-tlrow{display:flex;flex-wrap:wrap;gap:16px}.gx-tli{width:150px;color:var(--tx)!important;font-size:13px;line-height:1.3}.gx-tli .gx-frame{display:block;padding:3px;border-bottom:4px solid var(--wa)}
.gx-tli .gx-mat{padding:4px;height:112px;display:grid;place-items:center;overflow:hidden}.gx-tli img{max-height:104px;width:auto;max-width:100%;min-height:0}
.gx-tli b{display:block;margin-top:7px;color:var(--hd);font-size:13px}.gx-tli span{display:block;font-weight:600}.gx-tli small{display:block;color:var(--mu)}
.gx-fav{display:inline-flex;align-items:center;gap:7px;margin:0 0 16px;padding:9px 15px;border-radius:99px;border:1.5px solid var(--bd);background:var(--sf);color:var(--tx);font:700 15px system-ui,sans-serif;cursor:pointer}
.gx-fav i{font-style:normal;font-size:18px;line-height:1}.gx-fav[aria-pressed=true]{border-color:#e0567a;color:var(--hd)}.gx-fav[aria-pressed=true] i{color:#e0567a}
.gx-favwall .gx-piece>a{display:block;color:inherit}.gx-unfav{margin-top:8px;border:0;background:none;color:var(--wm);font:600 13px system-ui,sans-serif;text-decoration:underline;cursor:pointer}
.gx-empty{padding:26px;border-radius:16px;border:1px dashed var(--bd);background:var(--sf);margin-bottom:20px}.gx-empty p{margin:0 0 10px;font-size:17px}.gx-empty .gx-btn{background:var(--hd);color:var(--bg)!important}.gx-empty .gx-btn.alt{background:none;color:var(--hd)!important;box-shadow:inset 0 0 0 1.5px var(--bd)}
.gx-libfav{--matc:#efebe4;--fr1:#3b2f26;--fr2:#18120e;margin:22px 0;padding:16px 18px 8px;border:1px solid var(--bd);border-radius:16px;background:var(--sf)}.gx-libfav h3{margin:0 0 10px;font:800 18px var(--disp)}.gx-libfav h3 a{color:var(--hd);text-decoration:none}.gx-libfav p a{color:var(--ac)}
@media(max-width:520px){.gx-tli{width:calc(50% - 8px)}.gx-ways a{padding:8px 11px;font-size:14px}.gx-tnav{flex-wrap:wrap;justify-content:center}.gx-dots{order:3;width:100%}}
/* look and feel: color and motion */
.gx-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:24px;align-items:center;padding:clamp(24px,4vw,48px);border-radius:24px;margin:4px 0 22px;background:#16120f;color:#f6f0e6}
.gx-hero::before{content:"";position:absolute;inset:-30%;z-index:-1;background:radial-gradient(30% 35% at 15% 25%,var(--c0),transparent 70%),radial-gradient(28% 32% at 45% 85%,var(--c1),transparent 70%),radial-gradient(30% 36% at 80% 20%,var(--c2),transparent 70%),radial-gradient(26% 30% at 90% 80%,var(--c3),transparent 70%),radial-gradient(28% 30% at 55% 30%,var(--c4),transparent 70%),radial-gradient(30% 34% at 25% 70%,var(--c5),transparent 70%);opacity:.55;filter:blur(30px) saturate(1.2);animation:gx-drift 26s ease-in-out infinite alternate}
.gx-hero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(18,14,11,.82) 0%,rgba(18,14,11,.45) 55%,rgba(18,14,11,.15))}
:root[data-theme=light] .gx-hero{background:#fbf6ee;color:#1d1a17}:root[data-theme=light] .gx-hero::before{opacity:.42}:root[data-theme=light] .gx-hero::after{background:linear-gradient(90deg,rgba(251,246,238,.9),rgba(251,246,238,.5) 55%,rgba(251,246,238,.1))}
@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .gx-hero{background:#fbf6ee;color:#1d1a17}:root:not([data-theme=dark]) .gx-hero::before{opacity:.42}:root:not([data-theme=dark]) .gx-hero::after{background:linear-gradient(90deg,rgba(251,246,238,.9),rgba(251,246,238,.5) 55%,rgba(251,246,238,.1))}}
@keyframes gx-drift{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(4%,-3%) rotate(8deg)}100%{transform:translate(-4%,3%) rotate(-6deg)}}
.gx-htx h2{font:900 clamp(44px,7.4vw,84px)/.92 var(--disp);letter-spacing:-.025em;margin:0 0 14px;color:inherit;background:linear-gradient(100deg,currentColor 40%,var(--c2) 60%,var(--c4) 75%,currentColor 90%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:gx-sheen 7s ease-in-out 1s both}
@keyframes gx-sheen{from{background-position:100% 0}to{background-position:0 0}}
.gx-htx p{font-size:17px;line-height:1.6;max-width:52ch;margin:0;opacity:.88}
.gx-hang{display:flex;justify-content:center;min-width:0;align-items:flex-start;gap:clamp(8px,1.4vw,18px);min-height:250px;padding-top:30px}
.gx-hang a{position:relative;display:block;flex:0 0 auto;transform-origin:50% -30px;animation:gx-swing 1.4s cubic-bezier(.3,1.5,.5,1) calc(.25s + var(--i)*.13s) both}
.gx-hang a::before{content:"";position:absolute;left:50%;top:-30px;width:46%;height:30px;transform:translateX(-50%);background:linear-gradient(to bottom right,transparent 49%,rgba(200,190,170,.5) 50%,transparent 52%),linear-gradient(to bottom left,transparent 49%,rgba(200,190,170,.5) 50%,transparent 52%);background-size:50% 100%;background-repeat:no-repeat;background-position:left,right}
.gx-hang a:nth-child(odd){margin-top:22px}.gx-hang .gx-mat{padding:5px}.gx-hang img{height:clamp(80px,8vw,124px);width:auto;max-width:none;min-height:0}
.gx-hang a:hover .gx-frame{transform:translateY(-4px) rotate(-1.5deg)}.gx-hang .gx-frame{transition:transform .3s}
@keyframes gx-swing{0%{opacity:0;transform:translateY(-40px) rotate(-14deg)}55%{opacity:1;transform:translateY(0) rotate(5deg)}78%{transform:rotate(-2deg)}100%{opacity:1;transform:none}}
.gx-ways a.on{background:linear-gradient(110deg,#c98b4a,#d0605a 35%,#a77fd0 70%,#4fb1b4);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.gx-door{animation:gx-rise .8s cubic-bezier(.2,.8,.2,1) calc(.15s + var(--i,0)*.08s) both}@keyframes gx-rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
.gx-arch{position:relative;transition:transform .3s,box-shadow .3s}.gx-arch::after{content:"";position:absolute;left:18%;right:18%;bottom:0;height:4px;border-radius:4px 4px 0 0;background:var(--wa);transition:left .3s,right .3s}
.gx-door:hover .gx-arch,.gx-door:focus-visible .gx-arch{box-shadow:0 0 0 2px var(--wa),0 22px 44px -16px var(--wa),inset 0 -14px 24px -18px rgba(0,0,0,.5)}.gx-door:hover .gx-arch::after{left:0;right:0}.gx-door:hover .gx-frame{transform:scale(1.06)}.gx-arch .gx-frame{transition:transform .35s}
.gx-door b{position:relative}.gx-door b::after{content:"";display:block;width:26px;height:3px;border-radius:3px;background:var(--wa);margin-top:5px;transition:width .3s}.gx-door:hover b::after{width:60px}
.gx-tabs a.on{background:var(--wa);border-color:var(--wa);color:#14110e}.gx-tabs a.on i{background:#14110e}
.gx-room{position:relative;overflow:hidden}.gx-room::before{content:"";position:absolute;left:0;right:0;top:clamp(14px,2vw,22px);height:3px;background:linear-gradient(90deg,transparent,var(--wa) 15%,var(--wa) 85%,transparent);opacity:.75}
.gx-room::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46px;background:linear-gradient(to top,rgba(0,0,0,.22),transparent);pointer-events:none}
.gx-rh h2{position:relative;padding-bottom:12px}.gx-rh h2::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:84px;border-radius:4px;background:var(--wa);animation:gx-bar .9s cubic-bezier(.2,.8,.2,1) .2s both}@keyframes gx-bar{from{width:0}}
.gx-anim .gx-piece{opacity:0;transform:translateY(18px)}.gx-anim .gx-piece.lit{opacity:1;transform:none;transition:opacity .7s ease var(--d,0ms),transform .7s cubic-bezier(.2,.8,.2,1) var(--d,0ms)}
.gx-anim .gx-piece::before{opacity:0}.gx-anim .gx-piece.lit::before{opacity:1;transition:opacity 1.2s ease calc(var(--d,0ms) + .35s)}
.gx-piece:hover .gx-lbl{box-shadow:0 0 0 2px var(--wa),0 6px 14px -6px rgba(0,0,0,.5)}.gx-lbl{transition:box-shadow .25s}
.gx-stage{position:relative;isolation:isolate}.gx-stage::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:radial-gradient(55% 60% at 22% 18%,color-mix(in srgb,var(--g1,transparent) 55%,transparent),transparent 72%),radial-gradient(50% 55% at 82% 88%,color-mix(in srgb,var(--g2,transparent) 45%,transparent),transparent 72%);opacity:0;transition:opacity 1.4s ease}.gx-stage.tinted::before{opacity:1}
.gx-stage .gx-sw,.gx-tart{animation:gx-in .8s cubic-bezier(.2,.8,.2,1) both}@keyframes gx-in{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
.gx-pal h3{font:800 15px var(--disp);color:var(--hd);margin:18px 0 8px}.gx-sws{display:flex;gap:8px;flex-wrap:wrap}.gx-sws a{width:38px;height:38px;border-radius:10px;background:var(--sw);box-shadow:inset 0 0 0 1px rgba(127,127,127,.35);animation:gx-pop .5s cubic-bezier(.3,1.6,.5,1) calc(var(--i)*70ms) backwards;transition:transform .2s}.gx-sws a:hover,.gx-sws a:focus-visible{transform:translateY(-3px) scale(1.08)}
@keyframes gx-pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
.gx-fav.pop i{animation:gx-heart .6s cubic-bezier(.3,1.8,.5,1)}@keyframes gx-heart{0%{transform:scale(1)}40%{transform:scale(1.7)}100%{transform:scale(1)}}
.gx-colhd{display:flex;gap:18px;align-items:center;margin-bottom:22px;padding:16px;border-radius:18px;background:linear-gradient(120deg,color-mix(in srgb,var(--sw) 35%,var(--sf)),var(--sf));border:1px solid var(--bd)}.gx-big{flex:0 0 auto;width:84px;height:84px;border-radius:18px;background:var(--sw);box-shadow:0 10px 24px -10px var(--sw)}
.gx-colhd b{display:block;font:800 22px var(--disp);color:var(--hd);margin-bottom:8px}.gx-swrow{display:flex;flex-wrap:wrap;gap:7px}.gx-swrow a{width:30px;height:30px;border-radius:50%;background:var(--sw);box-shadow:inset 0 0 0 1px rgba(127,127,127,.4);transition:transform .2s}.gx-swrow a:hover{transform:scale(1.15)}.gx-swrow a[aria-current]{outline:3px solid var(--hd);outline-offset:2px}
.gx-colw{animation:gx-rise .6s cubic-bezier(.2,.8,.2,1) calc(var(--i)*50ms) both}.gx-tli .gx-chips{display:flex;margin-top:6px;height:10px;border-radius:5px;overflow:hidden}.gx-chips i{flex:1}
.gx-tour{background:linear-gradient(165deg,color-mix(in srgb,var(--wa) 24%,var(--sf)),var(--sf) 62%);border-color:color-mix(in srgb,var(--wa) 40%,var(--bd))}.gx-tour:hover,.gx-tour:focus-visible{box-shadow:0 18px 36px -18px var(--wa)}
.gx-tthumbs .gx-frame{transition:transform .35s cubic-bezier(.2,.8,.2,1)}.gx-tour:hover .gx-tthumbs .gx-frame:nth-child(1){transform:rotate(-7deg) translateY(4px)}.gx-tour:hover .gx-tthumbs .gx-frame:nth-child(2){transform:rotate(-2deg) translateY(-6px)}.gx-tour:hover .gx-tthumbs .gx-frame:nth-child(3){transform:rotate(3deg) translateY(-4px)}.gx-tour:hover .gx-tthumbs .gx-frame:nth-child(4){transform:rotate(8deg) translateY(3px)}
.gx-day{position:relative;overflow:hidden}.gx-dayart .gx-frame{position:relative;overflow:hidden}.gx-dayart .gx-frame::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);transform:translateX(-120%);animation:gx-glint 1.8s ease 1.2s both;pointer-events:none}@keyframes gx-glint{to{transform:translateX(120%)}}
.gx-btn{transition:transform .2s,box-shadow .2s}.gx-btn:hover{transform:translateY(-2px);box-shadow:0 8px 18px -10px rgba(0,0,0,.6)}
.gx-game{position:relative;overflow:hidden}.gx-conf{position:absolute;left:50%;top:38%;pointer-events:none;z-index:4}.gx-conf i{position:absolute;width:9px;height:14px;border-radius:2px;background:var(--c);animation:gx-burst 1.3s cubic-bezier(.1,.7,.3,1) var(--dl) both}
@keyframes gx-burst{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--x),calc(var(--y) + 60vh)) rotate(var(--r));opacity:0}}
.gx-gprog.bump b{display:inline-block;animation:gx-pop .5s cubic-bezier(.3,1.6,.5,1)}.gx-gart.shake{animation:gx-shake .45s}@keyframes gx-shake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.gx-opts button{transition:transform .15s,background .2s}.gx-opts button:hover:not(:disabled){transform:translateY(-2px)}
.gx-spot{animation:gx-spotin .5s cubic-bezier(.3,1.6,.5,1) calc(.6s + var(--n,0)*80ms) backwards}@keyframes gx-spotin{from{opacity:0;transform:translate(-50%,-50%) scale(.3)}to{opacity:1;transform:translate(-50%,-50%)}}.gx-spot::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(255,255,255,.7);animation:gx-ping 2.4s ease-out 1.4s 2;opacity:0}@keyframes gx-ping{0%{opacity:.9;transform:scale(.7)}100%{opacity:0;transform:scale(1.6)}}
@media(max-width:860px){.gx-hero{grid-template-columns:1fr}.gx-hang{min-height:0;padding-top:34px;overflow:hidden}.gx-hang img{height:min(24vw,120px)}}
@media(max-width:520px){.gx-hang img{height:92px}.gx-hang a:nth-child(1),.gx-hang a:nth-child(4){display:none}}
@media (prefers-reduced-motion:reduce){.gx-hero::before,.gx-htx h2,.gx-hang a,.gx-door,.gx-rh h2::after,.gx-stage .gx-sw,.gx-tart,.gx-sws a,.gx-colw,.gx-dayart .gx-frame::after,.gx-spot,.gx-spot::after,.gx-conf{animation:none!important}.gx-htx h2{-webkit-text-fill-color:currentColor;background:none}}
</style>`;
})();
