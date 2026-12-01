/* Explore: the Explore page (#/explore), the Discover section on the home page, the tab bar on phones,
   "Explore this topic" links in articles, feature cards on subject pages and feature and artwork results in search.
   Features come from window.EPF (ui/features.js); artworks from window.GALLERY (data/gallery.js). */
(()=>{
if(typeof R=="undefined"||!window.EPF)return;
const V=document.getElementById("v"),F=EPF.list,GR=EPF.groups,G=window.GALLERY||[],GB=window.GALB||{},RO={};(window.GROOMS||[]).forEach(r=>RO[r[0]]=r);
const es=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,enc=encodeURIComponent;
const feat=id=>F.find(f=>f[0]==id);
const artImg=(w,cls)=>w&&GB[w.id]?`<img class="${cls||""}" src="data/art/${GB[w.id]}" alt="" loading="lazy" decoding="async">`:"";
const day=()=>{const d=new Date(),s=new Date(d.getFullYear(),0,0);return Math.floor((d-s)/864e5)};
const pick=(a,salt)=>a.length?a[(day()*7+(salt||0))%a.length]:null;
const getA=id=>{try{return id&&typeof get=="function"?get(id):null}catch(e){return null}};
const fy=y=>y<0?(-y)+" BCE":String(y);
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
let cssDone=false;const css=()=>{if(cssDone)return;cssDone=true;document.head.insertAdjacentHTML("beforeend",`<style id="ex-css">${CSS}</style>`)};

/* ---------- #/explore ---------- */
const card=(f,i,big)=>{const w=f[0]=="gallery"?G.find(x=>x.id=="starry"):f[0]=="gallery/tours"?G.find(x=>x.id=="wave"):f[0]=="gallery/compare"?G.find(x=>x.id=="pearl"):f[0]=="gallery/games"?G.find(x=>x.id=="meninas"):null;
return`<a class="ex-card${big?" big":""}" href="#/${f[0]}" style="--a:${f[5]};--b:${f[6]};--i:${i}"><span class="ex-ic" aria-hidden="true">${w&&GB[w.id]?artImg(w):f[1]}</span><span class="ex-tx"><b>${es(f[2])}</b><span>${es(f[4])}</span></span><span class="ex-go" aria-hidden="true">›</span></a>`};
R.explore=function(){try{window.setCat&&setCat(null)}catch(e){}css();scrollTo(0,0);document.title="Explore · Encyclopedia Premium";
V.innerHTML=`<div class="ex"><section class="ex-hero"><h2>Explore</h2><p>Every map, timeline, game and tool in the encyclopedia, in one place. Pick one and start exploring.</p>
<nav class="ex-jump" aria-label="Jump to a group">${GR.map(g=>`<a href="#exg-${g[0]}" style="--a:${g[3]}">${es(g[1])}</a>`).join("")}</nav></section>
${GR.map((g,gi)=>{const L=F.filter(f=>f[7]==g[0]);return`<section class="ex-g" id="exg-${g[0]}" style="--a:${g[3]};--b:${g[4]}"><h3>${es(g[1])}<small>${es(g[2])}</small></h3><div class="ex-grid">${L.map((f,i)=>card(f,i,gi==0&&i==0)).join("")}</div></section>`}).join("")}</div>`;
V.querySelectorAll(".ex-jump a").forEach(a=>a.onclick=e=>{e.preventDefault();const t=document.getElementById(a.getAttribute("href").slice(1));t&&t.scrollIntoView({behavior:still?"auto":"smooth",block:"start"})})};

/* ---------- Discover section on the home page ---------- */
function discover(){const aw=pick(G.filter(w=>GB[w.id]),3),room=aw&&RO[aw.r];
const now=new Date(),T=(window.TODAY||[]).filter(e=>e[0]==now.getMonth()+1&&e[1]==now.getDate()),ev=pick(T,1);
const W=window.WMAP,C=W?W.C.filter(r=>!r[6]&&r[5]>60&&r[4]):[],cc=pick(C,5),U=window.CUI,cname=cc&&cc[0],ctry=cname&&U&&U.names&&U.names.includes(cname)?cname:null;
const qa=pick(G.filter(w=>GB[w.id]&&!/^(Unknown|Attributed|Builders)/.test(w.a)),11),others=qa?[...new Set(G.map(w=>w.a).filter(a=>a!=qa.a&&!/^(Unknown|Attributed|Builders)/.test(a)))]:[];
const opts=qa?[qa.a,others[(day()*3)%others.length],others[(day()*5+7)%others.length]].filter((v,i,a)=>a.indexOf(v)==i):[];opts.sort((x,y)=>((x.length*7+day())%5)-((y.length*7+day())%5));
const icons=F.filter(f=>!["gallery/tours","gallery/compare"].includes(f[0]));
return`<section class="ds" aria-labelledby="dsh"><div class="ds-hd"><div><h2 id="dsh">Discover</h2><p>The big features of the encyclopedia at a glance.</p></div><a class="ds-all" href="#/explore">See everything ›</a></div>
<div class="ds-g">
${aw?`<div class="ds-c ds-gal" style="--w:${room?room[4]:"#2e1f38"};--wl:${room?room[5]:"#e7dcec"};--wa:${room?room[6]:"#a77fd0"}"><span class="ds-k">The Gallery · Artwork of the day</span><a class="ds-fr" href="#/artwork/${aw.id}" tabindex="-1" aria-hidden="true">${artImg(aw)}</a><b><a href="#/artwork/${aw.id}">${es(aw.t)}</a></b><small>${es(aw.a)}, ${es(aw.d)}</small><span class="ds-btns"><a class="ds-b" href="#/artwork/${aw.id}">Look closer</a><a class="ds-b alt" href="#/gallery">Visit the Gallery</a><a class="ds-b alt" href="#/gallery/tours">Take a tour</a></span></div>`:""}
${ev?`<div class="ds-c ds-time"><span class="ds-k">Timeline · On this day, ${now.getDate()} ${MON[now.getMonth()]}</span><span class="ds-yr">${fy(ev[2])}</span><span class="ds-ev">${es(ev[3])}</span><span class="ds-btns">${ev[4]&&getA(ev[4])?`<a class="ds-b" href="#/art/${ev[4]}">Read more</a>`:""}<a class="ds-b alt" href="#/time">Open the Timeline</a></span></div>`:`<div class="ds-c ds-time"><span class="ds-k">Timeline</span><span class="ds-ev">Key moments in history, in order.</span><span class="ds-btns"><a class="ds-b alt" href="#/time">Open the Timeline</a></span></div>`}
${cc&&W?`<div class="ds-c ds-atl"><span class="ds-k">Atlas · Country of the day</span><svg viewBox="${Math.max(0,cc[4][0]-170)} ${Math.max(0,cc[4][1]-95)} 340 190" aria-hidden="true"><path d="${W.land}" class="ds-land"/><circle cx="${cc[4][0]}" cy="${cc[4][1]}" r="9" class="ds-ping"/><circle cx="${cc[4][0]}" cy="${cc[4][1]}" r="4.5" class="ds-dot"/></svg><b>${es(cname)}</b><span class="ds-btns"><a class="ds-b" href="#/atlas/${enc(cname)}">See it on the Atlas</a>${ctry?`<a class="ds-b alt" href="#/country/${enc(ctry)}">Fact file</a>`:""}</span></div>`:""}
${qa?`<div class="ds-c ds-quiz"><span class="ds-k">Art quiz</span><div class="ds-qrow"><span class="ds-qimg">${artImg(qa)}</span><div><b>Who made this?</b><div class="ds-opts">${opts.map(o=>`<button type="button" data-ok="${o==qa.a?1:0}">${es(o)}</button>`).join("")}</div></div></div><p class="ds-qres" aria-live="polite"></p><span class="ds-btns"><a class="ds-b alt" href="#/gallery/games">More art games</a><a class="ds-b alt" href="#/maze">All quizzes</a></span></div>`:""}
<div class="ds-c ds-more"><span class="ds-k">More to explore</span><div class="ds-ic">${icons.map((f,i)=>`<a href="#/${f[0]}" style="--a:${f[5]};--b:${f[6]};--i:${i}"><i aria-hidden="true">${f[1]}</i><span>${es(f[2])}</span></a>`).join("")}</div></div>
</div></section>`}
function wireDiscover(sec){
const res=sec.querySelector(".ds-qres");sec.querySelectorAll(".ds-opts button").forEach(b=>b.onclick=()=>{if(res.textContent)return;const ok=b.dataset.ok=="1";
sec.querySelectorAll(".ds-opts button").forEach(x=>{x.disabled=true;if(x.dataset.ok=="1")x.classList.add("ok");else if(x==b)x.classList.add("no")});
const right=[...sec.querySelectorAll(".ds-opts button")].find(x=>x.dataset.ok=="1");const w=G.find(x=>x.a==right.textContent&&GB[x.id]&&sec.querySelector(".ds-qimg img")&&sec.querySelector(".ds-qimg img").getAttribute("src")=="data/art/"+GB[x.id]);
res.innerHTML=`<b>${ok?"Correct!":"Not quite."}</b> ${w?`It is <a href="#/artwork/${w.id}">${es(w.t)}</a> by ${es(w.a)}.`:""}`})}
const oh=R.home;R.home=function(){oh.apply(this,arguments);const put=()=>{if(V.querySelector(".ds"))return true;const anchor=V.querySelector(".hcard")||V.querySelector(".hx");if(!anchor)return false;css();
const old=V.querySelector(".gx-homeday");old&&old.remove();anchor.insertAdjacentHTML("afterend",discover());wireDiscover(V.querySelector(".ds"));return true};if(!put())setTimeout(put,400)};

/* ---------- Tab bar on phones ---------- */
const TABS=[["","Home",'<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>'],["explore","Explore",'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>'],["gallery","Gallery",'<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="m4 16 4.5-4.5 3.5 3.5 2.5-2.5L20 17"/><circle cx="15.5" cy="9.5" r="1.4"/>'],["maze","Quizzes",'<path d="M9.2 9.2a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1.1-1.4 2v.6"/><circle cx="12" cy="17.6" r=".9" fill="currentColor"/><circle cx="12" cy="12" r="8.5"/>'],["saved","Library",'<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1z"/>']];
const TG={"":["","home"],explore:["explore","atlas","time","histmap","countries","country","regions","region","deeptime","fossilmap","sky","sizes","compare","dict","gloss","phtimeline"],gallery:["gallery","artwork","tour"],maze:["maze","chal","flags","cards"],saved:["saved","hist","notes"]};
function tabbar(){if(document.getElementById("ex-tabs"))return;css();
document.body.insertAdjacentHTML("beforeend",`<nav id="ex-tabs" aria-label="Main sections">${TABS.map(t=>`<a href="#/${t[0]}" data-t="${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg><span>${t[1]}</span></a>`).join("")}</nav>`);document.documentElement.classList.add("ex-hastabs");mark()}
function mark(){const v=location.hash.replace(/^#\/?/,"").split("/")[0];document.querySelectorAll("#ex-tabs a").forEach(a=>{const on=(TG[a.dataset.t]||[]).includes(v);a.classList.toggle("on",on);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")})}
addEventListener("hashchange",mark);if(document.readyState=="loading")addEventListener("DOMContentLoaded",tabbar);else tabbar();

/* ---------- "Explore this topic" links in articles ---------- */
let C2A=null;const ctryOf=id=>{const U=window.CUI;if(!U||!U.names||!U.artFor)return null;if(!C2A){C2A={};U.names.forEach(n=>{try{const a=U.artFor(n);if(a&&a.id&&!C2A[a.id])C2A[a.id]=n}catch(e){}})}return C2A[id]||null};
let EV=null;const eventOf=id=>{if(!EV){EV={};const add=(i,o)=>{if(i&&(!EV[i]||o.y<EV[i].y))EV[i]=o};(window.TLKEY||[]).forEach(s=>{const[y,t,i]=s.split("|");add(i,{y:+y,t})});(window.TODAY||[]).forEach(e=>add(e[4],{y:e[2],t:e[3],m:e[0],d:e[1]}))}return EV[id]||null};
const SKYL={sun:["Sun","Where the Sun is now"],moon:["Moon","Tonight's Moon"],mercury:["Mercury","Find it in the sky"],venus:["Venus","Find it in the sky"],mars:["Mars","Find it in the sky"],jupiter:["Jupiter","Find it in the sky"],saturn:["Saturn","Find it in the sky"],uranep:["Uranus","Find it in the sky"],sirius:["Sirius","Find it in the sky"],polaris:["Polaris","Find it in the sky"],betelgeuse:["Betelgeuse","Find it in the sky"],alphacentauri:["Rigil Kentaurus","Find it in the sky"],andromeda:["Andromeda Galaxy","Find it in the sky"],pleiades:["Pleiades","Find it in the sky"],orionnebula:["Orion Nebula","Find it in the sky"],constellations:["","The live night sky"],stars:["","The live night sky"],milky:["","See it tonight"],eclipse:["","Sun and Moon now"],meteors:["","The live night sky"],starclusters:["Pleiades","Find one in the sky"],crabnebula:["Crab Nebula","Find it in the sky"]};
const idNow=()=>{const m=location.hash.match(/^#\/art\/([^/?#]+)/);return m?decodeURIComponent(m[1]):null};
function topicLinks(){const id=idNow();if(!id)return;const body=V.querySelector(".body");if(!body||body.querySelector(".ex-topic"))return;
const L=[],n=ctryOf(id),ev=eventOf(id);
if(n){L.push([`#/atlas/${enc(n)}`,"🗺️","On the Atlas",n]);if(!body.querySelector(`a[href="#/country/${enc(n)}"]`))L.push([`#/country/${enc(n)}`,"🏳️","Country fact file",n])}
if(ev)L.push(["#/time","🕰️","On the Timeline",(ev.d?ev.d+" "+MON[ev.m-1]+" ":"")+fy(ev.y)]);
const sk=SKYL[id];if(sk)L.push([`#/sky/${enc(sk[0])}`,"🔭","In the Planetarium",sk[1]]);
const works=G.filter(w=>(w.l||[]).includes(id));if(works.length)L.push([`#/artwork/${works[0].id}`,"🖼️","In the Gallery",works.length==1?works[0].t:works.length+" works"]);
if(!L.length)return;css();
const h=`<nav class="ex-topic" aria-label="Explore this topic"><span>Explore this topic</span>${L.map(l=>`<a href="${l[0]}"><i aria-hidden="true">${l[1]}</i><b>${es(l[2])}</b><small>${es(l[3])}</small></a>`).join("")}</nav>`;
const lead=body.querySelector(":scope>p.lead")||body.querySelector(":scope>p"),after=body.querySelector(":scope>.hmart")||body.querySelector(":scope>.pff")||lead;after?after.insertAdjacentHTML("afterend",h):body.insertAdjacentHTML("afterbegin",h)}
let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(idNow())topicLinks()})}).observe(V,{childList:true});

/* ---------- Feature cards on subject pages ---------- */
const SUBTOOLS={"Planet Earth":["atlas","deeptime","time","maze"],"Animal Kingdom":["sizes","deeptime","cards","maze"],"Plants and Ecosystems":["atlas","deeptime","cards","maze"],"Space":["sky","compare/jupiter~saturn","time","maze"],"Spaceflight":["sky","time","compare/jupiter~saturn","maze"],"Science and Numbers":["compare/jupiter~saturn","gloss","cards","maze"],"The Human Body":["cards","gloss","maze","dict"],"History":["histmap","time","gallery","maze"],"Countries and Places":["atlas","countries","flags","chal"],"People":["histmap","time","gallery","maze"],"Arts and Culture":["gallery/tours","gallery/games","gallery/compare","dict"],"Technology":["time","compare/jupiter~saturn","gloss","maze"],"Computers and Internet":["time","gloss","cards","maze"],"How We Live":["countries","dict","atlas","maze"],"The Modern World":["time","atlas","countries","maze"],"Prehistoric Life":[]};
const oc=R.cat;if(oc)R.cat=function(c){oc.apply(this,arguments);const name=String(c||"");if(name.includes("/"))return;const L=(SUBTOOLS[name]||["maze","explore"]).map(feat).filter(Boolean);if(!L.length)return;
const put=()=>{if(V.querySelector(".ex-tools"))return true;const op=V.querySelector(".opener");if(!op)return false;css();const after=V.querySelector(".gx-promo")||op;
const has=r=>[...V.querySelectorAll(".hmtools a[href],a.hmtools,.hmtools[href],.pltools a[href],a.gx-promo")].some(x=>{const h=x.getAttribute("href")||"";return h=="#/"+r||(r.indexOf("/")<0&&h.startsWith("#/"+r+"/"))});const L3=L.filter(f=>!has(f[0])).slice(0,3);if(!L3.length)return true;
after.insertAdjacentHTML("afterend",`<section class="ex-tools" aria-label="Tools for ${es(name)}"><h3>Tools for this subject</h3><div class="ex-grid">${L3.map((f,i)=>card(f,i)).join("")}</div><a class="ex-more" href="#/explore">Explore everything ›</a></section>`);return true};if(!put())setTimeout(put,300)};

/* ---------- Features and artworks in search ---------- */
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const fMatch=q=>F.filter(f=>norm(f[2]+" "+f[3]+" "+f[4]).includes(q)).slice(0,4);
const wMatch=q=>G.filter(w=>norm(w.t+" "+w.a+" "+w.p+" "+w.mu).includes(q)).slice(0,5);
window.SGX=(q,row)=>{q=norm(q).trim();if(q.length<2)return"";let h="";const fs=fMatch(q),ws=wMatch(q);
if(fs.length)h+=`<h4>Explore</h4>`+fs.map(f=>row(`#/${f[0]}`,`<span class="th" style="display:grid;place-items:center;font-size:22px">${f[1]}</span>`,es(f[2]),es(f[3]))).join("");
if(ws.length)h+=`<h4>In the Gallery</h4>`+ws.map(w=>row(`#/artwork/${w.id}`,`<span class="th">${artImg(w)}</span>`,es(w.t),es(w.a+", "+w.d))).join("");return h};
const os=R.search;if(os)R.search=function(q){os.apply(this,arguments);const k=norm(q).trim();if(k.length<2)return;const fs=fMatch(k),ws=wMatch(k);if(!fs.length&&!ws.length)return;css();
const h2=V.querySelector("h2"),p=V.querySelector("p.mu");const html=`<section class="ex-sres">${fs.length?`<h3>Explore</h3><div class="ex-grid">${fs.map((f,i)=>card(f,i)).join("")}</div>`:""}${ws.length?`<h3>In the Gallery</h3><div class="ex-arts">${ws.map(w=>`<a href="#/artwork/${w.id}">${artImg(w)}<b>${es(w.t)}</b><small>${es(w.a)}, ${es(w.d)}</small></a>`).join("")}</div>`:""}</section>`;
(p||h2)?(p||h2).insertAdjacentHTML("afterend",html):V.insertAdjacentHTML("afterbegin",html)};

const CSS=`
.ex{max-width:1180px;margin:0 auto}
.ex-hero{position:relative;overflow:hidden;isolation:isolate;padding:clamp(24px,4vw,46px);border-radius:24px;margin:6px 0 26px;background:#15121a;color:#f6f0e6}
.ex-hero::before{content:"";position:absolute;inset:-30%;z-index:-1;background:radial-gradient(28% 34% at 12% 30%,#b45309,transparent 70%),radial-gradient(28% 34% at 40% 80%,#10b981,transparent 70%),radial-gradient(28% 34% at 70% 25%,#8b5cf6,transparent 70%),radial-gradient(26% 32% at 90% 75%,#0ea5e9,transparent 70%),radial-gradient(24% 30% at 55% 55%,#ef4444,transparent 70%);opacity:.6;filter:blur(30px);animation:ex-drift 24s ease-in-out infinite alternate}
.ex-hero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(18,14,20,.78),rgba(18,14,20,.35))}
:root[data-theme=light] .ex-hero{background:#fbf6ee;color:#1d1a17}:root[data-theme=light] .ex-hero::after{background:linear-gradient(90deg,rgba(251,246,238,.88),rgba(251,246,238,.4))}
@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .ex-hero{background:#fbf6ee;color:#1d1a17}:root:not([data-theme=dark]) .ex-hero::after{background:linear-gradient(90deg,rgba(251,246,238,.88),rgba(251,246,238,.4))}}
@keyframes ex-drift{to{transform:translate(4%,-3%) rotate(7deg)}}
.ex-hero h2{font:900 clamp(44px,7vw,80px)/.95 var(--disp);letter-spacing:-.02em;margin:0 0 12px;color:inherit}.ex-hero p{max-width:56ch;font-size:17px;line-height:1.6;margin:0 0 18px;opacity:.9}
.ex-jump{display:flex;flex-wrap:wrap;gap:8px}.ex-jump a{padding:8px 14px;border-radius:99px;font-weight:700;font-size:14px;color:inherit;text-decoration:none;background:color-mix(in srgb,var(--a) 30%,transparent);border:1px solid color-mix(in srgb,var(--a) 60%,transparent)}.ex-jump a:hover{background:color-mix(in srgb,var(--a) 50%,transparent)}
.ex-g{margin:0 0 30px;scroll-margin-top:110px}.ex-g h3{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;font:900 26px var(--disp);color:var(--hd);margin:0 0 14px}.ex-g h3::before{content:"";width:12px;height:12px;border-radius:4px;background:linear-gradient(135deg,var(--a),var(--b));align-self:center}.ex-g h3 small{font:500 15px system-ui,sans-serif;color:var(--mu)}
.ex-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.ex-card{position:relative;display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;text-decoration:none!important;color:var(--tx)!important;background:linear-gradient(150deg,color-mix(in srgb,var(--a) 18%,var(--sf)),var(--sf) 70%);border:1px solid color-mix(in srgb,var(--a) 30%,var(--bd));overflow:hidden;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s;animation:ex-up .55s cubic-bezier(.2,.8,.2,1) calc(var(--i,0)*60ms) backwards}
.ex-card:hover,.ex-card:focus-visible{transform:translateY(-4px);box-shadow:0 18px 34px -18px var(--a)}
@keyframes ex-up{from{opacity:0;transform:translateY(16px)}}
.ex-ic{flex:none;width:58px;height:58px;border-radius:16px;display:grid;place-items:center;font-size:30px;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 8px 18px -8px var(--a);overflow:hidden;transition:transform .3s}.ex-card:hover .ex-ic{transform:rotate(-6deg) scale(1.06)}
.ex-ic img{width:100%;height:100%;object-fit:cover}
.ex-tx{flex:1;min-width:0}.ex-tx b{display:block;font:800 17px/1.2 var(--disp);color:var(--hd);margin-bottom:4px}.ex-tx span{display:block;font-size:14px;line-height:1.45;color:var(--tx2)}
.ex-go{font-size:22px;color:var(--mu);transition:transform .25s}.ex-card:hover .ex-go{transform:translateX(4px);color:var(--a)}
.ex-card.big{grid-column:span 2;padding:20px}.ex-card.big .ex-ic{width:96px;height:96px;border-radius:20px}.ex-card.big .ex-tx b{font-size:22px}
.ds{margin:26px 0 30px}.ds-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}.ds-hd h2{font:900 clamp(30px,4vw,44px)/1 var(--disp);margin:0 0 6px;background:linear-gradient(100deg,#b45309,#d0605a 30%,#8b5cf6 60%,#0ea5e9);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.ds-hd p{margin:0;color:var(--mu)}
.ds-all{font-weight:800;color:var(--ac)!important;text-decoration:none}
.ds-g{display:grid;grid-template-columns:1.25fr 1fr 1fr;grid-template-rows:auto auto;gap:14px}
.ds-c{position:relative;display:flex;flex-direction:column;gap:6px;padding:18px;border-radius:20px;background:var(--sf);border:1px solid var(--bd);color:var(--tx)!important;text-decoration:none!important;overflow:hidden;min-width:0;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s;animation:ex-up .6s cubic-bezier(.2,.8,.2,1) backwards}
.ds-c:hover{transform:translateY(-4px);box-shadow:0 20px 40px -22px rgba(0,0,0,.6)}
.ds-c:nth-child(2){animation-delay:.08s}.ds-c:nth-child(3){animation-delay:.16s}.ds-c:nth-child(4){animation-delay:.24s}.ds-c:nth-child(5){animation-delay:.32s}
.ds-k{font:800 12.5px system-ui,sans-serif;color:var(--mu)}.ds-c b{font:900 22px/1.15 var(--disp);color:var(--hd)}.ds-c small{color:var(--mu);font-size:14px}
.ds-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:10px}
.ds-b{display:inline-block;padding:8px 13px;border-radius:10px;font:700 14px system-ui,sans-serif;background:var(--hd);color:var(--bg)!important;text-decoration:none!important;cursor:pointer}.ds-b.alt{background:transparent;color:var(--hd)!important;box-shadow:inset 0 0 0 1.5px var(--bd)}.ds-b.alt:hover{box-shadow:inset 0 0 0 1.5px var(--hd)}
.ds-gal{grid-row:span 2;background:radial-gradient(60% 45% at 50% 0,rgba(255,232,190,.18),transparent 70%),var(--w);border:0;color:#f3eee5!important;text-align:center;align-items:center}
:root[data-theme=light] .ds-gal{background:radial-gradient(60% 45% at 50% 0,rgba(255,255,255,.6),transparent 70%),var(--wl);color:#1d1a17!important}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .ds-gal{background:radial-gradient(60% 45% at 50% 0,rgba(255,255,255,.6),transparent 70%),var(--wl);color:#1d1a17!important}}
.ds-gal .ds-k,.ds-gal small{color:inherit;opacity:.75}.ds-gal b a{color:inherit!important;text-decoration:none}.ds-c b a{color:inherit;text-decoration:none}.ds-gal b{color:inherit;font-size:clamp(22px,2.4vw,30px)}.ds-gal .ds-btns{justify-content:center}.ds-gal .ds-b{background:#f3eee5;color:var(--w)!important}.ds-gal .ds-b.alt{background:transparent;color:inherit!important;box-shadow:inset 0 0 0 1.5px currentColor}
:root[data-theme=light] .ds-gal .ds-b:not(.alt){background:#1d1a17;color:var(--wl)!important}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) .ds-gal .ds-b:not(.alt){background:#1d1a17;color:var(--wl)!important}}
.ds-fr{display:inline-block;margin:12px auto 8px;padding:6px;background:linear-gradient(150deg,#3b2f26,#18120e);box-shadow:0 22px 30px -18px rgba(0,0,0,.8)}.ds-fr img{display:block;max-height:300px;max-width:100%;width:auto;border:clamp(6px,1vw,12px) solid #ece8e1;transition:transform .4s}.ds-gal:hover .ds-fr img{transform:scale(1.02)}
.ds-time{background:linear-gradient(160deg,color-mix(in srgb,#f59e0b 20%,var(--sf)),var(--sf) 70%)}.ds-yr{font:900 clamp(34px,4vw,48px)/1 var(--disp);background:linear-gradient(100deg,#f59e0b,#ef4444);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.ds-ev{font-size:16px;line-height:1.5;color:var(--tx)}
.ds-atl{background:linear-gradient(160deg,color-mix(in srgb,#0ea5e9 18%,var(--sf)),var(--sf) 70%)}.ds-atl svg{width:100%;height:auto;border-radius:12px;background:color-mix(in srgb,#38bdf8 12%,var(--sf));margin:4px 0}
.ds-land{fill:color-mix(in srgb,var(--tx) 18%,var(--sf));stroke:var(--sf);stroke-width:.5}.ds-dot{fill:#f97316;stroke:#fff;stroke-width:1.5}.ds-ping{fill:#f97316;opacity:.5;transform-box:fill-box;transform-origin:center;animation:ds-ping 2s ease-out infinite}@keyframes ds-ping{from{transform:scale(.6);opacity:.7}to{transform:scale(2.4);opacity:0}}
.ds-quiz{background:linear-gradient(160deg,color-mix(in srgb,#d0605a 18%,var(--sf)),var(--sf) 70%)}.ds-qrow{display:flex;gap:14px;align-items:flex-start;margin-top:4px}.ds-qimg{flex:none}.ds-qimg img{display:block;width:96px;height:120px;object-fit:cover;border-radius:6px;border:5px solid #ece8e1;box-shadow:0 10px 18px -10px rgba(0,0,0,.7)}
.ds-quiz b{font-size:19px}.ds-opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}.ds-opts button{text-align:left;padding:8px 11px;border-radius:10px;border:1.5px solid var(--bd);background:var(--sf);color:var(--tx);font:600 14px system-ui,sans-serif;cursor:pointer;transition:transform .15s,border-color .2s}.ds-opts button:hover:not(:disabled){transform:translateX(3px);border-color:var(--hd)}
.ds-opts button.ok{background:#2f8f5b;border-color:#2f8f5b;color:#fff}.ds-opts button.no{background:#b4443e;border-color:#b4443e;color:#fff}.ds-qres{margin:8px 0 0;font-size:14px;min-height:1px}.ds-qres a{color:var(--ac)}
.ds-more{background:linear-gradient(160deg,color-mix(in srgb,#8b5cf6 16%,var(--sf)),var(--sf) 70%)}.ds-ic{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-top:6px}.ds-ic a{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:12px;color:var(--tx)!important;text-decoration:none!important;font:600 13px/1.2 system-ui,sans-serif;transition:background .2s}.ds-ic a:hover{background:color-mix(in srgb,var(--a) 18%,transparent)}
.ds-ic i{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:16px;background:linear-gradient(135deg,var(--a),var(--b));transition:transform .25s}.ds-ic a:hover i{transform:rotate(-8deg) scale(1.1)}
.ds-more{grid-column:1/-1}.ds-quiz{grid-column:span 2}.ds-quiz .ds-qrow{align-items:center}.ds-quiz .ds-opts{flex-direction:row;flex-wrap:wrap}
@media(max-width:980px){.ds-g{grid-template-columns:1fr 1fr}.ds-gal{grid-row:auto;grid-column:span 2}.ds-quiz{grid-column:span 2}}
@media(max-width:600px){.ds-g{grid-template-columns:1fr}.ds-gal,.ds-quiz{grid-column:auto}.ds-quiz .ds-opts{flex-direction:column}.ex-card.big{grid-column:auto}.ex-card.big .ex-ic{width:72px;height:72px}}
.ex-topic{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0 18px}.ex-topic>span{font:800 13px system-ui,sans-serif;color:var(--mu);margin-right:2px}
.ex-topic a{display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 8px;border-radius:12px;background:var(--sf);border:1px solid var(--bd);text-decoration:none!important;color:var(--tx)!important;transition:transform .2s,border-color .2s}.ex-topic a:hover{transform:translateY(-2px);border-color:var(--hd)}
.ex-topic i{font-style:normal;font-size:18px}.ex-topic b{font:700 14px system-ui,sans-serif;color:var(--hd)}.ex-topic small{font-size:13px;color:var(--mu)}
.ex-tools{margin:18px 0 26px}.ex-tools h3{font:800 20px var(--disp);color:var(--hd);margin:0 0 12px}.ex-more{display:inline-block;margin-top:10px;font-weight:800;color:var(--ac)!important;text-decoration:none}
.ex-sres{margin:10px 0 22px}.ex-sres h3{font:800 19px var(--disp);color:var(--hd);margin:14px 0 10px}.ex-arts{display:flex;gap:14px;overflow-x:auto;padding-bottom:6px}.ex-arts a{flex:0 0 150px;color:var(--tx)!important;text-decoration:none!important;font-size:13px;line-height:1.3}.ex-arts img{display:block;width:150px;height:120px;object-fit:cover;border-radius:6px;border:5px solid #ece8e1;margin-bottom:6px}.ex-arts b{display:block}.ex-arts small{color:var(--mu)}
#ex-tabs{display:none}
@media(max-width:640px){
#ex-tabs{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:0;right:0;bottom:0;z-index:55;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(16px) saturate(1.5);-webkit-backdrop-filter:blur(16px) saturate(1.5);border-top:1px solid var(--bd)}
#ex-tabs a{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px;border-radius:12px;color:var(--mu);text-decoration:none;font:700 11px system-ui,sans-serif}
#ex-tabs svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}
#ex-tabs a.on{color:var(--hd)}#ex-tabs a.on svg{stroke:url(#none);color:#8b5cf6;transform:translateY(-1px)}#ex-tabs a.on::after{content:"";width:18px;height:3px;border-radius:3px;background:linear-gradient(90deg,#b45309,#8b5cf6,#0ea5e9);margin-top:1px}
html.ex-hastabs body{padding-bottom:calc(68px + env(safe-area-inset-bottom))}html.ex-hastabs .tocfab{bottom:calc(80px + env(safe-area-inset-bottom))!important}html.ex-hastabs #fsn{bottom:calc(84px + env(safe-area-inset-bottom))!important}html.gx-lock #ex-tabs{display:none}}
@media (prefers-reduced-motion:reduce){.ex-hero::before,.ex-card,.ds-c,.ds-ping{animation:none!important}}
`;
})();
