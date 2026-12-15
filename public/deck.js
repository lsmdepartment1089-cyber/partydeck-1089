const $=id=>document.getElementById(id)
const icons={logo:'M2 10v4M6 6v12M10 2v20M14 7v10M18 4v16M22 10v4',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8',stop:'M5 5h14v14H5z',play:'M6 3l14 9-14 9z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',prev:'M5 5v14M19 5v14L8 12z',next:'M19 5v14M5 5v14l11-7z',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',loop:'M3 11V8q0-3 3-3h14l-3-3m3 3-3 3M21 13v3q0 3-3 3H4l3 3m-3-3 3-3',close:'M5 5l14 14M19 5L5 19',edit:'M4 16L17 3l4 4-13 13-5 1zM14 6l4 4',cake:'M2 21h20M4 20v-9h16v9M4 14q2 4 4 0 2 4 4 0 2 4 4 0 2 4 4 0M8 11V7m4 4V7m4 4V7M8 4V3m4 1V2m4 2V3',party:'M3 21l5-14 9 9zM6 13l5 5M14 10l3-3M11 6q3-2 1-4M18 12q4-2 4 1M20 4v1M19 18v1',game:'M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6M6 11h4M8 9v4M15 12h.1M18 10h.1',music:'M9 17V5l12-2v12M9 17a3.5 3 0 1 0 0 .1M21 15a3.5 3 0 1 0 0 .1',clap:'M4 16l-2-5q0-2 2-1l3 3-2-7q1-2 2 0l3 5-1-7q1-2 2 0l2 6 1-4q2-2 2 1v9q-4 11-12 0M19 10q5 10-5 12M18 4l2-2M20 7h2',drum:'M3 10q9-5 18 0v9q-9 5-18 0zM3 10q9 5 18 0M4 2l8 7M20 2l-5 5M4 12l4 8 4-7 4 7 4-8',trophy:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M7 21h10',bell:'M3 18h18l-3-5V9a6 6 0 0 0-12 0v4zM10 21h4M12 2v1'}
const icon=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','stop','pause'].includes(k)?'currentColor':'none')+'" stroke-width="'+(k=='logo'?2.7:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const remote=location.pathname.split('/')[1]=='remote'
if(remote)document.body.className='remote'
const slots={},parts=[]
function part(name,tip,items,wait=false){
 let ids=[]
 for(let [id,label,song,sample,type='music',vol] of items){
 ids.push(id);slots[id]={id,label,song,sample,type,vol}
 }
 parts.push({name,tip,ids,wait})
}
const fx=(id,label,n=7)=>[id,label,label,n,'fx']
const music=(id,label,song,n=1,vol)=>[id,label,song,n,'music',vol]
part('Opening Prayer','Start the prayer bed. Choose Energizer when everyone is ready.',[music('pray','Prayer music','Prayer background',3)])
part('Energizer','Explain the five moves, then play Clap Snap. Let the celebrant pick someone during the drum roll.',[
 music('girl','Explain the steps','Girl in the Mirror'),fx('clap','Clap × 3'),fx('stomp','Stomp right × 3'),fx('turn','Turn around'),fx('pose','McDonald’s pose'),fx('magic','Happy Birthday!',6),music('snap','Do it together','Clap Snap',2),fx('pick','Drum roll',5),fx('see','Oh, I see!',4)])
part('Introduction','Welcome the guests, then switch to Interview.',[music('celebrate','Welcome guests','Celebration')])
part('Interview','Keep the music low while talking to guests.',[music('katy','Guest interviews','Birthday · Katy Perry',1)])
part('Party House Rules','Explain the rules over the Q&A music.',[music('qa','Explain rules','Q&A background',3)])
part('Pass the Balloon','Warm-up game · Tap Start passing, then Freeze to choose a player. Resume for the next pick.',[music('warm','Gather players','Warm-up loop',3),music('pass','Start passing','Pass the Balloon',2),['freeze','Freeze','Pause music',0,'pause'],['resume','Resume passing','Continue the track',0,'resume']])
part('Bring Me','Call the item and tap Drop. Tap Prize after awarding the winner to restart the loop. Repeat for each item.',[music('bring','Prize / reset','Bring Me loop',3),['drop','Drop · item called','Drop music',6,'drop']])
part('Longest Greetings','Kids game · Banana Chacha starts at 15%. Adjust Music while the kids hold their greeting.',[music('banana','Longest Greetings','Banana Chacha',2,15)])
part('Adult Game','Gather players with Kembot. Start Baile for each round and tap the matching command. Use Reset between rounds.',[
 music('kembot','Gather / reset','Kembot'),music('baile','Start round 1','Baile',2),['round2','Start round 2','Baile',2,'round'],
 fx('dribble','Dribble'),fx('exhibit','Exhibition',6),fx('otso','Otso-otso'),fx('spaghetti','Spaghetti',6),fx('shoot','Shoot that ball!',7),
 music('dance','Consequence','Oh Lala Dance Craze',2),['interview','Interview winners','Stop music',0,'quiet'],fx('reveal','Isang libong…',5),fx('applause','Palakpakan!',4)])
part('Cake Ceremony','Music waits while everyone stands. Start the birthday song, then switch to violin for the parents’ messages.',[
 ['cake','Sing together','Happy Birthday · Traditional',0,'once'],fx('blow','Blow the candles',6),fx('cheer','Cake applause',4),music('violin','Parents’ messages','Perfect · Violin',3)],true)
part('Mealtime','Tap the announcement again to replay the effect. Add a meal background if you want music afterward.',[fx('meal','It’s meal time!',6),music('dinner','Meal background','Meal music',3)])
const uploadable=c=>['music','fx','once','drop'].includes(c.type)
let s={part:0,bg:'pray',playing:false,fx:'',music:40,effects:80,custom:[],round:0,ready:false},db,urls={},bg=new Audio(),effect=new Audio(),toastTimer,preview=new Audio(),wakeHandle
const say=t=>{clearTimeout(toastTimer);$('notice').textContent=t;toastTimer=setTimeout(()=>$('notice').textContent='',3600)}
function dialog(name,body){
 $('heading').textContent=name;$('body').innerHTML=body
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>preview.pause()
const list=()=>parts.map((p,i)=>'<button data-part="'+i+'" class="jump '+(s.part==i?'active':'')+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+p.name+(i===s.part?icon('sound'):'')+'</button>').join('')
$('jump').onclick=()=>dialog('Choose a part',list())
document.addEventListener('click',e=>{let b=e.target.closest('[data-part],[data-id]');if(!b)return
 if(b.dataset.part!=null){$('modal').close();send('part',+b.dataset.part)}
 else send('cue',b.dataset.id)})
function draw(){
 let p=parts[s.part],c=slots[s.bg],f=slots[s.fx]
 $('list').innerHTML=list();$('part').textContent=p.name
 $('playing').textContent=(s.playing?'Playing':s.bg?'Standby':'Ready')+(s.round?' · Round '+s.round:'')
 $('song').textContent=c?.song||f?.song||'Music stopped'
 $('sub').textContent=f?'FX · '+f.label+(s.custom.includes(f.id)?'':' · demo'):c?(s.custom.includes(c.id)?'Your audio':c.id=='cake'?'Built-in instrumental':'Demo audio · replace in library'):'Choose a cue below'
 $('pause').innerHTML=icon(s.playing?'pause':'play')
 $('tip').textContent=p.tip
 for(let [id,o] of [['music','mv'],['effects','ev']]){if(document.activeElement!=$(id)||!dragging)$(id).value=s[id];$(o).textContent=$(id).value+'%'}
 $('pads').innerHTML=p.ids.map((id,j)=>{
 let a=slots[id],isFX=a.type=='fx',isMusic=['music','once','round'].includes(a.type),t=a.type=='round'?'baile':id
 let active=s.fx==id||s.bg==t&&s.playing&&(t!='baile'||s.round==(id=='round2'?2:1))
 let color=isMusic?'#65edd0':!isFX?'#ffb18e':['#ff97bb','#ffc27a','#b49cff','#8dc5ff','#f3dc77'][j%5]
 let desc=isFX?'FX':a.song
 if((uploadable(a)||a.type=='round')&&!s.custom.includes(t)&&t!='cake')desc+=' · demo'
 return '<button class="pad '+(active?'active':'')+'" style="--c:'+color+'" data-id="'+id+'"><div class="row">'+icon(isMusic?'music':a.sample==5?'drum':a.sample==4?'clap':isFX?'party':a.type=='resume'?'play':'stop')+'<small>'+(active?'Playing':String(j+1).padStart(2,'0'))+'</small></div><strong>'+a.label+'</strong><small>'+desc+'</small></button>'
 }).join('')
 $('next').textContent=s.part==10?'Finish party':'Next · '+parts[s.part+1].name
}
let dragging=false
for(let [id,o] of [['music','mv'],['effects','ev']]){
 let el=$(id)
 el.onpointerdown=()=>dragging=true
 el.oninput=()=>{$(o).textContent=el.value+'%';if(!remote)gain(id,+el.value);else if(direct())send(id,+el.value)}
 el.onchange=()=>{dragging=false;send(id,+el.value)}
 el.onpointercancel=()=>dragging=false
}
$('next').onclick=()=>s.part==10?send('stop'):send('part',s.part+1)
$('pause').onclick=()=>send(s.playing?'pause':'resume')
$('stop').onclick=()=>{preview.pause();send('stop')}
$('silence').onclick=()=>send('silence')
document.onkeydown=e=>{if(e.key=='Escape'&&!$('modal').open)send('stop')}
function gain(k,v){s[k]=v;(k=='music'?bg:effect).volume=v/100}
function stopFX(){effect.pause();s.fx=''}
function quiet(){stopFX();bg.pause();s.playing=false;s.bg=''}
function source(id){return urls[id]||'/'+slots[id].sample+'.mp3'}
function play(a,id,resume=false){
 if(!resume){a.dataset.track=id;a.src=source(id);a.loop=slots[id].type=='music'&&id!='dance'}
 a.play().catch(e=>{if(e.name=='AbortError')return;fail(a)})
}
function fail(a){
 if(a==bg)s.playing=false;else s.fx=''
 say('Audio unavailable. Check the file or press Play on the PC.');changed()
}
function cue(id){
 let a=slots[id]
 if(a.type=='round'){cue('baile');s.round=2;return}
 if(a.type=='pause'){bg.pause();s.playing=false;stopFX();return}
 if(a.type=='quiet'){quiet();return}
 if(a.type=='resume'){if(s.bg!='pass')cue('pass');else resume();return}
 if(a.type=='fx'){stopFX();s.fx=id;play(effect,id);return}
 quiet();s.bg=id;s.playing=true
 if(id=='baile')s.round=1
 if(id=='kembot'||id=='dance')s.round=0
 play(bg,id)
}
function resume(){if(s.bg&&(!bg.src||bg.dataset.track!==s.bg))return cue(s.bg);if(!s.bg)cue(parts[s.part].ids[0]);else {if(bg.ended)bg.currentTime=0;s.playing=true;play(bg,s.bg,true)}}
function perform({op,v}){
 if(remote||!s.ready)return
 if(op=='part'&&Number.isInteger(v)&&parts[v]){
 let old=s.part;quiet();s.part=v;s.round=0
 if(v===7&&old!==7){s.before=s.music;gain('music',Math.min(15,s.music))}
 if(old===7&&v!==7)gain('music',s.before??40)
 if(!parts[v].wait)cue(parts[v].ids[0])
 }else if(op=='cue'&&parts[s.part].ids.includes(v))cue(v)
 else if(op=='stop'){quiet();preview.pause()}
 else if(op=='silence')stopFX()
 else if(op=='pause'){bg.pause();s.playing=false}
 else if(op=='resume')resume()
 else if(['music','effects'].includes(op)&&Number.isFinite(v)&&v>=0&&v<=100)gain(op,v)
 changed()
}
bg.onended=()=>{s.playing=false;changed()}
effect.onended=()=>{s.fx='';changed()}
function changed(){draw();broadcast()}
function refreshFiles(){s.custom=Object.keys(urls);changed()}
function storeFile(id,file){
 let tr=db.transaction('audio','readwrite'),shelf=tr.objectStore('audio')
 if(file)shelf.put(file,id);else shelf.delete(id)
 tr.oncomplete=()=>{if(urls[id])URL.revokeObjectURL(urls[id]);delete urls[id];if(file)urls[id]=URL.createObjectURL(file);refreshFiles();library()}
 tr.onabort=()=>say('Storage full. Free space on the PC.')
}
// Leave the picker unrestricted so Windows can show files with missing or unusual MIME types.
function chooseAudio(id,button){
 const input=document.createElement('input')
 input.type='file'
 input.onchange=()=>{
  const file=input.files[0]
  if(!file)return
  const original=button.textContent
  const reject=reason=>alert(file.name+' — '+reason+' Your current clip has been kept.')
  if(!file.size)return reject('The file is empty.')
  const probe=document.createElement('video')
  const url=URL.createObjectURL(file)
  let finished=false
  const end=error=>{
   if(finished)return
   finished=true
   clearTimeout(timeout)
   probe.oncanplay=probe.onerror=null
   probe.removeAttribute('src')
   probe.load()
   URL.revokeObjectURL(url)
   button.disabled=false
   button.textContent=original
   if(error)return reject(error)
   storeFile(id,file)
  }
  const timeout=setTimeout(()=>end('Playback check timed out. Try a local MP3 file.'),30000)
  button.disabled=true
  button.textContent='Checking…'
  probe.preload='auto'
  probe.muted=true
  probe.playsInline=true
  probe.onerror=()=>end('This browser cannot play the file. Try converting it to MP3.')
  probe.oncanplay=()=>{
   if(probe.videoWidth||probe.videoHeight)return end('Select an audio recording instead of a video.')
   if(probe.duration===0)return end('No playable audio was found.')
   end()
  }
  probe.src=url
  probe.load()
 }
 input.click()
}
function library(){
 preview.pause()
 dialog('Audio library','<p>Files stay in this browser on this PC. Keep your originals. Demo sounds are placeholders. Choose MP3, WAV, M4A, AAC, FLAC, OGG, Opus, WebM audio or another format your browser can play. Preview before the party.</p><div id="slots"></div>')
 let box=$('slots')
 parts.forEach(p=>{
 let h=document.createElement('h3');h.textContent=p.name;box.append(h)
 p.ids.forEach(id=>{
 let a=slots[id];if(!uploadable(a))return
 let line=document.createElement('div');line.className='slot'
 line.innerHTML='<div class="grow">'+a.song+'<small>'+(urls[id]?'Saved on PC':id=='cake'?'Built-in':'Demo')+'</small></div><button aria-label="Preview '+a.song+'">'+icon('play')+'</button><button>'+(urls[id]?'Replace':'Upload')+'</button>'+(urls[id]?'<button aria-label="Remove '+a.song+'">×</button>':'')
 let [listen,upload,remove]=line.querySelectorAll('button')
 listen.onclick=()=>{if(!preview.paused&&preview.src===new URL(source(id),location.href).href)return preview.pause();preview.src=source(id);preview.volume=.4;preview.play().catch(()=>say('Cannot play file'))}
 upload.onclick=()=>chooseAudio(id,upload)
 if(remove){remove.onclick=()=>{if(confirm('Remove this recording and restore the default?'))storeFile(id,null)}
 let request=db.transaction('audio').objectStore('audio').get(id);request.onsuccess=()=>line.querySelector('small').textContent=request.result?.name||'Saved on PC'}
 box.append(line)
 })
 })
}
$('library').onclick=()=>db?library():say('Enable browser storage for uploads.')
gain('music',s.music);gain('effects',s.effects)
if(!remote){
 let request=indexedDB.open('PartyDeckAudio',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('audio')
 request.onsuccess=()=>{
 db=request.result
 let cursor=db.transaction('audio').objectStore('audio').openCursor()
 cursor.onsuccess=()=>{let row=cursor.result;if(row){urls[row.key]=URL.createObjectURL(row.value);row.continue()}else{s.ready=true;refreshFiles()}}
 }
 request.onerror=()=>{s.ready=true;say('Browser storage unavailable. Demo only.')}
}
draw()
