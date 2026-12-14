const $=id=>document.getElementById(id)
const icons={logo:'M2 10v4M6 6v12M10 2v20M14 7v10M18 4v16M22 10v4',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8',stop:'M5 5h14v14H5z',play:'M6 3l14 9-14 9z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',prev:'M5 5v14M19 5v14L8 12z',next:'M19 5v14M5 5v14l11-7z',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',loop:'M3 11V8q0-3 3-3h14l-3-3m3 3-3 3M21 13v3q0 3-3 3H4l3 3m-3-3 3-3',close:'M5 5l14 14M19 5L5 19',edit:'M4 16L17 3l4 4-13 13-5 1zM14 6l4 4',cake:'M2 21h20M4 20v-9h16v9M4 14q2 4 4 0 2 4 4 0 2 4 4 0 2 4 4 0M8 11V7m4 4V7m4 4V7M8 4V3m4 1V2m4 2V3',party:'M3 21l5-14 9 9zM6 13l5 5M14 10l3-3M11 6q3-2 1-4M18 12q4-2 4 1M20 4v1M19 18v1',game:'M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6M6 11h4M8 9v4M15 12h.1M18 10h.1',music:'M9 17V5l12-2v12M9 17a3.5 3 0 1 0 0 .1M21 15a3.5 3 0 1 0 0 .1',clap:'M4 16l-2-5q0-2 2-1l3 3-2-7q1-2 2 0l3 5-1-7q1-2 2 0l2 6 1-4q2-2 2 1v9q-4 11-12 0M19 10q5 10-5 12M18 4l2-2M20 7h2',drum:'M3 10q9-5 18 0v9q-9 5-18 0zM3 10q9 5 18 0M4 2l8 7M20 2l-5 5M4 12l4 8 4-7 4 7 4-8',trophy:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M7 21h10',bell:'M3 18h18l-3-5V9a6 6 0 0 0-12 0v4zM10 21h4M12 2v1'}
const icon=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','stop','pause'].includes(k)?'currentColor':'none')+'" stroke-width="'+(k=='logo'?2.7:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const names=['Happy Birthday','Grand Entrance','Game Time','Mealtime','Applause','Drum Roll','Victory','Correct Answer'],symbols=['cake','party','game','music','clap','drum','trophy','bell'],colors=['#ff97bb','#ffba75','#b49cff','#65e8d1','#86bbff','#ffda74','#a3ea87','#f79aff']
const defaults=['happy birthday','let’s welcome|palakpakan natin ang celebrant','ready set go|3 2 1 go|three two one go','time to eat|kainan na','round of applause|palakpakan natin sila','our winner is|ang nanalo ay','congratulations|panalo na','correct answer|tama ka']
let cues=defaults.map((v,i)=>localStorage['cue'+i]||v),tracks=names.map((_,i)=>new Audio(i+'.mp3')),files=[],cur=0,filter=0,volume=.65
function render(){
 $('pads').innerHTML=''
 names.forEach((n,i)=>{
 if(filter&&filter!=(i<4?1:2))return
 const d=document.createElement('div');d.className='pad';d.style.setProperty('--c',colors[i])
 d.innerHTML='<button id="pad'+i+'" class="tile">'+icon(symbols[i])+'<kbd>'+(i+1)+'</kbd><strong>'+n+'</strong><small>'+(i<4?'Music':'SFX')+'</small></button><button class="plain edit" aria-label="Edit '+n+'">'+icon('edit')+'</button>'
 d.firstChild.onclick=()=>start(i);d.lastChild.onclick=()=>edit(i);$('pads').append(d)
 })
}
render()
document.querySelectorAll('.tab').forEach((b,i)=>b.onclick=()=>{document.querySelector('.tab.active').classList.remove('active');b.classList.add('active');filter=i;render()})
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
let bars=[]
function show(i){
 cur=i;$('title').textContent=names[i];$('source').textContent=files[i]||(!i?'Traditional instrumental':i<4?'Party instrumental':'Party sound effect');$('kind').textContent=i<4?'Music':'Sound effect'
 $('wave').innerHTML='';bars=[]
 fetch(i+'.json').then(r=>r.json()).then(data=>{if(i!=cur)return
 if(files[i])data=data.map(()=>1)
 const peak=Math.max(...data)
 bars=data.map(h=>{let b=document.createElement('i');b.style.height=5+49*Math.sqrt(h/peak)+'px';$('wave').append(b);return b})})
}
show(0)
function start(i){
 tracks.forEach((t,j)=>{if(i<4||j>=4){t.pause();t.currentTime=0}})
 show(i);tracks[i].play().catch(e=>{if(e.name!='AbortError')msg('Playback failed','Press Play, or load a different audio file.')})
}
$('play').onclick=()=>{let a=tracks[cur];if(a.paused)a.play().catch(()=>msg('Playback blocked','Try a different file.'));else a.pause()}
$('next').onclick=()=>start((cur+1)%8);$('prev').onclick=()=>start((cur+7)%8)
$('loop').onclick=()=>{tracks[cur].loop=!tracks[cur].loop}
$('wave').onclick=e=>{let a=tracks[cur];if(a.duration)a.currentTime=a.duration*(e.clientX-$('wave').getBoundingClientRect().left)/$('wave').clientWidth}
$('wave').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))tracks[cur].currentTime+=e.key=='ArrowLeft'?-1:1}
function level(){let v=+$('vol').value;tracks.forEach(t=>t.volume=v/100);$('percent').textContent=v+'%';$('mute').innerHTML=icon(v?'sound':'mute');if(v)volume=v/100}
$('vol').oninput=level;level();$('mute').onclick=()=>{$('vol').value=+$('vol').value?0:volume*100;level()}
tracks.forEach((t,i)=>t.onended=()=>{let j=tracks.findIndex(t=>!t.paused);if(j>=0&&cur===i)show(j)})
setInterval(()=>{
 let a=tracks[cur],p=a.currentTime/a.duration||0
 $('elapsed').textContent=time(a.currentTime);$('duration').textContent=time(a.duration||0)
 $('state').textContent=a.paused?a.currentTime&&!a.ended?'Paused':'Ready to play':'Now playing'
 $('play').innerHTML=icon(a.paused?'play':'pause');$('play').ariaLabel=a.paused?'Play':'Pause'
 $('loop').classList.toggle('on',a.loop)
 bars.forEach((b,i)=>b.style.background=i/bars.length<p?'#68ffd0':'')
 $('wave').setAttribute('aria-valuenow',Math.round(p*100))
 tracks.forEach((t,i)=>$('pad'+i)?.classList.toggle('active',!t.paused))
},100)
function dialog(title,html){$('heading').textContent=title;$('content').innerHTML=html;$('modal').showModal()}
function edit(i){
 dialog(names[i],'<p>Trigger phrases, one per line. Each phrase plays this cue on its own.</p><textarea id="phrases"></textarea><label>Replace audio for this session<input type="file" id="file" accept="audio/*"></label><div class="row"><button id="reset">Restore defaults</button><button class="primary grow" id="save">Save cue</button></div>')
 $('phrases').value=cues[i].split('|').join('\n')
 function replace(f){let a=tracks[i];a.pause();if(files[i])URL.revokeObjectURL(a.src);a.src=f?URL.createObjectURL(f):i+'.mp3';files[i]=f?.name;if(i==cur)show(i)}
 $('reset').onclick=()=>{replace();cues[i]=defaults[i];localStorage.removeItem('cue'+i);$('modal').close()}
 $('save').onclick=()=>{let v=$('phrases').value.split('\n').map(s=>s.trim()).filter(Boolean).join('|');if(!v)return $('phrases').focus();localStorage['cue'+i]=cues[i]=v;if($('file').files.length)replace($('file').files[0]);$('modal').close()}
}
function clean(s){return s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9ñ]+/g,' ').trim()}
function match(s){
 let text=' '+clean(s)+' '
 if(/ (mamaya|later|kapag|pag sinabi|kung|hindi|wag|huwag|dont|not yet|when i say|practice|example|bawal|teka) /.test(text))return -1
 let best=-1,len=0
 cues.forEach((v,i)=>v.split('|').map(clean).forEach(k=>{if(k.length>len&&text.endsWith(' '+k+' ')){len=k.length;best=i}}))
 return best
}
function msg(h,t){$('hint').textContent=h;$('heard').textContent=t}
function tryLine(s){let i=match(s);msg(i<0?'No cue played':'Matched · '+names[i],s);if(i>=0)start(i)}
$('test').onclick=()=>{
 dialog('Test a phrase','<p>Try a hosting line without the microphone.</p><form id="form"><input id="line" aria-label="Hosting line" required value="Pag narinig nila ang music, sabay-sabay natin kakantahan ang birthday celebrant ng Happy Birthday!"><select id="examples" aria-label="Examples"><option value="">Choose another example</option></select><button class="primary">Run test</button></form>')
 ;[...cues.map(v=>v.split('|')[0]),'Kapag sinabi kong ready set go','Mamaya kantahan natin ng Happy Birthday'].forEach(t=>$('examples').add(new Option(t,t)))
 $('examples').onchange=()=>{$('line').value=$('examples').value}
 $('form').onsubmit=e=>{e.preventDefault();tryLine($('line').value);$('modal').close()}
}
let rec,live=false,lang=localStorage.language||'fil-PH',last={},timer
const Engine=window.SpeechRecognition||window.webkitSpeechRecognition
function off(){
 live=false;clearTimeout(timer);rec?.abort();rec=null;$('status').textContent='Mic off';$('status').classList.remove('on');$('mic').innerHTML=icon('mic')+'Start listening'
}
function listen(){
 if(!Engine)return msg('Voice unavailable','Open in desktop Chrome or use Test a phrase.')
 let r=rec=new Engine();r.lang=lang;r.continuous=true;r.interimResults=true
 live=true;$('status').textContent='Starting';$('mic').innerHTML=icon('mic')+'Stop listening'
 r.onstart=()=>{if(r!=rec)return;$('status').textContent='Listening';$('status').classList.add('on');msg('Live transcript','Speak your cue…')}
 let fired=new Set()
 r.onresult=e=>{if(r!=rec||!live)return
 for(let x=e.resultIndex;x<e.results.length;x++){
 let s=e.results[x][0].transcript,i=match(s)
 if(fired.has(x))continue
 msg('Live transcript',s)
 if(i>=0&&Date.now()-(last[i]||0)>5000&&tracks[i].paused){fired.add(x);last[i]=Date.now();tryLine(s)}
 }}
 r.onerror=e=>{if(r!=rec||e.error=='no-speech')return;off();msg('Mic stopped · '+e.error,'Check mic access and internet, or switch languages in settings.')}
 r.onend=()=>{if(live&&r==rec){$('status').textContent='Reconnecting';timer=setTimeout(listen,400)}}
 try{r.start()}catch{off();msg('Mic unavailable','Try desktop Chrome.')}
}
$('mic').onclick=()=>{if(live)off();else{tracks.forEach(a=>{if(!a.currentTime&&a.paused){a.play().catch(()=>{});a.pause()}});listen()}}
$('settings').onclick=()=>{dialog('Voice settings','<p>Recognition language</p><select id="language"><option value="fil-PH">Filipino (Philippines)</option><option value="en-PH">English (Philippines)</option><option value="en-US">English (US)</option></select><p>End your line with a saved phrase. Try English if Filipino recognition misses your cues. Changing language stops listening.</p><button class="primary" id="apply">Apply</button>');$('language').value=lang;$('apply').onclick=()=>{off();lang=localStorage.language=$('language').value;$('modal').close()}}
$('stop').onclick=()=>{off();tracks.forEach(a=>{a.pause();a.currentTime=0});msg('Stopped','All audio and listening stopped.')}
document.onkeydown=e=>{if(e.key=='Escape')$('stop').click();else if(!$('modal').open&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&/^[1-8]$/.test(e.key))start(+e.key-1)}
