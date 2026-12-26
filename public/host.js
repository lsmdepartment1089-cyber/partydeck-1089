// PC owns the rundown. The phone always follows confirmed state.
const defaultOrder=parts.map((_,i)=>i)
const steps=[['pray'],['girl','clap','stomp','turn','pose','magic','snap','pick','see'],['celebrate'],['katy'],['qa'],['warm','pass','freeze','resume'],['bring','drop'],['banana'],['kembot','baile','kembot','round2','dance','interview','reveal','applause'],['cake','blow','cheer','violin'],['meal','dinner']]
const quickIDs=['applause','pick','see','cheer']
function readSetting(k,d){try{return JSON.parse(localStorage.getItem('pd4:'+k))??d}catch{return d}}
function saveSetting(k,d){try{localStorage.setItem('pd4:'+k,JSON.stringify(d))}catch{say('Settings unavailable on this device')}}
const presets=readSetting('presets',[{name:'Birthday',order:defaultOrder,steps,levels:{}}])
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
function upcoming(){return plan.steps[s.part][s.pos]||''}
const basePerform=perform
perform=({op,v})=>{
 if(remote||!s.ready)return
 s.error=''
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
 s.up=upcoming();mixLevel()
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
 $('back').disabled=n===1
 $('advance').disabled=!name
 $('mode').textContent=s.smart?'Smart mode':'Manual mode'
 $('mode').setAttribute('aria-pressed',String(s.smart))
 $('feedback').textContent=s.error||(s.fxLive?'FX • '+slots[s.fx].label:s.live?'Playing • '+slots[s.bg].song:s.playing?'Starting audio…':'Standing by')
 $('playing').textContent=(s.live?'Playing':s.playing?'Starting':'Standby')+(s.round?' · Round '+s.round:'')
 if(remote&&$('hold')){$('hold').textContent=(s.playing?'Pause':'Resume')+' · '+s.music+'%';$('hold').disabled=!s.bg}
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
async function checkAudio(){
 if(!loaded||busy)return say('Wait for audio sync to finish.')
 preview.pause()
 dialog('Sound check','<p id="report">Checking files…</p><button id="testSound">Play speaker test</button><div id="audit"></div>')
 const report=$('report'),audit=$('audit')
 $('testSound').onclick=()=>{preview.src='/7.mp3';preview.volume=s.effects/100;preview.play().catch(()=>say('Check speaker permissions'))}
 const tracks=Object.keys(slots).filter(allowed)
 let ok=0
 for(const id of tracks){
 if(!report.isConnected||!$('modal').open)return
 const good=await new Promise(resolve=>{
 const a=new Audio()
 const end=b=>{clearTimeout(timer);a.oncanplay=a.onerror=null;a.removeAttribute('src');a.load();resolve(b)}
 const timer=setTimeout(()=>end(false),4000)
 a.oncanplay=()=>end(true);a.onerror=()=>end(false);a.preload='auto';a.src=source(id)
 })
 if(good)ok++
 const row=document.createElement('p')
 row.textContent=(good?urls[id]?'✓ Saved':id==='cake'?'Built-in':'Demo':'Failed')+' · '+slots[id].label
 row.style.color=good?urls[id]?'#67f2c3':'#ffd679':'#ff9292'
 audit.append(row)
 report.textContent=ok+'/'+tracks.length+' playable · '+s.custom.length+' uploaded · '+$('connection').textContent+' · '+(owner?healthy?'Cloud connected':'Check sync':'Local only')
 }
}
$('check').onclick=checkAudio
if(remote){
 $('dock').appendChild($('stop'))
 $('dock').insertAdjacentHTML('afterbegin','<div id="trim"><button id="quieter" aria-label="Lower volume">−</button><button id="hold">Pause</button><button id="louder" aria-label="Raise volume">+</button></div>')
 $('quieter').onclick=()=>send('music',Math.max(0,s.music-5))
 $('louder').onclick=()=>send('music',Math.min(100,s.music+5))
 $('hold').onclick=()=>$('pause').click()
}
draw()
if(window.navigator?.serviceWorker)navigator.serviceWorker.register('/host-worker.js').catch(()=>say('Offline cache unavailable'))
