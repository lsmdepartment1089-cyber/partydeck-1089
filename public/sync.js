// Supabase private Broadcast relays control messages and negotiates a direct WebRTC link.
// The PC alone owns the playback state. No recordings or microphone streams are sent.
const client=window.partyClient, device=crypto.randomUUID()
let room='',bus,pc,channel,token='',online=false,lastAck=0,rtcTime=0,subscribed=false
let connectedAt=0,partner='',lastPartner='',lastSeen=0,lastSeq=0,seq=0,ack=0,lastTap=0,lastState=0
const status=t=>$('connection').textContent=t
function direct(){return channel?.readyState==='open'}
function relay(msg){
 const b=bus
 if(!b||!subscribed)return
 b.send({type:'broadcast',event:'deck',payload:{...msg,from:device}}).then(r=>{
 if(b===bus&&r!=='ok'&&msg.kind==='cmd')say('Tap unconfirmed. Check the PC.')
 }).catch(()=>{if(b===bus)status('Reconnecting…')})
}
function post(msg){
 if(direct()){try{channel.send(JSON.stringify({...msg,from:device}));return}catch{clearPeer()}}
 relay(msg)
}
let pcStamp=0,stampAt=0,latestState=0,revision=0
function send(op,v){
 if(!guardTap(op,v))return
 if(!remote)return perform({op,v})
 if(!online||(!direct()&&!subscribed))return say('Connect to the PC first.')
 const n=++seq
 lastTap=Date.now()
 $('feedback').textContent='Sending…'
 const msg={kind:'cmd',op,v,n,to:partner,at:pcStamp+Date.now()-stampAt,part:s.part};post(msg)
 setTimeout(()=>{if(ack<n&&online){if(direct()&&subscribed&&op==='stop')relay(msg);if(n===seq)setTimeout(()=>{if(ack<n&&online&&n===seq)say('No confirmation yet. Check the PC.')},1200)}},1500)
}
function broadcast(){
 if(!remote&&partner)post({kind:'state',state:s,rev:++revision,clock:Date.now(),n:lastSeq,to:partner})
}
function receive(msg){
 if(!msg||msg.from===device||msg.to&&msg.to!==device)return
 if(!remote&&msg.kind==='hello'){
 if(partner!==msg.from){
 if(partner&&Date.now()-lastSeen<6500)return
 clearPeer();partner=msg.from
 if(msg.from!==lastPartner)lastSeq=0
 lastPartner=msg.from
 }
 lastSeen=Date.now();online=true;broadcast()
 }else if(remote&&msg.kind==='state'){
 if(partner&&partner!==msg.from||msg.n<ack||partner&&msg.rev<=latestState)return
 latestState=msg.rev;pcStamp=msg.clock;stampAt=Date.now()
 const received=msg.n>ack
 seq=Math.max(seq,msg.n)
 lastSeen=Date.now();online=true;partner=msg.from;ack=msg.n
 const encoded=JSON.stringify(msg.state)
 if(received||encoded!==lastState){lastState=encoded;s=msg.state;draw()}
 if($('pin')&&$('modal').open)$('modal').close()
 if(!direct()&&Date.now()-rtcTime>30000&&subscribed)link().catch(()=>{})
 }else if(msg.from!==partner)return
 else if(msg.kind==='bye'){clearPeer();partner='';online=false;rtcTime=0;ack=0;status('Peer disconnected');return}
 else if(!remote&&msg.kind==='cmd'&&msg.n>lastSeq){
 lastSeen=Date.now();lastSeq=msg.n
 if(msg.op!=='stop'&&(!Number.isFinite(msg.at)||Math.abs(Date.now()-msg.at)>2400||msg.part!==s.part)){
 s.error='Late cue skipped · check current part';broadcast()
 }else perform(msg)
 }else if(!remote&&msg.kind==='offer')link(msg.data).catch(()=>{})
 else if(remote&&msg.kind==='answer'&&msg.data.token===token&&pc?.signalingState==='have-local-offer')pc.setRemoteDescription(msg.data.desc).catch(()=>{})
 if(online)status(direct()?'Direct link':'Supabase relay')
}
function clearPeer(){if(channel){channel.onclose=null;channel.close()}pc?.close();pc=null;channel=null}
function attach(ch){
 channel=ch
 ch.onopen=()=>{status('Direct link');broadcast()}
 ch.onclose=()=>{status('Reconnecting…');rtcTime=0}
 ch.onmessage=e=>{
 if(e.data=="ping"){ch.send('pong');return}
 if(e.data=='pong'){lastAck=Date.now();return}
 let m=JSON.parse(e.data)
 receive(m)
 }
}
async function link(incoming){
 if(!window.RTCPeerConnection)return
 clearPeer()
 let id=room,peer=pc=new RTCPeerConnection({iceServers:[]})
 rtcTime=Date.now()
 if(remote){token=crypto.randomUUID();attach(peer.createDataChannel('controls'))}
 else{peer.ondatachannel=e=>{if(peer==pc)attach(e.channel)};await peer.setRemoteDescription(incoming.desc)}
 let gathered=new Promise(done=>{peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState=='complete')done()};setTimeout(done,2200)})
 await peer.setLocalDescription(remote?await peer.createOffer():await peer.createAnswer())
 await gathered
 if(peer==pc&&id==room)relay({kind:remote?'offer':'answer',data:{token:remote?token:incoming.token,desc:peer.localDescription.toJSON()},to:partner})
}
function detach(){
 if(partner)post({kind:'bye',to:partner})
 const previous=bus;bus=null
 if(previous)client.removeChannel(previous).catch(()=>{})
 room='';subscribed=online=false;partner='';lastState='';seq=lastSeq=ack=lastSeen=rtcTime=lastAck=0
 clearPeer()
 $('pair').textContent=remote?'Connect':'Pair phone'
 status(remote?'Disconnected':'PC playback')
}
function tick(){
 if(!room)return
 if(Date.now()-connectedAt>=14400000){detach();say('Four-hour session ended. Pair again.');return}
 if(online&&Date.now()-lastSeen>7500){
 clearPeer();online=false;partner='';rtcTime=0;lastState='';ack=0;status('Reconnecting…')
 }
 if(remote&&(direct()||subscribed))post({kind:'hello'})
}
setInterval(tick,2000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
window.addEventListener('pagehide',()=>{if(partner)post({kind:'bye',to:partner})})
async function join(id){
 const {data:{session}}=await client.auth.getSession()
 if(!session)return login()
 detach();room=id;connectedAt=Date.now()
 $('pair').textContent=remote?'Disconnect':'Pair code'
 status('Connecting…')
 const b=bus=client.channel('partydeck:'+session.user.id+':'+id,{config:{private:true,broadcast:{ack:true,self:false}}})
 b.on('broadcast',{event:'deck'},({payload})=>{if(bus===b)receive(payload)})
 b.subscribe(result=>{
 if(bus!==b)return
 subscribed=result==='SUBSCRIBED'
 if(subscribed){status(direct()?'Direct link':remote?'Looking for PC…':'Waiting for phone');tick()}
 else if(!direct()){
 online=false;status('Relay offline')
 const el=$('problem');if(el)el.textContent='Check internet, Realtime settings and setup.sql. Close and try pairing again.'
 }
 })
}
function signoutButton(){
 $('logout').onclick=async()=>{detach();await client.auth.signOut({scope:'local'});$('modal').close();say('Signed out on this device.')}
}
function login(){
 dialog('PartyDeck sign in','<p>Use the same Supabase email and password on the PC and phone. This is separate from your GitHub login.</p><form id="auth"><label>Email</label><input aria-label="Email" id="email" type="email" autocomplete="username" required><label>Password</label><input aria-label="Password" id="password" type="password" autocomplete="current-password" required><button id="signin" class="mint">Sign in</button><p role="alert" id="problem"></p></form>'+(remote?'<a href="/">PC console</a>':'<a href="/remote/">Phone remote</a>'))
 $('auth').onsubmit=async e=>{
 e.preventDefault();$('signin').disabled=true
 try{
 const {error}=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value})
 if(error)throw error
 if($('modal').open)choose()
 }catch(err){if($('problem'))$('problem').textContent=err.message;if($('signin'))$('signin').disabled=false}
 }
}
function pairing(){
 dialog('Pair phone','<p>Scan this QR on your phone and sign in with the same PartyDeck account. Or open the phone remote and type this code.</p><img id="qr" alt="Phone remote"><div class="code">'+room+'</div><p id="problem">Keep both tabs open. Sessions last four hours. Use the same Wi-Fi for a direct link.</p><div class="row"><button id="end">End pairing</button><button id="logout">Sign out</button></div>')
 window.partyQR(location.origin+'/remote/#'+room).then(src=>{if($('qr'))$('qr').src=src})
 $('end').onclick=()=>{detach();$('modal').close()}
 signoutButton()
}
function host(){
 if(!s.ready)return say('Audio is loading.')
 for(let a of [bg,effect])if(a.paused&&!a.src){a.src='/7.mp3';a.muted=true;a.play().catch(()=>{});a.pause();a.muted=false}
 const id=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 join(id).then(()=>{if(room)pairing()})
}
function connect(){
 dialog('Phone remote','<p>Select Pair phone on your PC. Confirm the six digits.</p><form id="join"><input id="pin" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6-digit code" aria-label="Pairing code"><button class="mint">Connect to PC</button><p id="problem"></p></form><div class="row"><a href="/">PC console</a><button id="logout">Sign out</button></div>')
 signoutButton()
 if(/^#\d{6}$/.test(location.hash))$('pin').value=location.hash.slice(1)
 $('join').onsubmit=e=>{
 e.preventDefault()
 const id=$('pin').value
 $('problem').textContent='Looking for the PC…'
 join(id)
 setTimeout(()=>{if(!online&&room===id&&$('problem'))$('problem').textContent='No PC response. Check the code, same account, internet and Realtime policies. Only one remote at a time.'},8500)
 }
}
function choose(){
 if(remote)return connect()
 if(room)return pairing()
 dialog('Choose your device','<p>On the PC connected to your speakers, enable playback and display the pairing code.</p><button class="mint" id="host">Enable PC & show code</button><p>Use the remote on your phone.</p><div class="row"><a href="/remote/">Phone remote</a><button id="logout">Sign out</button></div>')
 signoutButton()
 $('host').onclick=host
}
async function account(){
 if(!client)return say('Missing Supabase settings. Check the build.')
 const {data:{session}}=await client.auth.getSession()
 if(session)choose();else login()
}
$('pair').onclick=()=>{if(remote&&room)detach();else account()}
if(remote){status('Disconnected');$('pair').textContent='Connect';account()}
client?.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'&&room)detach()})
document.addEventListener('click',async()=>{if(!wakeHandle?.released&&wakeHandle)return;try{wakeHandle=await navigator.wakeLock.request('screen')}catch{} })
