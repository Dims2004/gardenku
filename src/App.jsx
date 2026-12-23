import { useEffect } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

const styles = `
body{margin:0}
.app{height:100vh;height:100dvh;overflow:hidden;font-family:system-ui,sans-serif;background:#10222b;color:#eaf4f2}
canvas{display:block;touch-action:none}
.bar{position:fixed;left:12px;right:12px;top:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:none}
.bar *{pointer-events:auto}
.app h1{font-weight:700;font-size:19px;margin:0 auto 0 0}
.app button{background:#1d3b47;color:#eaf4f2;border:1px solid #4d7b88;border-radius:20px;padding:8px 14px;cursor:pointer}
.app button.on{background:#ffd166;color:#10222b}
#info{position:fixed;right:12px;bottom:12px;width:300px;max-width:calc(100% - 56px);max-height:38vh;overflow:auto;background:#f4f8f7;color:#10222b;border-radius:12px;padding:14px;font-size:14px}
#info button{display:block;width:100%;text-align:left;margin-top:4px;background:none;color:#10222b;border-radius:6px}
#slide{position:fixed;left:12px;bottom:12px;display:none}
.app .tag{background:#f4f8f7;color:#10222b;padding:3px 8px;border-radius:5px;font-size:12px;cursor:pointer;white-space:nowrap;border:0}
.app #info{box-sizing:border-box}
@media (max-width:700px){
.app .bar{flex-wrap:nowrap;overflow-x:auto;pointer-events:auto;padding-bottom:4px}
.app h1{display:none}
.app .bar button{flex:none;min-height:44px;font-size:13px}
.app #info{left:0;right:0;bottom:0;width:100%;max-width:100%;height:32dvh;max-height:none;border-radius:16px 16px 0 0;padding-bottom:calc(14px + env(safe-area-inset-bottom))}
.app #info button{min-height:44px}
.app #slide{bottom:calc(32dvh + 8px)}
.app .tag{font-size:10px;padding:4px 6px}
}
.app .tag.on{background:#ffd166}
`

function start() {
const V=(x,y,z)=>new THREE.Vector3(x,y,z), $=id=>document.getElementById(id)
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true}); ren.setPixelRatio(Math.min(devicePixelRatio,2)); $('app').prepend(ren.domElement)
const css=new CSS2DRenderer(); Object.assign(css.domElement.style,{position:'fixed',top:0,pointerEvents:'none'}); $('app').insertBefore(css.domElement,$('bar'))
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(45,1,.1,500), orbit=new OrbitControls(cam,ren.domElement)
scene.add(new THREE.HemisphereLight('#fff','#456',2)); const sun=new THREE.DirectionalLight('#fff',1.8); sun.position.set(8,20,12); scene.add(sun)
function M(p,geo,color,x=0,y=0,z=0,extra={}){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.5,...extra}));m.position.set(x,y,z);p.add(m);return m}
const B=(p,w,h,d,c,x,y,z,e)=>M(p,new THREE.BoxGeometry(w,h,d),c,x,y,z,e)
const C=(p,r,h,c,x,y,z,e)=>M(p,new THREE.CylinderGeometry(r,r,h,24),c,x,y,z,e)
const metal={metalness:.8,roughness:.3}
const pcb=(g,w,d,c='#0f7a4a')=>{B(g,w,.12,d,c);for(let x=-w/2+.15;x<w/2;x+=.2)for(const z of [-d/2+.1,d/2-.1])B(g,.07,.2,.07,'#e8b923',x,-.12,z,metal)}
// model 3D tiap komponen
const model={
 esp(g){pcb(g,2.4,1.2,'#16242c');B(g,1,.18,.85,'#c9ced3',-.4,.15,0,metal);B(g,.35,.22,.5,'#aaa',1.05,.17,0,metal);B(g,.3,.1,.3,'#000',.4,.11,0)},
 ph(g){pcb(g,1.4,1,'#1463a8');C(g,.18,.35,'#c9a227',.45,.25,0,metal);C(g,.2,1.8,'#222',-1.2,0,0);M(g,new THREE.SphereGeometry(.24),'#bfe9ff',-1.2,-1.05,0,{transparent:true,opacity:.6})},
 relay(g){pcb(g,1.7,1.2);for(const x of [-.4,.4]){B(g,.6,.6,.7,'#2374d9',x,.36,-.1);B(g,.6,.3,.3,'#2fae66',x,.2,.45)}},
 sonar(g){C(g,.55,.5,'#222');C(g,.35,.52,'#777',0,0,0,metal);B(g,.9,.12,.7,'#1463a8',1.3,0,0)},
 temp(g){C(g,.16,1.5,'#d5dadd',0,0,0,metal);C(g,.1,.9,'#111',0,1.15,0)},
 sht(g){pcb(g,.8,.8,'#6b2fa0');B(g,.3,.15,.3,'#ddd',0,.12,0)},
 rain(g){B(g,1.5,.1,1.5,'#14532d');for(let x=-.6;x<.7;x+=.2)B(g,.07,.04,1.3,'#d9dee0',x,.08,0,metal)},
 flow(g){C(g,.32,1.8,'#222').rotation.z=Math.PI/2;C(g,.65,.55,'#f4f4f4')},
 valve(g){C(g,.3,1.7,'#c79a3b',0,0,0,metal).rotation.z=Math.PI/2;B(g,.9,.8,.7,'#c0392b',0,.65,0)},
 power(g){B(g,1.8,.7,1,'#b9c0c6',0,0,0,metal);for(let x=-.6;x<.7;x+=.3)B(g,.12,.72,.8,'#333',x,0,0)},
 soil(g){B(g,.8,.8,.1,'#15191c',0,.5,0);for(const x of [-.22,.22])B(g,.28,1.4,.1,'#15191c',x,-.6,0);B(g,.4,.25,.14,'#eee',0,.7,.08)},
 batt(g){for(const z of [-.3,.3]){C(g,.27,1.6,'#2b9348',0,0,z).rotation.z=Math.PI/2;C(g,.1,.15,'#ccc',.85,0,z,metal).rotation.z=Math.PI/2}},
 solar(g){B(g,2.4,.1,1.6,'#d9dee0');for(let x=-.8;x<.9;x+=.8)for(const z of [-.38,.38])B(g,.72,.12,.68,'#163a7d',x,.02,z,metal)},
 drip(g){C(g,.1,2.2,'#111').rotation.z=Math.PI/2;for(const x of [-.6,.6]){C(g,.2,.25,'#e85d04',x,-.15,0);M(g,new THREE.SphereGeometry(.11),'#3ab0ff',x,-.55,0)}}
}
// [model, nama, fungsi, harga, sumber] sumber: 1 daftar toko, 2 estimasi pihak ketiga, 0 asumsi
const boxes={
 'Box ESP32 pusat':['#f2b134',[['esp','ESP32 utama','Mengumpulkan data node lewat ESP-NOW dan terhubung ke WiFi rumah.',80000,1],['relay','Relay 2 channel','Sakelar untuk katup.',18000,2],['power','Catu daya 12 V','Menyuplai katup, diturunkan ke 5 V untuk ESP32.',70000,0],['sht','SHT31','Suhu dan kelembapan udara.',45000,0],['rain','Sensor hujan','Menunda siram saat hujan.',15000,0]]],
 'Sistem tor air':['#e8762c',[['ph','Sensor pH + probe','Mengukur pH air. Perlu kalibrasi.',240500,1],['sonar','JSN-SR04T','Level air dalam tor.',60000,0],['temp','DS18B20','Suhu air.',20000,0],['flow','Flow sensor YF-S201','Deteksi mampet atau bocor.',45000,0],['valve','Katup bermotor','Membuka aliran tetes. Harga per buah.',150000,0]]],
 'Node garden':['#57a773',[['esp','ESP32 node','Membaca sensor lalu mengirim data.',80000,1],['soil','Sensor tanah kapasitif','Kelembapan tanah.',15000,0],['batt','Baterai 18650','Daya node.',50000,0],['solar','Panel surya','Mengisi baterai.',75000,0],['drip','Emitter tetes','Mengalirkan air ke akar. Harga per set.',20000,0]]]
}
const source=['asumsi, belum dicek','daftar toko','estimasi pihak ketiga'], rp=n=>'Rp'+n.toLocaleString('id-ID')
const designs={'Desain 1':[[5,-8],[5,0],[5,8],[-5,-8],[-5,0],[-5,8]],'Desain 2':[[6,-8],[0,-8],[-6,-8],[6,0],[-6,0],[6,8],[0,8],[-6,8]],'Desain 3':[[-5,-10],[5,-10],[-5,-4],[5,-4],[-5,5],[5,5],[-5,11],[5,11]]}
let stage=new THREE.Group(), parts=[], clickable=[], current=null, chosen=null, design='Desain 1', goal=null, t=0, amount=1
scene.add(stage)
function label(p,text,y,fn){const e=document.createElement('button');e.className='tag';e.textContent=text;e.style.pointerEvents='auto';e.onclick=fn;const o=new CSS2DObject(e);o.position.y=y;p.add(o);return e}
function reset(pos,target){stage.traverse(o=>{if(o.isCSS2DObject)o.element.remove();o.geometry?.dispose();o.material?.dispose()});scene.remove(stage);stage=new THREE.Group();scene.add(stage);parts=[];clickable=[];chosen=null;const k=Math.max(1,1.1/cam.aspect);goal={p:V(...pos).multiplyScalar(k),t:V(...target)}}
function overview(){
 current=null;$('slide').style.display='none';reset([22,26,26],[0,0,0])
 B(stage,20,.6,30,'#7da35a',0,-.3,0);B(stage,5,4,5,'#f0dcc4',-7,2,-17);M(stage,new THREE.ConeGeometry(4,2,4),'#a8462f',-7,5,-17).rotation.y=Math.PI/4
 const hot=(name,x,z,build,y,text)=>{const g=new THREE.Group();g.position.set(x,0,z);g.userData.go=()=>open(name,text);build(g);stage.add(g);clickable.push(g);label(g,text,y,g.userData.go)}
 designs[design].forEach(([x,z],i)=>hot('Node garden',x,z,g=>{B(g,4,.5,4,'#6e4a2f',0,.25,0);for(const a of [-1,0,1])for(const b of [-1,0,1])M(g,new THREE.IcosahedronGeometry(.4),'#3f8f3a',a*1.2,.8,b*1.2);B(g,.8,.6,.6,'#57a773',1.6,1,1.6)},2,'Garden '+(i+1)))
 const [tz,ez]=design==='Desain 1'?[-12,0]:design==='Desain 2'?[-2,2]:[-.5,2.5]
 hot('Sistem tor air',0,tz,g=>{for(const x of [-1,1])for(const z of [-1,1])C(g,.1,3,'#667',x,1.5,z);C(g,1.3,2,'#e8762c',0,4,0)},6,'Tor air')
 hot('Box ESP32 pusat',0,ez,g=>{C(g,.12,1.4,'#666',0,.7,0);B(g,1.8,1.3,.9,'#f2b134',0,2,0)},3.6,'Box ESP32')
 panel()
}
function open(name,title){
 current={name,title:title||name};$('slide').style.display='block';$('range').value=100;amount=1;t=0;reset([0,13,16],[0,1,0])
 const [color,list]=boxes[name]
 B(stage,3.6,.2,2.6,color,0,-1.4,0);for(const x of [-1.75,1.75])B(stage,.12,1,2.6,color,x,-.9,0);B(stage,3.6,1,.12,color,0,-.9,-1.25)
 const lid=B(stage,3.6,.2,2.6,color,0,-.3,0,{transparent:true,opacity:.45});lid.userData={from:V(0,-.3,0),to:V(0,5.5,0)};parts.push(lid)
 list.forEach((c,i)=>{const g=new THREE.Group();model[c[0]](g);const a=i/list.length*Math.PI*2+.5
  g.userData={from:V(0,-1,0),to:V(Math.cos(a)*6,1+i%2*.8,Math.sin(a)*4.5),info:c,go:()=>select(g)}
  g.userData.tag=label(g,c[1],1.3,g.userData.go);stage.add(g);parts.push(g);clickable.push(g)
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,-1,0),g.userData.to]),new THREE.LineBasicMaterial({color:'#8fd3df'}));stage.add(line);g.userData.line=line})
 panel()
}
function select(g){chosen=g;parts.forEach(p=>p.userData.tag?.classList.toggle('on',p===g));const d=g.userData.to;goal={p:d.clone().add(V(2,3,5)),t:d.clone()};panel()}
function panel(){
 const el=$('info')
 if(!current){el.innerHTML='<b>Pilih bagian kebun</b><br>Klik box ESP32, tor air, atau salah satu garden untuk membongkarnya.';return}
 const list=boxes[current.name][1], c=chosen?.userData.info
 el.innerHTML=`<b>${current.title}</b>`+(c?`<h3>${c[1]}</h3><p>${c[2]}</p><p><b>${rp(c[3])}</b> (${source[c[4]]})</p>`:'<p>Klik komponen untuk melihat lebih dekat.</p>')
 parts.filter(p=>p.userData.info).forEach(p=>{const b=document.createElement('button');b.textContent=`${p.userData.info[1]}: ${rp(p.userData.info[3])}`;b.onclick=()=>select(p);el.append(b)})
 el.insertAdjacentHTML('beforeend',`<p><b>Total satu set: ${rp(list.reduce((s,x)=>s+x[3],0))}</b></p>`)
}
const navs=[]
const nav=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>fn(b);$('bar').append(b);navs.push(b);return b}
const tabs=Object.keys(designs).map(d=>nav(d,()=>{design=d;tabs.forEach(b=>b.classList.toggle('on',b.textContent===d));overview()}))
tabs[0].classList.add('on');nav('Lihat seluruh kebun',overview);let spin=false;nav('Putar otomatis',b=>{spin=!spin;b.classList.toggle('on',spin)})
$('range').oninput=e=>{amount=e.target.value/100}
let down;const ray=new THREE.Raycaster()
ren.domElement.onpointerdown=e=>{down=[e.clientX,e.clientY];goal=null}
ren.domElement.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
 ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 let o=ray.intersectObjects(clickable,true)[0]?.object;while(o&&!o.userData.go)o=o.parent;o?.userData.go()}
const size=()=>{ren.setSize(innerWidth,innerHeight);css.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;if(innerWidth<=700)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.13,innerWidth,innerHeight);else cam.clearViewOffset();cam.updateProjectionMatrix()}
addEventListener('resize',size);size();cam.position.set(40,45,45);overview()
ren.setAnimationLoop(()=>{
 t=Math.min(1,t+.02);const k=amount*(1-Math.pow(1-t,3))
 parts.forEach(p=>{const u=p.userData;p.position.lerpVectors(u.from,u.to,k);if(u.line)u.line.geometry.setFromPoints([V(0,-1,0),p.position])})
 if(chosen)chosen.rotation.y+=.015
 if(goal){cam.position.lerp(goal.p,.07);orbit.target.lerp(goal.t,.07);if(cam.position.distanceTo(goal.p)<.05)goal=null}
 orbit.autoRotate=spin;orbit.update();ren.render(scene,cam);css.render(scene,cam)
})
return () => {
  ren.setAnimationLoop(null); removeEventListener('resize',size); orbit.dispose()
  stage.traverse(o=>{if(o.isCSS2DObject)o.element.remove();o.geometry?.dispose();o.material?.dispose()})
  navs.forEach(b=>b.remove()); css.domElement.remove(); ren.domElement.remove(); ren.dispose()
}
}

export default function App() {
  useEffect(() => start(), [])
  return (
    <div id="app" className="app">
      <style>{styles}</style>
      <div className="bar" id="bar"><h1>Anatomi kebun IoT</h1></div>
      <label id="slide">Bongkar <input id="range" type="range" min="0" max="100" defaultValue="100" /></label>
      <div id="info" />
    </div>
  )
}
