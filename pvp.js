(()=>{
const G={ttt:'❌ Tic-tac-toe',c4:'🔴 Connect 4',race:'🟩 Wordle race',bj:'🃏 Blackjack (2–6)'};
let room=null,seen='';
document.head.insertAdjacentHTML('beforeend',`<style>
#g-pvp button,#g-pvp input{font:800 1rem Nunito,sans-serif;padding:11px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink)}
#g-pvp{text-align:center}.pl{display:grid;gap:8px;margin:10px 0}
.pg{display:grid;gap:5px;margin:10px 0}.pg button{aspect-ratio:1;min-width:0;font-size:1.6rem!important;padding:0!important}
.pw span{display:inline-block;width:2em;line-height:2em;margin:2px;border-radius:6px;border:2px solid var(--line);text-transform:uppercase}</style>`);
document.querySelector('main').insertAdjacentHTML('beforeend','<section id="g-pvp" hidden><div id="pv"></div><p id="pmsg" role="status"></p></section>');
const old=showGame;
showGame=function(g){old(g);$('g-pvp').hidden=g!=='pvp';if(g==='pvp')draw()};
for(const sel of ['.home','#drawer']){
  const b=document.createElement('button');b.dataset.g='pvp';b.textContent='⚔️ PvP games';b.onclick=()=>showGame('pvp');
  document.querySelector(sel).append(b)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
async function call(fn,args){const c=await neonLoad();return unwrap(await c.rpc(fn,args))}
const say=t=>$('pmsg').textContent=t;
async function enter(fn,args){
  if(!me){openAuth('in');return}
  try{room=await call(fn,args);seen='';say('');draw()}catch(e){say(e.message)}}
async function act(change){
  for(let i=0;i<3;i++){
    try{const r=await call('room_get',{p_code:room.code}),s=structuredClone(r.state);
      room=r;if(change(s,r.players)===false)break;
      if(await call('room_save',{p_code:r.code,p_version:r.version,p_state:s})){room={...r,state:s,version:r.version+1};break}
    }catch(e){say(e.message);break}}
  draw()}
const deck=()=>shuffle([...Array(52).keys()]);
const total=h=>{let t=0,a=0;for(const c of h){const r=c%13;t+=r===0?11:Math.min(10,r+1);if(!r)a++}while(t>21&&a--)t-=10;return t};
const card=c=>['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][c%13]+'♠♥♦♣'[c/13|0];
function advance(s,p){
  while(s.turn<p.length&&total(s.h[p[s.turn]])>=21)s.turn++;
  if(s.turn>=p.length){while(total(s.d)<17)s.d.push(s.deck.pop());s.end=1}}
function start(){act((s,p)=>{
  if(p.length<2){say('Waiting for another player');return false}
  for(const k in s)delete s[k];s.on=1;s.turn=0;
  if(room.game==='ttt')s.b=Array(9).fill(null);
  if(room.game==='c4')s.b=Array(42).fill(null);
  if(room.game==='race'){s.a=WW[Math.random()*WW.length|0];s.g={}}
  if(room.game==='bj'){s.deck=deck();s.h={};p.forEach(n=>s.h[n]=[s.deck.pop(),s.deck.pop()]);s.d=[s.deck.pop(),s.deck.pop()];advance(s,p)}})}
function wins(b,i,w,h,k){
  return [[1,0],[0,1],[1,1],[1,-1]].some(([dx,dy])=>{let n=1;
    for(const d of [1,-1])for(let x=i%w+dx*d,y=(i/w|0)+dy*d;x>=0&&x<w&&y>=0&&y<h&&b[y*w+x]===b[i];x+=dx*d,y+=dy*d)n++;
    return n>=k})}
function move(i){act((s,p)=>{
  const t=s.turn;if(s.end||p[t]!==me.username)return false;
  const c4=room.game==='c4';
  if(c4){let y=5;while(y>=0&&s.b[y*7+i%7]!==null)y--;if(y<0)return false;i=y*7+i%7}
  if(s.b[i]!==null)return false;s.b[i]=t;
  if(wins(s.b,i,c4?7:3,c4?6:3,c4?4:3)){s.end=1;s.win=me.username}
  else if(s.b.every(v=>v!==null))s.end=1;
  else s.turn=1-t})}
function bj(hit){act((s,p)=>{
  if(s.end||p[s.turn]!==me.username)return false;
  const h=s.h[me.username];
  if(hit){h.push(s.deck.pop());if(total(h)<21)return}
  s.turn++;advance(s,p)})}
function guess(){const w=$('pin').value.trim().toLowerCase();
  if(!WV.has(w)){say('Not in the word list');return}
  say('');act(s=>{const g=s.g[me.username]||[];if(s.end||g.length>=6)return false;
    s.g[me.username]=[...g,w];
    if(w===s.a){s.end=1;s.win=me.username}
    else if(room.players.every(n=>(s.g[n]||[]).length>=6))s.end=1})}
function draw(){
  const v=$('pv');
  if(!room){v.innerHTML='<p class="sub">Play with friends using a room code</p><div class="pl">'+Object.entries(G).map(([k,n])=>'<button data-new="'+k+'">Create '+n+'</button>').join('')+'<input id="pcode" placeholder="Room code" maxlength="5"><button data-a="join">Join room</button></div>';return}
  const {game:g,players:p,state:s,code}=room,u=me&&me.username;
  let h='<h3>'+G[g]+' · code '+code+'</h3><p>'+p.map(esc).join(', ')+'</p>';
  if(s.on&&(g==='ttt'||g==='c4')){
    h+='<div class="pg" style="grid-template-columns:repeat('+(g==='c4'?7:3)+',1fr)">'+s.b.map((c,i)=>'<button data-i="'+i+'">'+(c===null?'':(g==='c4'?['🔴','🟡']:['❌','⭕'])[c])+'</button>').join('')+'</div>';
    h+='<p>'+(s.end?(s.win?esc(s.win)+' wins!':'Draw!'):esc(p[s.turn])+'’s turn')+'</p>'}
  if(s.on&&g==='race'){
    h+='<p>'+p.map(n=>esc(n)+': '+(s.g[n]||[]).length+'/6').join(' · ')+'</p><div class="pw">'+(s.g[u]||[]).map(w=>'<div>'+wEval(w,s.a).map((e,i)=>'<span class="s'+e+'">'+w[i]+'</span>').join('')+'</div>').join('')+'</div>';
    h+=s.end?'<p>'+(s.win?esc(s.win)+' wins!':'Nobody got it.')+' The word was '+s.a.toUpperCase()+'</p>':'<input id="pin" maxlength="5" placeholder="Your guess" autocomplete="off"> <button data-a="guess">Guess</button>'}
  if(s.on&&g==='bj'){
    h+='<p>Dealer: '+(s.end?s.d.map(card).join(' ')+' ('+total(s.d)+')':card(s.d[0])+' 🂠')+'</p>';
    h+=p.map((n,i)=>{const t=total(s.h[n]),d=total(s.d);
      const res=!s.end?(i===s.turn?' ← turn':''):t>21?' · bust':d>21||t>d?' · wins':t===d?' · push':' · loses';
      return '<p>'+esc(n)+': '+s.h[n].map(card).join(' ')+' ('+t+')'+res+'</p>'}).join('');
    if(!s.end&&p[s.turn]===u)h+='<button data-a="hit">Hit</button> <button data-a="stand">Stand</button>'}
  if(!s.on||s.end)h+=p[0]===u?'<p><button data-a="start">'+(s.on?'Play again':'Start game')+'</button></p>':'<p>Waiting for the host to start…</p>';
  v.innerHTML=h+'<p><button data-a="leave">Leave room</button></p>'}
$('g-pvp').onclick=e=>{const d=e.target.dataset;
  if(d.new)enter('room_create',{p_game:d.new});
  else if(d.i)move(+d.i);
  else if(d.a==='join')enter('room_join',{p_code:$('pcode').value.trim()});
  else if(d.a==='start')start();
  else if(d.a==='guess')guess();
  else if(d.a==='hit'||d.a==='stand')bj(d.a==='hit');
  else if(d.a==='leave'){room=null;say('');draw()}};
setInterval(async()=>{
  if(game!=='pvp'||!room)return;const code=room.code;
  try{const r=await call('room_get',{p_code:code});
    if(r&&room&&room.code===code&&String(r.version)!==seen){const typed=$('pin')&&$('pin').value;room=r;seen=String(r.version);draw();if(typed&&$('pin'))$('pin').value=typed}}catch(e){}
},2000);
})();
