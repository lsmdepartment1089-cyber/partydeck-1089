import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const channels=[]
function browser(phone){
 const els={},el=id=>els[id]??={style:{setProperty(){}},setAttribute(){},insertAdjacentHTML(){},appendChild(){},dataset:{},value:0,close(){this.open=false},showModal(){this.open=true},classList:{toggle(){}}}
 const ctx=vm.createContext({crypto,console,URL,location:{pathname:phone?'/remote/':'/',origin:'https://example.test',hash:''},document:{body:{},getElementById:el,addEventListener(){},querySelectorAll(){return []}},indexedDB:{open:()=>({})},Audio:class{paused=true;dataset={};play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}},window:{addEventListener(){},partyClient:{auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),onAuthStateChange(){}},channel(topic,config){
 assert.ok(config.config.private)
 return {on(_,options,callback){this.callback=callback;return this},subscribe(fn){channels.push({topic,that:this});fn('SUBSCRIBED')},async send(m){for(const c of channels)if(c.topic===topic&&c.that!==this)c.that.callback(structuredClone(m));return 'ok'}}
 }}},setTimeout(){},setInterval(){},clearTimeout(){}})
 const run=src=>vm.runInContext(src,ctx)
 for(const f of ['deck','host','sync'])run(fs.readFileSync('public/'+f+'.js','utf8'))
 return run
}
const pc=browser(false),mobile=browser(true)
pc('s.ready=true')
await pc("join('123456')")
await mobile("join('123456')")
assert.ok(mobile('online'))
assert.equal(pc('parts.length'),11)
assert.equal(pc('Object.values(slots).filter(uploadable).length'),34)
function tap(op,v){mobile('send('+JSON.stringify(op)+','+JSON.stringify(v)+')');assert.equal(pc('JSON.stringify(s)'),mobile('JSON.stringify(s)'));assert.equal(mobile('seq'),mobile('ack'))}
tap('part',1);tap('cue','clap');assert.equal(pc('s.bg'),'girl');assert.equal(pc('s.fx'),'clap')
tap('part',5);tap('cue','pass');tap('cue','freeze');assert.ok(pc('bg.paused'));tap('cue','resume');assert.ok(pc('s.playing'))
tap('part',6);tap('cue','drop');tap('cue','bring');assert.equal(pc('s.bg'),'bring')
tap('part',7);assert.equal(pc('s.music'),15);tap('part',8);assert.equal(pc('s.music'),40)
tap('cue','baile');tap('cue','kembot');tap('cue','round2');assert.equal(pc('s.round'),2)
for(const id of ['dribble','exhibit','otso','spaghetti','shoot']){tap('cue',id);assert.equal(pc('s.bg'),'baile');assert.equal(pc('s.fx'),id)}
tap('part',9);assert.ok(pc('!s.playing'));tap('cue','cake');tap('cue','violin');tap('part',10);assert.equal(pc('s.fx'),'meal')
tap('stop');assert.ok(pc('bg.paused&&effect.paused'))
console.log('PASS • simulated private relay, acknowledgments, audio commands, 11 parts and 34 slots')
function next(id){
 assert.equal(mobile("s.up"),id)
 mobile("$('go').onclick()")
 assert.equal(pc('JSON.stringify(s)'),mobile('JSON.stringify(s)'))
}
tap('part',1)
for(const id of ['clap','stomp','turn','pose','magic','snap','pick','see'])next(id)
assert.equal(pc('bg.volume'),.128)
pc('effect.onended()')
assert.equal(pc('bg.volume'),.4)
tap('part',5)
for(const id of ['pass','freeze','resume','freeze','resume'])next(id)
tap('part',6)
for(const id of ['drop','bring','drop','bring'])next(id)
tap('part',8)
for(const id of ['baile','kembot','round2','dance','interview','reveal','applause'])next(id)
tap('part',9)
assert.equal(pc('s.playing'),false)
next('cake')
pc("receive({kind:'cmd',n:lastSeq+1,from:partner,op:'cue',v:'violin',part:9,at:Date.now()-5000})")
assert.equal(pc('s.bg'),'cake')
tap('stop')
console.log('PASS • smart sequences, ducking, repeats, late cue rejection and emergency stop')
