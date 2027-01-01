// The campaign creates the one AudioContext in a user gesture. Chase effects
// have their own bus so the optional HTML soundtrack can play independently.
import { ac, clamp, audio } from './campaign.js'
import { route } from './eve-course.js'

export class ChaseAudio {
  constructor(){
    this.mp3 = new Audio()
    this.mp3.preload='none'
    this.mp3.loop=true
    this.mp3.volume=.42
    this.samples={}
    this.voices=new Set()
    this.effects=this.music=true
    this.running=false
  }
  prepare(){
    audio()
    if(!ac || this.master)return
    this.master=ac.createGain()
    this.master.gain.value=this.effects ? .74 : 0
    const limiter=ac.createDynamicsCompressor()
    limiter.threshold.value=-15
    limiter.ratio.value=5
    this.master.connect(limiter).connect(ac.destination)
    this.noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i]=2*Math.random()-1
    for(const name of ['engine','tracks']){
      fetch(new URL('../assets/audio/'+name+'.wav',import.meta.url))
        .then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))
        .then(buffer=>{
          this.samples[name]=buffer
          if(this.running)this.loop(name,buffer)
        }).catch(()=>{}) // Synthesized motor and air layers can stand alone.
    }
  }
  setControls(effects,music){
    this.effects=effects
    this.music=music
    this.master?.gain.setTargetAtTime(effects ? .74 : 0,ac.currentTime,.015)
    this.syncMusic()
  }
  syncMusic(){
    if(!this.running||!this.music){ this.mp3.pause(); return }
    if(!this.mp3.src)this.mp3.src=new URL('../assets/audio/eve-retrieve.mp3',import.meta.url)
    if(this.mp3.error)return
    if(this.mp3.paused){
      try{ this.mp3.play()?.catch(()=>{}) }catch{}
    }
  }
  start(){
    this.stop()
    this.resume()
    this.play('lift')
  }
  resume(){
    this.running=true
    this.syncMusic()
    if(!this.master)return
    this.master.gain.value=this.effects ? .74 : 0
    this.beds={}
    this.tick=this.turn=this.rattle=0
    this.loop('wind',this.noise,340)
    this.loop('motor',null,93)
    for(const [name,b] of Object.entries(this.samples))this.loop(name,b)
  }
  loop(name,buffer,hz){
    const src=buffer?ac.createBufferSource():ac.createOscillator()
    const vol=ac.createGain(),filter=ac.createBiquadFilter()
    if(buffer){ src.buffer=buffer; src.loop=true }
    else{src.type='triangle';src.frequency.value=hz}
    filter.type=name==='wind'?'bandpass':'lowpass'
    filter.frequency.value=hz?hz*2:5000
    vol.gain.value=0
    src.connect(filter).connect(vol).connect(this.master)
    src.start()
    this.beds[name]={src,filter,vol}
  }
  update(dt,ratio,steer,gap,gravel,cart){
    if(!this.running||!this.master)return
    const near=clamp((route.range+5-gap)/20,0,1)
    const t=ac.currentTime
    const mix=(name,level,rate,hz)=>{
      const b=this.beds[name]
      if(!b)return
      b.vol.gain.setTargetAtTime(level,t,.065)
      if(b.src.playbackRate)b.src.playbackRate.setTargetAtTime(rate,t,.095)
      else b.src.frequency.setTargetAtTime(rate,t,.075)
      b.filter.frequency.setTargetAtTime(hz,t,.11)
    }
    mix('tracks',ratio*(gravel ? .67:.45),.73+ratio*.39,gravel?5400:2300)
    mix('engine',.035+.21*near,.81+.23*near,450+2800*near)
    mix('motor',.022+.038*ratio,72+ratio*48+12*Math.abs(steer),340)
    mix('wind',.11+.08*near,.84+.24*ratio,250+430*near)
    this.tick-=dt*ratio
    this.turn-=dt
    this.rattle-=dt
    if(this.tick<=0 && ratio>.05){
      this.tick=gravel ? .09:.125
      this.blip('noise',gravel?1870:790,420,.082,gravel ? .105:.072)
      this.blip('triangle',154,66,.08,.04)
    }
    if(Math.abs(steer)>.27&&this.turn<=0){
      this.turn=.42
      this.blip('sine',340,steer>0?710:510,.135,.047)
      this.blip('noise',1550,910,.11,.053)
    }
    if(cart>0&&this.rattle<=0){
      this.rattle=.24
      for(let i=0;i<3;i++) this.blip('noise',2700-i*470,1300,.07,.15*cart,.055*i)
      this.blip('sine',1690,1450,.135,.036*cart)
    }
  }
  blip(type,from,to,duration,amp,delay=0){
    if(!this.master||!this.effects||this.voices.size>=16)return
    const at=ac.currentTime+delay, vol=ac.createGain()
    let src, pitch
    if(type==='noise'){
      src=ac.createBufferSource();src.buffer=this.noise
      const filter=ac.createBiquadFilter()
      filter.type='bandpass'
      pitch=filter.frequency
      src.connect(filter).connect(vol)
    }else{
      src=ac.createOscillator();src.type=type
      pitch=src.frequency
      src.connect(vol)
    }
    pitch.setValueAtTime(from,at)
    pitch.exponentialRampToValueAtTime(to,at+duration)
    vol.gain.setValueAtTime(0,at)
    vol.gain.linearRampToValueAtTime(amp,at+.009)
    vol.gain.exponentialRampToValueAtTime(.0001,at+duration)
    vol.connect(this.master)
    this.voices.add(src)
    src.onended=()=>this.voices.delete(src)
    src.start(at);src.stop(at+duration+.01)
  }
  play(event){
    const hit=(...args)=>this.blip(...args)
    switch(event){
      case 'car':
        hit('triangle',178,43,.42,.41)
        hit('noise',550,140,.34,.56)
        hit('sine',290,121,.33,.12,.06)
        break
      case 'scrap': case 'cart': case 'barrel': case 'box':
        hit('triangle',207,71,.24,.27)
        hit('noise',1940,480,.21,.31)
        for(let i=0;i<3;i++) hit('sine',884+i*435,720+i*438,.21,.083,.05*i)
        break
      case 'lift':
        hit('noise',210,1600,1.5,.33)
        hit('sine',240,1110,1.08,.09,.72)
        hit('sine',450,1660,.76,.074,.87)
        break
      case 'warn':
        hit('sine',535,470,.33,.133)
        hit('sine',620,558,.4,.128,.26)
        break
      case 'retry':
        hit('triangle',520,344,.42,.145)
        hit('sine',377,298,.49,.13,.21)
        hit('sine',326,470,.42,.11,.47)
        break
      case 'win':
        for(let i=0;i<5;i++){
          hit('sine',465+i*172,590+i*209,.45,.14,i*.104)
          hit('triangle',935+i*327,1090+i*343,.34,.058,i*.104)
        }
        break
    }
  }
  pause(){
    this.running=false
    this.mp3.pause()
    for(const b of Object.values(this.beds||{}))b.src.stop()
    this.beds={}
    for(const v of this.voices)v.stop()
    this.voices.clear()
  }
  stop(){
    this.pause()
    try{this.mp3.currentTime=0}catch{}
  }
  end(result){
    this.stop()
    this.play(result)
  }
}
