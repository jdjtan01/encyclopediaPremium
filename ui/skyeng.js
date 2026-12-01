/* Astronomy for the Planetarium (ui/sky.js): time, precession, Sun, Moon and planets, and conversion to the local sky.
   Planets use NASA JPL's "Keplerian Elements for Approximate Positions of the Major Planets" (E. M. Standish,
   valid 1800-2050, accurate to a fraction of a degree). The Moon uses the low-precision series from the Astronomical
   Almanac (about 0.3 degrees). Vectors are [x, y, z]; local sky vectors are [north, east, up]. */
(()=>{
const D=Math.PI/180,sin=Math.sin,cos=Math.cos;
const jd=ms=>ms/864e5+2440587.5,cent=j=>(j-2451545)/36525;
const unit=(ra,de)=>{const a=ra*D,d=de*D;return[cos(d)*cos(a),cos(d)*sin(a),sin(d)]};
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const mul=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
const mm=(A,B)=>{const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C};
// Precession from J2000 to the date (IAU 1976 angles).
function prec(t){const s=x=>x/3600*D,z0=s(2306.2181*t+.30188*t*t+.017998*t*t*t),z=s(2306.2181*t+1.09468*t*t+.018203*t*t*t),th=s(2004.3109*t-.42665*t*t-.041833*t*t*t);
const cz0=cos(z0),sz0=sin(z0),cz=cos(z),sz=sin(z),ct=cos(th),st=sin(th);
return[cz0*ct*cz-sz0*sz,-sz0*ct*cz-cz0*sz,-st*cz, cz0*ct*sz+sz0*cz,-sz0*ct*sz+cz0*cz,-st*sz, cz0*st,-sz0*st,ct]}
// Local sidereal time in degrees.
const lst=(j,lon)=>{const t=cent(j);return(((280.46061837+360.98564736629*(j-2451545)+.000387933*t*t+lon)%360)+360)%360};
// Matrix from equatorial coordinates of date to the local sky [north, east, up].
function horiz(j,lat,lon){const th=lst(j,lon)*D,ct=cos(th),st=sin(th),sp=sin(lat*D),cp=cos(lat*D);
return[-sp*ct,-sp*st,cp, -st,ct,0, cp*ct,cp*st,sp]}
// Planet orbital elements at J2000 and their rates per century: a (AU), e, I, L, long. of perihelion, long. of node (degrees).
const EL={mercury:[.38709927,.00000037,.20563593,.00001906,7.00497902,-.00594749,252.25032350,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081],
venus:[.72333566,.00000390,.00677672,-.00004107,3.39467605,-.00078890,181.97909950,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418],
earth:[1.00000261,.00000562,.01671123,-.00004392,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0],
mars:[1.52371034,.00001847,.09339410,.00007882,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343],
jupiter:[5.20288700,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106],
saturn:[9.53667594,-.00125060,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794],
uranus:[19.18916464,-.00196176,.04725744,-.00004397,.77263783,-.00242939,313.23810451,428.48202785,170.95427630,.40805281,74.01692503,.04240589],
neptune:[30.06992276,.00026291,.00859048,.00005105,1.77004347,.00035372,-55.12002969,218.45945325,44.96476227,-.32241464,131.78422574,-.00508664]};
function helio(p,t){const e0=EL[p],a=e0[0]+e0[1]*t,e=e0[2]+e0[3]*t,I=(e0[4]+e0[5]*t)*D,L=e0[6]+e0[7]*t,w=e0[8]+e0[9]*t,O=(e0[10]+e0[11]*t)*D;
let M=((L-w)%360+540)%360-180;M*=D;const om=w*D-O;let E=M+e*sin(M);for(let k=0;k<8;k++)E-=(E-e*sin(E)-M)/(1-e*cos(E));
const x1=a*(cos(E)-e),y1=a*Math.sqrt(1-e*e)*sin(E),co=cos(om),so=sin(om),cO=cos(O),sO=sin(O),cI=cos(I),sI=sin(I);
return[(co*cO-so*sO*cI)*x1+(-so*cO-co*sO*cI)*y1,(co*sO+so*cO*cI)*x1+(-so*sO+co*cO*cI)*y1,(so*sI)*x1+(co*sI)*y1]}
const EPS0=23.43928*D;const ecl2eq=(v,eps)=>[v[0],v[1]*cos(eps)-v[2]*sin(eps),v[1]*sin(eps)+v[2]*cos(eps)];
// Geocentric J2000 equatorial vectors (AU) for the Sun and planets.
function planets(ms){const t=cent(jd(ms)),E=helio("earth",t),out={sun:{v:ecl2eq([-E[0],-E[1],-E[2]],EPS0)}};
for(const p of["mercury","venus","mars","jupiter","saturn","uranus","neptune"]){const h=helio(p,t),g=[h[0]-E[0],h[1]-E[1],h[2]-E[2]];out[p]={v:ecl2eq(g,EPS0),au:Math.hypot(g[0],g[1],g[2]),r:Math.hypot(h[0],h[1],h[2])}}
out.sun.au=Math.hypot(E[0],E[1],E[2]);return out}
// The Moon: ecliptic longitude, latitude and horizontal parallax of date.
function moon(ms){const t=cent(jd(ms)),s=x=>sin(x*D),c=x=>cos(x*D);
const L=218.32+481267.881*t+6.29*s(135+477198.87*t)-1.27*s(259.3-413335.36*t)+.66*s(235.7+890534.22*t)+.21*s(269.9+954397.74*t)-.19*s(357.5+35999.05*t)-.11*s(186.5+966404.03*t);
const B=5.13*s(93.3+483202.02*t)+.28*s(228.2+960400.89*t)-.28*s(318.3+6003.15*t)-.17*s(217.6-407332.21*t);
const P=.9508+.0518*c(135+477198.87*t)+.0095*c(259.3-413335.36*t)+.0078*c(235.7+890534.22*t)+.0028*c(269.9+954397.74*t);
const eps=(23.439291-.0130042*t)*D,lam=L*D,bet=B*D;return{v:ecl2eq([cos(bet)*cos(lam),cos(bet)*sin(lam),sin(bet)],eps),lon:((L%360)+360)%360,par:P,km:6378.14/sin(P*D)}}
const sunLon=ms=>{const v=planets(ms).sun.v,e=[v[0],v[1]*cos(EPS0)+v[2]*sin(EPS0),-v[1]*sin(EPS0)+v[2]*cos(EPS0)];return((Math.atan2(e[1],e[0])/D)%360+360)%360};
// Moon phase: illuminated fraction, age angle (0 new, 180 full) and name.
function phase(ms){const a=((moon(ms).lon-sunLon(ms))%360+360)%360,f=(1-cos(a*D))/2;
const n=a<11.25||a>=348.75?"New Moon":a<78.75?"Waxing crescent":a<101.25?"First quarter":a<168.75?"Waxing gibbous":a<191.25?"Full Moon":a<258.75?"Waning gibbous":a<281.25?"Last quarter":"Waning crescent";return{age:a,frac:f,name:n}}
const altaz=v=>({alt:Math.asin(Math.max(-1,Math.min(1,v[2])))/D,az:((Math.atan2(v[1],v[0])/D)+360)%360});
const toRaDec=v=>{v=norm(v);return{ra:((Math.atan2(v[1],v[0])/D)+360)%360,dec:Math.asin(v[2])/D}};
window.SKYENG={D,jd,cent,unit,norm,mul,mm,prec,lst,horiz,planets,moon,phase,altaz,toRaDec,sunLon};
})();
