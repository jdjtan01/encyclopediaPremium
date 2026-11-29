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
const srcs=(w,px)=>{const a=[];if(GALB[w.id])a.push("data/art/"+GALB[w.id]);a.push(thumb(w,px),viaPath(w,px));return a};
const fileUrl=w=>"https://commons.wikimedia.org/wiki/File:"+enc(w.f);
const img=(w,px,cls,eager)=>{const s=srcs(w,px);return`<img class="gx-img ${cls||""}" src="${es(s[0])}" data-alt="${es(s.slice(1).join(" "))}" alt="${es(w.t+", by "+w.a)}"${eager?"":' loading="lazy"'} decoding="async">`};
document.addEventListener("error",e=>{const t=e.target;if(!(t instanceof HTMLImageElement)||!t.classList.contains("gx-img"))return;
const rest=(t.dataset.alt||"").split(" ").filter(Boolean);if(rest.length){t.dataset.alt=rest.slice(1).join(" ");t.src=rest[0]}else{t.closest(".gx-mat,.gx-zimg")?.classList.add("gx-miss");t.removeAttribute("src")}},true);
const wallVars=r=>{const o=RO[r];return`--wd:${o.wd};--wl:${o.wl};--wa:${o.wa}`};
const framed=(w,px,eager)=>`<span class="gx-frame"><span class="gx-mat" data-t="${es(w.t)}">${img(w,px,"",eager)}</span></span>`;
const lbl=w=>`<span class="gx-lbl"><i>${es(w.t)}</i><b>${es(w.a)}</b><small>${es(w.d)}</small></span>`;
const tabs=cur=>`<nav class="gx-tabs" aria-label="Gallery rooms"><a href="#/gallery"${!cur?' class="on" aria-current="page"':""}>All rooms</a>${GROOMS.map(r=>`<a href="#/gallery/${r[0]}" style="--wa:${r[6]}"${cur==r[0]?' class="on" aria-current="page"':""}><i></i>${es(r[1])}</a>`).join("")}</nav>`;

/* ---------- offline pictures ---------- */
const SW=()=>"caches" in window&&navigator.serviceWorker&&navigator.serviceWorker.controller;
async function isSaved(w,px){try{for(const u of srcs(w,px))if(await caches.match(u))return true}catch(e){}return false}
async function saveOne(w,px){if(GALB[w.id])return true;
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
if(!SW()){st.textContent="Pictures load from Wikimedia Commons, so the gallery needs an internet connection here.";b.hidden=true;return}
const n=await countSaved();if(!V.contains(box))return;st.textContent=n>=G.length?`All ${G.length} pictures are saved on this device and work offline.`:`${n} of ${G.length} pictures are saved on this device. Pictures you open are saved automatically.`;b.hidden=n>=G.length&&!saving}

/* ---------- #/gallery ---------- */
const dayPick=()=>{const d=new Date(),s=new Date(d.getFullYear(),0,0),n=Math.floor((d-s)/864e5);return G[(n*7+3)%G.length]};
function home(){sc();ttl("The Gallery");const aw=dayPick(),ar=RO[aw.r];
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/cat/${enc("Arts and Culture")}">‹ Arts and Culture</a>
<div class="gx-hd"><h2>The Gallery</h2><p>${G.length} famous artworks from five thousand years and every inhabited continent, hung in six rooms. Every work here is old enough to be in the public domain. Open any picture to zoom in, read its story and find related articles.</p></div>
<nav class="gx-plan" aria-label="Rooms of the gallery">${GROOMS.map(r=>{const ws=inRoom(r[0]),w=ws.find(x=>x.k)||ws[0];return`<a class="gx-door" href="#/gallery/${r[0]}" style="${wallVars(r[0])}"><span class="gx-arch">${framed(w,500)}</span><b>${es(r[1])}</b><small>${es(r[2])}</small><small>${ws.length} works</small></a>`}).join("")}</nav>
<section class="gx-day" style="${wallVars(aw.r)}" aria-labelledby="gxday"><div class="gx-dayart"><a href="#/artwork/${aw.id}" aria-label="Open ${es(aw.t)}">${framed(aw,960)}</a></div>
<div class="gx-daytx"><p class="gx-kick" id="gxday">Artwork of the day</p><h3><a href="#/artwork/${aw.id}">${es(aw.t)}</a></h3><p class="gx-by">${es(aw.a)}, ${es(aw.d)}</p><p>${es(aw.s)}</p><a class="gx-btn" href="#/artwork/${aw.id}">Look closer</a> <a class="gx-btn alt" href="#/gallery/${aw.r}">Visit ${es(ar.n)}</a></div></section>
<section class="gx-off" aria-live="polite"><h3>Pictures offline</h3><p class="gx-ost">Checking saved pictures…</p><button type="button" class="gx-btn">Save every picture for offline use</button><p class="gx-note">Saving every picture downloads up to about 20 MB. Images come from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a>; each artwork page links to its source file.</p></section></div>`;
const b=V.querySelector(".gx-off button");b.onclick=()=>{b.disabled=true;const st=V.querySelector(".gx-ost");
saveSet(G,[500,960],(n,t)=>{if(V.contains(st))st.textContent=`Saving pictures: ${n} of ${t}…`}).then(()=>{b.disabled=false;updOff()})};
updOff();autoSave()}

/* ---------- #/gallery/<room> ---------- */
function room(id){const r=RO[id];sc();ttl(r.n+" · The Gallery");const ws=inRoom(id),nx=GROOMS[(r.i+1)%GROOMS.length];
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery">‹ The Gallery</a>${tabs(id)}
<section class="gx-room" style="${wallVars(id)}"><div class="gx-rh"><p class="gx-kick">${es(r.per)}</p><h2>${es(r.n)}</h2><p>${es(r.d)}</p></div>
<div class="gx-wall">${ws.map(w=>`<a class="gx-piece" href="#/artwork/${w.id}">${framed(w,500)}${lbl(w)}</a>`).join("")}</div></section>
<p class="gx-next"><a href="#/gallery/${nx[0]}">Next room: ${es(nx[1])} ›</a></p></div>`}

R.gallery=function(x){if(x&&RO[x])room(x);else home()};

/* ---------- #/artwork/<id> ---------- */
R.artwork=function(id){const w=byId[id];if(!w){home();return}const r=RO[w.r],ws=inRoom(w.r),i=ws.indexOf(w),pv=ws[(i-1+ws.length)%ws.length],nx=ws[(i+1)%ws.length];sc();ttl(w.t);
const gt=a=>typeof get=="function"?get(a):null;const rel=w.l.map(gt).filter(Boolean);const twin=G.filter(o=>o!=w&&o.a==w.a&&!/^Unknown/.test(w.a));
V.innerHTML=`<div class="gx">${css()}<a class="gx-bk" href="#/gallery/${w.r}">‹ ${es(r.n)}</a>
<section class="gx-stage" style="${wallVars(w.r)}"><button type="button" class="gx-zbtn" aria-label="Zoom into ${es(w.t)}">${framed(w,960,true)}<span class="gx-zhint">Zoom</span></button></section>
<div class="gx-info"><div class="gx-tomb"><h2>${es(w.t)}</h2><dl><dt>Artist</dt><dd>${es(w.a)}</dd><dt>Date</dt><dd>${es(w.d)}</dd><dt>Materials</dt><dd>${es(w.m)}</dd><dt>Made in</dt><dd>${es(w.p)}</dd><dt>Where it is now</dt><dd>${es(w.mu)}</dd></dl>
<p class="gx-cred">Image: <a href="${fileUrl(w)}" target="_blank" rel="noopener">Wikimedia Commons</a>. The artwork is in the public domain.</p></div>
<div class="gx-story"><p>${es(w.s)}</p><aside class="gx-look" style="--wa:${r.wa}"><b>Look closer</b><p>${es(w.lk)}</p></aside>
${rel.length?`<h3>Read more</h3><p class="gx-rel">${rel.map(a=>`<a href="#/art/${a.id}">${es(a.t)}</a>`).join("")}</p>`:""}
${twin.length?`<h3>Also by ${es(w.a)}</h3><div class="gx-mini">${twin.map(o=>`<a href="#/artwork/${o.id}">${framed(o,500)}<span>${es(o.t)}</span></a>`).join("")}</div>`:""}</div></div>
<nav class="gx-pn" aria-label="More in this room"><a href="#/artwork/${pv.id}">‹ ${es(pv.t)}</a><a href="#/artwork/${nx.id}">${es(nx.t)} ›</a></nav></div>`;
V.querySelector(".gx-zbtn").onclick=e=>zoom(w,e.currentTarget)};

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
.gx-tomb h2{font:900 clamp(28px,3.6vw,42px)/1.05 var(--disp);margin:0 0 14px;color:var(--hd)}.gx-tomb dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0}.gx-tomb dt{color:var(--mu);font-size:14px;font-weight:600}.gx-tomb dd{margin:0;color:var(--tx)}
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
@media(max-width:760px){.gx-day,.gx-info{grid-template-columns:1fr}.gx-dayart img{max-height:340px}.gx-promo{flex-direction:column;align-items:flex-start}.gx-pimgs img{height:70px}.gx-pimgs{max-width:100%;overflow:hidden}}
@media(max-width:520px){.gx-plan{grid-template-columns:repeat(2,1fr);gap:12px}.gx-wall{columns:1}.gx-room{padding:20px 14px}.gx-lbl{max-width:100%}.gx-stage{padding:22px 10px}.gx-pimgs .gx-frame:nth-child(n+4){display:none}}
@media (prefers-reduced-motion:reduce){.gx *{transition:none!important}}
.gx-off [hidden]{display:none}
</style>`;
})();
