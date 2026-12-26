// PC owns the rundown. The phone always follows confirmed state.
const defaultOrder=parts.map((_,i)=>i)
const steps=[['pray'],['girl','clap','stomp','turn','pose','magic','snap','pick','see'],['celebrate'],['katy'],['qa'],['warm','pass','freeze','resume'],['bring','drop'],['banana'],['kembot','baile','kembot','round2','dance','interview','reveal','applause'],['cake','blow','cheer','violin'],['meal','dinner'],[...parts[11].ids],[...parts[12].ids]]
const quickIDs=['applause','pick','see','cheer']
function readSetting(k,d){try{return JSON.parse(localStorage.getItem('pd4:'+k))??d}catch{return d}}
function saveSetting(k,d){try{localStorage.setItem('pd4:'+k,JSON.stringify(d))}catch{say('Settings unavailable on this device')}}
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
function upcoming(){if(s.part===10&&s.pos===1&&!urls.dinner)return '';return plan.steps[s.part][s.pos]||''}
const basePerform=perform
perform=({op,v})=>{
 if(remote||!s.ready)return
 s.error=''
 if(['part','cue','stop'].includes(op))s.finished=false
 if(op==='quick'&&quickIDs.includes(v)){cue(v);changed();return}
 if(op==='smart'){s.smart=!s.smart;afterMeal=false;changed();return}
 if(op==='part'&&Number.isInteger(v)&&s.order.includes(v)){
 s.pos=parts[v].wait?0:1
 }else if(op==='cue'&&parts[s.part].ids.includes(v)){
 const flow=plan.steps[s.part]
 let idx=flow.indexOf(v,s.pos)
 if(idx<0)idx=flow.lastIndexOf(v)
 if(idx>=0)s.pos=idx+1
 if(s.part===5&&v==='resume')s.pos=flow.indexOf('freeze')
 if(s.part===6&&v==='drop')s.pos=0
 }else if(op==='stop'){s.pos=0}
 basePerform({op,v})
 const id=op==='part'?parts[v]?.ids[0]:op==='cue'?v:''
 if(id==='meal'&&s.smart&&urls.dinner)afterMeal=true
 if(id&&s.bg&&(id===s.bg||id==='round2')&&plan.levels[s.bg]!=null){gain('music',plan.levels[s.bg]);changed()}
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
 dialog('Program builder','<div class="row"><select aria-label="Preset" id="preset"></select><button id="clone">New copy</button></div><p>Changes save on this PC. Choose a part to change the order of its cues or set music levels. The opening cue stays first.</p><div id="arrange"></div>')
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
 saveSetting('chosen',i);commit();builder()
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
 const box=det.lastChild;box.replaceChildren()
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
  const buffer=await decoder.decodeAudioData(data)
  if(k!==key(id))throw Error('Recording changed')
  const stats=metrics.get(k)||measureTrack(buffer)
  metrics.set(k,stats)
  const rec={buffer,stats}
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
  return (m.trim<-3?'Loud · ':m.trim>2?'Quiet · ':'Balanced · ')+(m.trim>0?'+':'')+m.trim.toFixed(1)+' dB adjustment · peak '+m.pk.toFixed(1)+' dBFS'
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
   const {node,g}=active;active=null
   node.onended=null
   const p=g.gain,t=ctx.currentTime
   p.cancelScheduledValues(t)
   if(fade){p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(0,at)}
   else p.setValueAtTime(0,t)
   node.stop(at)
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
   if(loop)node.start(at,from)
   else node.start(at,from,stats.end-from)
   cut(at,true)
   rec=r;track=id;repeat=loop;offset=from
   active={node,g,scale,at}
   node.onended=()=>{if(active?.node!==node)return;active=null;offset=0;api.onended?.()}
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
 mixLevel=()=>{bg.volume=s.music/100*(s.fx ? .30 : 1)}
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
  stopFX();s.bg=id;s.playing=true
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
