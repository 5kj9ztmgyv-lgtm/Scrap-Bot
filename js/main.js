import { $, ready, enterChase, leaveChase, drive, audio, mute, songs } from './campaign.js'
import { speeds } from './eve-course.js'
import { Chase } from './eve-retrieve.js'
import { ChaseAudio } from './audio.js'

let chase, panel, speed='Slow'
const speedKey='scrapBot.eve.speed'
try {
  const saved=localStorage.getItem(speedKey)
  if(Object.hasOwn(speeds,saved)) speed=saved
} catch {}

const sound = new ChaseAudio()
function syncAudio(){
  $('sound').setAttribute('aria-pressed', !mute)
  $('sound').setAttribute('aria-label',chase?'Toggle effects':'Toggle sound')
  sound.setControls(!mute, songs)
}
for(const id of ['tunes','sound']) $(id).addEventListener('click', syncAudio)
syncAudio()

function select(name){
  speed=name
  for(const b of $('speeds').children) b.setAttribute('aria-pressed',b.dataset.speed===speed)
}
for(const b of $('speeds').children) b.onclick=()=>{
  select(b.dataset.speed)
  try { localStorage.setItem(speedKey,speed) } catch {}
}
select(speed)

const cards={
  start:['EVE Retrieve','Follow the ship! Steer left and right.\nPush up to catch up.','Start Chase'],
  pause:['Chase paused','The ship will wait for you.','Resume'],
  win:['You caught up!','Scrap-Bot is on board!','Play Again'],
  retry:['Let’s try again!','The ship flew ahead.\nPush up to get closer!','Try Again']
}
function show(next){
  panel=next
  drive(!panel)
  $('shade').hidden=!panel
  $('meters').hidden=$('pause').hidden=!!panel
  if(!panel)return
  const [title,hint,action]=cards[panel]
  $('caption').textContent=title
  $('hint').textContent=hint
  $('launch').textContent=action
  $('speeds').hidden=panel==='pause'
}
function pause(){
  if(!chase||panel)return
  sound.pause()
  show('pause')
}
$('retrieve').disabled=true
ready.then(()=>{$('retrieve').disabled=false})
$('retrieve').onclick=()=>{
  chase=new Chase(speeds[speed],sound)
  enterChase(dt=>{
    if(!panel){
      const outcome=chase.update(dt)
      if(outcome){ sound.end(outcome); show(outcome) }
    }
    chase.render(panel)
  })
  $('chase').hidden=false
  syncAudio()
  show('start')
  sound.prepare()
}
$('launch').onclick=()=>{
  // Keep play() synchronous with the user gesture, including after a pause.
  audio()
  if(panel==='pause') sound.resume()
  else {
    chase=new Chase(speeds[speed],sound)
    sound.start()
  }
  show(null)
}
$('pause').onclick=pause
$('home').onclick=()=>{
  sound.stop()
  $('chase').hidden=true
  chase=null
  leaveChase()
  syncAudio()
}
window.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
window.addEventListener('blur',pause)
