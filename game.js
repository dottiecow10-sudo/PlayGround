import * as THREE from 'https://unpkg.com/three@0.169.0/build/three.module.js';

const mount=document.querySelector('#world');
const scene=new THREE.Scene();scene.background=new THREE.Color('#c7e1eb');scene.fog=new THREE.FogExp2('#c7e1eb',.0029);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,800);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight('#e7f5ff','#61704e',2.05));
const sun=new THREE.DirectionalLight('#fff0d6',3.1);sun.position.set(-65,90,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-115;sun.shadow.camera.right=115;sun.shadow.camera.top=115;sun.shadow.camera.bottom=-115;sun.shadow.bias=-.00015;scene.add(sun);
const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const M={grass:mat('#899b70'),road:mat('#41484a'),side:mat('#b9b7a8'),concrete:mat('#d6d1c2'),white:mat('#f6f0df'),red:mat('#e45d4e'),coral:mat('#f08162'),blue:mat('#85b7c8'),navy:mat('#31515b'),glass:new THREE.MeshPhysicalMaterial({color:'#a9d0d6',roughness:.22,metalness:.1,transparent:true,opacity:.66}),rubber:mat('#22292a'),hub:mat('#c5c6b8',.35,.55),cream:mat('#fff4d6'),wood:mat('#896d4e'),green:mat('#547b59'),darkgreen:mat('#365c48'),brick:mat('#bd8167'),brick2:mat('#d4a080'),yellow:mat('#f2c56b'),skin:mat('#d9a780')};
const boxGeo=new THREE.BoxGeometry(1,1,1),cylGeo=new THREE.CylinderGeometry(1,1,1,12);
function cube(parent,x,y,z,sx,sy,sz,material){const o=new THREE.Mesh(boxGeo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function ball(parent,x,y,z,sx,sy,sz,material,seg=12){const o=new THREE.Mesh(new THREE.SphereGeometry(1,seg,Math.max(8,seg-2)),material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,r,h,material,segments=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function label(text,x,y,z,color='#fff7e6',size=1.1){const can=document.createElement('canvas');can.width=512;can.height=128;const ctx=can.getContext('2d');ctx.fillStyle=color;ctx.font='800 52px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(can);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size*3.1,size*.76),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));mesh.position.set(x,y,z);return mesh}
const ground=cube(scene,0,-.55,0,1200,.5,1200,M.grass);ground.receiveShadow=true;
// A walkable, repeating downtown street grid with raised sidewalks and painted lane marks.
for(let i=-8;i<=8;i++)for(const axis of ['x','z']){const p=i*66;cube(scene,axis==='x'?p:0,-.19,axis==='z'?p:0,axis==='x'?13:.4,.16,axis==='z'?13:.4,M.road);cube(scene,axis==='x'?p-8:0,-.23,axis==='z'?p-8:0,axis==='x'?2:.5,.2,axis==='z'?2:.5,M.side);cube(scene,axis==='x'?p+8:0,-.23,axis==='z'?p+8:0,axis==='x'?2:.5,.2,axis==='z'?2:.5,M.side);}
// Batched road paint keeps the broad city grid crisp without thousands of draw calls.
function instancedBoxes(material,items){const mesh=new THREE.InstancedMesh(boxGeo,material,items.length);const temp=new THREE.Object3D();items.forEach((v,i)=>{temp.position.set(v[0],v[1],v[2]);temp.scale.set(v[3],v[4],v[5]);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)});mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;scene.add(mesh);}
const dashes=[],walks=[];for(let i=-8;i<=8;i++)for(let j=-28;j<=28;j++){const p=i*66,d=j*12;dashes.push([p,-.095,d,.16,.012,5.2],[d,-.095,p,5.2,.012,.16]);}
for(const x of [-66,0,66])for(const z of [-66,0,66])for(let n=-4;n<=4;n++)walks.push([x+n*1.25,-.09,z-7.5,.65,.025,4],[x-7.5,-.09,z+n*1.25,4,.025,.65]);
instancedBoxes(M.yellow,dashes);instancedBoxes(M.white,walks);
// little city blocks, corner shops, maples, street furniture
const buildingMats=[M.brick,M.brick2,mat('#d6c9aa'),mat('#9caeaa'),mat('#c5a890'),mat('#aa7864')];
function tree(x,z,scale=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(g,0,2.1,0,.24*scale,4.2*scale,mat('#75614b'));for(const [dx,dy,dz,r,c] of [[0,4.2,0,1.6,M.green],[-.75,4.8,.2,1.15,M.darkgreen],[.8,4.7,-.15,1.2,mat('#66845b')],[0,5.45,.3,.95,mat('#739363')]])ball(g,dx*scale,dy*scale,dz*scale,r*scale,r*scale,r*scale,c,10);}
function lamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(g,0,2.2,0,.075,4.4,mat('#4b5553'));cube(g,.38,4.25,0,.9,.09,.13,mat('#4b5553'));ball(g,.79,4.2,0,.18,.12,.19,mat('#f5dda7',.3));}
function building(x,z,w,d,h,mi,shop=false){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const wall=buildingMats[mi%buildingMats.length];cube(g,0,h/2,0,w,h,d,wall);cube(g,0,h+.16,0,w+.55,.32,d+.55,mat('#554f49'));cube(g,0,.38,d/2+.03,w,.7,.1,mat('#ebe0ca'));for(let xx=-w/2+1.5;xx<w/2-.4;xx+=3){cube(g,xx,2,d/2+.08,1.25,1.7,.16,M.glass);cube(g,xx,2.9,d/2+.18,1.4,.11,.25,mat('#e6d9c2'));cube(g,xx,1.1,d/2+.14,1.35,.12,.2,mat('#625d55'));}if(shop){cube(g,0,4.1,d/2+.15,w*.7,.74,.18,mi%2?M.navy:M.red);const sign=label(mi===0?'BAKERY':mi===1?'MARKET':'CAFÉ',0,4.11,d/2+.27,'#fff5df',.58);g.add(sign);for(let xx=-w/2+1;xx<w/2;xx+=2.5)cube(g,xx,3.12,d/2+.22,2.2,.1,.65,mat('#f4d28a'));}return g}
for(let ix=-2;ix<=2;ix++)for(let iz=-2;iz<=2;iz++){if(ix===0&&iz===0)continue;const cx=ix*66,cz=iz*66;building(cx+(ix%2?16:-16),cz+(iz%2?15:-15),20+(Math.abs(ix*iz)%3)*3,18,11+(Math.abs(ix+iz)%4)*2,Math.abs(ix*3+iz*5),Math.abs(ix+iz)%3===0);if((ix+iz)%2===0){tree(cx+(ix%2?24:-24),cz+(iz%2?25:-25),.8);lamp(cx+(ix%2?10:-10),cz+(iz%2?25:-25));}}
// identifiable Downtown landmark and distant canal ribbon
const canal=cube(scene,520,-.24,10,75,.12,1000,mat('#80afbd',.25));
const heritage=building(-23,25,24,16,19,0,false);cube(heritage,-23,19.1,16.3,25,.75,.7,M.cream);heritage.add(label('ST. CATHARINES',-23,19.2,16.8,'#31515b',.68));

// Soft-edged, hand-built ice cream delivery van
const truck=new THREE.Group();scene.add(truck);truck.position.set(0,0,0);
const body=new THREE.Group();truck.add(body);
cube(body,0,1.22,0,2.35,1.6,4.15,M.cream);cube(body,0,.72,0,2.38,.35,4.18,M.red);
cube(body,0,1.72,-.18,2.38,.16,3.8,M.white);
// front bonnet and rounded cab
cube(body,0,1.22,-2.14,2.25,.78,.62,M.coral);cube(body,0,1.55,-2.04,2.08,.72,.92,M.red);
cube(body,0,2.04,-1.47,2.12,.12,1.05,M.cream);
const wind=cube(body,0,2.02,-1.98,1.67,.66,.08,M.glass);wind.rotation.x=-.14;
cube(body,-1.08,1.66,-1.57,.1,1.1,.12,M.white);cube(body,1.08,1.66,-1.57,.1,1.1,.12,M.white);
cube(body,-1.2,1.47,-2.4,.08,.23,.16,M.yellow);cube(body,1.2,1.47,-2.4,.08,.23,.16,M.yellow);
cube(body,0,1.35,2.095,1.58,.74,.09,M.glass);cube(body,0,1.35,2.16,1.72,.1,.1,M.white);
// serving window, striped awning and logo
cube(body,0,1.75,.25,1.56,.94,.045,M.glass);cube(body,0,2.27,.28,1.7,.12,.08,M.navy);cube(body,0,1.19,.3,1.8,.12,.1,M.white);
for(let x=-.8;x<=.81;x+=.4)cube(body,x,2.39,.38,.4,.18,.75,Math.round((x+.8)/.4)%2?M.white:M.red);
cube(body,0,2.52,-.22,1.45,.17,.7,M.white);const logo=label('SWEET SCOOPS',0,2.55,-.58,'#d65d4e',.43);body.add(logo);const sideLogo=label('ICE CREAM',0,1.95,2.16,'#e76b54',.36);body.add(sideLogo);
// roof-mounted sculpted cone sign
const signbase=cube(body,0,2.7,-.25,1.2,.11,.6,M.navy);cylinder(body,0,3.2,-.25,.29,.8,M.yellow,16);ball(body,0,3.72,-.25,.38,.35,.37,mat('#f7e6c6'),16);ball(body,-.14,3.86,-.25,.12,.12,.12,M.red,12);ball(body,.14,3.86,-.25,.1,.1,.1,M.coral,12);
// wheels, arches, chrome hubs, bumpers and mirrors
const wheels=[];for(const x of [-1.22,1.22])for(const z of [-1.38,1.42]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.49,.49,.28,20),M.rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.53,z);tire.castShadow=true;truck.add(tire);wheels.push(tire);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.3,16),M.hub);hub.rotation.z=Math.PI/2;hub.position.set(x*1.01,.53,z);truck.add(hub);for(let a=0;a<8;a++){const ang=a*Math.PI/4;const spoke=cube(truck,x*1.02,.53+Math.cos(ang)*.14,z+Math.sin(ang)*.14,.28,.045,.045,M.white);spoke.rotation.x=ang;}}
cube(body,0,.48,-2.5,2.5,.17,.16,M.hub);cube(body,0,.55,2.18,2.5,.16,.14,M.hub);
for(const x of [-1.3,1.3]){cube(body,x,1.77,-1.42,.25,.22,.38,M.navy);cube(body,x*1.12,1.78,-1.38,.2,.17,.22,M.glass)}
const truckShadow=cube(scene,0,.04,0,4,.05,6,mat('#455147'));truckShadow.material.transparent=true;truckShadow.material.opacity=.16;truckShadow.castShadow=false;truckShadow.receiveShadow=false;

// Neighbours wait along the sidewalks; their little gold markers make the route easy to read.
const flavorData=[{name:'Strawberry Swirl',emoji:'🍓',color:'#f18b82'},{name:'Vanilla Bean',emoji:'🍦',color:'#fff1d2'},{name:'Chocolate Fudge',emoji:'🍫',color:'#815744'},{name:'Lemon Sorbet',emoji:'🍋',color:'#f3d567'}];
const names=['Maya','Oliver','Sophie','Ethan','Amira','Theo','Charlotte','Noah','Zoe','Liam','Ava','Jasper','Nina','Max'];
const stops=[[-11,-14],[17,-15],[29,12],[-28,14],[11,29],[-33,-32],[39,-34],[-46,12],[12,48],[51,19],[-52,-46],[46,53],[-15,82],[83,-13]];
const customers=[];
function makeCustomer(x,z,i){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const coat=[mat('#d47758'),mat('#73949b'),mat('#8d7aa0'),mat('#d5a25e'),mat('#66876c'),mat('#b97979')][i%6];const body=cylinder(g,0,.78,0,.27,.85,coat,12);body.scale.x=1.05;ball(g,0,1.42,0,.27,.3,.27,[M.skin,mat('#b77f63'),mat('#ecc5a1')][i%3]);ball(g,0,1.49,.18,.21,.2,.13,mat('#6a5046'));for(const s of [-1,1]){const arm=cylinder(g,s*.35,.85,0,.09,.63,coat,8);arm.rotation.z=s*.2;const leg=cylinder(g,s*.13,.28,0,.1,.48,M.navy,8);leg.rotation.z=s*.04;}const shoes=[];for(const s of [-1,1])shoes.push(cube(g,s*.13,.07,.07,.18,.12,.3,M.rubber));
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.075,8,32),mat('#f3ba59',.4));ring.rotation.x=Math.PI/2;ring.position.y=.12;g.add(ring);const halo=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),mat('#fff0bd',.25));halo.position.y=2.15;g.add(halo);const marker=new THREE.Group();marker.position.set(0,2.52,0);const markerText=label('✦',0,0,0,'#f1ae4d',.5);marker.add(markerText);g.add(marker);
const c={group:g,x,z,index:i,name:names[i],sold:false,flavor:(i*3+1)%flavorData.length,ring,halo,phase:Math.random()*6};customers.push(c);return c;}
stops.forEach(([x,z],i)=>makeCustomer(x,z,i));

let inventory=[4,4,4,4],earnings=0,sold=0,elapsed=0,velocity=0,yaw=0,activeCustomer=null,modalOpen=false,helpOpen=false,finished=false;
const held=new Set();let hornCooldown=0,toastTimer=0,soundOn=false,audioCtx=null;
const $=s=>document.querySelector(s);
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');toastTimer=2.2;}
function playTone(freq=620,duration=.12,type='sine'){if(!soundOn)return;try{audioCtx??=new AudioContext();const o=audioCtx.createOscillator(),gain=audioCtx.createGain();o.type=type;o.frequency.value=freq;gain.gain.setValueAtTime(.055,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(gain);gain.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch{}}
function openOrder(c){if(!c||c.sold||inventory[c.flavor]<=0)return;activeCustomer=c;modalOpen=true;$('#order-modal').classList.remove('hidden');$('#customer-name').textContent=`“${flavorData[c.flavor].name}, please!” they say with a smile.`;$('#requested-flavor').textContent=flavorData[c.flavor].name;$('#requested-emoji').textContent=flavorData[c.flavor].emoji;$('#requested-price').textContent='$6.00';$('#serve-price').textContent='$6.00';$('#avatar').textContent=['☺','☻','🙂','😊','😄'][c.index%5];$('#stock-count').textContent=`🍓 ${inventory[0]}　🍦 ${inventory[1]}　🍫 ${inventory[2]}　🍋 ${inventory[3]}`;$('#serve-button').disabled=false;$('#serve-button').style.opacity='1';$('#serve-button span').textContent='Serve with a smile';playTone(560,.08);}
function closeOrder(){modalOpen=false;$('#order-modal').classList.add('hidden');}
function serve(){if(!activeCustomer||activeCustomer.sold)return;const c=activeCustomer,correct=inventory[c.flavor]>0; if(!correct){toast('That flavour is all scooped out!');return;}inventory[c.flavor]--;c.sold=true;sold++;earnings+=6;$('#earnings').textContent='$'+earnings;$('#sold').textContent=sold;$('#stock-count').textContent=`🍓 ${inventory[0]}　🍦 ${inventory[1]}　🍫 ${inventory[2]}　🍋 ${inventory[3]}`;$('#serve-button span').textContent='A smile delivered!';$('#serve-button b').textContent='+$6';$('#serve-button').style.background='#6d9c73';playTone(740,.2);setTimeout(()=>{closeOrder();toast(`Lovely! +$6 from ${c.name}`);},800);if(sold>=12){finished=true;setTimeout(endShift,1600);}}
function endShift(){if(!finished)return;$('#end-summary').textContent=`You served ${sold} neighbours and earned $${earnings} on your sunny St. Catharines route.`;$('#shift-end').classList.remove('hidden');}
function showHelp(){helpOpen=true;$('#help-modal').classList.remove('hidden');}
function hideHelp(){helpOpen=false;$('#help-modal').classList.add('hidden');}
function resetShift(){inventory=[4,4,4,4];earnings=0;sold=0;elapsed=0;velocity=0;yaw=0;finished=false;customers.forEach(c=>{c.sold=false;c.group.visible=true;});$('#earnings').textContent='$0';$('#sold').textContent='0';$('#shift-end').classList.add('hidden');truck.position.set(0,0,0);toast('A fresh day, a fresh batch!');}
$('#serve-button').addEventListener('click',serve);$('#close-order').addEventListener('click',closeOrder);$('#close-help').addEventListener('click',hideHelp);$('#start-driving').addEventListener('click',hideHelp);$('#restart').addEventListener('click',resetShift);
$('#sound-toggle').addEventListener('click',()=>{soundOn=!soundOn;$('#sound-toggle').textContent=soundOn?'♫':'♩';$('#sound-toggle').style.color=soundOn?'#e78261':'';playTone(680,.1)});
$('#mobile-horn').addEventListener('pointerdown',()=>{playTone(260,.22,'square');toast('♪ Beep beep!');});
document.querySelectorAll('.mobile-controls [data-key]').forEach(b=>{const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();held.add(key);b.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held.delete(key));});
function doInteract(){if(modalOpen){closeOrder();return;}if(helpOpen){hideHelp();return;}if(activeCustomer)openOrder(activeCustomer);else toast('Drive closer to a neighbour to take their order.');}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='e'){doInteract();return;}if(k==='h'){helpOpen?hideHelp():showHelp();return;}if(k==='escape'){if(modalOpen)closeOrder();if(helpOpen)hideHelp();return;}if(k===' '){if(!e.repeat){playTone(260,.22,'square');toast('♪ Beep beep!');}return;}held.add(k);});window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>held.clear());

let last=performance.now();const camTarget=new THREE.Vector3();
function update(dt,now){if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.remove('show');}
const forward=held.has('w')||held.has('arrowup'),back=held.has('s')||held.has('arrowdown'),left=held.has('a')||held.has('arrowleft'),right=held.has('d')||held.has('arrowright');
if(!modalOpen&&!helpOpen&&!finished){if(forward)velocity=Math.min(velocity+8.8*dt,12.5);else if(back)velocity=Math.max(velocity-10*dt,-5.2);else velocity*=Math.max(0,1-1.45*dt);if(Math.abs(velocity)<.035)velocity=0;
const steer=(right?1:0)-(left?1:0);if(steer&&Math.abs(velocity)>.15)yaw+=steer*1.65*dt*Math.sign(velocity);
truck.position.x+=Math.sin(yaw)*velocity*dt;truck.position.z-=Math.cos(yaw)*velocity*dt;truck.position.x=THREE.MathUtils.clamp(truck.position.x,-145,145);truck.position.z=THREE.MathUtils.clamp(truck.position.z,-145,145);truck.rotation.y=yaw;
wheels.forEach(w=>w.rotation.x+=velocity*dt*1.6);elapsed+=dt;}
$('#speed').textContent=Math.round(Math.abs(velocity)*3.6);const progress=Math.min(elapsed/300,1);$('#shift-progress').style.width=(progress*100)+'%';const mins=10*60+Math.round(elapsed*3);$('#clock').textContent=`${String(Math.floor(mins/60)%12||12)}:${String(mins%60).padStart(2,'0')} ${mins<720?'AM':'PM'}`;
let closest=null,closestD=Infinity;for(const c of customers){if(c.sold)continue;const d=Math.hypot(truck.position.x-c.x,truck.position.z-c.z);if(d<closestD){closestD=d;closest=c;}c.group.rotation.y=Math.atan2(truck.position.x-c.x,truck.position.z-c.z);c.halo.position.y=2.15+Math.sin(now*.003+c.phase)*.08;c.ring.material.color.set(d<9?'#ffe096':'#f3ba59');c.group.traverse(o=>{if(o.isMesh&&o.geometry.type==='TorusGeometry')o.material.emissive?.set(d<9?'#a16a1d':'#000000')});}
activeCustomer=closestD<9?closest:null;const prompt=$('#customer-prompt');if(activeCustomer&&!modalOpen){prompt.classList.remove('hidden');$('#prompt-title').textContent=`${activeCustomer.name.toUpperCase()} IS READY`;$('#prompt-copy').textContent=`${flavorData[activeCustomer.flavor].name} · Press E to serve`;}else prompt.classList.add('hidden');
const behind=new THREE.Vector3(Math.sin(yaw)*11,6.1,Math.cos(yaw)*13);camTarget.copy(truck.position).add(behind);camera.position.lerp(camTarget,1-Math.pow(.001,dt));const look=new THREE.Vector3(truck.position.x-Math.sin(yaw)*2,1.1,truck.position.z-Math.cos(yaw)*2);camera.lookAt(look);
truckShadow.position.set(truck.position.x,.035,truck.position.z);truckShadow.rotation.y=yaw;
if(elapsed>=300&&!finished){finished=true;endShift();}
}
function render(now){const dt=Math.min(.04,(now-last)/1000);last=now;update(dt,now);renderer.render(scene,camera);requestAnimationFrame(render);}requestAnimationFrame(render);
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?61:54;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}window.addEventListener('resize',resize);resize();
// A tiny welcome prompt, then the wheel is yours.
setTimeout(()=>toast('Your route is ready — let’s make today sweet.'),700);


