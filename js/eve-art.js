// Static scenery is painted once. All moving sprites use the campaign canvas.
import { g, bg, oval, box, label, pile, glow, draw } from './campaign.js'

const ink='#322937', snow='#fff8d9', blue='#164b72', rust='#9b4e2c'
const tau=Math.PI*2
function path(points,fill,line=ink,width=3){
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.closePath()
  g.fillStyle=fill;g.fill()
  if(width){g.strokeStyle=line;g.lineWidth=width;g.stroke()}
}
function stripe(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function disc(x,y,r,color,border=ink,b=3){
  oval(x,y,r,r,border)
  oval(x,y,r-b,r-b,color)
}
function metal(x,y,w,h,r,base,light=snow){
  box(x,y,w,h,r,base)
  box(x+2,y+2,w-4,h*.57,r*.8,light,ink,0)
}
function brand(x,y,scale){
  g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(-.1)
  oval(0,0,32,19,snow)
  oval(-11,0,17,16,'#de3738')
  oval(10,0,18,16,'#1169b3')
  label('BGO',0,0,19,'white','#173769')
  g.restore()
}

// Sand from the original backdrop, mirrored at the seams. The piles along
// the shoulders sit outside the playable strip, beyond the striped rails.
let ground
function makeGround(){
  const tile=document.createElement('canvas')
  tile.width=1920;tile.height=2160
  const c=tile.getContext('2d')
  c.scale(2,2);c.translate(480,0)
  let seed=114
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    c.save();c.translate(-480+240*(j+j%2),180*(i+i%2));c.scale(j%2?-1:1,i%2?-1:1)
    c.drawImage(bg,568,354,360,270,0,0,240,180)
    c.restore()
  }
  rect(-210,0,420,1080,'#ffdf952b')
  for(let side of [-1,1]){
    c.save();c.scale(side,1)
    rect(207,0,280,1080,'#72351ec4')
    for(let i=0;i<600;i++){
      const x=233+rand()*267,y=rand()*1080,r=5+rand()*33
      c.save();c.translate(x,y);c.rotate(rand()*5)
      rect(-r+3,-r*.58+6,2*r,1.2*r,'#421f1f88')
      rect(-r,-r*.58,2*r,1.16*r,'#543736')
      rect(3-r,3-r*.58,2*r-6,1.16*r-6,['#be683c','#ea984a','#637278','#ab7153','#93655b','#d28541'][i%6])
      rect(3-r,3-r*.58,2*r-6,2,'#ffdd9d99')
      for(let k=-1;k<=1;k++)rect(k*r*.6-2,5-r*.58,4,r-8,'#61342a88')
      if(i%4===1){
        dot(0,0,r,'#372933');dot(0,0,r*.86,'#5d4a43');dot(0,0,r*.55,'#271e29');dot(0,0,r*.35,'#99694e')
      }
      c.restore()
    }
    rect(205,0,275,1080,'#67281530')
    rect(202,0,15,1080,'#503135')
    rect(204,0,10,1080,'#ffb11c')
    for(let y=0;y<1080;y+=24){
      c.fillStyle='#58392f';c.beginPath()
      c.moveTo(204,y);c.lineTo(214,y+6);c.lineTo(214,y+18);c.lineTo(204,y+12);c.fill()
    }
    rect(202,0,2,1080,'#fff1bf')
    rect(198,0,4,1080,'#82381766')
    for(let y=0;y<1080;y+=108){
      rect(188,y+18,4,67,'#fff3c59c')
      rect(201,y+5,17,12,'#442b2a')
      rect(203,y+6,13,8,'#a88361')
      dot(210,y+9,2,'#ffe9ae')
    }
    for(let x of [42,113,151]){
      rect(x-9,0,18,1080,'#b2633114')
      for(let y=0;y<1080;y+=9) rect(x-9,y,17,4,'#a8622617')
    }
    c.restore()
  }
  // Break up repeating texture in the center with faint sand scuffs.
  for(let i=0;i<280;i++){
    const x=rand()*360-180,y=rand()*1080
    c.save();c.translate(x,y);c.rotate(rand()*.7-.35)
    rect(-22,0,rand()*45,1+rand()*9,i%2?'#b8612310':'#fff6b818')
    c.restore()
  }
  for(let i=0;i<1700;i++){
    const x=rand()*390-195,y=rand()*1080,r=rand()**4*4
    rect(x,y,r*2,r,'#92452a44');rect(x,y-1,r*2,.8,'#fff8bf77')
  }
  return tile
}
export function road(distance,top,bottom,gravel,length,halfWidth){
  ground ||= makeGround()
  const y0=distance%1080
  for(let y=y0-Math.ceil((y0-top)/1080)*1080;y<bottom;y+=1080)
    g.drawImage(ground,-480,y,960,1080)
  for(const [start,end] of gravel){
    const y=distance-end
    if(y>bottom||distance-start<top)continue
    stripe(-201,y,402,end-start,'#764b3e47')
    for(let i=0;i<(end-start)*.49;i++){
      const dy=y+(i*163.14)%(end-start),x=192*Math.sin(i*173)
      if(dy<top||dy>bottom)continue
      stripe(x,dy,3+i%5,3,'#5e393552')
      stripe(x,dy-1,3+i%5,1,'#ffedb488')
    }
  }
  for(let i=0;i<=length;i+=540){
    const y=distance-i
    if(y<top-95||y>bottom+95)continue
    for(let k of [-1,1]){
      g.save();g.translate(174*k,y);g.globalAlpha=.64
      for(let j=0;j<2;j++){
        const u=16*j
        path([[-11,u],[0,u-9],[11,u],[11,u+7],[0,u-1],[-11,u+7]],snow,ink,0)
      }
      g.restore()
      if((i/540+k+1)%2===0){
        box(k*222-21,y-41,42,82,8,'#623535')
        for(let j=0;j<3;j++)metal(k*222-15,y-35+j*24,30,20,4,'#bf5626','#ffbf2b')
      }
    }
    g.save()
    const narrow=halfWidth<293
    g.translate((i%1080?1:-1)*(narrow?234:252),y+12)
    if(narrow){
      g.scale(.68,.68)
      g.rotate(i%1080?-Math.PI/2:Math.PI/2)
    }else g.rotate(i%1080 ? .11 : -.14)
    metal(-41,-28,82,56,8,'#bbad8a',snow)
    brand(0,-10,.85);label(['SALVAGE','YARD 7','REUSE'][i/540%3],0,14,12,snow,blue)
    g.restore()
  }
  // Painted waypoints give the child landmarks on repeat runs.
  for(const [at,text] of [[410,'01'],[3020,'02'],[5740,'03']]){
    const y=distance-at
    if(y<top-75||y>bottom+75)continue
    g.save();g.globalAlpha=.44
    label(text,0,y,52,'#fff8d4','#d08645')
    for(let side of [-1,1])for(let i of [-1,1])
      stripe(side*86-33,y+i*8,66,5,snow)
    g.restore()
  }
  const finish=distance-length
  if(finish>top-70){
    stripe(-200,finish-22,400,44,ink)
    for(let i=0;i<20;i++)stripe(i*20-200,finish-20+i%2*20,20,20,snow)
    label('PICKUP',0,finish-53,28,snow,ink)
  }
}

function car(seed){
  const paint=seed%3===0?'#d85b36':seed%3===1?'#328a91':'#7092ab'
  for(let x of [-39,35])for(let y of [-32,20])box(x-11,y,22,12,4,'#574039')
  box(-60,-22,120,48,9,'#a7ada4')
  box(-56,-28,112,55,13,paint)
  for(let i of [-1,1]){
    box(50,14*i-6,8,13,3,'#ffdd8c',ink,2)
    box(-55,15*i-5,6,10,2,'#fc4538',ink,2)
    stripe(-40,23*i,78,2,'#ffd9a477')
  }
  box(-38,-21,66,42,9,'#275067')
  path([[17,-18],[24,-15],[24,11],[13,17]],'#77b6bd',ink,1)
  box(-26,-22,39,44,6,paint)
  stripe(-22,-18,31,3,'#fff2ae99')
  for(const [x,y,r] of [[-29,14,7],[36,-13,9],[43,-7,5],[-17,7,4],[-47,-8,5]])
    disc(x,y,r,rust,'#793529',1)
  stripe(32,3,13,2,ink);stripe(32,8,13,2,ink)
  stripe(-8,16,12,2,'#fff4cb88')
}
function cart(){
  for(let x of [-20,21])for(let y of [-23,15])box(x-5,y,11,8,3,'#424455',ink,2)
  box(-29,-19,60,38,5,'#789196')
  box(-24,-15,51,30,3,'#474959',ink,1)
  for(let i=-23;i<28;i+=8)stripe(i,-16,3,32,'#d3eeeb')
  for(let i=-10;i<13;i+=10)stripe(-24,i,51,2,'#92b9c0')
  box(-38,-20,8,40,3,'#e74332')
  brand(-9,0,.47)
}
export function obstacle(o,x,y,fade){
  g.save();g.translate(x,y);g.globalAlpha=fade
  oval(5,12,o.w+11,o.h+2,'#64362866')
  g.rotate(Math.sin(o.at)*.12)
  switch(o.kind){
    case 'car':car(o.at/10);break
    case 'scrap':pile(0,28,.96);break
    case 'barrel':
      box(-23,-8,46,35,9,'#b1492f')
      box(-23,6,46,9,4,'#ffc542')
      disc(0,-8,25,'#ed6b30')
      disc(0,-8,20,'#a9432e','#ffb743',2)
      disc(9,-13,6,'#adb6ac')
      stripe(-11,-4,18,3,'#ffb53e')
      break
    case 'box':
      metal(-30,-27,60,57,6,'#22629a','#fff5cf')
      stripe(-28,-21,56,6,'#db3f36')
      brand(0,-2,.81);label('FIZZ',0,19,12,snow,blue)
      break
    case 'cart':
      if(o.end<o.x)g.scale(-1,1)
      cart()
      for(let i=0;i<2;i++){
        const u=47+i*14
        path([[u-8,-10],[u,-10],[u+8,0],[u,10],[u-8,10],[u,0]],'#ffeb55',ink,2)
      }
  }
  g.restore()
}

// An antenna-topped survey pod, styled after the campaign's sleeping pals.
export function scout(x,y,s=1){
  g.save();g.translate(x,y);g.scale(s,s)
  box(-3,-31,6,18,3,'#7bb5b9')
  disc(0,-32,6,'#fff35a')
  metal(-17,0,34,26,10,'#0c7a87','#22d4ad')
  for(const i of [-1,1])disc(17*i,12,7,'#ffc64f')
  box(-25,-24,50,37,13,'#66efd7')
  box(-20,-19,40,26,10,'#19344a')
  for(const i of [-1,1])oval(i*9,-6,4,7,'#bbfffd')
  stripe(-5,18,10,3,'#ffe35c')
  g.restore()
}

// Original twin-engine courier, viewed from above.
export function ship(x,y,s,bank,t,loaded,power){
  g.save();g.translate(x,y);g.rotate(bank);g.scale(s,s)
  g.lineJoin='round'
  for(let side of [-1,1]){
    g.save();g.scale(side,1)
    glow(55,43,45,'#6bffff')
    const flame=20+power*17+5*Math.sin(31*t)
    path([[42,26],[68,26],[62,50],[54,36+flame],[47,51]],'#48ebff','#2483b2',2)
    oval(55,36,7,flame*.65,'#effffc')
    path([[9,-43],[42,-26],[77,3],[71,25],[23,17]],'#a2c8cc',ink,4)
    path([[17,-40],[62,-7],[54,11],[12,4]],'#fff9dc',ink,2)
    box(39,12,32,24,7,'#4a5968')
    box(43,23,24,10,4,'#8efbfa')
    box(38,-32,35,55,15,'#e26c30')
    metal(40,-32,31,43,13,'#e6a340','#fffde7')
    box(47,-25,16,21,7,'#20536e',ink,2)
    for(let i=0;i<3;i++)stripe(50,-22+i*6,10,3,'#85e3ed')
    disc(74,6,6,side===1?'#44ffc7':'#ff7057')
    g.restore()
  }
  box(-36,-59,72,103,36,'#76a0b0',ink,4)
  box(-32,-60,64,89,31,'#fffce7',ink,2)
  box(-25,-49,50,28,14,'#21748e')
  box(-20,-45,40,12,6,'#87f3fb',ink,0)
  box(-28,-12,56,52,19,'#233f57')
  box(-23,-8,46,43,16,'#34839b',ink,2)
  if(loaded)scout(0,16,.63)
  else label('07',0,13,23,snow,blue)
  oval(-12,0,6,4,'#eeffff99')
  for(let i of [-1,1])disc(31*i,19,6,'#ffc041')
  g.restore()
}
export function robot(x,y,s,angle,travel,bounce){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(angle)
  oval(3,12,40,30,'#71371766')
  g.translate(0,-bounce)
  // Show the rear sprite foreshortened over animated caterpillar tracks.
  for(const side of [-1,1]){
    box(side*24-9,-23,18,57,7,'#483933')
    for(let j=0;j<6;j++){
      const v=-21+((travel*.56+j*8)%48)
      box(side*24-8,v,16,5,1,'#93715c',ink,1.6)
    }
  }
  g.scale(1,.87)
  draw('up',0,32,76)
  g.restore()
}
