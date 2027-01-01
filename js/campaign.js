
'use strict'
const $=id=>document.getElementById(id),c=$('field'),g=c.getContext('2d'),bg=new Image,sheet=new Image,frames={}
bg.src=new URL('../assets/images/landfill.webp',import.meta.url)
sheet.src=new URL('../assets/images/robot.webp',import.meta.url)
const {sin,cos,hypot,random,PI,min,max,abs}=Math,clamp=(v,l,h)=>max(l,min(h,v)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function crop(key,x,y,w,h){
 let a=document.createElement('canvas');a.width=w;a.height=h
 let ctx=a.getContext('2d');ctx.drawImage(sheet,x,y,w,h,0,0,w,h)
 let data=ctx.getImageData(0,0,w,h),d=data.data
 for(let i=0;i<d.length;i+=4)if(d[i+2]>=d[i]-6&&d[i+1]>155)d[i+3]=clamp((185-d[i])*6,0,255)
 ctx.putImageData(data,0,0);frames[key]=a
}
function sprites(){
 crop('down',186,221,356,291);crop('up',1262,222,349,290);crop('side',210,608,340,295)
 crop('load',1815,609,313,295);crop('scoop',196,993,364,298);crop('press',734,994,342,295);crop('wave',1271,998,357,289);crop('wink',1785,997,343,290);crop('cube',1260,1590,79,77)
}
function draw(k,x,y,h,flip=false){
 let a=frames[k],w=h*a.width/a.height;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(a,-w/2,-h,w,h);g.restore()
}
// Web Audio clock and instruments
let backing,scoring=false,songs=true,ac,bus,noise,mute=false,beat=0,next=0,motor=0
function audio(){
 if(!window.AudioContext)return
 if(!ac){try{ac=new AudioContext()}catch{return};bus=ac.createGain();bus.connect(ac.destination);backing=ac.createGain();backing.connect(bus);backing.gain.value=+songs
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
 ac.resume().catch(()=>{});bus.gain.value=mute?0:.55
}
function note(f,d,v,delay=0,type='sine',end=f){
 if(!ac||mute)return
 let t=ac.currentTime+delay,o,a=ac.createGain()
 if(type=='noise'){o=ac.createBufferSource();o.buffer=noise;let b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;o.connect(b);b.connect(a)}
 else{o=ac.createOscillator();o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(a)}
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(scoring?backing:bus);o.start(t);o.stop(t+d+.01)
}
$('tunes').onclick=()=>{songs=!songs;audio();if(ac)backing.gain.setTargetAtTime(mode==="chase"?0:+songs,ac.currentTime,.025);$('tunes').classList.toggle('off',!songs);$('tunes').setAttribute('aria-pressed',songs);if(mode!=="chase")note(songs?880:440,.14,.17)}
function fx(k){
 if(k=='tap')note(450,.16,.16,0,'sine',900)
 if(k=='pal'){[620,930,1240,930].forEach((n,i)=>note(n,.19,.21,i*.1,'sine',n*1.28))}
 if(k=='bump'){note(160,.21,.17,0,'triangle',55);note(400,.1,.11,0,'noise')}
 if(k=='leaf'){note(170,.97,.27,0,'sine',660);note(zone==1?490:2100,.95,.29,0,'noise')}
 if(k=='grab'){let f=[420,526,627,790,938,1053,1254,1580][count];note(f,.5,.19,.44);note(2*f,.32,.085,.51)}

 if(k=='chirp'){note(480,.18,.24,0,'sine',940);note(820,.23,.18,.12,'sine',1140)}
 if(k=='grab'){[830,520,230].forEach((f,i)=>{note(f,.22,.21,i*.1,'triangle');note(2*f,.17,.19,i*.1,'noise')});note(1320,.46,.15,.37)}
 if(k=='press'){note(2650,.8,.4,0,'noise');note(260,.67,.18,0,'triangle',65);note(150,.44,.47,.62,'sine',39);note(770,.24,.28,.62,'noise')}
 if(k=='leaf'||k=='win'||k=='bin')(k=='leaf'?[880,1319,1760,2093]:[392,494,587,784,659,784,1047]).forEach((f,i)=>{note(f,.66,.21,i*.115);note(f*1.5,.39,.065,i*.115,'triangle')})
}
function music(moving){
 if(!ac||mute)return
 let now=ac.currentTime
 if(moving&&motor<now){motor=now+.092;note(115,.13,.073,0,'triangle',72);note([850,3200,490][zone],.14,.095,0,'noise');if(zone==2)note(210,.19,.05,0,'sine',340)}
 if(!songs)return
 scoring=true
 if(next<now)next=now
 while(next<now+.15){
 let i=beat%8,b=(beat>>3)%8,r=[48,53,48,55,45,53,55,48][b],hz=n=>[440,494,392][zone]*2**((n-69)/12),t=next-now
 if(i%4==0){note(hz(r-12),.48,.15,t,'triangle');note(116,.21,.11,t,'sine',48)}
 if(i%4==2)[0,b==4?3:4,7,12].forEach((n,j)=>note(hz(r+n),.29,.057,t+j*.016,'triangle'))
 note(i%2?5200:1800,.095,.048,t,'noise')
 let n=[[76,0,79,81,79,0,72,0],[77,0,76,0,72,0,0,69],[72,76,79,0,84,0,79,0],[83,81,79,0,74,0,0,0],[76,0,81,0,84,83,81,0],[77,0,81,79,77,0,72,0],[74,0,79,0,83,0,81,83],[84,0,79,76,72,0,0,0]][b][i]
 if(n){note(hz(n),[.42,.88,.66][zone],.094,t,zone==2?'triangle':'sine');if(zone)note(hz(n)*2,.48,.036,t+.14);note(hz(n)*3,.1,.024,t)}
 next+=(i%2?.224:.29)*[1,1.13,1.26][zone];beat++
 }scoring=false}
$('sound').onclick=()=>{mute=!mute;audio();$('waves').setAttribute('d',mute?'M17 9L24 17M24 9L17 17':'M17 9Q21 13 17 17M20 5Q28 13 20 21');if(!mute&&mode!=='chase')fx('chirp')}
// World geometry and steering
let W,H,z,X,Y,J,R,mode='intro',clock=0,p,items,count,cube,delivered,found,job,route,joy,keys={},idle,particles=[],words=[],guide,winTime,walk=0
let zone=0,unlocked=0,world,bin,leaf,walls,total,pals,terrain,bump=0
const names=['Landfill','Frozen Tundra','Zero-G Dock']
try{unlocked=clamp(parseInt(localStorage.scrapPlant)||0,0,3)}catch{}
const pt=([x,y])=>({x,y})
function menu(){
 mode='map';$('screen').hidden=true;$('map').hidden=false;$('compact').hidden=true
 $('heading').textContent=unlocked===3?'★  ALL ZONES COMPLETE!  ★':unlocked?'★  ZONE '+(unlocked+1)+' UNLOCKED!':'CHOOSE A ZONE'
 Array.from($('cards').children).forEach((el,i)=>{el.disabled=i>unlocked;el.innerHTML='<span>'+(el.disabled?'🔒':i<unlocked?'★ REPLAY':'▶ PLAY')+'</span>';el.onclick=()=>reset(i)})
}
function resize(){
 W=innerWidth;H=innerHeight;let d=min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)
 z=max(H/1086,W/(world||2600),min(.91,H/635));R=clamp(min(W,H)*.132,49,76);J={x:R+25,y:H-R-25}
}
window.onresize=resize;resize()
function reset(i){
 if(i>unlocked||i<0||i>2)return
 zone=i;world=i?1950:2600;resize()
 walls=[[[350,493,565,610],[880,640,1090,770],[1510,640,1720,770],[2035,493,2250,610],[1160,365,1320,450],[1820,800,1970,890],[640,730,766,817]],[[380,540,610,650],[820,325,1050,435],[1120,700,1360,825],[1420,465,1540,570]],[[390,410,580,526],[680,722,905,825],[1050,484,1190,620],[1390,740,1520,845]]][i]
 items=[[[220,395],[450,835],[770,410],[1170,863],[1470,505],[1740,335],[2000,705],[2395,843]],[[210,805],[520,368],[804,762],[1160,543],[1390,328],[1680,838]],[[230,412],[495,793],[799,395],[1020,875],[1340,580],[1710,682]]][i].map(pt)
 pals=[[[575,335],[1300,610],[2220,883]],[[680,480],[1510,715]],[[900,600],[1550,405]]][i].map(pt)
 bin=pt([world-205,i==1?611:374]);leaf=pt([world-630,i==1?890:397])
 if(!i)leaf=pt([1930,387])
 if(i==2)leaf=pt([1620,897])
 total=items.length;beat=next=0;terrain=landscape()
 p={x:195,y:610,vx:0,vy:0,face:'side'};count=0;found=true;delivered=cube=false;route=[];particles=[];words=[];idle=0;job=joy=guide=null;mode='play';keys={}
 $('map').hidden=$('screen').hidden=true;updateButton();audio();fx('chirp')
}
$('start').onclick=()=>{audio();fx('chirp');menu()}
function updateButton(){
 let ready=count>=total&&!cube&&!job
 $('compact').classList.toggle('ready',ready);$('compact').hidden=!ready
}
function compact(){if(mode!='play'||job||cube)return;if(count>=total)act('press',1.35);else say('Collect '+(total-count)+' more!',p)}
$('compact').onclick=compact
function blocked(x,y){return walls.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)}
function clear(a,b){let n=Math.ceil(dist(a,b)/5);for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function go(q){
 idle=0;route=[];fx("tap")
 let goal={x:clamp(q.x,111,world-110),y:clamp(q.y,294,933)}
 for(let [l,t,r,b] of walls)if(goal.x>=l&&goal.x<=r&&goal.y>=t&&goal.y<=b){
 let {x,y}=goal;goal=[{x:l-6,y},{x:r+6,y},{x,y:t-6},{x,y:b+6}].sort((a,b)=>dist(a,goal)-dist(b,goal))[0]}
 let nodes=[{x:p.x,y:p.y,d:0},goal]
 for(let [l,t,r,b] of walls)for(let x of [l-24,r+24])for(let y of [t-24,b+24])nodes.push({x,y})
 for(;;){let a=nodes.filter(n=>!n.done&&n.d!=null).sort((a,b)=>a.d-b.d)[0];if(!a)break
 if(a===goal){while(a.prev){route.unshift(a);a=a.prev}break}
 a.done=true;for(let n of nodes)if(!n.done&&a.d+dist(a,n)<(n.d??Infinity)&&clear(a,n)){n.d=a.d+dist(a,n);n.prev=a}}
}
function objective(){
 return items.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]||(!cube?null:delivered?leaf:bin)
}
function startStick(e){
 let x=e.clientX,y=e.clientY
 if(hypot(x-J.x,y-J.y)<R*1.25){joy={id:e.pointerId,x:0,y:0};c.setPointerCapture(e.pointerId);if(mode==="play")route=[];c.onpointermove(e);return true}
}
c.onpointerdown=e=>{
 if(mode==='chase'){if(chaseDriving)startStick(e);return}
 if(mode!='play'||job)return
 let x=e.clientX,y=e.clientY
 if(guide&&hypot(x-guide.x,y-guide.y)<36)return go(guide.to)
 if(startStick(e))return
 let q={x:x/z+X,y:y/z+Y}
 go([...items,delivered?leaf:bin,...pals].find(a=>abs(q.x-a.x)<86&&q.y>a.y-(a===leaf||a===bin?217:155)&&q.y<a.y+42)||q)
}
c.onpointermove=e=>{if(joy?.id===e.pointerId){let x=e.clientX-J.x,y=e.clientY-J.y,d=max(R*.6,hypot(x,y));joy.x=x/d;joy.y=y/d}}
c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(joy?.id===e.pointerId)joy=null}
window.onkeydown=e=>{if(e.target.tagName=='BUTTON'&&(e.code=='Enter'||(mode!=='play'&&e.code==='Space')))return;keys[e.code]=1;if(mode==='chase')return;if(e.code=='Space'){e.preventDefault();if(mode=='play')compact();else if(mode!='map')menu()}}
window.onkeyup=e=>delete keys[e.code]
window.onblur=()=>{keys={};joy=null}
document.onvisibilitychange=()=>{if(ac)document.hidden?ac.suspend():ac.resume()}
function say(text,a=p,life=1.55){words.push({text,x:a.x,y:a.y-117,life,total:life})}
function burst(a,color,n=14){
 for(let i=0;i<n;i++)particles.push({x:a.x,y:a.y-43,vx:random()*240-120,vy:-random()*200,life:.65+random()*.45,color})
}
function act(k,d,target){
 job={k,d,t:0,target};p.vx=p.vy=0;idle=0;fx(k);updateButton()
 if(k=='grab'){items.splice(items.indexOf(target),1);burst(target,'#fff690')}
 else route=[]
 if(k=='leaf')burst(leaf,'#bbff53',35)
 if(k=='bin')burst(bin,'#66ffc6',30)
}
function finish(){
 let k=job.k;job=null
 if(k=='grab'){count++;say('+1 Scrap');if(count==total)fx('chirp')}
 if(k=='press'){cube=true;burst(p,'#fff7b6');say('To the green bin!');fx('chirp')}
 if(k=='bin'){delivered=true;say(['To the truck!','To the rocket!','Plant it!'][zone],p,1.6)}
 if(k=='leaf'){unlocked=max(unlocked,zone+1);try{localStorage.scrapPlant=unlocked}catch{};fx('win');if(zone<2)menu();else{
 mode='win';winTime=clock;$('screen').hidden=false;$('panel').querySelector('h1').textContent='GREAT JOB!';$('panel').querySelector('h2').textContent='PLANT RESCUED!';$('mission').innerHTML='⭐ ⭐ ⭐<br>Our space garden is growing!';$('start').textContent='PLAY AGAIN'}}
 updateButton()
}
function step(dt){
 if(job){job.t+=dt;if(job.t>=job.d)finish();return}
 let x=joy?.x||0,y=joy?.y||0
 x+=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0);y+=+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 if(x||y)route=[]
 while(route.length&&dist(p,route[0])<5)route.shift()
 if(route.length){let a=route[0],d=max(19,dist(p,a));x=(a.x-p.x)/d;y=(a.y-p.y)/d}
 let v=217/max(1,hypot(x,y)),f=1-Math.exp(-dt*(route.length?17:10))
 p.vx+=(x*v-p.vx)*f;p.vy+=(y*v-p.vy)*f
 let nx=clamp(p.x+p.vx*dt,111,world-110),ny=clamp(p.y+p.vy*dt,294,933)
 if(!blocked(nx,p.y))p.x=nx
 if(!blocked(p.x,ny))p.y=ny
 let speed=hypot(p.vx,p.vy)
 if(speed>15){
 idle=0;walk+=speed*dt;p.face=abs(p.vx)>abs(p.vy)*.77?p.vx<0?'left':'side':p.vy<0?'up':'down'
 if(random()<dt*21)particles.push({x:p.x-p.vx*.23+random()*42-21,y:p.y-9,vx:-p.vx*.16,vy:-38,life:.48,dust:true,color:'#ffebbd'})
 }else idle+=dt
 if((blocked(nx,p.y)||blocked(p.x,ny))&&clock>bump){fx('bump');bump=clock+.85}
 for(let pal of pals)if(!pal.awake&&dist(p,pal)<93){pal.awake=true;burst(pal,'#77ffef');fx('pal')}
 let a=items.find(q=>dist(q,p)<66)
 if(a)act('grab',.85,a)
 else if(!delivered&&cube&&count==total&&dist(p,bin)<91)act('bin',1.3)
 else if(delivered&&dist(p,leaf)<68)act('leaf',1.12)
 else if(!delivered&&dist(p,bin)<80&&!words.length)say(count<total?'Find more scrap!':'Tap COMPACT!')
}
// Canvas artwork
const ink='#362632'
function oval(x,y,w,h,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
function box(x,y,w,h,r,color,line=ink,b=3){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();if(b){g.strokeStyle=line;g.lineWidth=b;g.stroke()}}
function label(s,x,y,size,color='white',stroke=ink){g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px system-ui,sans-serif';g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=size*.2;g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
function arrow(x,y,angle=0,s=1){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);g.beginPath();g.moveTo(-12,-21);for(let [a,b] of [[12,-21],[12,-5],[25,-5],[0,20],[-25,-5],[-12,-5]])g.lineTo(a,b);g.closePath();g.lineJoin='round';g.strokeStyle='#603223';g.lineWidth=8;g.stroke();g.strokeStyle='#fffab1';g.lineWidth=4;g.stroke();g.fillStyle='#ffbd00';g.fill();g.restore()
}
function glow(x,y,r,col){let a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col+'00');oval(x,y,r,r,a)}
function pile(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s)
 oval(0,0,58,14,'#53201666')
 for(let [u,v,a,col] of [[-23,-28,-.9,'#bc5931'],[5,-38,.4,'#91bec4'],[30,-23,-.5,'#ea7035'],[-9,-11,.17,'#e2ab5d']]){
 g.save();g.translate(u,v);g.rotate(a);box(-21,-14,42,28,4,col,ink,4);box(-18,-11,36,4,1,'#ffebac99',ink,0);oval(-13,5,3,3,ink);oval(13,5,3,3,ink);g.restore()}
 g.translate(-27,-18)
 for(let i=0;i<4;i++){g.rotate(PI/4);box(-6,-23,12,46,2,'#86a5ab',ink,3)}
 oval(0,0,17,17,'#91a6b0');oval(0,0,10,10,ink);oval(0,0,6,6,'#65483f');g.restore()
}
function plant(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);oval(0,0,29,9,'#613518')
 box(-4,-43,8,43,4,'#86d538','#214a31')
 for(let i of [-1,1]){g.save();g.scale(i,1);g.translate(0,i*7);g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(-41,-22,-44,-62);g.quadraticCurveTo(-4,-65,0,-30);g.fillStyle=i==1?'#a8f542':'#55d449';g.fill();g.strokeStyle='#164b31';g.lineWidth=4;g.stroke();g.restore()}g.restore()
}
function station(){
 let {x,y}=bin;g.save();g.translate(x,y)
 oval(0,0,105,29,'#67341266')
 for(let i of [-1,1])box(i*53-14,-24,28,31,9,'#34353d')
 box(-75,-97,150,83,12,'#168778',ink,6);box(-64,-81,128,54,7,delivered?'#77c742':'#1bad8a','#115765')
 box(-87,-113,174,28,8,'#72efba',ink,5);box(-74,-108,148,13,6,'#194444')
 label('♻',0,-53,47,'white','#135347');g.restore()
}
function bot(){
 let k=job?.k,t=job?job.t/job.d:0,b=sin(t*PI),moving=hypot(p.vx,p.vy)>15
 let face=k=='grab'?(t<.55?'scoop':'load'):k=='press'?(t<.72?'press':'wink'):k?'wave':p.face=='left'?'side':p.face
 oval(p.x,p.y,58,15,'#54261966');g.save();g.translate(p.x,p.y-(k=='leaf'||k=='bin'?abs(sin(t*PI*3))*25:0))
 g.rotate(k=='press'?sin(t*52)*.038:k?sin(t*12)*.11:0)
 g.scale(1+b*.07,1-b*.09)
 draw(face,0,0,110+(moving?sin(walk*.32)*2:sin(clock*3)*1.4),p.face=='left'&&!k)
 if(k!='leaf'||zone!=2){box(-51,-92,30,22,5,'#ff8143');plant(-36,-92,.53)}
 if(moving&&!k){
 g.save();if(p.face=='left')g.scale(-1,1)
 if(face=='side'){g.translate(-17,-13);g.rotate(.35)}
 for(let j=0;j<4;j++)for(let i of [-1,1]){
 let u=(walk+7*j)%28
 if(face=='side'){if(i==1)box(-34+u*2,-2,6,4,1,'#907666',ink,1)}
 else box(36*i-7,-33+u,14,4,1,'#928275',ink,1)}
 g.restore()}
 g.restore()
 if(k=='press'&&t>.43)for(let i of [-1,1])for(let j=0;j<5;j++)oval(p.x+i*(40+(t-.43)*135+j*5),p.y-55-j*5,14*b,11*b,'#fffce885')
 if(cube&&!delivered){let u=k=='bin'?min(t*1.7,1):0;draw('cube',p.x+(bin.x-p.x)*u,p.y-79+(bin.y-p.y-18)*u-sin(u*PI)*120,45*(1-u))}
}
function drawStick(){
 oval(J.x,J.y,R,R,'#32242e66');g.lineWidth=3;g.strokeStyle='#fff1cfbb';g.stroke()
 for(let i=0;i<4;i++){let a=i*PI/2;oval(J.x+cos(a)*R*.79,J.y+sin(a)*R*.79,3,3,'#ffeabf')}
 let x=J.x+(joy?.x||0)*R*.58,y=J.y+(joy?.y||0)*R*.58
 oval(x,y+4,R*.47,R*.47,ink);oval(x,y,R*.46,R*.46,'#ffae1d');g.strokeStyle='#fff3b3';g.stroke();oval(x-4,y-7,R*.27,R*.2,'#ffd75c')
}
function hud(){
 let s=min(1.16,(W-128)/251,H/350);g.save();g.translate(12,max(12,parseFloat(getComputedStyle($('sound')).top)));g.scale(s,s)
 box(0,0,245,46,16,'#162d42ed',ink,3);pile(27,32,.36);label(count+'/'+total,73,24,19)
 label((zone+1)+'  '+names[zone],170,24,16,'#ffe784');g.restore()
 drawStick()
 let q=objective();guide=null
 if(!job&&q){
 let dx=(q.x-X)*z,dy=(q.y-Y)*z-35
 if(dx<25||dy<65||dx>W-25||dy>H-25||hypot(dx-J.x,dy-J.y)<R*1.3||(!cube&&dx>W-180&&dy>H-104)){
 let u=clamp(dx,50,W-50),v=clamp(dy,99,H-45)
 if(u<J.x+R+24)v=min(v,J.y-R-34)
 if(u>W-190&&!cube)v=min(v,H-138)
 guide={x:u,y:v,to:q};arrow(u,v,Math.atan2(dy-v,dx-u)-PI/2,.87)}
 if(idle>4&&!guide){let a=Math.atan2(q.y-p.y,q.x-p.x),d=82+sin(clock*5)*6
 guide={x:(p.x-X)*z+cos(a)*d,y:(p.y-Y)*z-37+sin(a)*d,to:q};arrow(guide.x,guide.y,a-PI/2,.95)}
 }else if(!job&&!cube)arrow(W-89,H-129+sin(clock*5)*5,0,.8)
 for(let a of words){let size=clamp(W/23,15,23);size=min(size,(W-20)/(a.text.length*.63));let w=size*a.text.length*.31+6;g.globalAlpha=min(1,a.life*3);label(a.text,clamp((a.x-X)*z,w,W-w),max(85,(a.y-Y)*z-18-(a.total-a.life)*22),size,'#fff8bd');g.globalAlpha=1}
}
function play(dt){
 step(dt);if(mode!="play")return;music(hypot(p.vx,p.vy)>15)
 X=clamp(p.x-W/z*.5,0,world-W/z);Y=clamp(p.y-H/z*.56,0,1086-H/z)
 g.save();g.scale(z,z);g.translate(-X,-Y);g.drawImage(terrain,0,0);extras()
 let q=route.at(-1)
 if(q){oval(q.x,q.y,36+sin(clock*7)*7,16+sin(clock*7)*4,'#ffe50655');g.strokeStyle='#fff334';g.lineWidth=6;g.stroke();oval(q.x,q.y,7,5,'white')}
 if(cube&&count==total&&!delivered){glow(bin.x,bin.y-34,153,'#caff8d');arrow(bin.x,bin.y-154+sin(clock*5)*8)}
 station()
 if(delivered){glow(leaf.x,leaf.y-28,112,'#edff9c');arrow(leaf.x,leaf.y-167+sin(clock*5)*7)}
 for(let a of items){
 glow(a.x,a.y-27,95,'#fffcb3');pile(a.x,a.y)
 arrow(a.x,a.y-104+sin(clock*4+a.x)*7,0,.89)
 for(let i=0;i<3;i++){let t=clock*2+i*2+a.x;label('✦',a.x+cos(t)*65,a.y-32+sin(t)*40,16+7*sin(t*3),'#ffffce','#ffc224')}}
 for(let a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;if(!a.dust)a.vy+=365*dt;g.globalAlpha=max(0,a.life*.72);let r=a.dust?21-a.life*28:5;oval(a.x,a.y,r,r,a.color)}
 g.globalAlpha=1;particles=particles.filter(a=>a.life>0)
 words=words.filter(a=>(a.life-=dt)>0);bot();g.restore();hud()
}
function landscape(){
 let canvas=document.createElement('canvas');canvas.width=world;canvas.height=1086
 let h=canvas.getContext('2d'),seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function rect(x,y,w,d,c){h.fillStyle=c;h.fillRect(x,y,w,d)}
 function dot(x,y,w,d,c){h.beginPath();h.ellipse(x,y,w,d,0,0,7);h.fillStyle=c;h.fill()}
 function grad(y,b,...colors){let a=h.createLinearGradient(0,y,0,b);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
 function poly(c,...a){h.beginPath();for(let i=0;i<a.length;i+=2)h.lineTo(a[i],a[i+1]);h.closePath();h.fillStyle=c;h.fill()}
 if(!zone){
 h.drawImage(bg,0,0);h.save();h.translate(world,0);h.scale(-1,1);h.drawImage(bg,0,0,1300,1086,0,0,1300,1086);h.restore()
 }else if(zone==1){
 rect(0,0,world,1086,grad(0,345,'#3078ad','#9be6fa','#fff'))
 for(let j=0;j<2;j++)for(let x=-160;x<2100;x+=80+rand()*210){
 let y=rand()*110+j*66,w=130+rand()*134
 poly(j?'#488ab2':'#90c5dd',x-w,315,x,y,x+w,315)
 poly('#e9ffff',x-w,315,x,y,x+w*.43,y+(315-y)*.43,x+12,y+49,x-28,y+118,x-26,y+68)
 poly('#b1e4f5',x,y,x+w,315,x+w*.62,315,x+32,y+86,x+26,y+106)}
 rect(0,260,world,826,grad(260,1050,'#fcffff','#b3ddf0','#eafaff','#9bcfe8'))
 for(let i=0;i<380;i++){let x=rand()*world,y=275+rand()*790;dot(x,y,rand()*45,rand()*6,'#609acd1c');dot(x,y-4,rand()*53,3,'#ffffff70')}
 for(let i=0;i<4600;i++)dot(rand()*world,260+rand()*825,rand()*3,1,'#5288b239')
 for(let x of [175,1170,1760]){
 h.save();h.translate(x,270);rect(-10,-98,20,98,'#304365');rect(-42,-23,84,23,'#617591');h.rotate(-.55)
 h.beginPath();h.arc(47,-75,68,0,PI);h.fillStyle='#425977';h.fill();dot(47,-75,68,15,'#defaff');rect(44,-125,6,51,'#344465');dot(47,-125,9,9,'#ff6639');h.restore()}
 for(let x=0;x<world;x+=78){poly('#4b92b6',x,1086,x+23,974+rand()*65,x+90,1086);poly('#fff',x,1086,x+23,974+rand()*65,x+31,1050)}
 }else{
 rect(0,0,world,1086,grad(0,1050,'#070d29','#362e67','#075790'))
 for(let i=0;i<970;i++){let r=rand()**5*3+.4;dot(rand()*world,rand()*1086,r,r,'#ffffffbb')}
 dot(932,975,1310,870,'#57c8ff66');dot(932,978,1306,862,grad(116,295,'#f2ffff','#59d2fb','#1b65a2'))
 for(let i=0;i<140;i++){let x=rand()*world;dot(x,149+((x-932)/42)**2+rand()*120,rand()*98,rand()*15,'#e8fff97a')}
 for(let x of [230,890,1620]){
 h.save();h.translate(x,113);h.rotate(x==890?.31:-.29);rect(-143,-5,286,10,'#c7dceb')
 for(let u of [-144,47]){rect(u,-36,97,72,'#a1bfdf');for(let j=0;j<4;j++)for(let k=0;k<3;k++)rect(u+3+j*23,k*23-33,21,20,'#2c4d92')}
 rect(-30,-38,60,76,grad(-38,38,'#fff','#94acc3','#384259'));dot(0,-38,30,10,'#effeff');dot(0,38,30,10,'#364569');dot(0,38,15,6,'#74eaff');h.restore()}
 rect(45,243,1860,763,'#142436')
 for(let y=260;y<955;y+=100)for(let x=70;x<1880;x+=130){
 rect(x,y,127,97,grad(y,y+97,'#a6c5d6','#7493b1','#5b7797'));rect(x+3,y+3,121,3,'#bed5df')
 for(let u of [9,116])for(let v of [12,86])dot(x+u,y+v,3,3,'#3c4b68')}
 for(let y of [238,958])for(let x=47;x<1880;x+=94){rect(x,y,90,31,'#405174');rect(x,y,90,7,'#c3dded');rect(x+18,y+13,54,8,x%3?'#ffd14c':'#73ffff')}
 }
 walls.forEach(([l,t,r,b],index)=>{
 if(!zone&&index<4)return
 let w=r-l,d=b-t
 h.save();h.translate(l,t)
 dot(w/2,d,w*.67,19,'#1930454a')
 if(zone==1 && index%2){
 h.translate(w/2,d/2);h.rotate(index===1?-.23:.29)
 let u=w*.45
 rect(-u,-52,w*.88,95,grad(-52,43,'#fff','#bccee1','#677990','#334367'))
 poly('#aa4e35',-u,-37,-u-38,-59,-u-38,48,-u,30)
 rect(-u+10,-52,22,95,'#bd5539')
 for(let j=0;j<3;j++){dot(-u+53+j*33,-10,15,15,'#364359');dot(-u+53+j*33,-10,10,10,'#6fb2c6')}
 poly('#e76c34',u-14,-52,u+43,0,u-14,43)
 dot(-12,-51,u,10,'#ffffff');dot(0,36,u+12,13,'#ecffff')
 }else if(zone==1){
 for(let i=0;i<5;i++){let x=w*i/5,y=rand()*46-65,q=w*.33
 poly('#28618a',x,d,x-10,y+42,x+q*.5,y,x+q,y+38,x+q*.82,d)
 poly('#66bddb',x,d,x-10,y+42,x+q*.5,y,x+q*.4,d-16)
 poly('#eaffff',x-10,y+42,x+q*.5,y,x+q,y+38,x+q*.55,y+24,x+4,y+79)}
 dot(w/2,d,w*.59,13,'#f4ffff')
 }else{
 rect(-5,-30,w+10,d+36,'#312434');rect(0,-25,w,d+25,grad(-25,d,'#ffb952','#bf5229','#833729'))
 for(let x=10;x<w-10;x+=23){rect(x,5,10,d-18,'#6e301f99');rect(x+10,5,4,d-18,'#ffb360')}
 for(let x of [0,w-16]){rect(x,-25,16,d+25,'#455066');rect(x,-25,5,d+25,'#94acb5')}
 rect(0,-25,w,7,'#ffe4a3');rect(w/2-24,17,48,38,'#fff4c4');rect(w/2-15,29,30,11,'#bc441a')}
 h.restore()})
 return canvas
}
function extras(){
 if(zone==1)for(let i=0;i<140;i++)oval((i*613+clock*28)%world,(i*73+clock*(28+i%30))%1086,3,3,'#ffffffbe')
 if(zone==2)for(let i=0;i<25;i++)glow((i*473+clock*14)%world,80+sin(clock+i)*69,11,'#9bffff')
 for(let a of pals){
 g.save();g.translate(a.x,a.y);oval(0,0,39,9,'#13284850');g.translate(0,-8-(a.awake?abs(sin(clock*5))*19:0))
 box(-5,-67,10,24,4,'#687687');oval(0,-67,9,9,a.awake?'#ffff44':'#fd653d')
 box(-34,-52,68,50,14,a.awake?'#27dbac':'#729cae');box(-27,-44,54,31,10,'#142237')
 for(let j of [-1,1])oval(j*13,-29,6,a.awake?10:2,'#bcffff')
 label(a.awake?'♥':'z',28,-69+sin(clock*3)*6,26,a.awake?'#ff7388':'white');g.restore()}
 let {x,y}=leaf
 g.save();g.translate(x,y)
 oval(0,0,105,30,'#19304d55')
 if(delivered){glow(0,-28,140,'#d6ff59');oval(0,0,96,25,'#befe62aa')}
 if(!zone){
 box(-103,-108,127,88,9,'#ef7931',ink,6);box(24,-88,72,69,11,'#ffc128',ink,6);box(38,-78,47,32,6,'#7fd8ef')
 for(let u of [-63,58]){oval(u,-14,28,28,ink);oval(u,-14,14,14,'#a7b8bf')}
 label('❄',-40,-65,55)
 }else if(zone==1){
 for(let i of [-1,1])box(i*41-16,-61,32,65,14,'#ed6331',ink,5)
 box(-35,-146,70,137,33,'#fff6d7',ink,6);oval(0,-81,23,23,ink);oval(0,-81,17,17,'#47b8de');oval(-5,-86,6,6,'white')
 box(-28,-28,56,21,6,'#515575');if(delivered)glow(0,-4,35,'#ffad20')
 }else{
 box(-76,-128,152,115,56,'#a6ffffbb','#173953',6);box(-87,-43,174,46,12,'#37a786',ink,6);oval(0,-44,65,12,'#603528')
 if(job?.k=='leaf')plant(0,-42,job.t*1.12);else label('♥',0,-83,40,'#aff64c')}
 if(!delivered)label('🔒',0,1,29)
 g.restore()
}

function title(){
 let wide=W>H,s=max(W/1448,H/1086)
 g.drawImage(bg,(W-1448*s)/2,0,1448*s,1086*s)
 let x=wide?W*.763:W*.5,y=wide?H*.806:H*.91,h=wide?min(W*.34,H*.59):min(W*.65,H*.32)
 if(!wide){let bottom=$('choices').getBoundingClientRect().bottom;h=min(h,max(40,H-bottom-26));y=max(y,bottom+h+10)}
 let b=sin(clock*3)
 glow(x,y-h*.55,h*.83,'#fff4ae')
 oval(x,y,h*.48,h*.067,'#53221877')
 g.save();g.translate(x,y);g.rotate(b*.022);draw('wave',0,0,h*(1+.012*b));plant(-h*.32,-h*.79,h*.005);g.restore()
 for(let i=0;i<6;i++){let a=i*1.9+clock*.16;label('✦',x+cos(a)*h*.645,y-h*.56+sin(a)*h*.5,h*(.062+.021*sin(clock*4+i)),'#fffcd9','#ef9623')}
 if(mode=='win')for(let i=0;i<115;i++){g.save();g.translate((i*139+sin(clock*3+i)*28)%W,((clock-winTime)*(116+i%80)+i*127)%H);g.rotate(i+clock*4);g.fillStyle=['#ffeb23','#29efad','#fc593b','#58ceff','#fff'][i%5];g.fillRect(-4,-7,8,14);g.restore()}
}

// Shared canvas and input. Only one renderer owns the frame at any time.
let chaseFrame, chaseDriving=false
function drive(active) {
 chaseDriving=active
 joy=null
 keys={}
}
function enterChase(frame){
 mode='chase'
 drive(false)
 chaseFrame=frame
 $('screen').hidden=true
 if(backing)backing.gain.setTargetAtTime(0,ac.currentTime,.02)
}
function leaveChase(){
 drive(false)
 chaseFrame=null
 mode='intro'
 $('screen').hidden=false
 if(backing)backing.gain.setTargetAtTime(+songs,ac.currentTime,.02)
}
function axes(){
 return {
  x:clamp((joy?.x||0)+ +(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),-1,1),
  y:clamp((joy?.y||0)+ +(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0),-1,1)
 }
}
let last=0
function loop(now){
 let dt=min(.05,(now-last)/1000)
 clock+=dt;last=now
 if(mode==='chase')chaseFrame(dt)
 else if(mode==='play')play(min(.04,dt))
 else if(mode!=='map')title()
 requestAnimationFrame(loop)
}
const ready=Promise.all([sheet.decode(),bg.decode()]).then(()=>{sprites();requestAnimationFrame(loop)})
export { $, g, W, H, bg, drawStick, axes, drive, enterChase, leaveChase, ready,
         oval, box, glow, label, arrow, draw, pile, clamp, audio, ac, mute, songs }
