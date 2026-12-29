/* Dönen dünya. Globe.init(kutu, yerler, seçilince) -> true; WebGL yoksa false. */
window.Globe=(()=>{
let T,ren,scn,cam,sun,box,cv,labs=[],plane,trail,on=true,lon=30,lat=22,dist=3.2,vlon=.018,vlat=0,drag=null,fl=null,last=0,ban=0,W=0,H=0,ps;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rad=Math.PI/180;
const vec=(la,lo,r=1)=>{const a=(90-la)*rad,b=(lo+180)*rad;return new T.Vector3(-r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b))};
const back=v=>{const n=v.clone().normalize(),la=Math.asin(n.y)/rad;let lo=Math.atan2(n.z,-n.x)/rad-180;if(lo<-180)lo+=360;return[la,lo]};
const sunDir=()=>{const d=new Date(),doy=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,h=d.getUTCHours()+d.getUTCMinutes()/60;return vec(-23.44*Math.cos(2*Math.PI/365*(doy+10)),-(h-12)*15)};
function size(){W=box.clientWidth;H=box.clientHeight;if(!W||!H)return;ren.setSize(W,H,false);cam.aspect=W/H;const wide=W>820;
  dist=wide?3.15:Math.min(5.6,3.1/Math.min(1,W/(H*.62)));if(wide)cam.setViewOffset(W,H,-W*.2,H*.045,W,H);else cam.setViewOffset(W,H,0,-H*.1,W,H);const q=document.getElementById('say').getBoundingClientRect(),r=box.getBoundingClientRect();ban=wide?0:q.bottom-r.top;cam.updateProjectionMatrix()}
function init(el,places,pick){
  T=window.THREE;box=el;ps=places;if(!T||!window.EARTH_DAY)return false;
  try{ren=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return false}
  cv=ren.domElement;box.append(cv);ren.setPixelRatio(Math.min(devicePixelRatio||1,2));scn=new T.Scene();cam=new T.PerspectiveCamera(42,1,.1,60);
  const tl=new T.TextureLoader(),tx=u=>{const t=tl.load(u);t.anisotropy=8;return t};
  sun={value:sunDir()};
  scn.add(new T.Mesh(new T.SphereGeometry(1,96,64),new T.ShaderMaterial({uniforms:{d:{value:tx(EARTH_DAY)},n:{value:tx(EARTH_NIGHT)},s:sun},
   vertexShader:'varying vec2 u;varying vec3 v,w;void main(){u=uv;v=normalize(position);w=cameraPosition-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D d,n;uniform vec3 s;varying vec2 u;varying vec3 v,w;void main(){vec3 N=normalize(v),V=normalize(w);float a=dot(N,normalize(s)),k=smoothstep(-.14,.22,a);
    vec3 D=texture2D(d,u).rgb,L=texture2D(n,u).rgb;float water=smoothstep(.02,.2,D.b-D.r);vec3 day=pow(D,vec3(.82))*(.42+.95*max(a,0.))+vec3(1.,.9,.7)*water*pow(max(dot(N,normalize(normalize(s)+V)),0.),38.)*.55;
    vec3 G=mix(vec3(dot(D,vec3(.3,.5,.2))),D,.55);vec3 night=G*vec3(.3,.37,.56)+vec3(1.9,1.35,.7)*max(0.,L.r*1.25-L.b*.95);vec3 c=mix(night,day,k);c+=vec3(.95,.4,.15)*smoothstep(.16,0.,abs(a))*.13;
    float f=pow(1.-max(dot(N,V),0.),2.6);c+=vec3(.25,.55,1.)*f*(.25+.75*k);gl_FragColor=vec4(c,1.);}`})));
  scn.add(new T.Mesh(new T.SphereGeometry(1.17,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{s:sun},
   vertexShader:'varying vec3 v,w;void main(){v=normalize(position);w=cameraPosition-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 s;varying vec3 v,w;void main(){float f=pow(clamp(-dot(normalize(v),normalize(w))*1.75,0.,1.),2.6);float k=.3+.7*smoothstep(-.4,.5,dot(normalize(v),normalize(s)));gl_FragColor=vec4(vec3(.28,.58,1.)*f*k,f*k);}'})));
  const g=new T.BufferGeometry(),a=[];for(let i=0;i<1500;i++){const z=Math.random()*2-1,t=Math.random()*6.283,r=Math.sqrt(1-z*z);a.push(r*Math.cos(t)*30,z*30,r*Math.sin(t)*30)}
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));scn.add(new T.Points(g,new T.PointsMaterial({color:'#cfdcff',size:1.6,sizeAttenuation:false,transparent:true,opacity:.75})));
  const s=new T.Shape([[0,1],[.13,.7],[.13,.28],[.95,-.2],[.95,-.38],[.13,-.12],[.1,-.62],[.36,-.84],[.36,-.96],[0,-.86],[-.36,-.96],[-.36,-.84],[-.1,-.62],[-.13,-.12],[-.95,-.38],[-.95,-.2],[-.13,.28],[-.13,.7]].map(p=>new T.Vector2(...p)));
  plane=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}));plane.scale.setScalar(.05);plane.visible=false;scn.add(plane);
  labs=places.map(p=>{const b=document.createElement('button');b.className='pin';b.innerHTML='<i></i><span></span>';b.lastChild.textContent=p.n;b.setAttribute('aria-label',p.n+' için uç');b.onclick=()=>pick(p.id);box.append(b);return{b,v:vec(p.la,p.lo,1.005),p}});
  cv.onpointerdown=e=>{if(fl)return;drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);vlon=vlat=0};
  cv.onpointermove=e=>{if(!drag)return;const k=.22*dist/3.2,dx=e.clientX-drag[0],dy=e.clientY-drag[1];vlon=-dx*k;vlat=dy*k;lon+=vlon;lat=Math.max(-75,Math.min(75,lat+vlat));drag=[e.clientX,e.clientY]};
  cv.onpointerup=cv.onpointercancel=()=>drag=null;
  new ResizeObserver(size).observe(box);size();setInterval(()=>sun.value.copy(sunDir()),6e4);requestAnimationFrame(loop);return true}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!on||document.hidden||!W)return;
  let D=dist;
  if(fl){fl.t=Math.min(1,fl.t+dt/fl.dur);const e=ease(fl.t),i=e*fl.c.length,k=Math.min(fl.c.length-1,Math.floor(i)),A=fl.c[k],B=fl.c[Math.min(k+1,fl.c.length-1)],pos=A.clone().lerp(B,i-k);
    trail.geometry.setDrawRange(0,Math.floor(e*trail.geometry.index.count/3)*3);plane.position.copy(pos);const q=fl.c[Math.min(k+2,fl.c.length-1)].clone().sub(fl.c[Math.max(0,k-1)]).normalize(),up=pos.clone().normalize(),x=q.clone().cross(up).normalize(),y=up.clone().cross(x).normalize();plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,up));
    const[la,lo]=back(pos),d=((lo-lon+540)%360)-180,s=Math.min(1,dt*3.2);lon+=d*s;lat+=(Math.max(-62,Math.min(62,la))-lat)*s;D=dist*(1-.17*Math.sin(Math.PI*Math.min(1,fl.t*1.05)))-(fl.t>.86?(fl.t-.86)*dist*2.1:0);fl.tick(e);if(fl.t>=1)end()}
  else if(!drag){if(calm)vlon=vlat=0;else{vlon+=(.018-vlon)*Math.min(1,dt*2.4);vlat*=1-Math.min(1,dt*4)}lon+=vlon*dt*60;lat=Math.max(-75,Math.min(75,lat+vlat*dt*60))}
  cam.position.copy(vec(lat,lon,Math.max(1.6,D)));cam.lookAt(0,0,0);
  ren.render(scn,cam);
  const c=cam.position.clone().normalize(),lim=1/cam.position.length(),used=[];
  for(const l of labs.map(l=>[l,l.v.clone().normalize().dot(c)]).sort((a,b)=>b[1]-a[1])){const[o,k]=l,vis=k>lim+.04;o.b.style.visibility=vis&&!fl?'visible':'hidden';if(!vis||fl)continue;const p=o.v.clone().project(cam),x=(p.x+1)/2*W,y=(1-p.y)/2*H;if(y<ban+14||x>W-20||x<6){o.b.style.visibility='hidden';continue}o.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    const w=o.p.n.length*8+30,free=!used.some(u=>x<u[0]+u[2]&&u[0]<x+w&&Math.abs(y-u[1])<24);o.b.classList.toggle('dot',!free);if(free)used.push([x,y,w])}}
function end(){const f=fl;if(!f)return;fl=null;plane.visible=false;scn.remove(trail);trail.geometry.dispose();trail.material.dispose();vlon=vlat=0;f.done()}
const km=(a,b)=>{const c=Math.sin(a.la*rad)*Math.sin(b.la*rad)+Math.cos(a.la*rad)*Math.cos(b.la*rad)*Math.cos((a.lo-b.lo)*rad);return Math.round(6371*Math.acos(Math.max(-1,Math.min(1,c))))};
return{init,km,end,flying:()=>!!fl,show:v=>{on=v},seen:s=>labs.forEach(l=>l.b.classList.toggle('seen',s.has(l.p.id))),
 look:p=>{lat=Math.max(-50,Math.min(50,p.la));lon=p.lo},
 fly(a,b,tick,done){if(!ren||calm){done();return}if(fl)return;const A=vec(a.la,a.lo),B=vec(b.la,b.lo),w=A.angleTo(B),n=160,c=[];
  for(let i=0;i<=n;i++){const t=i/n,p=A.clone().multiplyScalar(Math.sin((1-t)*w)).add(B.clone().multiplyScalar(Math.sin(t*w))).divideScalar(Math.sin(w)||1).normalize();c.push(p.multiplyScalar(1.006+Math.min(.3,w*.13)*Math.sin(Math.PI*t)))}
  trail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),220,.0038,6),new T.MeshBasicMaterial({color:'#ff5a3c'}));trail.geometry.setDrawRange(0,0);scn.add(trail);plane.visible=true;
  fl={c,t:0,dur:3.2+w*1.1,tick,done}}}})();
