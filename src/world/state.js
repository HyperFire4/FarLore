/* Shared state: what the player is doing, and what every input device is asking for */
export const ST={
  mode:'load',        /* load, home or play */
  open:false,         /* a menu is covering the game */
  sens:1,flip:false,quality:'auto',
  drag:null,place:'',
  pr:Math.min(devicePixelRatio,1.5),
};
/* the player: position, speeds, facing, on ground, gliding */
export const P={x:0,z:5,y:0,vy:0,v:0,a:Math.PI,ph:0,gr:true,gl:false,charge:0,leap:null};
/* input: keyboard, on-screen stick, phone and gamepad */
export const key={};
export const touchStick={on:false,dx:0,dy:0};
export const phone={mx:0,mz:0,run:false};
export const gamepad={mx:0,mz:0,run:false};
/* one movement request for the walking code. f forward, s sideways, k how far the stick is pushed */
/* somebody holds the button for a dive */
export const dives=new Set();export const diving=()=>ST.mode==='play'&&!ST.open&&(dives.size>0||!!(key.ShiftLeft||key.ShiftRight||gamepad.run));
/* somebody holds a jump button. In the sea that makes him rise */
export const rises=new Set();
export const intent=()=>{
  if(ST.mode!=='play'||ST.open)return{f:0,s:0,k:1,run:false};
  for(const p of[phone,gamepad])if(Math.hypot(p.mx,p.mz)>.08)return{f:-p.mz,s:p.mx,k:Math.min(1,Math.hypot(p.mx,p.mz)),run:p.run};
  if(touchStick.on){const k=Math.min(1,Math.hypot(touchStick.dx,touchStick.dy));return{f:-touchStick.dy,s:touchStick.dx,k,run:k>.97}}
  return{f:(key.KeyW||key.ArrowUp||0)-(key.KeyS||key.ArrowDown||0),s:(key.KeyD||key.ArrowRight||0)-(key.KeyA||key.ArrowLeft||0),k:1,run:!!(key.ShiftLeft||key.ShiftRight||phone.run)};
};
