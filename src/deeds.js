/* The buttons for what a hero can do in a fight. The game page and the phone use the same ones: a drawn sign, a name,
   a shade that runs out while a special is resting, and for the great one a glow that fills up */
const SIGN={
  tide:'<path d="M11 8h2v15h-2Z"/><path d="M12 1l2 4-1 5h-2l-1-5ZM5 2l2.200 3.500C7 8 8.500 9.500 12 9.500s5-1.500 4.800-4L19 2c1.800 5.500-.5 10-7 10S3.200 7.500 5 2Z"/><path d="M1 19c3-3 5-3 7-1 2 1.800 6 1.800 8 0 2-2 4-2 7 1-3-.8-4.500-.5-6 .8-3 2.400-7 2.400-10 0-1.500-1.300-3-1.600-6-.8Z"/>',
  whirl:'<path d="M12 2c6 0 10 4 10 9.500 0 6-4.500 10.500-10.500 10.500C6 22 2 18 2 13c0-4.500 3.500-8 8-8 4 0 7 3 7 6.500 0 3-2.300 5.300-5.200 5.300-2.500 0-4.300-1.800-4.300-4 0-2 1.500-3.300 3.300-3.300 1.500 0 2.700 1 2.700 2.500h-1.600c0-.6-.5-1-1.100-1-.9 0-1.600.8-1.600 1.800 0 1.400 1.200 2.400 2.700 2.400 2 0 3.500-1.600 3.500-3.700C15.400 9 13 7 10 7c-3.400 0-6 2.600-6 6 0 3.900 3.200 7 7.500 7 4.900 0 8.500-3.600 8.500-8.500C20 7.200 16.800 4 12 4Z"/>',
  prison:'<path fill-rule="evenodd" d="M12 1a10 10 0 1 1-.1 0Zm0 2a8 8 0 1 0 .1 0Z"/><path d="M12 5.500a2 2 0 1 1-.1 0ZM9.500 10h5l1.500 3.500-1.400.6-1-1.800-.3 5.200h-1l-.3-3.500-.3 3.500h-1l-.3-5.200-1 1.800L8 13.500Z"/><path d="M5.500 8c.7-1.800 1.800-3 3.500-3.600-1 1.200-1.800 2.400-2.200 4ZM7 23h10v-1.200H7Z"/>',
  jaws:'<path d="M1 4c8-3 16-2 22 3l-1 4-3-1.500-1 3-2.500-3.300-1.500 3-2.500-3.400-1.500 2.800-2.300-3.200-1.200 2.600L4.500 8 3 13C1.500 10 .8 7 1 4Z"/><path d="M3 15l2 1.500 1.500-2.700 2.200 3 1.600-2.800 2.400 3 1.600-2.800 2.200 2.600 1.500-2.300L22 17c-5 5-13 6-19-2Z"/>',
  drown:'<path d="M0 5c3-3 5-3 8-.8 2.500 2 5.500 2 8 0C19 2 21 2 24 5v3c-3-2.600-5-2.600-7-.9-3 2.600-7 2.600-10 0C5 5.400 3 5.400 0 8Z"/><path opacity=".6" d="M0 11c3-2.600 5-2.600 7-.9 3 2.600 7 2.600 10 0 2-1.700 4-1.700 7 .9v2c-3-2.200-5-2-7-.5-3 2.300-7 2.300-10 0-2-1.500-4-1.700-7 .5Z"/><path d="M12 13.500l1.300 2.500H13l-.2 7h-1.600L11 16h-.3ZM8 15l1.400 2c0 1.300 1 2 2.600 2s2.600-.7 2.600-2l1.400-2c.8 3.500-1 5.500-4 5.500s-4.800-2-4-5.500Z"/>',
  cutter:'<path d="M3 20C4 11 11 4 21 3c-7 3-12 8-14 15l-4 2Z"/><path d="M12 21c1-5 4-9 9-11-4 4-6 7-7 11Z"/>',
  cuts:'<path d="M2 8 21 3 4 10.500ZM3 21 14 2 6.500 21ZM22 19 4 13l18 3.500ZM20 22 12 4l10 16Z"/><path d="M1.500 17 22 9 4 19Z"/>',
  splitter:'<path d="M12 1c4 4 5 9 3.500 15h-7C7 10 8 5 12 1Z"/><path d="M1 18h7l2 5H3ZM23 18h-7l-2 5h7ZM11.200 18h1.600L12 23Z"/>',
  draw:'<path d="M2 20 14 8l2 2L4 22Z"/><path d="m13 5 6 6-1.500 1.500-6-6ZM17 7l4-4 1.500 1.500-4 4Z"/><path d="M2 5h7v1.600H2ZM4 9h4v1.600H4ZM14 18h8v1.600h-8Z"/>',
  shrine:'<path d="M1 7c3 0 5-1 7-3l4-3 4 3c2 2 4 3 7 3l-1 3H2Z"/><path d="M5 11h3v8H5ZM16 11h3v8h-3ZM10.500 11h3v8h-3ZM2 20h20v3H2Z"/>',
  blades:'<path d="M4 3c7 2 13 8 16 17-9-2-15-8-16-17Z"/><path d="M20 3c-3 1-5 2-7 4l3 3c2-2 3-4 4-7ZM4 20c1-3 2-5 4-7l3 3c-2 2-4 3-7 4Z"/>',
  chain:'<path d="M12 10v5a4 4 0 1 1-8 0l-2 2v-5h5l-2 2a1.6 1.6 0 0 0 4 1v-5Z"/><path d="M9 7a3.5 3.5 0 0 1 6-2l5-3 2 3-5 3a3.5 3.5 0 0 1-8-1Zm3.6-1.2a1.2 1.2 0 1 0 .1 0Z"/>',
  step:'<path d="M15 2.5a3 3 0 1 1-.1 0ZM11 9h7l2 6h-2l-1 7h-2l-.5-6L13 22h-2l1-8Z"/><path opacity=".5" d="M7 4.5a2.6 2.6 0 1 1-.1 0ZM4 10h5l-1 5 1 7H7l-1-5-1 5H3l1-7H2Z"/>',
  storm:'<path d="M12 2c3 4 3 9 0 15-3-6-3-11 0-15Zm-1 15h2v5h-2Z"/><path d="M3 6c4 2 6 5 7 11-5-2-7-6-7-11ZM21 6c0 5-2 9-7 11 1-6 3-9 7-11Z"/>',
  night:'<path d="M12 7c1-2 2-3 4-3l2 1.6-2 .7c3 .2 5 2 7 6-2-1-3-1-4-.6l1 3c-2-1-3-1-4-.5L14 17l1 4-3-2-3 2 1-4-2-2.8c-1-.5-2-.5-4 .5l1-3c-1-.4-2-.4-4 .6 2-4 5-6 9-6Z"/>',
  rain:'<path d="M12 1.5 14.6 6h-1.4v12.5l-1.2 4-1.2-4V6H9.4Z"/><path d="M4.6 5l1.8 3.4h-1V16l-.8 3-.8-3V8.4h-1ZM19.4 5l1.8 3.4h-1V16l-.8 3-.8-3V8.4h-1Z"/>',
  ring:'<path d="M2 8.5 6.6 12 9 5l3 5.500 3-5.500 2.400 7L22 8.500 20 18H4Z"/><path d="M4 19.500h16V22H4Z"/>',
  leap:'<path d="M12 6c.8-1.600 1.800-2.400 3.200-2.200L17 5l-1.800.6c1.700 1.200 3.900 1 6.800-2.600 0 6-2.600 9.600-7 10.400L17 21l-3-2-2 3-2-3-3 2 2-7.600C4.600 12.600 2 9 2 3c2.900 3.600 5.100 3.800 6.800 2.600C10 6.400 11 7 12 6Z"/>',
  king:'<path d="M5 9 3.500 2 8 4.500 12 1l4 3.500L20.500 2 19 9Z"/><path d="M5.500 10.500h13L18 17c-.6 2.400-2.600 4-6 6-3.400-2-5.400-3.600-6-6ZM8 13l1 1.800 2.200.2L10.500 13.600Zm8 0-2.500.6-.7 1.400 2.200-.2Z"/>',
  bow:'<path d="M6 2c9 1 13 9 10 20l-2-.5C16 12 13 6 5 4Z"/><path d="M5.5 4l9 17-.8.5L4.5 4.5ZM2 20l8-7 1.5 1.5L4 22Z"/><path d="m20 4-6 2 4 4Z"/>'};
const NS='http://www.w3.org/2000/svg';
/* box: where they go. hit(i,on) is told when one goes down and up, turn(dx,dy) when the thumb moves on it: one can look round while striking */
export const makeDeeds=(box,{keys=[],hit,turn})=>{let was='',list=[],end=[],full=[],shown=0;const el=[];
  const set=l=>{const k=JSON.stringify(l??[]);if(k===was)return;was=k;list=l??[];el.length=0;end=list.map(()=>0);full=list.map(()=>1);box.hidden=!list.length;
    box.replaceChildren(...list.map((d,i)=>{const b=document.createElement('button'),s=document.createElementNS(NS,'svg'),n=document.createElement('span'),k=document.createElement('kbd');b.type='button';b.tabIndex=-1;b.className='deed '+(i===4?'great':i?'':'first');b.dataset.i=i;b.setAttribute('aria-label',String(d.long??d.name));
      s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=SIGN[d.id]??'<circle cx="12" cy="12" r="6"/>';n.textContent=String(d.name).slice(0,12);k.textContent=keys[i]??'';b.append(s,n,k);
      let x=0,y=0,id=null;b.onpointerdown=e=>{e.preventDefault();if(id!==null||e.button>0)return;id=e.pointerId;x=e.clientX;y=e.clientY;try{b.setPointerCapture(id)}catch(_){}b.classList.add('down');hit(i,true)};
      b.onpointermove=e=>{if(e.pointerId!==id)return;turn?.(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY};b.onpointerup=b.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;b.classList.remove('down');hit(i,false)};b.oncontextmenu=e=>e.preventDefault();
      el.push(b);return b}))};
  const draw=()=>{const now=performance.now();el.forEach((b,i)=>{if(!i||i===4)return;const left=Math.max(0,end[i]-now),p=left/((list[i].cool||1)*1000),rest=left>0;b.style.setProperty('--rest',Math.min(1,p).toFixed(3));if(rest!==b.classList.contains('rest')){b.classList.toggle('rest',rest);if(!rest){b.classList.remove('ready');void b.offsetWidth;b.classList.add('ready')}}})};
  /* s: {cool:[seconds left of each special], power: 0 to 1, able} */
  const state=s=>{if(!s||!el.length)return;const now=performance.now();s.cool?.forEach((c,i)=>{const t=+c>0?now+c*1000:0;if(Math.abs(t-end[i+1])>180)end[i+1]=t});const g=el[4],p=Math.max(0,Math.min(1,+s.power||0));if(g){g.style.setProperty('--full',p.toFixed(3));g.classList.toggle('charged',p>=1)}const off=!s.able;if(off!==!!shown){shown=off;box.classList.toggle('off',off)}draw()};
  const no=i=>{const b=el[i];if(!b)return;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')};
  return{set,state,no}};
