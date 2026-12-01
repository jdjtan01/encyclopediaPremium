/* The Planetarium (#/sky, #/sky/<object>): the live night sky for any place and time.
   Data: window.SKY (data/sky.js). Astronomy: window.SKYENG (ui/skyeng.js). Drawn on a canvas with a stereographic
   projection; the sky colour and ground are painted at low resolution and scaled up. */
(()=>{
if(typeof R=="undefined"||!window.SKY||!window.SKYENG)return;
const K=SKY,E=SKYENG,D=E.D,V=document.getElementById("v"),{sin,cos,tan,atan,asin,atan2,sqrt,hypot,max,min,PI}=Math;
const es=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const getA=id=>{try{return id&&typeof get=="function"?get(id):null}catch(e){return null}};
const ls=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---------- catalog ---------- */
const NS=K.S.length/5,SV=new Float64Array(NS*3),SM=new Float32Array(NS),SB=new Float32Array(NS),SH=new Int32Array(NS);
for(let i=0;i<NS;i++){const u=E.unit(K.S[i*5]/100,K.S[i*5+1]/100);SV[i*3]=u[0];SV[i*3+1]=u[1];SV[i*3+2]=u[2];SM[i]=K.S[i*5+2]/100;SB[i]=K.S[i*5+3]/100;SH[i]=K.S[i*5+4]}
const CON={};K.C.forEach(c=>CON[c[0]]={id:c[0],name:c[1],mean:c[2],v:E.unit(c[3],c[4]),ra:c[3],dec:c[4],zod:c[6],strips:c[7].map(s=>{const a=[];for(let k=0;k<s.length;k+=2)a.push(E.unit(s[k]/100,s[k+1]/100));return a}),gen:c[8]});
const NMW=K.M.length/3,MWV=new Float64Array(NMW*3),MWL=new Uint8Array(NMW);for(let i=0;i<NMW;i++){const u=E.unit(K.M[i*3]/10,K.M[i*3+1]/10);MWV.set(u,i*3);MWL[i]=K.M[i*3+2]}
const DSO=K.O.map(o=>({name:o[0],desc:o[1],v:E.unit(o[2],o[3]),mag:o[4],art:o[5],type:o[6]}));
const EV=window.SKYEV||{SHOW:[],ECL:[]};
const SHOW=EV.SHOW.map(x=>({name:x[0],pk:[x[1],x[2]],a:[x[3],x[4]],b:[x[5],x[6]],v:E.unit(x[7],x[8]),dec:x[8],zhr:x[9],par:x[10],art:x[11]}));
const md=(m,d)=>m*100+d,inWin=(sh,m,d)=>{const x=md(m,d),a=md(...sh.a),b=md(...sh.b);return a<=b?x>=a&&x<=b:x>=a||x<=b};
const peakYear=(sh,p)=>inWin(sh,p.m+1,p.d)?(sh.pk[0]<sh.a[0]&&p.m+1>=sh.a[0]?p.y+1:p.y):(md(...sh.pk)<md(p.m+1,p.d)?p.y+1:p.y);
function activeShowers(ms){const p=lp(ms);return SHOW.filter(sh=>inWin(sh,p.m+1,p.d))}
const PL=[["sun","Sun","#ffd76a","sun"],["moon","Moon","#f4f1e6","moon"],["mercury","Mercury","#c9c0b1","mercury"],["venus","Venus","#fff2cf","venus"],["mars","Mars","#ff8a5c","mars"],["jupiter","Jupiter","#f6dcb4","jupiter"],["saturn","Saturn","#eed59a","saturn"],["uranus","Uranus","#a6ecef","uranep"],["neptune","Neptune","#86aefc","uranep"]];
const PMAG={mercury:0,venus:-4,mars:.5,jupiter:-2.3,saturn:.6,uranus:5.7,neptune:7.8};
const STARART={Sirius:"sirius",Polaris:"polaris",Betelgeuse:"betelgeuse","Rigil Kentaurus":"alphacentauri",Toliman:"alphacentauri"};
const TYPE={oc:"Open star cluster",gc:"Globular star cluster",sfr:"Star-forming nebula",en:"Glowing nebula",s:"Spiral galaxy",sd:"Dwarf galaxy",i:"Irregular galaxy",pos:"Direction in space",x:""};
const starName=i=>{const n=K.N[SH[i]];if(!n)return"";if(n[0])return n[0];const c=CON[n[2]];return n[1]&&c?n[1]+" "+c.gen:""};
const keyOf=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");

/* ---------- place and time ---------- */
const devTZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return"UTC"}})();
function defLoc(){const c=K.CITY.find(c=>c[3]==devTZ)||K.CITY.slice().sort((a,b)=>Math.abs(tzOff(a[3],Date.now())-tzOff(devTZ,Date.now()))-Math.abs(tzOff(b[3],Date.now())-tzOff(devTZ,Date.now())))[0];return{name:c[0],lat:c[1],lon:c[2],tz:c[3]}}
function tzOff(tz,ms){try{const p=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}).formatToParts(new Date(ms)),g=t=>+p.find(x=>x.type==t).value;
return(Date.UTC(g("year"),g("month")-1,g("day"),g("hour")%24,g("minute"),g("second"))-Math.floor(ms/1000)*1000)/6e4}catch(e){return-new Date(ms).getTimezoneOffset()}}
let loc=ls("ep-sky-loc",null);if(!loc||typeof loc.lat!="number")loc=defLoc();
const lp=ms=>{const d=new Date(ms+tzOff(loc.tz,ms)*6e4);return{y:d.getUTCFullYear(),m:d.getUTCMonth(),d:d.getUTCDate(),min:d.getUTCHours()*60+d.getUTCMinutes()}};
const fromLocal=(y,m,d,mi)=>{let ms=Date.UTC(y,m,d,0,mi);for(let k=0;k<3;k++)ms=Date.UTC(y,m,d,0,mi)-tzOff(loc.tz,ms)*6e4;return ms};
const fmtT=ms=>{try{return new Intl.DateTimeFormat(undefined,{timeZone:loc.tz,hour:"numeric",minute:"2-digit"}).format(ms)}catch(e){return new Date(ms).toLocaleTimeString()}};
const fmtD=ms=>{try{return new Intl.DateTimeFormat(undefined,{timeZone:loc.tz,weekday:"short",day:"numeric",month:"short"}).format(ms)}catch(e){return new Date(ms).toDateString()}};

/* ---------- positions ---------- */
function mats(ms){const j=E.jd(ms),H=E.horiz(j,loc.lat,loc.lon);return{H,HP:E.mm(H,E.prec(E.cent(j)))}}
// Local sky vector [north, east, up] of any object at time ms.
function lvec(o,ms,M){M=M||mats(ms);if(o.kind=="star"){const i=o.i;return E.mul(M.HP,[SV[i*3],SV[i*3+1],SV[i*3+2]])}
if(o.kind=="con"||o.kind=="dso"||o.kind=="shower")return E.mul(M.HP,o.ref.v);
if(o.kind=="moon"){const m=E.moon(ms),v=E.mul(M.H,m.v),a=asin(clamp(v[2],-1,1)),na=a-m.par*D*cos(a),h=hypot(v[0],v[1])||1;return[v[0]/h*cos(na),v[1]/h*cos(na),sin(na)]}
return E.norm(E.mul(M.HP,E.planets(ms)[o.id].v))}
const altOf=(o,ms)=>asin(clamp(lvec(o,ms)[2],-1,1))/D;
function riseSet(o,ms){const h0=o.kind=="sun"||o.kind=="moon"?-.6:0,st=10*6e4;let prev=altOf(o,ms)-h0,rise=null,set=null,up=prev>0;
for(let k=1;k<=144&&(rise==null||set==null);k++){const t=ms+k*st,a=altOf(o,t)-h0;if(prev<=0&&a>0&&rise==null)rise=t-st*a/(a-prev);if(prev>0&&a<=0&&set==null)set=t-st*a/(a-prev);prev=a}
return{rise,set,up,always:rise==null&&set==null?(up?"up":"down"):null}}
const sunVec=ms=>lvec({kind:"sun",id:"sun"},ms);
const dirName=az=>["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round(az/45)%8];

/* ---------- state ---------- */
const SET=Object.assign({lines:1,names:1,mw:1,grid:0,ground:1},ls("ep-sky-set",{}));
const st={t:Date.now(),live:true,az:loc.lat>=0?180:0,alt:30,fov:100,sel:null,play:0,rate:600,red:ls("ep-sky-red",0)};
let LB=[],cv,cx,W=0,H=0,DPR=1,raf=0,dirty=true,hits=[],bg,bgx,lastLive=0;

/* ---------- drawing ---------- */
const BV=[[-.4,[155,176,255]],[0,[202,216,255]],[.3,[248,247,255]],[.6,[255,244,232]],[1,[255,214,170]],[1.5,[255,180,110]],[2.2,[255,150,80]]];
const bvc=bv=>{for(let k=1;k<BV.length;k++)if(bv<=BV[k][0]){const a=BV[k-1],b=BV[k],t=clamp((bv-a[0])/(b[0]-a[0]),0,1);return a[1].map((v,i)=>Math.round(v+(b[1][i]-v)*t))}return BV[BV.length-1][1]};
const SPR=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(195,208,255,1)");g.addColorStop(.45,"rgba(185,200,255,.45)");g.addColorStop(1,"rgba(180,195,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return c})();
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function draw(){if(!cv||!cv.isConnected)return;const now=performance.now();
const ms=st.t,M=mats(ms),HP=M.HP;
const az=st.az*D,al=st.alt*D,f=[cos(al)*cos(az),cos(al)*sin(az),sin(al)],r=[-sin(az),cos(az),0],u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];
const S=(W/2)/(2*tan(st.fov/4*D)),X0=W/2,Y0=H/2,zmin=st.fov>150?-.9:-.6;
const P=v=>{const z=dot(v,f);if(z<zmin)return null;const k=2/(1+z);return[X0+dot(v,r)*k*S,Y0-dot(v,u)*k*S]};
const sv_=sunVec(ms),hs=asin(clamp(sv_[2],-1,1))/D,dayF=clamp((hs+4)/10,0,1),vis=clamp((-3-hs)/12,0,1),lim=-1.5+7.8*vis,gr=SET.ground;
cx.setTransform(DPR,0,0,DPR,0,0);
/* sky colour and ground, painted at low resolution */
const bw=bg.width,bh=bg.height,img=bgx.createImageData(bw,bh),dta=img.data,sx=W/bw,sy=H/bh;
const nTop=[3,5,12],nHor=[14,24,52],dTop=[38,98,196],dHor=[160,200,240],gN=[9,11,9],gD=[52,64,42],glowC=[255,150,90];
for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const X=((x+.5)*sx-X0)/S,Y=(Y0-(y+.5)*sy)/S,q=X*X+Y*Y,dn=4+q,a=4*X/dn,b=4*Y/dn,c=(4-q)/dn;
const v=[a*r[0]+b*u[0]+c*f[0],a*r[1]+b*u[1]+c*f[1],a*r[2]+b*u[2]+c*f[2]],alt=v[2];let col;
if(gr&&alt<0){col=mix(gN,gD,dayF);const k=clamp(1+alt*1.4,.55,1);col=[col[0]*k,col[1]*k,col[2]*k]}
else{const h=clamp(alt,0,1),hz=Math.pow(1-h,3),ca=dot(v,sv_);col=mix(mix(nTop,nHor,hz),mix(dTop,dHor,hz),dayF);
const tw=hs<2&&hs>-18?Math.pow(1-Math.abs(hs+5)/16,2):0;if(tw>0){const g=tw*Math.pow((1+ca)/2,5)*Math.exp(-h*7)*(1-dayF*.5);col=mix(col,glowC,clamp(g,0,.85))}
if(hs>-1){const g=Math.pow(clamp(ca,0,1),60)*.8;col=mix(col,[255,250,235],g)}}
const o=(y*bw+x)*4;dta[o]=col[0];dta[o+1]=col[1];dta[o+2]=col[2];dta[o+3]=255}
bgx.putImageData(img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(bg,0,0,W,H);
hits=[];LB=[];const degpx=S*D;
/* Milky Way */
if(SET.mw&&vis>.05){cx.globalCompositeOperation="lighter";const rad=max(4,degpx*3.4);for(let i=0;i<NMW;i++){const v=E.mul(HP,[MWV[i*3],MWV[i*3+1],MWV[i*3+2]]);if(gr&&v[2]<-.02)continue;const p=P(v);if(!p||p[0]<-rad||p[0]>W+rad||p[1]<-rad||p[1]>H+rad)continue;
cx.globalAlpha=MWL[i]*.016*vis*clamp(v[2]*8+.4,.2,1);cx.drawImage(SPR,p[0]-rad,p[1]-rad,rad*2,rad*2)}cx.globalAlpha=1;cx.globalCompositeOperation="source-over"}
/* grid: celestial equator lines and the ecliptic */
const poly=(pts,style,w)=>{cx.strokeStyle=style;cx.lineWidth=w;cx.beginPath();let pen=false,pp=null;for(const v of pts){const p=(gr&&v[2]<0)?null:P(v);if(p&&pp&&hypot(p[0]-pp[0],p[1]-pp[1])<W*.5){cx.lineTo(p[0],p[1])}else if(p){cx.moveTo(p[0],p[1])}pp=p}cx.stroke()};
if(SET.grid){for(let ra=0;ra<360;ra+=30){const pts=[];for(let de=-80;de<=80;de+=4)pts.push(E.mul(M.H,E.unit(ra,de)));poly(pts,"rgba(120,160,230,.22)",1)}
for(let de=-60;de<=60;de+=30){const pts=[];for(let ra=0;ra<=360;ra+=4)pts.push(E.mul(M.H,E.unit(ra,de)));poly(pts,de==0?"rgba(120,190,255,.45)":"rgba(120,160,230,.22)",de==0?1.4:1)}
const ec=[],ep=23.44*D;for(let l=0;l<=360;l+=4){const L=l*D;ec.push(E.mul(M.H,[cos(L),sin(L)*cos(ep),sin(L)*sin(ep)]))}poly(ec,"rgba(255,200,90,.5)",1.4)}
/* constellation lines */
const sel=st.sel;if(SET.lines||sel&&sel.kind=="con"){for(const id in CON){const c=CON[id],on=sel&&sel.kind=="con"&&sel.ref==c;if(!SET.lines&&!on)continue;
cx.strokeStyle=on?"rgba(255,206,120,.95)":`rgba(110,160,255,${.32+.25*vis})`;cx.lineWidth=on?2:1;cx.beginPath();
for(const s of c.strips){let pp=null,pv=null;for(const w of s){let v=E.mul(HP,w);let p=P(v);if(gr&&pv){if(v[2]<0&&pv[2]<0){pp=null;pv=v;continue}if(v[2]<0||pv[2]<0){const t=pv[2]/(pv[2]-v[2]),cut=E.norm([pv[0]+(v[0]-pv[0])*t,pv[1]+(v[1]-pv[1])*t,0]);if(v[2]<0){const q=P(cut);if(q&&pp){cx.moveTo(pp[0],pp[1]);cx.lineTo(q[0],q[1])}pp=null;pv=v;continue}else{pp=P(cut)}}}
if(p&&pp&&hypot(p[0]-pp[0],p[1]-pp[1])<W*.6){cx.moveTo(pp[0],pp[1]);cx.lineTo(p[0],p[1])}pp=p;pv=v}}cx.stroke();
hits.push({kind:"con",ref:c,seg:c.strips})}}
/* stars */
const boost=clamp(sqrt(100/st.fov),.85,2.6),limS=lim+(st.fov<40?1:0);
for(let i=0;i<NS;i++){const m=SM[i];if(m>limS)break;const v=E.mul(HP,[SV[i*3],SV[i*3+1],SV[i*3+2]]);if(gr&&v[2]<0)continue;const p=P(v);if(!p||p[0]<-5||p[0]>W+5||p[1]<-5||p[1]>H+5)continue;
const ext=clamp(v[2]*10+.35,.25,1),a=clamp((limS-m)/1.3,.18,1)*ext,rad=max(.55,(limS+.6-m)*.42)*boost,c=bvc(SB[i]);
if(m<1.6&&vis>.3){const g=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],rad*4);g.addColorStop(0,`rgba(${c},${.35*a})`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(p[0],p[1],rad*4,0,7);cx.fill()}
cx.fillStyle=`rgba(${c},${a})`;cx.beginPath();cx.arc(p[0],p[1],rad,0,7);cx.fill();if(m<4.5||st.fov<50)hits.push({kind:"star",i,x:p[0],y:p[1],r:max(7,rad+5),pri:5-m})}
/* deep-sky objects */
for(const o of DSO){if(o.mag>lim+1.5&&st.fov>60)continue;const v=E.mul(HP,o.v);if(gr&&v[2]<0)continue;const p=P(v);if(!p)continue;const big=o.mag<3||st.fov<70;if(!big||vis<.3)continue;
cx.strokeStyle="rgba(170,255,210,.55)";cx.lineWidth=1;cx.beginPath();cx.arc(p[0],p[1],5,0,7);cx.stroke();if(SET.names&&(st.fov<70||o.mag<1.5))LB.push([o.name,p[0]+8,p[1]+4,"11px system-ui,sans-serif","rgba(170,255,210,.8)",4]);
hits.push({kind:"dso",ref:o,x:p[0],y:p[1],r:12,pri:3})}
/* star names */
if(SET.names&&vis>.25){const thr=st.fov>90?1.6:st.fov>45?2.4:st.fov>20?3.4:4.6;
for(let i=0;i<NS&&SM[i]<=thr;i++){const n=K.N[SH[i]];if(!n||!n[0])continue;const v=E.mul(HP,[SV[i*3],SV[i*3+1],SV[i*3+2]]);if(gr&&v[2]<.01)continue;const p=P(v);if(p)LB.push([n[0],p[0]+6,p[1]-5,"12px system-ui,sans-serif","rgba(230,235,255,.78)",6-SM[i]])}}
/* constellation names */
if(SET.names&&(SET.lines||vis>.3)){for(const id in CON){const c=CON[id];const v=E.mul(HP,c.v);if(gr&&v[2]<.03)continue;const p=P(v);if(!p)continue;
const on=sel&&sel.ref==c;LB.push([c.name,p[0],p[1],"600 12px system-ui,sans-serif",on?"rgba(255,206,120,1)":`rgba(150,185,255,${.45+.35*vis})`,on?20:3,1])}}
/* Sun, Moon and planets */
const PS=E.planets(ms);
for(const pl of PL){const id=pl[0];let v;if(id=="moon")v=lvec({kind:"moon"},ms,M);else v=E.norm(E.mul(HP,PS[id].v));if(gr&&v[2]<-.005)continue;const p=P(v);if(!p||p[0]<-40||p[0]>W+40||p[1]<-40||p[1]>H+40)continue;
if(id!="sun"&&id!="moon"&&PMAG[id]>lim+2)continue;
if(id=="sun"){const rad=max(6,degpx*.27);const g=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],rad*5);g.addColorStop(0,"rgba(255,245,210,.95)");g.addColorStop(.25,"rgba(255,215,120,.45)");g.addColorStop(1,"rgba(255,200,100,0)");cx.fillStyle=g;cx.beginPath();cx.arc(p[0],p[1],rad*5,0,7);cx.fill();cx.fillStyle="#fff6d6";cx.beginPath();cx.arc(p[0],p[1],rad,0,7);cx.fill()}
else if(id=="moon"){const rad=max(7,degpx*.26),ph=E.phase(ms);moonDisk(p,rad,ph,P(E.norm([v[0]+(sv_[0]-v[0])*.02,v[1]+(sv_[1]-v[1])*.02,v[2]+(sv_[2]-v[2])*.02])))}
else{const rad=clamp(4.2-PMAG[id]*.45,2.2,6)*boost*.8;const g=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],rad*3);g.addColorStop(0,pl[2]);g.addColorStop(1,"rgba(255,255,255,0)");cx.globalAlpha=.5;cx.fillStyle=g;cx.beginPath();cx.arc(p[0],p[1],rad*3,0,7);cx.fill();cx.globalAlpha=1;cx.fillStyle=pl[2];cx.beginPath();cx.arc(p[0],p[1],rad,0,7);cx.fill();
if(id=="saturn"){cx.strokeStyle=pl[2];cx.lineWidth=1.2;cx.beginPath();cx.ellipse(p[0],p[1],rad*2.1,rad*.7,-.35,0,7);cx.stroke()}}
LB.push([pl[1],p[0]+9,p[1]-8,"600 12.5px system-ui,sans-serif",id=="sun"?"#ffe6a0":pl[2],15]);hits.push({kind:id=="sun"?"sun":id=="moon"?"moon":"planet",id,x:p[0],y:p[1],r:20,pri:10})}
/* meteor shower radiants (only while a shower is active) */
for(const sh of activeShowers(ms)){const v=E.mul(HP,sh.v);if(gr&&v[2]<0)continue;const p=P(v);if(!p)continue;cx.strokeStyle="rgba(255,190,120,.9)";cx.lineWidth=1.4;cx.beginPath();
for(let k=0;k<8;k++){const a=k*PI/4;cx.moveTo(p[0]+cos(a)*5,p[1]+sin(a)*5);cx.lineTo(p[0]+cos(a)*(k%2?10:14),p[1]+sin(a)*(k%2?10:14))}cx.stroke();
LB.push([sh.name,p[0]+14,p[1]+16,"600 12px system-ui,sans-serif","rgba(255,200,140,.95)",12]);hits.push({kind:"shower",ref:sh,x:p[0],y:p[1],r:18,pri:8})}
/* labels, most important first, skipping any that would overlap one already placed */
LB.sort((a,b)=>b[5]-a[5]);const placed=[];for(const l of LB){cx.font=l[3];const w=cx.measureText(l[0]).width,x=l[6]?l[1]-w/2:l[1],y=l[2];const bx=[x-2,y-12,x+w+2,y+3];
if(bx[2]<0||bx[0]>W||bx[3]<0||bx[1]>H)continue;if(placed.some(q=>bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1]))continue;placed.push(bx);cx.fillStyle=l[4];cx.fillText(l[0],x,y)}
/* horizon line and compass */
if(gr){const pts=[];for(let a=0;a<=360;a+=2)pts.push([cos(a*D),sin(a*D),0]);const g0=SET.ground;SET.ground=0;poly(pts,dayF>.5?"rgba(40,60,40,.8)":"rgba(140,170,140,.55)",1.2);SET.ground=g0;
cx.font="700 13px system-ui,sans-serif";cx.textAlign="center";["N","NE","E","SE","S","SW","W","NW"].forEach((n,k)=>{const p=P([cos(k*45*D),sin(k*45*D),-.02]);if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)return;cx.fillStyle=n=="N"?"#ff8a7a":dayF>.5?"rgba(230,240,220,.9)":"rgba(200,215,200,.85)";cx.fillText(n,p[0],p[1]+16)});cx.textAlign="left"}
/* selection marker */
if(sel&&sel.kind!="con"){const v=lvec(sel,ms,M);if(!(gr&&v[2]<-.01)){const p=P(v);if(p){const t=still?0:(now/600)%(PI*2);cx.strokeStyle="rgba(255,206,120,.95)";cx.lineWidth=2;cx.setLineDash([6,5]);cx.lineDashOffset=-t*4;cx.beginPath();cx.arc(p[0],p[1],15,0,7);cx.stroke();cx.setLineDash([])}}}
banner(hs);dirty=false}
function moonDisk(p,rad,ph,toward){const ang=toward?atan2(toward[1]-p[1],toward[0]-p[0]):0;cx.save();cx.translate(p[0],p[1]);cx.rotate(ang);
const g=cx.createRadialGradient(0,0,rad,0,0,rad*3.2);g.addColorStop(0,"rgba(240,235,220,.18)");g.addColorStop(1,"rgba(240,235,220,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,rad*3.2,0,7);cx.fill();
cx.fillStyle="#2b2d33";cx.beginPath();cx.arc(0,0,rad,0,7);cx.fill();const k=cos(ph.age*D);// +1 new, -1 full
cx.fillStyle="#f3efe2";cx.beginPath();cx.arc(0,0,rad,-PI/2,PI/2,false);cx.ellipse(0,0,rad*Math.abs(k),rad,0,PI/2,-PI/2,k>0);cx.fill();cx.restore()}
function banner(hs){const b=V.querySelector(".sk-ban");if(!b)return;const show=SET.ground&&hs>-6;b.hidden=!show;if(show)b.querySelector("span").textContent=hs>0?"The Sun is up here, so the stars are hidden by daylight.":"It is twilight here, so only the brightest stars and planets show."}

/* ---------- loop ---------- */
let lastT=0;function tick(ts){raf=0;if(!cv||!cv.isConnected)return;if(st.play){const dt=lastT?Math.min(100,ts-lastT):16;st.t+=dt*st.rate;st.live=false;syncTime();dirty=true}lastT=ts;
if(st.live&&!st.play&&Date.now()-lastLive>20000){lastLive=Date.now();st.t=Date.now();syncTime();dirty=true}
if(dirty||(st.sel&&!still))draw();raf=requestAnimationFrame(tick)}
const kick=()=>{dirty=true;if(!raf)raf=requestAnimationFrame(tick)};

/* ---------- info card ---------- */
const lyr=n=>n>=100?Math.round(n).toLocaleString():n;
function info(o){const card=V.querySelector(".sk-card");if(!o){card.hidden=true;return}const ms=st.t,v=lvec(o,ms),aa=E.altaz(v),rs=riseSet(o,ms);let t="",k="",facts=[],desc="",art=null;
const pos=aa.alt>0?`${Math.round(aa.alt)}° above the horizon, toward the ${dirName(aa.az)}`:`Below the horizon now (${Math.round(-aa.alt)}° down)`;
const rsl=rs.always=="up"?"Up all day and night right now":rs.always=="down"?"Does not rise today from here":[rs.rise?"Rises "+fmtT(rs.rise):"",rs.set?"Sets "+fmtT(rs.set):""].filter(Boolean).join(" · ");
if(o.kind=="star"){const n=K.N[SH[o.i]]||["","",""],c=CON[n[2]],m=SM[o.i],bv=SB[o.i];t=n[0]||(n[1]&&c?n[1]+" "+c.gen:"A star");k="Star"+(c?" in "+c.name:"");
facts=[["Brightness",`magnitude ${m.toFixed(1)}${m<1?", one of the brightest stars in the sky":m<2?", a bright star":m>5?", faint, best seen from a dark place":""}`],["Color",bv<0?"blue-white":bv<.3?"white":bv<.6?"yellow-white":bv<.85?"yellow":bv<1.4?"orange":"orange-red"]];
if(n[3])facts.push(["Distance",`about ${lyr(n[3])} light-years`]);if(n[0]&&n[1]&&c)facts.push(["Also called",n[1]+" "+c.gen]);art=STARART[n[0]]||(c?null:null)}
else if(o.kind=="con"){const c=o.ref;t=c.name;k=c.zod?"Constellation of the zodiac":"Constellation";desc=c.mean+".";
const evM=new Date(Date.UTC(2026,2,20)+((c.ra/15-9+24)%24)/24*365.25*864e5).toLocaleString(undefined,{month:"long",timeZone:"UTC"});
facts=[["Best seen",`in the evening around ${evM}`+(c.dec>45?", from the Northern Hemisphere":c.dec<-45?", from the Southern Hemisphere":"")]];
let bi=-1;for(let i=0;i<NS;i++){const n=K.N[SH[i]];if(n&&n[2]==c.id){bi=i;break}}if(bi>=0)facts.push(["Brightest star",starName(bi)]);art="constellations"}
else if(o.kind=="shower"){const sh=o.ref,p=lp(ms),MN=n=>new Date(Date.UTC(2026,n-1,1)).toLocaleString(undefined,{month:"long",timeZone:"UTC"}),top=90-Math.abs(loc.lat-sh.dec);
const yr=peakYear(sh,p),pkMs=fromLocal(yr,sh.pk[0]-1,sh.pk[1],0),ph=E.phase(pkMs);
t=sh.name;k="Meteor shower";desc=`Meteors seem to fly out from this point, called the radiant. They are specks of dust left by ${sh.par}, burning up high in the air.`;
facts=[["Active",`${sh.a[1]} ${MN(sh.a[0])} to ${sh.b[1]} ${MN(sh.b[0])}`],["Peak",`night of ${sh.pk[1]} ${MN(sh.pk[0])} ${yr}`],["At best",`up to about ${sh.zhr} meteors an hour under a very dark sky`],
["Moon at peak",`${Math.round(ph.frac*100)}% lit`+(ph.frac>.6?", which will wash out the fainter meteors":ph.frac<.3?", so the sky will be dark":"")],["From here",top<5?"The radiant stays below the horizon, so few or none can be seen":top<30?"The radiant stays low, so expect fewer meteors":"Best after midnight, when the radiant is high"]];art=sh.art}
else if(o.kind=="dso"){const d=o.ref;t=d.name;k=TYPE[d.type]||"Deep-sky object";desc=d.desc+".";if(d.mag<20)facts=[["Brightness",`magnitude ${(+d.mag).toFixed(1)}`+(d.mag<4.5?", visible to the naked eye from a dark place":", best with binoculars")]];art=d.art}
else{const pl=PL.find(p=>p[0]==o.id);t=pl[1];art=pl[3];if(o.kind=="sun"){k="Our star";desc="Never look straight at the Sun, even with sunglasses, binoculars or a telescope.";}
else if(o.kind=="moon"){const m=E.moon(ms),ph=E.phase(ms);k="Earth's natural satellite";facts=[["Phase",`${ph.name}, ${Math.round(ph.frac*100)}% lit`],["Distance",`${Math.round(m.km).toLocaleString()} km from Earth`]]}
else{const P=E.planets(ms)[o.id];k="Planet";facts=[["Distance",`${(P.au).toFixed(2)} AU (${Math.round(P.au*149.6).toLocaleString()} million km) from Earth`]];if(o.id=="uranus"||o.id=="neptune")desc=o.id=="uranus"?"Just at the edge of what the eye can see; binoculars help.":"Too faint to see without a telescope."}}
facts.unshift(["Where now",pos]);if(rsl)facts.push(["Today",rsl]);const a=getA(art);
card.innerHTML=`<button type="button" class="sk-x" aria-label="Close">×</button><p class="sk-k">${es(k)}</p><h3>${es(t)}</h3>${desc?`<p>${es(desc)}</p>`:""}<dl>${facts.map(f=>`<dt>${es(f[0])}</dt><dd>${es(f[1])}</dd>`).join("")}</dl>
<div class="sk-cb"><button type="button" class="sk-btn" data-c>Center on it</button>${a?`<a class="sk-btn alt" href="#/art/${a.id}">Read: ${es(a.t)}</a>`:""}</div>`;card.hidden=false;
card.querySelector(".sk-x").onclick=()=>{st.sel=null;info(null);kick()};card.querySelector("[data-c]").onclick=()=>center(o)}
function center(o){const v=lvec(o,st.t),aa=E.altaz(v);if(aa.alt<-1&&SET.ground){const rs=riseSet(o,st.t);if(rs.rise){note(`It is below the horizon now. It rises at ${fmtT(rs.rise)}.`,"Go to then",()=>{st.t=rs.rise+30*6e4;st.live=false;syncTime();center(o)});}else note("It does not rise from here today. Try another place, or turn off the ground to see it.");}
const from={az:st.az,alt:st.alt},to={az:aa.az,alt:clamp(aa.alt,-5,89)};let da=((to.az-from.az+540)%360)-180;
if(still){st.az=to.az;st.alt=to.alt;kick();return}const t0=performance.now();const step=ts=>{const k=clamp((ts-t0)/700,0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;st.az=(from.az+da*e+360)%360;st.alt=from.alt+(to.alt-from.alt)*e;kick();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function note(msg,btn,fn){const n=V.querySelector(".sk-note");n.innerHTML=`<span>${es(msg)}</span>${btn?`<button type="button" class="sk-btn">${es(btn)}</button>`:""}<button type="button" class="sk-x" aria-label="Dismiss">×</button>`;n.hidden=false;
if(btn)n.querySelector(".sk-btn").onclick=()=>{n.hidden=true;fn()};n.querySelector(".sk-x").onclick=()=>n.hidden=true;clearTimeout(note.t);note.t=setTimeout(()=>{n.hidden=true},9000)}
function select(o,c){st.sel=o;info(o);if(c)center(o);kick()}

/* ---------- finding things ---------- */
let INDEX=null;function index(){if(INDEX)return INDEX;INDEX=[];PL.forEach(p=>INDEX.push([p[1],{kind:p[0]=="sun"?"sun":p[0]=="moon"?"moon":"planet",id:p[0]}]));
for(const id in CON)INDEX.push([CON[id].name,{kind:"con",ref:CON[id]}]);DSO.forEach(d=>INDEX.push([d.name,{kind:"dso",ref:d}]));SHOW.forEach(h=>INDEX.push([h.name,{kind:"shower",ref:h}]));for(let i=0;i<NS;i++){const n=K.N[SH[i]];if(n&&n[0]&&SM[i]<4)INDEX.push([n[0],{kind:"star",i}])}return INDEX}
const find=q=>{const k=keyOf(q);if(!k)return null;const L=index();return(L.find(x=>keyOf(x[0])==k)||L.find(x=>keyOf(x[0]).startsWith(k))||[])[1]||null};

/* ---------- controls ---------- */
function syncTime(){const p=lp(st.t),d=V.querySelector(".sk-date"),s=V.querySelector(".sk-time"),l=V.querySelector(".sk-tl");if(!d)return;d.value=`${p.y}-${String(p.m+1).padStart(2,"0")}-${String(p.d).padStart(2,"0")}`;s.value=p.min;l.textContent=fmtT(st.t)+", "+fmtD(st.t);
V.querySelector(".sk-now").classList.toggle("on",st.live);if(!st.play){clearTimeout(syncTime.t);syncTime.t=setTimeout(tonightPanel,200)}}
function setLoc(l){loc=l;sv("ep-sky-loc",l);const s=V.querySelector(".sk-place");if(s)s.value=K.CITY.some(c=>c[0]==l.name)?l.name:"@me";syncTime();kick();if(st.sel)info(st.sel)}
function resize(){const w=cv.parentElement.clientWidth,h=cv.parentElement.clientHeight;DPR=min(2,window.devicePixelRatio||1);W=w;H=h;cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);
bg.width=max(60,Math.round(w/5));bg.height=max(40,Math.round(h/5));kick()}
function wholeSky(){st.alt=90;st.az=180;const S=min(W,H)*.235;st.fov=clamp(4*atan((W/2)/(2*S))/D,60,230);kick()}
function tonight(){for(let k=0;k<=36*6;k++){const t=st.t+k*10*6e4,v=sunVec(t);if(asin(clamp(v[2],-1,1))/D<-15){st.t=t+20*6e4;st.live=false;syncTime();kick();return}}note("The Sun does not set far enough here at this time of year for a dark sky.")}

/* ---------- tonight panel ---------- */
const fmtY=ms=>{try{return new Intl.DateTimeFormat(undefined,{timeZone:loc.tz,day:"numeric",month:"short",year:"numeric"}).format(ms)}catch(e){return new Date(ms).toDateString()}};
const sunAlt=ms=>asin(clamp(sunVec(ms)[2],-1,1))/D;
const where=(alt,az)=>(alt>55?"high":alt<20?"low":"")+(alt>80?" overhead":(alt>55?" in the ":alt<20?" in the ":"in the ")+dirName(az));
function nightOf(ms){const p=lp(ms),d=p.min<360?p.d-1:p.d;return fromLocal(p.y,p.m,d,720)}
function peakEclipse(e){const[y,m,d]=e[0].split("-").map(Number),t0=Date.UTC(y,m-1,d)-6*36e5;const sep=t=>{const j=E.jd(t),sv=E.norm(E.mul(E.prec(E.cent(j)),E.planets(t).sun.v)),mv=E.norm(E.moon(t).v);return e[1]=="s"?-dot(sv,mv):dot(sv,mv)};
let bt=t0,bv=9;for(let t=t0;t<=t0+36*36e5;t+=6e5){const v=sep(t);if(v<bv){bv=v;bt=t}}for(let t=bt-6e5;t<=bt+6e5;t+=6e4){const v=sep(t);if(v<bv){bv=v;bt=t}}return bt}
function showerPeakNight(sh){const p=lp(st.t),yr=peakYear(sh,p);const base=fromLocal(yr,sh.pk[0]-1,sh.pk[1],18*60);let bt=base+9*36e5,ba=-99;
for(let k=0;k<=72;k++){const t=base+k*10*6e4;if(sunAlt(t)>-12)continue;const a=asin(clamp(lvec({kind:"shower",ref:sh},t)[2],-1,1))/D;if(a>ba){ba=a;bt=t}}return bt}
let tonKey="",TG=[];
function tonightPanel(){const box=V.querySelector(".sk-ton");if(!box)return;const base=nightOf(st.t),key=loc.name+loc.lat+loc.lon+base;if(key==tonKey)return;tonKey=key;TG=[];
let set=null,rise=null,prev=sunAlt(base);const best={};const NE=["mercury","venus","mars","jupiter","saturn"];
for(let k=1;k<=144;k++){const t=base+k*6e5,a=sunAlt(t);if(prev>-.83&&a<=-.83&&set==null)set=t-6e5*(-.83-a)/(prev-a);if(prev<=-.83&&a>-.83&&set!=null&&rise==null)rise=t-6e5*(a+.83)/(a-prev);prev=a;
if(a<-5&&k%2==0){const M=mats(t),PS=E.planets(t);for(const id of NE){const v=E.norm(E.mul(M.HP,PS[id].v)),aa=E.altaz(v);if(aa.alt>8&&(!best[id]||aa.alt>best[id].alt))best[id]={alt:aa.alt,az:aa.az,t}}}}
const go=(o,t,label,sub,icon,col)=>{TG.push({o,t});return`<button type="button" class="sk-go" data-g="${TG.length-1}"><i aria-hidden="true"${col?` style="color:${col}"`:""}>${icon}</i><b>${es(label)}</b><small>${es(sub)}</small></button>`};
const ph=E.phase(base+12*36e5),mrs=riseSet({kind:"moon",id:"moon"},base);
const sunTxt=set&&rise?`Sunset ${fmtT(set)} · sunrise ${fmtT(rise)}`:set?`Sunset ${fmtT(set)}`:sunAlt(base+12*36e5)>-.83?"The Sun does not set tonight here":"The Sun does not rise here today";
const moonSub=`${ph.name}, ${Math.round(ph.frac*100)}% lit`+(mrs.rise?` · rises ${fmtT(mrs.rise)}`:"")+(mrs.set?` · sets ${fmtT(mrs.set)}`:"");
const mt=mrs.rise&&mrs.rise<base+18*36e5?mrs.rise+60*6e4:base+10*36e5;
const plan=NE.filter(id=>best[id]).sort((a,b)=>best[a].t-best[b].t).map(id=>{const b=best[id],pl=PL.find(p=>p[0]==id);return go({kind:"planet",id},b.t,pl[1],`best around ${fmtT(b.t)}, ${where(b.alt,b.az)}`,"●",pl[2])}).join("");
const p=lp(base+12*36e5),act=SHOW.filter(sh=>inWin(sh,p.m+1,p.d));const nowK=md(p.m+1,p.d);const next=SHOW.filter(sh=>!act.includes(sh)).map(sh=>{let x=md(...sh.pk),dd=(Math.floor(x/100)-p.m-1)*30.4+(x%100-p.d);if(dd<0)dd+=365;return[sh,dd]}).sort((a,b)=>a[1]-b[1])[0];
const shw=act.map(sh=>go({kind:"shower",ref:sh},null,sh.name,`active now · peak on ${sh.pk[1]} ${new Date(Date.UTC(2026,sh.pk[0]-1,1)).toLocaleString(undefined,{month:"long",timeZone:"UTC"})}`,"☄️")).join("")+(next&&next[1]<60?go({kind:"shower",ref:next[0]},null,next[0].name,`next shower · peak on ${next[0].pk[1]} ${new Date(Date.UTC(2026,next[0].pk[0]-1,1)).toLocaleString(undefined,{month:"long",timeZone:"UTC"})}`,"☄️"):"");
const today=`${p.y}-${String(p.m+1).padStart(2,"0")}-${String(p.d).padStart(2,"0")}`,ecl=EV.ECL.filter(e=>e[0]>=today).slice(0,4);
const eh=ecl.map(e=>{const pk=peakEclipse(e),o=e[1]=="s"?{kind:"sun",id:"sun"}:{kind:"moon",id:"moon"},up=altOf(o,pk)>0;
return go(o,pk,`${e[2]} ${e[1]=="s"?"solar":"lunar"} eclipse`,`${fmtY(pk)}, peak about ${fmtT(pk)} · the ${e[1]=="s"?"Sun":"Moon"} is ${up?"up":"down"} here then`,e[1]=="s"?"🌑":"🌕")+`<p class="sk-ew">Seen from: ${es(e[3])}</p>`}).join("");
box.innerHTML=`<div class="sk-tc"><h3>Tonight from ${es(loc.name)}</h3><p class="sk-sub">${es(fmtD(base))} · ${es(sunTxt)}</p>${go({kind:"moon",id:"moon"},mt,"The Moon",moonSub,"🌙")}${plan||`<p class="sk-sub">No bright planets are well placed tonight.</p>`}</div>
<div class="sk-tc"><h3>Meteor showers</h3>${shw||`<p class="sk-sub">No major shower is active for the next few weeks.</p>`}<p class="sk-sub"><a href="#/art/meteors">About meteors and shooting stars</a></p></div>
<div class="sk-tc"><h3>Coming eclipses</h3>${eh||`<p class="sk-sub">No eclipses in the list after this date.</p>`}<p class="sk-sub"><a href="#/art/eclipse">How eclipses happen</a> · predictions by NASA</p></div>`;
box.querySelectorAll(".sk-go").forEach(b=>b.onclick=()=>{const g=TG[+b.dataset.g];let t=g.t;if(g.o.kind=="shower")t=showerPeakNight(g.o.ref);if(t){st.t=t;st.live=false;st.play=0;syncTime()}
const wr=V.querySelector(".sk-wrap");wr.scrollIntoView({behavior:still?"auto":"smooth",block:"center"});select(g.o,true)})}

/* ---------- page ---------- */
R.sky=function(arg){try{window.setCat&&setCat("Space")}catch(e){}scrollTo(0,0);document.title="Planetarium · Encyclopedia Premium";css();
const opts=`<option value="@me">My location (asks permission)</option>`+K.CITY.map(c=>`<option value="${es(c[0])}">${es(c[0])}</option>`).join("");
V.innerHTML=`<div class="sk"><div class="sk-hd"><div><h2>Planetarium</h2><p>The real night sky for any place and time. Drag to look around, pinch or scroll to zoom, and tap anything to learn about it.</p></div>
<label class="sk-find"><span class="sr">Find in the sky</span><input type="search" list="sk-names" placeholder="Find a star, planet or constellation" autocomplete="off"><datalist id="sk-names">${index().map(x=>`<option value="${es(x[0])}">`).join("")}</datalist></label></div>
<div class="sk-wrap"><canvas class="sk-cv" tabindex="0" role="img" aria-label="Map of the night sky. Use the arrow keys to look around and plus or minus to zoom."></canvas>
<div class="sk-ban" hidden><span></span><button type="button" class="sk-btn" data-tonight>Jump to tonight</button></div><div class="sk-note" role="status" hidden></div>
<div class="sk-card" role="region" aria-live="polite" aria-label="About the selected object" hidden></div>
<div class="sk-tools"><button type="button" data-a="whole" title="See the whole sky">Whole sky</button><button type="button" data-a="look" title="Look toward the horizon">Horizon</button><button type="button" data-a="zin" aria-label="Zoom in">+</button><button type="button" data-a="zout" aria-label="Zoom out">−</button><button type="button" data-a="full" aria-label="Full screen">⛶</button></div></div>
<div class="sk-bar"><label class="sk-l"><span>Place</span><select class="sk-place">${opts}</select></label>
<label class="sk-l"><span>Date</span><input type="date" class="sk-date"></label>
<label class="sk-l sk-tw"><span>Time: <b class="sk-tl"></b></span><input type="range" class="sk-time" min="0" max="1435" step="5" aria-label="Time of day"></label>
<div class="sk-tb"><button type="button" class="sk-now">Now</button><button type="button" class="sk-play" aria-pressed="false">Speed up time</button><select class="sk-rate" aria-label="How fast"><option value="60">1 minute per second</option><option value="600" selected>10 minutes per second</option><option value="3600">1 hour per second</option></select></div></div>
<div class="sk-tg" role="group" aria-label="Show on the map">${[["lines","Constellation lines"],["names","Names"],["mw","Milky Way"],["grid","Grid and ecliptic"],["ground","Ground"]].map(t=>`<button type="button" data-t="${t[0]}" aria-pressed="${!!SET[t[0]]}">${t[1]}</button>`).join("")}<button type="button" class="sk-red" aria-pressed="${!!st.red}">Red night mode</button></div>
<section class="sk-ton" aria-label="What's up tonight"></section>
<div class="sk-more"><div><h3>Tips</h3><ul><li>Tap a star, planet, the Moon or a constellation line to find out what it is.</li><li>Turn on <b>Red night mode</b> when you use this outside: red light keeps your eyes used to the dark.</li><li>Use <b>Speed up time</b> to watch the stars rise and set, or pick a date to see the sky on a birthday.</li><li>Turn off <b>Ground</b> to see stars that are below the horizon right now.</li></ul></div>
<div><h3>About this sky</h3><p>Star positions and brightness come from the European Space Agency's Hipparcos catalogue, through the open data of d3-celestial by Olaf Frohn (BSD license). Planet positions use NASA JPL's approximate orbital elements, and the Moon uses the Astronomical Almanac's short formulas, so everything is placed to within a fraction of a degree. The Milky Way is drawn from a simple model of our galaxy's glow.</p><p><a href="#/art/constellations">Constellations and the Night Sky</a> · <a href="#/art/stars">Stars and Galaxies</a> · <a href="#/art/milky">The Milky Way</a></p></div></div></div>`;
cv=V.querySelector(".sk-cv");cx=cv.getContext("2d");bg=document.createElement("canvas");bgx=bg.getContext("2d");
new ResizeObserver(()=>{if(cv.isConnected)resize()}).observe(cv.parentElement);resize();
if(innerWidth<640)st.fov=80;
const place=V.querySelector(".sk-place");place.value=K.CITY.some(c=>c[0]==loc.name)?loc.name:"@me";
place.onchange=()=>{if(place.value=="@me"){if(!navigator.geolocation){note("This browser cannot share its location.");return}navigator.geolocation.getCurrentPosition(p=>setLoc({name:"My location",lat:+p.coords.latitude.toFixed(2),lon:+p.coords.longitude.toFixed(2),tz:devTZ}),()=>{note("Location was not shared, so the sky stays on "+loc.name+".");place.value=K.CITY.some(c=>c[0]==loc.name)?loc.name:"@me"},{timeout:15000,maximumAge:6e5})}
else{const c=K.CITY.find(c=>c[0]==place.value);setLoc({name:c[0],lat:c[1],lon:c[2],tz:c[3]})}};
const dIn=V.querySelector(".sk-date"),tIn=V.querySelector(".sk-time"),setFrom=()=>{const[y,m,d]=dIn.value.split("-").map(Number);if(!y)return;st.t=fromLocal(y,m-1,d,+tIn.value);st.live=false;syncTime();kick();if(st.sel)info(st.sel)};
dIn.onchange=setFrom;tIn.oninput=setFrom;
V.querySelector(".sk-now").onclick=()=>{st.t=Date.now();st.live=true;st.play=0;V.querySelector(".sk-play").setAttribute("aria-pressed","false");syncTime();kick();if(st.sel)info(st.sel)};
const pb=V.querySelector(".sk-play"),rate=V.querySelector(".sk-rate");rate.onchange=()=>st.rate=+rate.value;pb.onclick=()=>{st.play=st.play?0:1;st.rate=+rate.value;pb.setAttribute("aria-pressed",!!st.play);pb.textContent=st.play?"Pause":"Speed up time";lastT=0;kick();if(!st.play&&st.sel)info(st.sel)};
V.querySelectorAll(".sk-tg [data-t]").forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=SET[k]?0:1;sv("ep-sky-set",SET);b.setAttribute("aria-pressed",!!SET[k]);kick()});
const red=V.querySelector(".sk-red"),applyRed=()=>{document.documentElement.classList.toggle("sk-redmode",!!st.red);red.setAttribute("aria-pressed",!!st.red)};red.onclick=()=>{st.red=st.red?0:1;sv("ep-sky-red",st.red);applyRed()};applyRed();
V.querySelector("[data-tonight]").onclick=tonight;
V.querySelector(".sk-tools").onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a=="whole")wholeSky();else if(a=="look"){st.alt=25;st.fov=innerWidth<640?80:100;kick()}else if(a=="zin"){st.fov=clamp(st.fov/1.35,8,230);kick()}else if(a=="zout"){st.fov=clamp(st.fov*1.35,8,230);kick()}
else if(a=="full"){const w=V.querySelector(".sk-wrap");if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen().catch(()=>{})}};
const fi=V.querySelector(".sk-find input");fi.addEventListener("change",()=>{const o=find(fi.value);if(o){select(o,true);fi.blur()}else if(fi.value.trim())note("Nothing called “"+fi.value.trim()+"” found. Try a planet, a bright star or a constellation.")});
// pointer: drag to look around, pinch or wheel to zoom, tap to select
const pts=new Map();let moved=0,d0=0,f0=0;
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(pts.size==2){const[a,b]=[...pts.values()];d0=hypot(a[0]-b[0],a[1]-b[1]);f0=st.fov}});
cv.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);if(!p)return;const S=(W/2)/(2*tan(st.fov/4*D));
if(pts.size==1){const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);st.az=(st.az-dx/S/D/max(.35,cos(st.alt*D))+360)%360;st.alt=clamp(st.alt+dy/S/D,-20,90);kick()}
pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){const[a,b]=[...pts.values()];moved=99;st.fov=clamp(f0*d0/max(10,hypot(a[0]-b[0],a[1]-b[1])),8,230);kick()}});
const up=e=>{const was=pts.has(e.pointerId);pts.delete(e.pointerId);if(was&&moved<6&&e.type=="pointerup"){const r=cv.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)}};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{e.preventDefault();st.fov=clamp(st.fov*Math.exp(e.deltaY*.0012),8,230);kick()},{passive:false});
cv.addEventListener("keydown",e=>{const k=e.key;if(k=="ArrowLeft")st.az=(st.az-5+360)%360;else if(k=="ArrowRight")st.az=(st.az+5)%360;else if(k=="ArrowUp")st.alt=clamp(st.alt+5,-20,90);else if(k=="ArrowDown")st.alt=clamp(st.alt-5,-20,90);else if(k=="+"||k=="=")st.fov=clamp(st.fov/1.25,8,230);else if(k=="-")st.fov=clamp(st.fov*1.25,8,230);else return;e.preventDefault();kick()});
syncTime();if(arg){const o=find(decodeURIComponent(arg));if(o)setTimeout(()=>select(o,true),60)}kick()};
function tap(x,y){let best=null,bd=1e9;for(const h of hits){if(h.kind=="con")continue;const d=hypot(h.x-x,h.y-y);if(d<h.r){const s=d-h.pri*2;if(s<bd){bd=s;best=h}}}
if(best){select(best.kind=="star"?{kind:"star",i:best.i}:best.kind=="dso"||best.kind=="shower"?{kind:best.kind,ref:best.ref}:{kind:best.kind,id:best.id});return}
if(SET.lines){// nearest constellation line within 10 px
const M=mats(st.t),az=st.az*D,al=st.alt*D,f=[cos(al)*cos(az),cos(al)*sin(az),sin(al)],r=[-sin(az),cos(az),0],u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]],S=(W/2)/(2*tan(st.fov/4*D));
const P=v=>{const z=dot(v,f);if(z<-.6)return null;const k=2/(1+z);return[W/2+dot(v,r)*k*S,H/2-dot(v,u)*k*S]};let bc=null,bdist=11;
for(const id in CON){for(const s of CON[id].strips){for(let k=1;k<s.length;k++){const v1=E.mul(M.HP,s[k-1]),v2=E.mul(M.HP,s[k]);if(SET.ground&&v1[2]<0&&v2[2]<0)continue;const a=P(v1),b=P(v2);if(!a||!b)continue;
const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/L,0,1),d=hypot(a[0]+t*dx-x,a[1]+t*dy-y);if(d<bdist){bdist=d;bc=CON[id]}}}}
if(bc){select({kind:"con",ref:bc});return}}
st.sel=null;info(null);kick()}

let cssDone=false;function css(){if(cssDone)return;cssDone=true;document.head.insertAdjacentHTML("beforeend",`<style id="sk-css">
.sk{max-width:1280px;margin:0 auto}
.sk-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:4px 0 14px}.sk-hd h2{font:900 clamp(36px,5.6vw,60px)/1 var(--disp);margin:0 0 8px;background:linear-gradient(100deg,#8fb4ff,#c9a6ff 45%,#ffd38a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
:root[data-theme=light] .sk-hd h2{background:linear-gradient(100deg,#2747a8,#6d3fc0 45%,#b06a00);-webkit-background-clip:text;background-clip:text}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]) .sk-hd h2{background:linear-gradient(100deg,#2747a8,#6d3fc0 45%,#b06a00);-webkit-background-clip:text;background-clip:text}}
.sk-hd p{margin:0;max-width:60ch;color:var(--tx2);line-height:1.55}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.sk-find input{width:min(340px,86vw);padding:11px 14px;border-radius:12px;border:1px solid var(--bd);background:var(--sf);color:var(--tx);font:600 15px system-ui,sans-serif}
.sk-wrap{position:relative;height:min(74vh,760px);min-height:380px;border-radius:20px;overflow:hidden;background:#04060d;box-shadow:0 30px 60px -30px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.06)}
.sk-wrap:fullscreen{height:100vh;border-radius:0}.sk-cv{display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline:none}.sk-cv:active{cursor:grabbing}.sk-cv:focus-visible{box-shadow:inset 0 0 0 3px #8fb4ff}
.sk-ban,.sk-note{position:absolute;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100% - 28px);padding:9px 12px 9px 16px;border-radius:14px;background:rgba(10,14,28,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#eef2ff;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px -12px rgba(0,0,0,.8);z-index:3}
.sk-note{top:auto;bottom:66px}.sk-ban[hidden],.sk-note[hidden],.sk-card[hidden]{display:none}
.sk-btn{border:0;border-radius:10px;padding:8px 13px;background:#eef2ff;color:#0b1020!important;font:700 14px system-ui,sans-serif;cursor:pointer;text-decoration:none!important;white-space:nowrap}.sk-btn.alt{background:transparent;color:#eef2ff!important;box-shadow:inset 0 0 0 1.5px rgba(238,242,255,.5)}
.sk-x{border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px;opacity:.8}
.sk-card{position:absolute;right:14px;top:14px;width:min(330px,calc(100% - 28px));max-height:calc(100% - 90px);overflow:auto;padding:16px 18px;border-radius:18px;background:rgba(10,14,28,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#eef2ff;box-shadow:0 20px 50px -20px rgba(0,0,0,.9),inset 0 0 0 1px rgba(255,255,255,.08);z-index:4;animation:sk-in .35s cubic-bezier(.2,.8,.2,1)}
@keyframes sk-in{from{opacity:0;transform:translateY(10px)}}
.sk-card .sk-x{position:absolute;right:8px;top:6px}.sk-k{margin:0;font:700 12.5px system-ui,sans-serif;color:#ffce78}.sk-card h3{font:900 26px/1.1 var(--disp);margin:2px 0 8px;color:#fff}.sk-card p{margin:0 0 10px;line-height:1.5;color:#d5dcf5}
.sk-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin:0 0 12px;font-size:14px}.sk-card dt{color:#93a0c8;font-weight:600}.sk-card dd{margin:0;color:#eef2ff}.sk-cb{display:flex;flex-wrap:wrap;gap:8px}
.sk-tools{position:absolute;left:12px;bottom:12px;display:flex;gap:6px;flex-wrap:wrap;z-index:2}.sk-tools button{min-width:40px;height:38px;padding:0 12px;border-radius:11px;border:1px solid rgba(255,255,255,.18);background:rgba(10,14,28,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#eef2ff;font:700 14px system-ui,sans-serif;cursor:pointer}.sk-tools button:hover{background:rgba(40,52,90,.85)}
.sk-bar{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:flex-end;margin:14px 2px 10px}.sk-l{display:flex;flex-direction:column;gap:5px;font:700 13px system-ui,sans-serif;color:var(--mu)}.sk-l b{color:var(--hd)}
.sk-l select,.sk-l input[type=date]{padding:9px 10px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx);font:600 15px system-ui,sans-serif}.sk-tw{flex:1;min-width:220px}.sk-time{width:100%;accent-color:#8b5cf6}
.sk-tb{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.sk-tb button,.sk-tb select,.sk-tg button{padding:9px 13px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx);font:700 14px system-ui,sans-serif;cursor:pointer}
.sk-now.on{background:var(--hd);color:var(--bg);border-color:var(--hd)}.sk-play[aria-pressed=true]{border-color:#8b5cf6;color:var(--hd)}
.sk-tg{display:flex;flex-wrap:wrap;gap:8px;margin:0 2px 22px}.sk-tg button[aria-pressed=true]{background:color-mix(in srgb,#8b5cf6 22%,var(--sf));border-color:#8b5cf6;color:var(--hd)}.sk-tg .sk-red[aria-pressed=true]{background:#7a1010;border-color:#c02020;color:#ffd0d0}
.sk-more{display:grid;grid-template-columns:1fr 1.3fr;gap:24px;margin:0 2px 26px}.sk-more h3{font:800 18px var(--disp);color:var(--hd);margin:0 0 8px}.sk-more ul{margin:0;padding-left:18px;line-height:1.6;color:var(--tx2)}.sk-more p{color:var(--tx2);line-height:1.6;margin:0 0 8px;font-size:15px}.sk-more a{color:var(--ac)}
.sk-ton{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:0 2px 26px}.sk-tc{padding:16px 16px 10px;border-radius:16px;border:1px solid var(--bd);background:var(--sf)}.sk-tc h3{font:800 18px var(--disp);color:var(--hd);margin:0 0 4px}
.sk-sub{margin:0 0 10px;color:var(--mu);font-size:14px;line-height:1.45}.sk-sub a{color:var(--ac)}.sk-ew{margin:-4px 0 10px 38px;color:var(--mu);font-size:13px;line-height:1.4}
.sk-go{display:grid;grid-template-columns:28px 1fr;column-gap:10px;align-items:center;width:100%;text-align:left;padding:8px 10px;margin:0 0 8px;border-radius:12px;border:1px solid transparent;background:color-mix(in srgb,#8b5cf6 9%,transparent);color:var(--tx);cursor:pointer;font:inherit}
.sk-go:hover,.sk-go:focus-visible{border-color:#8b5cf6}.sk-go i{grid-row:span 2;font-style:normal;font-size:20px;text-align:center;color:#a78bfa;text-shadow:0 0 1px rgba(0,0,0,.4)}.sk-go b{font-size:15px;color:var(--hd)}.sk-go small{font-size:13px;color:var(--tx2);line-height:1.35}
@media(max-width:900px){.sk-ton{grid-template-columns:1fr}}
html.sk-redmode body::after{content:"";position:fixed;inset:0;background:#ff1a00;mix-blend-mode:multiply;pointer-events:none;z-index:2147483647}html.sk-redmode .sk-wrap:fullscreen::after{content:"";position:absolute;inset:0;background:#ff1a00;mix-blend-mode:multiply;pointer-events:none;z-index:9}
@media(max-width:760px){.sk-more{grid-template-columns:1fr}.sk-wrap{height:68vh;border-radius:16px}.sk-card{top:auto;bottom:62px;right:10px;left:10px;width:auto;max-height:55%}.sk-ban{top:10px;font-size:13px;flex-wrap:wrap;justify-content:center}}
@media (prefers-reduced-motion:reduce){.sk-card{animation:none}}
</style>`)}
// Leaving the page turns red night mode off for the rest of the site.
addEventListener("hashchange",()=>{if(!/^#\/sky/.test(location.hash))document.documentElement.classList.remove("sk-redmode")});
})();
