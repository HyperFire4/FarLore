/* The link between the game screen and a phone. Shared by both sides.
   1) A direct connection (PeerJS / WebRTC) is tried first: lowest delay.
   2) Public MQTT relays run alongside, for networks that block direct links.
   Every relay message has a sender id and a number, so copies arriving through a second relay are dropped. */
import mqtt from 'mqtt';
const RELAYS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081'];
const q=new URLSearchParams(location.search);
export const PREFIX='farlore-';
/* for local testing: ?peerhost=localhost:9000&mqtt=ws://localhost:9001 */
export const peerOptions=ice=>{const o={debug:0};if(ice)o.config={iceServers:ice};const h=q.get('peerhost');if(!h)return o;const[host,port]=h.split(':');return{...o,host,port:+port||443,path:'/',secure:location.protocol==='https:'}};
/* address servers for the direct link. api/turn.js can add a TURN server */
export async function iceServers(){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),2500),r=await fetch('./api/turn',{signal:c.signal,cache:'no-store'});clearTimeout(t);if(!r.ok)return null;const j=await r.json();return Array.isArray(j.iceServers)?j.iceServers:null}catch(e){return null}}
/* role: h for the game screen, c for the phone. who: stays the same when a phone refreshes its page */
export function openRelay(code,role,onMsg,who='h'){
  const list=q.get('mqtt')?[q.get('mqtt')]:RELAYS,me=who+'.'+Math.random().toString(36).slice(2,10),seen={},clients=[];let n=0,closed=false;
  const inT=`farlore/${code}/${role==='h'?'c':'h'}`,outT=`farlore/${code}/${role}`;
  for(const url of list){const c=mqtt.connect(url,{clientId:`fl-${role}-${me}-${clients.length}`,keepalive:20,reconnectPeriod:4000,connectTimeout:6000,clean:true,queueQoSZero:false});
    c.on('connect',()=>c.subscribe(inT,{qos:0}));c.on('error',()=>{});
    c.on('message',(t,b)=>{if(closed)return;let m;try{m=JSON.parse(b.toString())}catch(e){return}if(!m||typeof m.n!=='number'||typeof m.from!=='string'||(m.to&&m.to!==me))return;if(m.n<=(seen[m.from]??-1))return;seen[m.from]=m.n;onMsg(m)});
    clients.push(c)}
  return{send(o){if(closed)return;const s=JSON.stringify({...o,n:n++,from:me});for(const c of clients)if(c.connected)try{c.publish(outT,s,{qos:0})}catch(e){}},
    get ready(){return clients.some(c=>c.connected)},
    close(){closed=true;for(const c of clients)try{c.end(true)}catch(e){}}}}
