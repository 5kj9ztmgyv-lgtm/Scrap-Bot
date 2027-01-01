import { $, g, W, H, axes, clamp, drawStick, arrow, oval, glow, label, box } from './campaign.js'
import { route as R, rows, bounds } from './eve-course.js'
import { road, obstacle, scout, ship, robot } from './eve-art.js'

const unit=v=>clamp(v,0,1)
const smooth=v=>unit(v)**2*(3-2*unit(v))
const mix=(a,b,t)=>a+(b-a)*t
const amber='#ffcc55', lime='#a5f672', coral='#ff917a'

function course(){
  return rows.flatMap(([at,...items])=>items.map(([kind,x,end])=>{
    const [w,h]=bounds[kind]
    return {kind,x,end,at,w,h,hit:false}
  }))
}
// Anchor cart motion to the scrolling road. Every approach gives the same
// warning distance, including after braking, a bump, or a rotation.
function position(o,distance){
  if(o.end==null)return o.x
  return mix(o.x,o.end,smooth((distance-o.at+R.cartLead)/(R.cartLead+100)))
}

export class Chase {
  constructor(speed,sound){
    this.speed=speed
    this.sound=sound
    this.items=course()
    this.phase='pickup'
    this.time=this.elapsed=this.distance=this.x=this.vx=0
    this.cooldown=this.slow=this.kick=this.shield=this.warning=this.lost=0
    this.gap=R.cruiseGap
    this.ratio=0
    this.trail=[]
    this.dust=[]
    this.prevMark=-10
  }
  update(dt,input=axes()){
    this.time+=dt
    this.elapsed+=dt
    if(this.phase==='pickup'){
      this.sound.update(dt,0,0,this.gap,false,0)
      if(this.elapsed>=R.pickup){
        this.phase='run'
        this.elapsed=0
      }
      return
    }
    if(this.phase==='tow'){
      this.sound.update(dt,0,0,R.near,false,0)
      if(this.elapsed>=R.tow)return 'win'
      return
    }
    const s=this.speed
    this.slow=Math.max(0,this.slow-dt)
    this.shield-=dt
    this.cooldown-=dt
    this.warning-=dt
    const throttle=input.y<0?-input.y*R.boost:-input.y*R.brake
    const extra=Math.max(0,this.gap-R.cruiseGap)
    const help=this.cooldown<=0&&input.y<.18?Math.min(s.assist,extra*1.8):0
    // 10 road units per meter. Relative speed opens/closes the actual gap.
    const target=(1+throttle+help*10/s.pace)*(1-.84*this.slow/R.stun)
    this.ratio=target
    this.gap=Math.max(R.near,this.gap+(1-target)*s.pace*dt/10)
    this.distance+=target*s.pace*dt
    this.vx+=(input.x*s.steer-this.vx)*(1-Math.exp(-12*dt))
    this.x=clamp(this.x+(this.vx+this.kick)*dt,-R.edge,R.edge)
    this.kick*=Math.exp(-7*dt)
    let cart=0
    for(const o of this.items){
      const dy=o.at-this.distance
      if(o.hit||dy< -80||dy>R.cartLead)continue
      const dx=this.x-position(o,this.distance)
      if(o.kind==='cart')cart=unit(1-Math.abs(dy)/R.cartLead)
      if(this.shield>0 || Math.abs(dy)>o.h+18 || Math.abs(dx)>o.w+17)continue
      o.hit=true
      this.sound.play(o.kind)
      this.gap+=R.impact
      this.slow=R.stun
      this.shield=R.shield
      this.cooldown=s.delay
      this.kick=(dx<0?-1:1)*215
      for(let i=0;i<13;i++)this.emit(true)
    }
    if(this.gap>R.range){
      this.lost+=dt
      if(this.warning<=0){
        this.sound.play('warn')
        this.warning=R.warningInterval
      }
      if(this.lost>=s.grace)return 'retry'
    }else this.lost=0
    if(this.distance>=R.length){
      if(this.gap>R.range)return 'retry'
      this.distance=R.length
      this.elapsed=0
      this.phase='tow'
    }
    const gravel=R.gravel.some(([start,end])=>this.distance>=start&&this.distance<end)
    this.sound.update(dt,target*s.pace/142,this.vx/s.steer,this.gap,gravel,cart)
    if(this.distance-this.prevMark>8){
      this.prevMark=this.distance
      this.trail.push([this.x,this.distance])
      if(this.trail.length>46)this.trail.shift()
      this.emit(false)
    }
    for(const p of this.dust){
      p.x+=p.dx*dt;p.at+=p.dy*dt;p.age+=dt
    }
    this.dust=this.dust.filter(p=>p.age<.46)
  }
  emit(spark){
    const side=Math.random()>.5?1:-1
    this.dust.push({x:this.x+side*18,at:this.distance+(spark?0:-24),
      dx:side*(spark?Math.random()*210:20),dy:spark?Math.random()*310-130:-17,age:0,spark})
  }
  gauge(){
    const out=this.gap>R.range
    const color=out?coral:this.gap>R.caution?amber:lime
    const icon=out?'↑':this.gap>R.caution?'!':'♥'
    const value=Math.ceil(this.gap)+' m'
    if($('range').textContent!==value)$('range').textContent=value
    if($('face').textContent!==icon){
      $('face').textContent=icon
      $('chase').style.setProperty('--status',color)
    }
    $('fill').style.transform='scaleX('+unit(this.distance/R.length)+')'
  }
  render(panel){
    // Freeze the background on dialogs. Repaint once when the viewport changes.
    if(panel&&panel===this.lastPanel&&this.width===W&&this.height===H)return
    if(this.width!==W||this.height!==H){
      this.width=W
      this.height=H
      this.arrowY=Math.max(90,(parseFloat(getComputedStyle($('sound')).top)||12)+80)
    }
    this.lastPanel=panel
    const d=this.distance, t=this.time
    const sx=Math.min(W/516,H/350), sy=Math.min(H/650,sx*1.25)
    const size=Math.min(sx*1.055,H/520), cy=H*.708, cx=W/2
    const top=-cy/sy, bottom=(H-cy)/sy
    const pickup=this.phase==='pickup',tow=this.phase==='tow'
    const arrive=smooth(this.elapsed/.74), lift=smooth((this.elapsed-.85)/1.08)
    const dock=tow?smooth(this.elapsed/1.26):0
    const away=tow?smooth((this.elapsed-1.27)/.85):0
    const wave=Math.sin(d/425)*91+Math.sin(d/174)*28
    const shipX=cx+sx*wave*(1-dock)
    const homeY=Math.max(H*.223,67+size*51)
    const gapY=(this.gap-R.cruiseGap)*(homeY+size*26)/(R.range-R.cruiseGap)
    const shipY=pickup?mix(-100*size,homeY,arrive):
      mix(homeY-gapY,cy*.7,dock)-away*H*.88+Math.sin(t*4)*3
    const shipSize=size*(pickup?1:clamp(1-(this.gap-15)*.022,.63,1.08))
    const robotX=mix(cx+this.x*sx,shipX,dock)
    const robotY=mix(panel==="start"?H*.84:cy,shipY+size*47,dock)
    g.save()
    g.fillStyle='#6d402c';g.fillRect(0,0,W,H)
    g.translate(cx,cy);g.scale(sx,sy)
    road(d,top,bottom,R.gravel,R.length,cx/sx)
    // Tire imprints share the world transform so they stay on the sand.
    for(const [x,at] of this.trail){
      g.fillStyle='#7d412e47'
      for(const side of [-1,1])g.fillRect(x+side*24-7,d-at+26,14,5)
    }
    g.restore()
    g.save()
    g.lineJoin='round'
    for(const o of this.items){
      const dy=d-o.at
      if(dy<top-72||dy>bottom+80)continue
      const x=cx+position(o,d)*sx,y=cy+dy*sy
      g.save();g.translate(x,y);g.scale(sx,Math.min(sx,sy*1.25))
      obstacle(o,0,0,o.hit ? .44 : 1)
      g.restore()
    }
    for(const p of this.dust){
      const x=cx+p.x*sx,y=cy+(d-p.at)*sy
      g.globalAlpha=(1-p.age/.46)*(p.spark ? .94 : .57)
      if(p.spark)label('✦',x,y,size*18,'#fffdb3','#e8722b')
      else oval(x,y,(8+p.age*22)*size,9*size,'#ffedbc')
    }
    g.globalAlpha=1
    const demo=panel==='start'
    const y=demo?H*.18:shipY
    if(y>-85*size){
      oval(shipX+9*shipSize,y+38*shipSize,78*shipSize,42*shipSize,'#642f2347')
      if(pickup&&!demo&&arrive>.85&&lift<1){
        const sy0=mix(H*.464,y+size*10,lift)
        const ray=g.createLinearGradient(0,y,0,sy0+30)
        ray.addColorStop(0,'#5af7ffff');ray.addColorStop(1,'#aaffff44')
        g.fillStyle=ray;g.beginPath()
        g.moveTo(cx-12*size,y);g.lineTo(cx-49*size,sy0+30)
        g.lineTo(cx+49*size,sy0+30);g.lineTo(cx+12*size,y);g.fill()
        glow(cx,sy0,69*size,'#cbffff')
      }
      ship(shipX,y,shipSize,Math.sin(d/200)*.09,t,demo||!pickup||lift>.87,pickup?lift:1)
    }
    if(pickup&&!demo&&lift<.88){
      const sy0=mix(H*.464,y+size*10,lift)
      oval(cx,H*.464+32*size,28*size*(1-lift),9*size,'#79402c66')
      scout(cx,sy0+Math.sin(t*6)*3,size*(1.12-.52*lift))
      if(lift<.2)label('EVE',cx,sy0+49*size,Math.max(14,19*size),'#fffbde')
    }
    const bounce=Math.sin(unit(this.slow/R.stun)*Math.PI)*18
    if(this.shield>0)glow(robotX,robotY,size*66,'#fff2a6')
    robot(robotX,robotY,size*(1-.48*dock),this.vx/this.speed.steer*.32+this.kick*.002,d,bounce)
    if(this.phase==='run'&&!panel){
      if(shipY<55+shipSize*32){
        const ay=this.arrowY+Math.sin(t*6)*4
        arrow(shipX,ay,Math.PI,.82)
      }
      if(this.lost>0){
        const warnY=H-Math.max(49,H*.076)
        const width=150, warnX=W-Math.max(95,W*.21)
        box(warnX-width/2,warnY-18,width,38,17,'#943e36')
        label('Push up!  ↑  '+Math.ceil(this.speed.grace-this.lost),warnX,warnY,17,'#fff9bd')
      }else if(this.elapsed<3){
        label('Follow the ship!',cx,H*.45,clamp(size*26,18,31),'#fffbd7')
      }
    }
    if(tow){
      if(dock>.7){
        glow(robotX,robotY,42*size,'#aaffff')
        for(const side of [-1,1])box(shipX+side*20*size-3,shipY+26*size,6,24*size,3,'#ffbe32')
      }
      for(let i=0;i<66;i++){
        const x=(i*137+Math.cos(t*4+i)*14+W)%W
        const y=(this.elapsed*240+i*67)%H
        g.save();g.translate(x,y);g.rotate(i+t*4)
        g.fillStyle=[lime,coral,amber,'#fff','#61f3ff'][i%5];g.fillRect(-3,-6,7,12)
        g.restore()
      }
    }
    g.restore()
    if(!panel){this.gauge();drawStick()}
  }
}
