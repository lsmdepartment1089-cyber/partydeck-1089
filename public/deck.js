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
part('Energizer','Tap Clap or Stomp once for three hits. Upload one hit per clip. Then play Clap Snap. Let the celebrant pick someone during the drum roll.',[
 music('girl','Explain the steps','Girl in the Mirror'),fx('clap','Clap × 3'),fx('stomp','Stomp right × 3'),fx('turn','Turn around'),fx('pose','McDonald’s pose'),fx('magic','Happy Birthday!',6),music('snap','Do it together','Clap Snap',2),fx('pick','Drum roll',5),fx('see','Oh, I see!',4)])
part('Introduction','Welcome the guests, then switch to Interview.',[music('celebrate','Welcome guests','Celebration')])
part('Interview','Keep the music low while talking to guests.',[music('katy','Guest interviews','Birthday · Katy Perry',1)])
part('Party House Rules','Explain the rules over the Q&A music.',[music('qa','Explain rules','Q&A background',3)])
part('Pass the Balloon','Warm-up game · Tap Start passing, then Freeze to choose a player. Resume for the next pick.',[music('warm','Gather players','Warm-up loop',3),music('pass','Start passing','Pass the Balloon',2),['freeze','Freeze','Pause music',0,'pause'],['resume','Resume passing','Continue the track',0,'resume']])
part('Bring Me','Call an item and choose any drop. Prize / reset returns to the loop. The yellow button cycles through uploaded drops.',[music('bring','Prize / reset','Bring Me loop',3),...[6,7,4,5,6].map((sample,i)=>[i?'drop'+(i+1):'drop','Drop '+(i+1),'Bring Me · Drop '+(i+1),sample,'drop'])])
part('Longest Greetings','Kids game · Banana Chacha starts at 15%. Adjust Music while the kids hold their greeting.',[music('banana','Longest Greetings','Banana Chacha',2,15)])
part('Adult Game','Gather players with Kembot. Start Baile for each round and tap the matching command. Use Reset between rounds.',[
 music('kembot','Gather / reset','Kembot'),music('baile','Start round 1','Baile',2),['round2','Start round 2','Baile',2,'round'],
 fx('dribble','Dribble'),fx('exhibit','Exhibition',6),fx('otso','Otso-otso'),fx('spaghetti','Spaghetti',6),fx('shoot','Shoot that ball!',7),
 music('dance','Consequence','Oh Lala Dance Craze',2),['interview','Interview winners','Stop music',0,'quiet'],fx('reveal','Isang libong…',5),fx('applause','Palakpakan!',4)])
part('Cake Ceremony','Music waits while everyone stands. Start the birthday song, then switch to violin for the parents’ messages.',[
 ['cake','Sing together','Happy Birthday · Traditional',0,'once'],fx('blow','Blow the candles',6),fx('cheer','Cake applause',4),music('violin','Parents’ messages','Perfect · Violin',3)],true)
part('Mealtime','Tap the announcement again to replay the effect. Add a meal background if you want music afterward.',[fx('meal','It’s meal time!',6),music('dinner','Meal background','Meal music',3)])
part('Character Appearance','Introduce the special guest over Dance BGM. Tap Welcome when Grimace enters, then Dance and Photos when ready.',[
 music('guestintro','Special guest','Dance BGM',3),
 music('uptown','Welcome Grimace','Uptown Funky',1),
 music('gimme','Grimace dance','Gimme Gimme BGM',2),
 music('groove','Photos with Grimace','Let’s Groove BGM',3)])
part('Closing Remarks','Start Winter Games as Grimace leaves and the parents speak. Tap Power for your closing speech, then Drop FX on your last line.',[
 music('winter','Exit & parents’ messages','Winter Games BGM',3),
 music('power','Host closing speech','Power BGM',1),
 fx('finaldrop','Final Drop FX',6)])
const uploadable=c=>['music','fx','once','drop'].includes(c.type)
let s={part:0,bg:'pray',playing:false,fx:'',music:40,effects:80,custom:[],round:0,ready:false},db,urls={},bg=new Audio(),effect=new Audio(),toastTimer,preview=new Audio(),wakeHandle
const say=t=>{clearTimeout(toastTimer);$('notice').textContent=t;toastTimer=setTimeout(()=>$('notice').textContent='',3600)}
function dialog(name,body){
 $('heading').textContent=name;$('body').innerHTML=body
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>preview.pause()
const list=()=>(s.order||parts.map((_,i)=>i)).map((i,num)=>'<button data-part="'+i+'" class="jump '+(s.part==i?'active':'')+'"><span>'+String(num+1).padStart(2,'0')+'</span>'+parts[i].name+(i===s.part?icon('sound'):'')+'</button>').join('')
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
 const padsHTML=p.ids.map((id,j)=>{
 let a=slots[id],isFX=a.type=='fx',isMusic=['music','once','round'].includes(a.type),t=a.type=='round'?'baile':id
 let active=s.fx==id||s.bg==t&&s.playing&&(t!='baile'||s.round==(id=='round2'?2:1))
 let color=isMusic?'#65edd0':!isFX?'#ffb18e':['#ff97bb','#ffc27a','#b49cff','#8dc5ff','#f3dc77'][j%5]
 let desc=isFX?'FX':a.song
 if((uploadable(a)||a.type=='round')&&!s.custom.includes(t)&&t!='cake')desc+=' · demo'
 return '<button class="pad '+(active?'active':'')+'" style="--c:'+color+'" data-id="'+id+'"><div class="row">'+icon(isMusic?'music':a.sample==5?'drum':a.sample==4?'clap':isFX?'party':a.type=='resume'?'play':'stop')+'<small>'+(active?'Playing':String(j+1).padStart(2,'0'))+'</small></div><strong>'+a.label+'</strong><small>'+desc+'</small></button>'
 }).join('')
 if($('pads')._html!==padsHTML){$('pads').innerHTML=padsHTML;$('pads')._html=padsHTML}
 $('next').textContent=s.part===parts.length-1?'Finish party':'Next · '+parts[s.part+1].name
}
let dragging=false
for(let [id,o] of [['music','mv'],['effects','ev']]){
 let el=$(id)
 el.onpointerdown=()=>dragging=true
 el.oninput=()=>{$(o).textContent=el.value+'%';if(!remote)gain(id,+el.value);else if(direct())send(id,+el.value)}
 el.onchange=()=>{dragging=false;send(id,+el.value)}
 el.onpointercancel=()=>dragging=false
}
$('next').onclick=()=>s.part===parts.length-1?send('stop'):send('part',s.part+1)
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
 s.error='';a.play().then(()=>{if(!a.paused)changed()}).catch(e=>{if(e.name=='AbortError')return;fail(a)})
}
function fail(a){
 if(a==bg)s.playing=false;else s.fx=''
 s.error='Playback failed · check PC';mixLevel();say('Audio unavailable. Check the file or press Play on the PC.');changed()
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
 let old=s.part;if(parts[v].wait||slots[parts[v].ids[0]].type==='fx')quiet();else stopFX();s.part=v;s.round=0
 loadMix(v)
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
// Leave the picker unrestricted so Windows can show files with missing or unusual MIME types.
function chooseAudio(id,button){
 const target=owner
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
   if(target===owner)saveUpload(id,file)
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
// Existing unscoped IndexedDB entries remain available for one-time migration.
// Each signed-in user gets an independent set of cached files and versions.
const cloud=window.partyClient,tableName='partydeck_audio'
let owner='',generation=0,local={},copies={},manifest={},busy=false,feedback='',loaded=false,healthy=false
const allowed=id=>Object.hasOwn(slots,id)&&uploadable(slots[id])
const keyFor=(uid,id)=>uid?'account/'+uid+'/'+id:id
const pathFor=row=>row.owner_id+'/'+row.version
const bucket=()=>cloud.storage.from('partydeck-audio')
const visibleLibrary=()=>$('modal').open&&$('slots')&&$('heading').textContent==='Audio library'
function renderLibrary(){if(visibleLibrary())library()}
function message(t){
 feedback=t
 if(visibleLibrary())$('cloudInfo').textContent=t
 else if(t)say(t)
}
function cache(id,record,uid=owner){
 const g=generation
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('audio','readwrite'),store=tx.objectStore('audio'),key=keyFor(uid,id)
 if(record)store.put(uid?record:record.file,key);else store.delete(key)
 tx.onabort=()=>reject(Error('PC storage failed. Check free space.'))
 tx.oncomplete=()=>{
 if(g===generation){
 const items=uid?copies:local
 if(record)items[id]=record;else delete items[id]
 activate(id);refreshFiles()
 }
 resolve()
 }
 })
}
function activate(id){
 const rec=owner?copies[id]:local[id]
 if(urls[id])URL.revokeObjectURL(urls[id])
 delete urls[id]
 if(rec)urls[id]=URL.createObjectURL(rec.file)
 if(bg.dataset?.track===id)bg.dataset.track=''
}
function ensure(g){if(g!==generation)throw Error('Account changed.')}
function result(r){if(r.error)throw r.error;return r.data}
function describe(e){
 let m=e?.message||String(e)
 if(/schema cache|does not exist|not found|row.level security|permission denied/i.test(m))return 'Check that supabase/audio.sql ran in this project and Storage is private.'
 return m.slice(0,180)
}
async function runJob(job){
 if(busy)return
 const g=generation
 busy=true;renderLibrary()
 try{await job(g)}catch(e){if(g===generation)message('Sync incomplete. '+describe(e))}
 finally{if(g===generation){busy=false;renderLibrary()}}
}
async function latest(g){
 healthy=false
 const rows=result(await cloud.from(tableName).select('*').eq('owner_id',owner))
 ensure(g)
 manifest=Object.fromEntries(rows.filter(r=>allowed(r.cue)&&r.owner_id===owner).map(r=>[r.cue,r]))
 healthy=true
}
async function push(id,file,g,prior){
 ensure(g)
 const uid=owner
 const row={owner_id:uid,cue:id,version:crypto.randomUUID(),filename:file.name,mime:file.type,bytes:file.size}
 const path=pathFor(row)
 result(await bucket().upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'}))
 ensure(g)
 const query=cloud.from(tableName)
 const response=await (prior?query.update(row).eq('owner_id',uid).eq('cue',id).eq('version',prior.version):query.insert(row)).select('version')
 ensure(g)
 if(response.error||!response.data?.length){
 if(!response.error||response.error.code==='23505')await bucket().remove([path])
 throw Error(response.error?.message||'The cue changed on another device. Sync again.')
 }
 manifest[id]=row
 if(prior)await bucket().remove([pathFor(prior)]).catch(()=>{})
 ensure(g)
 await cache(id,{file,version:row.version})
}
function saveUpload(id,file){
 if(!owner)return runJob(async()=>{await cache(id,{file});message('Saved on this device only. Sign in to transfer it.')})
 runJob(async g=>{
 const prior=manifest[id]
 await cache(id,{file,pending:true,base:prior?.version||null})
 ensure(g)
 message('Uploading '+file.name+'…')
 await latest(g)
 if(manifest[id]?.version!==prior?.version)throw Error('Another version exists. Choose Use cloud or Send mine.')
 await push(id,file,g,prior)
 message('Saved on this PC and in your private library.')
 })
}
async function pull(id,g){
 const row=manifest[id]
 const blob=result(await bucket().download(pathFor(row)))
 ensure(g)
 if(blob.size!==Number(row.bytes))throw Error('Incomplete download. Try again.')
 const file=new File([blob],row.filename,{type:row.mime||blob.type})
 const url=URL.createObjectURL(file),audio=new Audio()
 try{
 await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('Playback check timed out.')),30000)
 audio.oncanplay=()=>{clearTimeout(timer);resolve()}
 audio.onerror=()=>{clearTimeout(timer);reject(Error('Unsupported recording on this PC. Try an MP3.'))}
 audio.preload='auto';audio.src=url
 })
 }finally{audio.oncanplay=audio.onerror=null;audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url)}
 ensure(g)
 await cache(id,{file,version:row.version})
}
function syncLibrary(migrate=false){
 if(!owner||!loaded)return
 return runJob(async g=>{
 message('Checking your private library…')
 await latest(g)
 const failed=[],ids=[...new Set([...Object.keys(manifest),...Object.keys(copies),...(migrate?Object.keys(local):[])])]
 let done=0
 for(const id of ids){
 ensure(g)
 const row=manifest[id],rec=copies[id]
 try{
 message('Syncing '+(++done)+' of '+ids.length+' · '+slots[id].label)
 if(rec?.pending){
 if((row?.version||null)!==rec.base)throw Error('Choose Use cloud or Send mine.')
 await push(id,rec.file,g,row)
 }else if(row){
 if(row.version!==rec?.version)await pull(id,g)
 }else if(rec)await cache(id,null)
 else if(migrate&&local[id])await push(id,local[id].file,g,null)
 }catch(e){failed.push(slots[id].label+' — '+describe(e))}
 }
 ensure(g)
 const count=Object.keys(manifest).length
 message(failed.length?failed.length+' failed. '+failed[0]:'Synced · '+count+' cloud recordings ready on this PC.')
 })
}
async function changeOwner(uid){
 if(!db||!loaded)return
 if(owner===uid)return
 const g=++generation
 owner=uid;busy=false;healthy=false;copies={};manifest={};feedback=''
 quiet();preview.pause()
 Object.keys(urls).forEach(activate)
 refreshFiles()
 if(!uid){Object.keys(local).forEach(activate);refreshFiles();renderLibrary();return}
 busy=true;renderLibrary()
 const prefix='account/'+uid+'/'
 const cursor=db.transaction('audio').objectStore('audio').openCursor()
 cursor.onerror=()=>{if(g===generation){busy=false;message('Could not read cached clips. Reload the page.');renderLibrary()}}
 cursor.onsuccess=()=>{
 if(g!==generation)return
 const row=cursor.result
 if(row){
 if(String(row.key).startsWith(prefix)){
 const id=row.key.slice(prefix.length)
 if(allowed(id)){copies[id]=row.value;activate(id)}
 }
 row.continue()
 }else{busy=false;refreshFiles();syncLibrary()}
 }
}
function libraryLogin(){
 dialog('Sign in to sync','<p>Use your PartyDeck host account on both computers. Switching libraries stops playback.</p><form id="cloudForm"><label>Email</label><input id="cloudEmail" aria-label="Email" type="email" required autocomplete="username"><label>Password</label><input id="cloudPass" aria-label="Password" type="password" required autocomplete="current-password"><button class="mint">Sign in</button><p id="err" role="alert"></p></form>')
 $('cloudForm').onsubmit=async e=>{
 e.preventDefault()
 try{
 const data=result(await cloud.auth.signInWithPassword({email:$('cloudEmail').value.trim(),password:$('cloudPass').value}))
 await changeOwner(data.user.id)
 library()
 }catch(e){if($('err'))$('err').textContent=describe(e)}
 }
}
function library(){
 const top=visibleLibrary()?$('modal').scrollTop:0
 preview.pause()
 dialog('Audio library','<div id="cloudButtons" class="row" style="flex-wrap:wrap"></div><p id="cloudInfo" role="status"></p><div id="migration"></div><p>MP3, WAV, M4A and other browser-compatible audio. Preview before the party. Keep your original files.</p><div id="slots"></div>')
 function button(parent,title,fn){
 const b=document.createElement('button');b.textContent=title;b.disabled=busy;b.onclick=fn;parent.append(b);return b
 }
 const controls=$('cloudButtons')
 button(controls,'Export offline',exportPack)
 if(owner){
 button(controls,'Sync now',()=>syncLibrary()).className='mint'
 button(controls,'Sign out',async()=>{await cloud.auth.signOut({scope:'local'});await changeOwner('')})
 $('cloudInfo').textContent=feedback||'Opening private library…'
 const missing=Object.keys(local).filter(id=>!manifest[id]&&!copies[id])
 if(healthy&&missing.length){
 const box=$('migration')
 const note=document.createElement('p')
 note.textContent=missing.length+' local recordings can fill empty cloud slots. Existing cloud cues stay unchanged.'
 box.append(note)
 button(box,'Transfer laptop files',()=>{if(confirm('Copy '+missing.length+' local recordings from this browser to your signed-in account?'))syncLibrary(true)})
 }
 }else{
 button(controls,'Sign in to sync',libraryLogin).className='mint'
 $('cloudInfo').textContent=feedback||'Local only. Sign in to copy existing clips and sync future uploads.'
 }
 let box=$('slots')
 parts.forEach(p=>{
 let h=document.createElement('h3');h.textContent=p.name;box.append(h)
 p.ids.forEach(id=>{
 const a=slots[id];if(!uploadable(a))return
 const rec=owner?copies[id]:local[id],row=manifest[id]
 const line=document.createElement('div');line.className='slot'
 line.innerHTML='<div class="grow">'+a.song+'<small></small></div>'
 const label=line.querySelector('small')
 label.textContent=rec?rec.file.name+' · '+(!owner?'Local only':rec.pending?'Upload pending':row?.version===rec.version?'Synced':'Cached'):row?'Download needed':id==='cake'?'Built-in':'Demo'
 const meter=document.createElement('small')
 meter.id='scan-'+id;meter.style.color='#9ddacb'
 meter.textContent=window.balanceInfo?.(id)||'Pending scan'
 label.parentElement.append(meter)
 const listen=button(line,'',()=>window.balancedPreview(id))
 listen.innerHTML=icon('play');listen.ariaLabel='Preview '+a.song
 if(rec){const cut=button(line,'Trim',()=>window.openTrim(id));cut.className='cut';cut.ariaLabel='Trim '+a.song}
 const upload=button(line,rec||row?'Replace':'Upload',()=>chooseAudio(id,upload))
 if(rec||row){
 const remove=button(line,'×',()=>{
 if(!confirm(owner?'Remove this cue from your cloud library and synced devices?':'Remove this local recording?'))return
 runJob(async g=>{
 if(owner){
 if(!healthy)throw Error('Sync before removing a recording.')
 if(row){
 const removed=result(await cloud.from(tableName).delete().eq('owner_id',owner).eq('cue',id).eq('version',row.version).select('version'))
 ensure(g)
 if(!removed.length)throw Error('Cue changed elsewhere. Sync again.')
 delete manifest[id]
 const cleanup=await bucket().remove([pathFor(row)])
 ensure(g)
 if(cleanup.error)message('Cue removed. Storage cleanup failed.')
 }
 }
 await cache(id,null)
 message('Recording removed from this library.')
 })
 })
 remove.ariaLabel='Remove '+a.song
 }
 box.append(line)
 if(owner&&rec?.pending&&row){
 const conflict=document.createElement('div');conflict.className='row';box.append(conflict)
 button(conflict,'Use cloud',()=>{if(confirm('Replace the pending copy with the cloud version?'))runJob(async g=>{await pull(id,g);message('Cloud version restored.')})})
 button(conflict,'Send mine',()=>{if(confirm('Replace the cloud version with this recording?'))runJob(async g=>{await push(id,rec.file,g,row);message('Saved to cloud.')})})
 }
 })
 })
 $('modal').scrollTop=top
}
$('library').onclick=()=>loaded?library():say('Waiting for local storage. Enable browser storage for uploads.')
gain('music',s.music);gain('effects',s.effects)
if(!remote){
 const request=indexedDB.open('PartyDeckAudio',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('audio')
 request.onsuccess=()=>{
 db=request.result
 const cursor=db.transaction('audio').objectStore('audio').openCursor()
 cursor.onsuccess=async()=>{
 const row=cursor.result
 if(row){if(allowed(row.key)){local[row.key]={file:row.value};activate(row.key)}row.continue();return}
 s.ready=loaded=true;refreshFiles()
 if(cloud){
 cloud.auth.onAuthStateChange((event,session)=>setTimeout(()=>changeOwner(session?.user.id||''),0))
 const {data}=await cloud.auth.getSession()
 await changeOwner(data.session?.user.id||'')
 }
 }
 }
 request.onerror=()=>{s.ready=true;say('Browser storage unavailable. Demo only.')}
}
draw()

function exportPack(){
 if(busy||!loaded)return say('Wait until the library is ready.')
 const entries=Object.keys(urls).filter(allowed).map(id=>[id,(owner?copies:local)[id]?.file]).filter(x=>x[1])
 if(!entries.length)return alert('No saved recordings. Sync or upload your tracks first.')
 if(!confirm('Export '+entries.length+' saved recordings from the active library? Keep this backup private.'))return
 const header=JSON.stringify({format:'partydeck1',tracks:entries.map(([id,f])=>({id,name:f.name||id,size:f.size,type:f.type}))})
 const url=URL.createObjectURL(new Blob([header,'\n',...entries.map(x=>x[1])],{type:'application/octet-stream'}))
 const a=document.createElement('a');a.href=url;a.download='PartyDeck-Audio.pdeck';a.click();setTimeout(()=>URL.revokeObjectURL(url),120000)
}
