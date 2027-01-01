// PC owns the rundown. The phone always follows confirmed state.
const defaultOrder=parts.map((_,i)=>i)
const steps=[['pray'],['girl','clap','stomp','turn','pose','magic','snap','pick','see'],['celebrate'],['katy'],['qa'],['warm','pass','freeze','resume'],['bring','drop'],['banana'],['kembot','baile','kembot','round2','dance','interview','reveal','applause'],['cake','blow','cheer','violin'],['meal','dinner'],[...parts[11].ids],[...parts[12].ids]]
const quickIDs=['applause','pick','see','cheer']
function readSetting(k,d){try{return JSON.parse(localStorage.getItem('pd4:'+k))??d}catch{return d}}
function saveSetting(k,d){try{localStorage.setItem('pd4:'+k,JSON.stringify(d))}catch{if(k==='presets')alert('Unable to save preset. Check browser storage.');else say('Settings unavailable on this device')}}
const presets=readSetting('presets',[{name:'Birthday',order:defaultOrder,steps,levels:{}}])
// Extend previously saved custom rundowns without reordering their original entries.
for(const preset of presets){
 for(const id of [11,12]){
  if(!preset.order.includes(id))preset.order.splice(preset.order.indexOf(id-1)+1,0,id)
  preset.steps[id]??=[...steps[id]]
 }
}
let chosen=readSetting('chosen',0),plan=presets[chosen]||presets[0]
const saved=readSetting('last',{})
Object.assign(s,{order:plan.order,smart:true,part:plan.order.includes(saved.part)?saved.part:plan.order[0],pos:saved.pos||0,bg:'',music:saved.music??40,effects:saved.effects??80,before:saved.before,up:'',error:''})
let lastKey='',lastTime=0,afterMeal=false
function guardTap(op,v){
 if(!['cue','part','quick'].includes(op))return true
 const key=op+'/'+v
 if(key===lastKey&&Date.now()-lastTime<320)return false
 lastKey=key;lastTime=Date.now();return true
}
function mixLevel(){bg.volume=s.music/100*(s.fx&&s.smart ? .32 : 1)}
const oldGain=gain,oldQuietFX=stopFX
gain=(k,v)=>{oldGain(k,v);mixLevel()}
stopFX=()=>{afterMeal=false;oldQuietFX();mixLevel()}
const dropIDs=parts[6].ids.slice(1)
let previousDrop=''
// Every named program has its own 13 mixes. Live slider movements stay temporary.
function mixFor(index){
 const v=plan.mixes?.[index]
 return {music:v?.music??(index===7?15:40),effects:v?.effects??80}
}
function setMix(index,mix){
 plan.mixes??={}
 plan.mixes[index]={music:mix.music,effects:mix.effects}
 saveSetting('presets',presets)
}
function loadMix(index){
 const m=mixFor(index)
 gain('music',m.music);gain('effects',m.effects)
}
function drawMix(box,index){
 const values=mixFor(index)
 const panel=document.createElement('div');panel.className='partMix'
 for(const [key,name] of [['music','Music'],['effects','FX']]){
  const line=document.createElement('label')
  line.innerHTML='<span>'+name+'</span><input type="range" min="0" max="100"><output></output>'
  const slider=line.querySelector('input'),out=line.querySelector('output')
  slider.value=values[key];out.textContent=slider.value+'%'
  slider.oninput=()=>{out.textContent=slider.value+'%'}
  slider.onchange=()=>{
   values[key]=+slider.value;setMix(index,values)
   if(index===s.part){gain(key,values[key]);changed()}
  }
  panel.append(line)
 }
 box.append(panel)
}
if(!remote){
 loadMix(s.part)
 $('saveMix').onclick=()=>{
  try{
   const prior=structuredClone(plan.mixes||{})
   plan.mixes??={}
   plan.mixes[s.part]={music:s.music,effects:s.effects}
   try{localStorage.setItem('pd4:presets',JSON.stringify(presets))}catch{plan.mixes=prior;throw Error()}
   say(parts[s.part].name+' saved · Music '+s.music+'% · FX '+s.effects+'%')
  }catch{say('Could not save. Check browser storage.')}
 }
}
function exportSetup(){
 const setup={version:1,name:plan.name,mixes:parts.map((_,i)=>mixFor(i)),levels:plan.levels,cuts:readSetting('cuts',{})}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(setup,null,2)],{type:'application/json'}))
 link.download='PartyDeck-Mix.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function importSetup(){
 const input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=async()=>{
  if(!input.files[0])return
  try{
   if(input.files[0].size>1500000)throw Error()
   const o=JSON.parse(await input.files[0].text())
   const valid=n=>Number.isFinite(n)&&n>=0&&n<=100
   if(o.version!==1||!Array.isArray(o.mixes)||o.mixes.length!==parts.length||!o.mixes.every(m=>valid(m.music)&&valid(m.effects)))throw Error()
   const levels={}
   for(const [id,value] of Object.entries(o.levels)){
    if(!allowed(id)||!valid(value))throw Error()
    levels[id]=value
   }
   const cuts=readSetting('cuts',{})
   for(const [k,v] of Object.entries(o.cuts)){
    if(!/^[a-z0-9]+:[a-f0-9]{64}$/.test(k)||!Number.isFinite(v[0])||v[0]<0||!Number.isFinite(v[1])||v[1]<=v[0])throw Error()
    cuts[k]=[v[0],v[1]]
   }
   if(s.playing||s.fx)return alert('Stop playback before importing settings.')
   if(!confirm('Create a copy of your current program with the imported mix? Matching audio trims will be updated across presets.'))return
   const copy=structuredClone(plan)
   copy.name=String(o.name||'Party').slice(0,30)+' · imported'
   copy.mixes=o.mixes;copy.levels=levels
   localStorage.setItem('pd4:cuts',JSON.stringify(cuts))
   localStorage.setItem('pd4:presets',JSON.stringify([...presets,copy]))
   localStorage.setItem('pd4:chosen',presets.length)
   location.reload()
  }catch{alert('Could not import. Use a PartyDeck-Mix.json file and check browser storage.')}
 }
 input.click()
}

function upcoming(){if(s.part===10&&s.pos===1&&!urls.dinner)return '';
 if(s.part===6&&s.pos===1){
 const available=dropIDs.filter(id=>s.custom.includes(id))
 if(!available.length)return 'drop'
 return available[(available.indexOf(previousDrop)+1)%available.length]
 }
 return plan.steps[s.part][s.pos]||''
}
const basePerform=perform
perform=({op,v})=>{
 if(remote||!s.ready)return
 s.error=''
 if(['part','cue','stop'].includes(op))s.finished=false
 if(op==='quick'&&quickIDs.includes(v)){cue(v);changed();return}
 if(op==='smart'){s.smart=!s.smart;afterMeal=false;changed();return}
 if(op==='part'&&Number.isInteger(v)&&s.order.includes(v)){
 if(v===6)previousDrop=''
 s.pos=parts[v].wait?0:1
 }else if(op==='cue'&&parts[s.part].ids.includes(v)){
 const flow=plan.steps[s.part]
 let idx=flow.indexOf(v,s.pos)
 if(idx<0)idx=flow.lastIndexOf(v)
 if(idx>=0)s.pos=idx+1
 if(s.part===5&&v==='resume')s.pos=flow.indexOf('freeze')
 if(s.part===6&&dropIDs.includes(v)){previousDrop=v;s.pos=0}
 }else if(op==='stop'){s.pos=0}
 basePerform({op,v})
 const id=op==='part'?parts[v]?.ids[0]:op==='cue'?v:''
 if(id==='meal'&&s.smart&&urls.dinner)afterMeal=true

}
effect.onended=()=>{
 s.fx=''
 if(afterMeal&&s.part===10){afterMeal=false;perform({op:'cue',v:'dinner'})}
 else changed()
}
function adjacent(n){return s.order[s.order.indexOf(s.part)+n]}
function move(n){
 const dest=adjacent(n)
 if(dest!=null)send('part',dest)
 else if(n>0)send('stop')
}
$('back').onclick=()=>move(-1)
$('advance').onclick=$('next').onclick=()=>move(1)
let lastGo=0
$('go').onclick=e=>{
 if(e&&Date.now()-lastGo<350)return
 lastGo=Date.now()
 if(s.up)send('cue',s.up)
 else move(1)
}
$('mode').onclick=()=>send('smart')
document.querySelectorAll('[data-fast]').forEach(b=>b.onclick=()=>send('quick',b.dataset.fast))
const baseDraw=draw
draw=()=>{
 if(!remote){
 s.up=s.finished?'':upcoming();mixLevel()
 s.live=!!(s.playing&&!bg.paused&&bg.readyState>=2)
 s.fxLive=!!(s.fx&&!effect.paused&&effect.readyState>=2)
 if(s.ready)saveSetting('last',{part:s.part,pos:s.pos,music:s.music,effects:s.effects,before:s.before})
 }
 baseDraw()
 const n=s.order.indexOf(s.part)+1,next=adjacent(1),name=parts[next]?.name
 $('progress').textContent='PART '+String(n).padStart(2,'0')+' / '+s.order.length
 $('meter').style.setProperty('--done',n/s.order.length*100+'%')
 $('next').textContent=name?'Next · '+name:'Finish party'
 $('go').textContent=s.up?'▶  '+slots[s.up].label:name?'Next · '+name:'Finish party'
 const ending=s.fx==='finaldrop'
 $('go').disabled=$('next').disabled=!!(s.finished||ending)
 if(ending||s.finished)$('go').textContent=$('next').textContent=ending?'Playing final drop…':'Party ended'
 $('back').disabled=n===1
 $('advance').disabled=!name
 $('mode').textContent=s.smart?'Smart mode':'Manual mode'
 $('mode').setAttribute('aria-pressed',String(s.smart))
 $('feedback').textContent=s.error||(s.fxLive?'FX • '+slots[s.fx].label:s.live?'Playing • '+slots[s.bg].song:s.playing?'Starting audio…':'Standing by')
 $('playing').textContent=(s.live?'Playing':s.playing?'Starting':'Standby')+(s.round?' · Round '+s.round:'')
 if(remote&&$('hold')){$('hold').textContent=(s.playing?'Pause':'Resume')+' · '+s.music+'%';$('hold').disabled=!s.bg}
 if(s.finished){
  $('playing').textContent='Party ended'
  $('song').textContent='Thank you, guests!'
  $('sub').textContent='Choose a program part to start again.'
  $('feedback').textContent=s.error||'End of party · audio stopped'
 }
 $('pause').disabled=!s.bg
 $('dock').classList.toggle('manual',!s.smart)
}
bg.onplaying=effect.onplaying=()=>changed()
draw()

// Editable, device-local presets keep original audio slot identifiers.
function builder(){
 dialog('Program builder','<div class="row"><select aria-label="Preset" id="preset"></select><button id="clone">New copy</button></div><p>Expand a part to set music and FX levels. Changes save on this PC. Per-song values override Music. Clear them to use the part level.</p><div class="cutActions"><button id="mixOut">Export setup</button><button id="mixIn">Import setup</button></div><p>Setup files include mixes and trim points. Transfer recordings separately.</p><div id="arrange"></div>')
 $('mixOut').onclick=exportSetup
 $('mixIn').onclick=importSetup
 presets.forEach((p,i)=>$('preset').add(new Option(p.name,i,false,p===plan)))
 $('preset').onchange=e=>selectPlan(+e.target.value)
 $('clone').onclick=()=>{
 const name=prompt('Preset name')?.trim()
 if(!name)return
 presets.push({...structuredClone(plan),name:name.slice(0,40)})
 selectPlan(presets.length-1)
 }
 function selectPlan(i){
 chosen=i;plan=presets[i];s.order=plan.order;s.pos=0
 saveSetting('chosen',i);loadMix(s.part);commit();builder()
 }
 function commit(){saveSetting('presets',presets);changed()}
 function shift(parent,arr,i,min,onchange){
 for(const d of [-1,1]){
 const b=document.createElement('button');b.textContent=d<0?'↑':'↓'
 b.ariaLabel=(d<0?'Move up ':'Move down ')+parent.firstChild.textContent
 b.disabled=i<min||i+d<min||i+d>=arr.length
 b.onclick=e=>{e.preventDefault();const j=i+d;[arr[i],arr[j]]=[arr[j],arr[i]];commit();onchange()}
 parent.append(b)
 }
 }
 plan.order.forEach((id,i)=>{
 const det=document.createElement('details')
 det.innerHTML='<summary class="row"><span class="grow">'+parts[id].name+'</span></summary><div></div>'
 $('arrange').append(det)
 shift(det.firstChild,plan.order,i,0,builder)
 function rows(){
 const box=det.lastChild;box.replaceChildren();drawMix(box,id)
 plan.steps[id].forEach((key,j)=>{
 const line=document.createElement('div');line.className='row'
 line.innerHTML='<span class="grow">'+slots[key].label+'</span>';box.append(line)
 if(['music','once'].includes(slots[key].type)){
 const input=document.createElement('input')
 input.type='number';input.placeholder='Auto';input.min=0;input.max=100;input.value=plan.levels[key]??''
 input.ariaLabel=slots[key].song+' volume percent'
 input.onchange=()=>{if(!input.value)delete plan.levels[key];else plan.levels[key]=input.value=Math.min(100,Math.max(0,+input.value));commit()}
 line.append(input)
 }
 if([1,9].includes(id))shift(line,plan.steps[id],j,id===9?0:1,()=>{if(s.part===id){s.pos=0;changed()}rows()})
 })
 }
 rows()
 })
}
$('edit').onclick=builder
if(remote){
 $('dock').appendChild($('stop'))
 $('dock').insertAdjacentHTML('afterbegin','<div id="trim"><button id="quieter" aria-label="Lower volume">−</button><button id="hold">Pause</button><button id="louder" aria-label="Raise volume">+</button></div>')
 $('quieter').onclick=()=>send('music',Math.max(0,s.music-5))
 $('louder').onclick=()=>send('music',Math.min(100,s.music+5))
 $('hold').onclick=()=>$('pause').click()
}
draw()
if(window.navigator?.serviceWorker)navigator.serviceWorker.register('/host-worker.js').catch(()=>say('Offline cache unavailable'))

// Measure active sound and short loud passages without counting long silent gaps.
// This is an RMS estimate, not a LUFS meter. All math uses amplitude relative to full scale.
function measureTrack(b){
 const rate=b.sampleRate, hop=Math.max(1,Math.round(rate/10)),channels=b.numberOfChannels
 const power=new Float64Array(Math.ceil(b.length/hop))
 let peak=0,first=b.length,last=0
 for(let ch=0;ch<channels;ch++){
  const samples=b.getChannelData(ch)
  for(let i=0,k=0;i<samples.length;k++){
   const end=Math.min(i+hop,samples.length),start=i
   let sum=0
   for(;i<end;i++){
    const a=Math.abs(samples[i])
    if(a>peak)peak=a
    sum+=a*a
    if(a>.001){if(i<first)first=i;last=Math.max(last,i)}
   }
   power[k]+=sum/((end-start)*channels)
  }
 }
 if(peak<.001||!Number.isFinite(peak))throw Error('Silent or invalid audio')
 const meanAbove=cut=>{
  let sum=0,n=0
  for(const e of power)if(e>cut){sum+=e;n++}
  return sum/Math.max(n,1)
 }
 let loud=0
 for(const e of power)loud=Math.max(loud,e)
 const active=meanAbove(meanAbove(1e-9)*.1)
 const rms=10*Math.log10(Math.max(active,1e-12))
 const pk=20*Math.log10(peak),burst=10*Math.log10(loud)
 const trim=Math.min(4,-20-rms,-8-pk,-14-burst)
 return {rms,pk,burst,trim,start:Math.max(0,first/rate-.015),end:Math.min(b.duration,last/rate+.035)}
}
if(!remote){
 let ctx,master,decoder,requested=0,waiting='',serial=Promise.resolve(),count=0
 const cache=new Map(),jobs=new Map(),metrics=new Map()
 const bytes=b=>b.length*b.numberOfChannels*4
 function wake(){
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createDynamicsCompressor()
   master.threshold.value=-7
   master.knee.value=3;master.ratio.value=16;master.attack.value=.003;master.release.value=.24
   master.connect(ctx.destination)
  }
  return ctx.state==='running'?Promise.resolve():ctx.resume()
 }
 document.addEventListener('click',()=>{try{wake().catch(()=>{})}catch{}},true)
 // Cut points belong to the exact file and cue. Original bytes are never overwritten.
 function formatTime(t){
  const n=Math.round(t*100)
  return Math.floor(n/6000)+':'+(Math.floor(n/100)%60).toString().padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
 }
 function seconds(text){
  const value=text.trim()
  if(!/^(?:\d+:)?\d+(?:\.\d{1,3})?$/.test(value))return NaN
  const a=value.split(':').map(Number)
  return a.length===1?a[0]:a[1]>=60?NaN:a[0]*60+a[1]
 }
 function selected(buffer,lo,hi){
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||hi>buffer.duration+.006||hi-lo<.05)throw Error('Select at least 0.05 seconds inside the recording.')
  hi=Math.min(hi,buffer.duration)
  const i=Math.floor(lo*buffer.sampleRate),end=Math.min(buffer.length,Math.ceil(hi*buffer.sampleRate))
  const m=measureTrack({length:end-i,sampleRate:buffer.sampleRate,duration:hi-lo,numberOfChannels:buffer.numberOfChannels,getChannelData:c=>buffer.getChannelData(c).subarray(i,end)})
  return {...m,start:lo,end:hi}
 }
 async function recordID(id,data){
  if(!urls[id]||!globalThis.crypto?.subtle)return ''
  const digest=await crypto.subtle.digest('SHA-256',data)
  return id+':'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
 }
 function saveRegion(id,rec,range){
  if(!rec.identity||key(id)!==rec.key)throw Error('Track changed. Reopen the editor.')
  const m=range?selected(rec.buffer,...range):measureTrack(rec.buffer)
  const cuts=readSetting('cuts',{})
  if(range)cuts[rec.identity]=[m.start,m.end]
  else delete cuts[rec.identity]
  localStorage.setItem('pd4:cuts',JSON.stringify(cuts))
  rec.stats=m;rec.range=range?[m.start,m.end]:null
  metrics.set(rec.key,m)
  if(!cache.has(rec.key)){count+=bytes(rec.buffer);touch(rec.key,rec)}
  if(s.bg===id&&!s.playing){s.bg='';changed()}
 }
 window.openTrim=async id=>{
  if(s.playing||s.fx||waiting){$('cloudInfo').textContent='Stop playback before trimming.';return}
  clearPreview()
  const top=$('modal').scrollTop
  dialog('Trim audio','<p id="opening">Preparing waveform…</p>')
  const marker=$('opening')
  let rec
  try{
   rec=await prepare(id)
   if(!rec.identity)throw Error('Open the HTTPS site or use Chrome on the PC to trim.')
  }catch(e){if(marker.isConnected)marker.textContent=e.message||'Could not open this recording.';return}
  if(!marker.isConnected||!$('modal').open)return
  const {buffer}=rec,duration=buffer.duration
  let [lo,hi]=rec.range||[0,duration],head=lo,started=0,from=0,anim=0
  const peaks=new Float32Array(700)
  for(let c=0;c<buffer.numberOfChannels;c++){
   const x=buffer.getChannelData(c)
   for(let i=0;i<x.length;i++){
    const bin=Math.floor(i*peaks.length/x.length)
    peaks[bin]=Math.max(peaks[bin],Math.abs(x[i]))
   }
  }
  dialog('Trim audio',`
   <section class="cutBox">
   <div class="row"><strong id="cutSong"></strong><small id="fullLength"></small></div>
   <div id="wave"><canvas id="peaks" width="1400" height="216"></canvas><i id="cursor"></i></div>
   <div class="row"><output id="playTime"></output><span id="spanTime"></span></div>
   <p>Click the waveform to seek. Type minutes and seconds or adjust the sliders.</p>
   <div class="cutRow"><label for="inText">Start</label><input type="text" id="inText"><input aria-label="Start seconds" type="range" id="inPos"><button id="markIn">Set here</button></div>
   <div class="cutRow"><label for="outText">End</label><input type="text" id="outText"><input aria-label="End seconds" type="range" id="outPos"><button id="markOut">Set here</button></div>
   <div class="cutActions"><button id="playCut">▶ Selection</button><button id="playHere">▶ From cursor</button><button id="halt">Stop</button></div>
   <p id="cutMsg" role="status">Music loops within the selection. One-shot cues play it once.</p>
   <div class="cutActions"><button id="returnLib">Cancel</button><button id="fullClip">Reset trim</button><button class="mint" id="saveCut">Save trim</button></div></section>`)
  $('modal').scrollTop=0
  $('cutSong').textContent=slots[id].song
  $('fullLength').textContent=formatTime(duration)+' total'
  const canvas=$('peaks'),pen=canvas.getContext('2d'),message=$('cutMsg')
  function position(t){
   head=Math.min(duration,Math.max(0,t))
   $('cursor').style.left=(100*head/duration)+'%'
   $('playTime').textContent=formatTime(head)
  }
  function refresh(){
   $('inText').value=formatTime(lo);$('outText').value=formatTime(hi)
   $('inPos').value=lo;$('outPos').value=hi
   $('spanTime').textContent=formatTime(hi-lo)+' selected'
   pen.fillStyle='#10121a';pen.fillRect(0,0,1400,216)
   pen.fillStyle='#173c36';pen.fillRect(lo/duration*1400,0,(hi-lo)/duration*1400,216)
   const scale=98/Math.max(.001,...peaks)
   peaks.forEach((v,i)=>{
    const h=Math.max(1,v*scale)
    pen.fillStyle=i/700>=lo/duration&&i/700<=hi/duration?'#70efd0':'#50586d'
    pen.fillRect(i*2,108-h,1.6,h*2)
   })
   pen.fillStyle='#ffcf45'
   for(const t of [lo,hi])pen.fillRect(Math.min(1396,1400*t/duration),0,4,216)
   position(head)
  }
  function stop(){cancelAnimationFrame(anim);clearPreview()}
  function setRange(a,b){
   stop()
   if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b>duration+.006||b-a<.05){
    message.textContent='Use a valid range within the recording, for example 0:12.50 to 0:25.00.'
    refresh();return
   }
   lo=a;hi=Math.min(duration,b);message.textContent='Preview the selection, then save.'
   refresh()
  }
  for(const side of ['in','out']){
   const slider=$(side+'Pos'),field=$(side+'Text')
   slider.min=0;slider.step=.01;slider.max=duration
   const adjust=t=>{if(side==='in')setRange(t,hi);else setRange(lo,t);position(side==='in'?lo:hi)}
   slider.oninput=()=>adjust(+slider.value)
   field.onchange=()=>adjust(seconds(field.value))
   field.onkeydown=e=>{if(e.key==='Enter')field.blur()}
  }
  canvas.onclick=e=>{stop();position((e.clientX-canvas.getBoundingClientRect().left)/canvas.getBoundingClientRect().width*duration)}
  $('markIn').onclick=()=>setRange(head,hi)
  $('markOut').onclick=()=>setRange(lo,head)
  async function audition(a,b){
   stop()
   if(s.playing||s.fx||waiting){message.textContent='Stop the show before previewing.';return}
   const token=previewTicket
   try{
    const stats=selected(buffer,a,b)
    await wake()
    if(token!==previewTicket||!canvas.isConnected||!$('modal').open)return
    preview.volume=.23;preview.start(id,{buffer,stats},false)
    started=ctx.currentTime;from=a
    function tick(){
     if(!canvas.isConnected||token!==previewTicket)return
     position(Math.min(b,from+ctx.currentTime-started))
     if(!preview.paused)anim=requestAnimationFrame(tick)
    }
    tick()
   }catch(e){message.textContent=e.message}
  }
  $('playCut').onclick=()=>audition(lo,hi)
  $('playHere').onclick=()=>audition(head,duration)
  $('halt').onclick=stop
  function back(){stop();library();$('modal').scrollTop=top}
  $('returnLib').onclick=back
  function storeRange(range){
   stop()
   if(waiting||s.playing||s.fx){message.textContent='Stop playback before saving.';return}
   try{saveRegion(id,rec,range);back();$('cloudInfo').textContent=range?'Trim saved on this PC. Original file retained.':'Full recording restored.'}
   catch(e){message.textContent=e.message}
  }
  $('saveCut').onclick=()=>storeRange([lo,hi])
  $('fullClip').onclick=()=>storeRange(null)
  refresh()
 }

 function key(id){return urls[id]||'sample'+slots[id].sample}
 function touch(k,rec){
  cache.delete(k);cache.set(k,rec)
  return rec
 }
 async function decode(id,k){
  const response=await fetch(source(id))
  if(!response.ok)throw Error('Recording unavailable')
  const data=await response.arrayBuffer()
  decoder??=new OfflineAudioContext(2,1,44100)
  const identity=await recordID(id,data)
  const buffer=await decoder.decodeAudioData(data)
  if(k!==key(id))throw Error('Recording changed')
  const range=identity?readSetting('cuts',{})[identity]:null
  const stats=range?selected(buffer,...range):metrics.get(k)||measureTrack(buffer)
  metrics.set(k,stats)
  const rec={buffer,stats,range,identity,key:k}
  count+=bytes(buffer)
  while(count>160*1024*1024&&cache.size){
   const old=cache.keys().next().value
   count-=bytes(cache.get(old).buffer);cache.delete(old)
  }
  return touch(k,rec)
 }
 function prepare(id){
  const k=key(id)
  if(cache.has(k))return Promise.resolve(touch(k,cache.get(k)))
  if(jobs.has(k))return jobs.get(k)
  const job=serial.then(()=>decode(id,k)).finally(()=>jobs.delete(k))
  serial=job.catch(()=>{});jobs.set(k,job)
  return job
 }
 function info(id){
  const m=metrics.get(key(id))
  if(!m)return 'Pending scan'
  const excerpt=cache.get(key(id))?.range
  return (excerpt?formatTime(excerpt[0])+' – '+formatTime(excerpt[1])+' · ':'')+(m.trim<-3?'Loud · ':m.trim>2?'Quiet · ':'Balanced · ')+(m.trim>0?'+':'')+m.trim.toFixed(1)+' dB adjustment · peak '+m.pk.toFixed(1)+' dBFS'
 }
 // A player only has a single active source. Source changes share one audio-clock boundary.
 function player(kind){
  let active=null,offset=0,level=0,rec,track='',repeat=false
  function ramp(v){
   level=Math.min(1,Math.max(0,v))
   if(!active)return
   const p=active.g.gain,t=ctx.currentTime
   p.cancelScheduledValues(t);p.setTargetAtTime(level*active.scale,t,kind==='bg'&&s.fx ? .004 : .045)
  }
  function cut(at,fade){
   if(!active)return
   const {node,g,hits}=active;active=null
   hits[hits.length-1].onended=null
   const p=g.gain,t=ctx.currentTime
   p.cancelScheduledValues(t)
   if(fade){p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(0,at)}
   else p.setValueAtTime(0,t)
   for(const hit of hits)hit.stop(at)
  }
  function start(id,r,loop,resuming=false){
   const {buffer,stats}=r
   const node=ctx.createBufferSource(),g=ctx.createGain()
   node.buffer=buffer;node.loop=loop;node.loopStart=stats.start;node.loopEnd=stats.end
   node.connect(g);g.connect(master)
   const t=ctx.currentTime,at=t+(active ? .012 : .003),scale=10**(stats.trim/20)
   const from=resuming&&offset<stats.end?Math.max(offset,stats.start):stats.start
   g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,at)
   g.gain.linearRampToValueAtTime(level*scale,at+(kind==='bg'&&slots[id].type==='music' ? .025 : .003))
   // Use the audio clock for all hits. Keep the same gain, trim and ducking until the last hit.
   const hits=[node]
   if(loop)node.start(at,from)
   else {
    const duration=stats.end-from
    const triple=kind==='fx'&&(id==='clap'||id==='stomp')
    const spacing=Math.max(.40,duration+.025)
    if(triple)for(let i=1;i<3;i++){
     const hit=ctx.createBufferSource()
     hit.buffer=buffer;hit.connect(g);hits.push(hit)
    }
    hits.forEach((hit,i)=>hit.start(at+i*spacing,from,duration))
   }
   cut(at,true)
   rec=r;track=id;repeat=loop;offset=from
   active={node,g,scale,at,hits}
   hits[hits.length-1].onended=()=>{if(active?.node!==node)return;active=null;offset=0;api.onended?.()}
  }
  const api={dataset:{},readyState:4,get paused(){return !active},get volume(){return level},
   set volume(v){if(v!==level)ramp(v)},
   pause(){if(!active)return
    const {start,end}=rec.stats
    offset+=Math.max(0,ctx.currentTime-active.at)
    if(repeat)offset=start+(offset-start)%(end-start)
    cut(ctx.currentTime,false)
   },
   resume(){if(rec&&!active)start(track,rec,repeat,true)},
   start
  }
  return api
 }
 bg=player('bg');effect=player('fx');preview=player('preview')
 bg.volume=s.music/100;effect.volume=s.effects/100
 bg.onended=()=>{s.playing=false;changed()}
 effect.onended=()=>{
  if(s.fx==='finaldrop'){
   s.fx='';s.finished=true;s.pos=0;s.round=0;s.error='';changed();return
  }
  s.fx=''
  if(afterMeal&&s.part===10){afterMeal=false;perform({op:'cue',v:'dinner'})}
  else changed()
 }
 mixLevel=()=>{bg.volume=(slots[s.bg]?.type==='drop'?s.effects:s.music)/100*(s.fx ? .30 : 1)}
 let readyTrack,previewTicket=0
 function clearPreview(){previewTicket++;preview.pause()}
 $('modal').onclose=clearPreview
 async function listen(id){
  const was=!preview.paused&&preview.dataset.track===id
  clearPreview()
  if(was)return
  if(s.playing||s.fx||waiting){
    if($('cloudInfo'))$('cloudInfo').textContent='Preview blocked during the show. Stop playback first.'
    else say('Stop the show before previewing.')
    return
  }
  const ticket=previewTicket
  try{
   await wake()
   const rec=await prepare(id)
   if(ticket!==previewTicket||!$('modal').open||s.playing||s.fx||waiting)return
   preview.volume=.23;preview.dataset.track=id;preview.start(id,rec,false)
  }catch{alert('Unable to preview. Check the recording.')}
 }
 window.balancedPreview=listen
 const basicQuiet=quiet
 quiet=()=>{requested++;waiting='';clearPreview();basicQuiet()}
 cue=id=>{
  const type=slots[id].type
  if(type==='round'){cue('baile');s.round=2;return}
  if(type==='pause'){bg.pause();s.playing=false;stopFX();return}
  if(type==='quiet'){quiet();return}
  if(type==='resume'){if(s.bg!=='pass')cue('pass');else resume();return}
  if(id==='finaldrop'){bg.pause();s.bg='';s.playing=false}
  if(type==='fx'){stopFX();s.fx=id;mixLevel();effect.start(id,readyTrack,false);return}
  stopFX()
  const previous=s.bg
  s.bg=id;s.playing=true
  if(plan.levels[id]!=null)gain('music',plan.levels[id])
  else if(plan.levels[previous]!=null)gain('music',mixFor(s.part).music)
  mixLevel()
  if(id==='baile')s.round=1
  if(id==='kembot'||id==='dance')s.round=0
  bg.start(id,readyTrack,type==='music'&&id!=='dance')
 }
 resume=()=>{if(!s.bg)return;bg.resume();s.playing=!bg.paused}
 const original=perform
 function warm(){
  const id=s.up||parts[adjacent(1)]?.ids[0]
  if(id&&allowed(id))prepare(id).catch(()=>{})
  const nextPart=parts[adjacent(1)]?.ids[0]
  if(nextPart&&allowed(nextPart)&&nextPart!==id&&!jobs.size)prepare(nextPart).catch(()=>{})
 }
 perform=cmd=>{
  if(!s.ready)return
  const {op,v}=cmd
  if((s.finished||s.fx==='finaldrop')&&op==='quick'){changed();return}
  if(s.fx==='finaldrop'&&op==='cue'&&v==='finaldrop'){changed();return}
  let id=op==='part'&&Number.isInteger(v)&&parts[v]&&!parts[v].wait?parts[v].ids[0]:
   op==='cue'&&parts[s.part].ids.includes(v)||op==='quick'&&quickIDs.includes(v)?v:''
  if(id==='round2')id='baile'
  if(id==='resume'&&s.bg!=='pass')id='pass'
  if(['music','effects','smart'].includes(op))return original(cmd)
  const ticket=++requested
  clearPreview();waiting=''
  if(!id||!allowed(id)){original(cmd);if(op==='part')warm();return}
  const sourceKey=key(id)
  waiting=id;s.error='Preparing · '+slots[id].label;changed()
  const timer=setTimeout(()=>{if(ticket===requested){requested++;waiting='';s.error='Cue timed out · retry on PC';changed()}},3500)
  Promise.all([wake(),prepare(id)]).then(([,rec])=>{
   if(ticket!==requested)return
   if(key(id)!==sourceKey)throw Error('Clip replaced')
   waiting='';readyTrack=rec
   original(cmd)
   readyTrack=null;warm()
  }).catch(()=>{
   if(ticket!==requested)return
   waiting='';s.error='Cue unavailable · '+slots[id].label+' · check PC';changed()
  }).finally(()=>clearTimeout(timer))
 }
 // Run scans in sequence and yield to live playback between recordings.
 const oldActivate=activate
 activate=id=>{
  const prior=key(id)
  oldActivate(id)
  if(prior.startsWith('blob:')){
   metrics.delete(prior)
   if(cache.has(prior)){count-=bytes(cache.get(prior).buffer);cache.delete(prior)}
  }
  if(urls[id])scanQueue.add(id)
  void scanPending()
 }
 const scanQueue=new Set()
 let scanning=false
 async function scanPending(){
  if(scanning)return
  scanning=true
  while(scanQueue.size){
   if(waiting||s.playing||s.fx){await new Promise(r=>setTimeout(r,750));continue}
   const id=scanQueue.values().next().value;scanQueue.delete(id)
   if(!urls[id])continue
   let text
   try{await prepare(id);text=info(id)}catch{text='Check file · scan failed'}
   const label=$('scan-'+id)
   if(label)label.textContent=text
  }
  scanning=false
 }
 window.balanceInfo=info
 $('check').onclick=async()=>{
  if(!loaded||busy)return say('Wait for the library to finish loading.')
  if(s.playing||s.fx||waiting)return say('Stop playback before running Sound check.')
  clearPreview()
  dialog('Sound check','<p id="report">Analyzing recordings…</p><button id="testSound">Play quiet speaker test</button><p>Automatic balance · active RMS target −20 dBFS. Peak and burst limits take priority. Original files stay unchanged.</p><div id="audit"></div>')
  $('testSound').onclick=()=>listen('clap')
  const audit=$('audit'),report=$('report'),ids=Object.keys(slots).filter(allowed)
  let ok=0,failed=0
  for(const id of ids){
   if(!audit.isConnected||!$('modal').open||s.playing||waiting)return
   const row=document.createElement('p')
   row.style.cssText='border-top:1px solid #383d48;padding:10px 0;white-space:pre-line'
   const title=slots[id].song+(urls[id]?'':' · demo')
   try{
    if(!metrics.has(key(id)))await prepare(id)
    ok++;row.textContent=title+'\n'+info(id);row.style.color=urls[id]?'#85edcc':'#f4cf84'
   }catch{failed++;row.textContent=title+' · silent or unreadable';row.style.color='#ff9292'}
   audit.append(row);report.textContent=ok+' / '+ids.length+' analyzed · '+failed+' failed · '+s.custom.length+' uploaded'
  }
  warm()
 }
}
