/* When something breaks that a fresh page repairs, the game loads itself again and goes on where the player wanted to be.
   That happens at most twice in five minutes, so it can never go round in circles */
const KEY='farlore.again';
const get=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))}catch(e){return null}};
const put=o=>{try{sessionStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}};
/* to: the place he was on the way to, or in. why: 'update' or 'graphics'. false: it was tried often enough */
export const again=(to,why)=>{const o=get(),T=(o?.T??[]).filter(t=>Date.now()-t<3e5);if(T.length>=2||!put({to,why,T:[...T,Date.now()]}))return false;setTimeout(()=>location.reload(),why==='graphics'?1200:50);return true};
/* what the last page left for this one, read only once */
export const left=()=>{const o=get();if(!o?.to)return null;put({T:o.T});return{to:o.to,why:o.why,often:o.T.length}};
