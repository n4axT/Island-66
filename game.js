const COL=['#e4572e','#2e86de','#27ae60','#8e44ad','#f39c12','#16a5a5','#d6458b','#6d4c41'];
const LAND={l0:['الغابة',90,100],l1:['المزرعة',210,100],l2:['المنجم',85,198],l3:['السوق',215,198]};
const RES={g:['ذهب','#f5b82e'],w:['خشب','#9c6b3f'],c:['قماش','#9b87d9'],i:['حديد','#8b9bab']};
const PARTS={h:['الهيكل','w',20],s:['الشراع','c',20],m:['الدفة','i',40]};
const DICE=['الغابات تنتج','المزارع تنتج','المناجم تنتج','الأسواق تنتج','ذهب للجميع','كل الأراضي تنتج'];
const PIPS=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const START={g:100,w:0,c:0,i:0,l0:1,l1:0,l2:0,l3:0,h:0,s:0,m:0,r:0};
let el,ctx,sel=null,focus,cam,goal,raf,ac,mute=false,busy=false,failed='',started=false,prev={};
const $=s=>el.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const fail=e=>{ctx.say('تعذر تنفيذ الحركة: '+e.message);setTimeout(()=>ctx.say(''),4000);};
const order=()=>Object.keys(ctx.room.players).sort((a,b)=>ctx.room.players[a].seat-ctx.room.players[b].seat);
// المؤثرات الصوتية
addEventListener('pointerdown',()=>{const A=window.AudioContext||window.webkitAudioContext;ac??=new A();ac.resume();});
function tone(f,t=0,len=.15,type='triangle',vol=.2){
  if(!ac||mute) return;
  const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+t;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+len);
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+len);
}
const SFX={dice:()=>{for(let k=0;k<8;k++)tone(150+Math.random()*500,k*.08,.04,'square',.12);},
  up:()=>[523,659,784,1047].forEach((f,k)=>tone(f,k*.08)),coin:()=>{tone(988,0,.08);tone(1319,.07,.25);},
  turn:()=>{tone(660);tone(880,.15,.3);},win:()=>[523,523,523,698,880,1047].forEach((f,k)=>tone(f,k*.14,.3))};
// رسومات من الأعلى
const SPOTS=[[0,-2],[-19,-14],[18,14],[18,-16],[-18,16],[0,22],[2,-24]];
function art(k,lv){
  if(!lv) return '<circle r="34" fill="#d9bd85" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><path d="M-10 0H10M0-10V10" stroke="#fff" stroke-width="5"/>';
  const many=(n,f)=>SPOTS.slice(0,n).map(([x,y])=>`<g transform="translate(${x} ${y})">${f}</g>`).join('');
  const box=(x,y,c,d)=>`<g transform="translate(${x} ${y})"><rect x="-14" y="-12" width="28" height="24" rx="4" fill="${c}"/><path d="${d}" stroke="#fff8" stroke-width="6"/></g>`;
  if(k==='l0') return '<circle r="39" fill="#5aa84a"/>'+many(lv*2+1,'<circle cx="2" cy="4" r="13" fill="#0003"/><circle r="13" fill="#23723b"/><circle cx="-3" cy="-4" r="6" fill="#46a75c"/>');
  if(k==='l1') return '<rect x="-38" y="-34" width="76" height="68" rx="10" fill="#b98945"/>'+[-24,-8,8,24].map(y=>`<path d="M-32 ${y}H32" stroke="#f6cc45" stroke-width="${3+lv*2}" stroke-dasharray="6 3"/>`).join('')+(lv>1?box(20,-18,'#c0392b','M-14-6H14'):'')+(lv>2?'<circle cx="-22" cy="18" r="13" fill="#eee" stroke="#999" stroke-width="3"/>':'');
  if(k==='l2') return '<circle r="39" fill="#98a0a8"/><path d="M-32 16L-12-28L4 2L16-18L32 16Z" fill="#646d76"/><path d="M-12-28L-18-13L-6-15Z" fill="#fff"/><circle cy="18" r="11" fill="#222"/>'+many(lv*2-2,'<path d="M0-7L7 0L0 7L-7 0Z" fill="#7fd4ff"/>');
  return '<circle r="39" fill="#efd9a8"/>'+[[-15,-13,'#e4572e'],[17,3,'#2e86de'],[-8,21,'#8e44ad']].slice(0,lv).map(([x,y,c])=>box(x,y,c,'M-6-12V12M6-12V12')).join('');
}
const boat=g=>`<g transform="translate(205 285)"><path d="M-36 0Q-20-18 22-15L42 0L22 15Q-20 18-36 0Z" fill="${g.h?'#9c6238':'#fff3'}" stroke="#fff" stroke-width="2" stroke-dasharray="${g.h?0:5}"/>${g.s?'<path d="M-4-24Q24 0-4 24Z" fill="#fff"/><circle cx="-4" r="4" fill="#5a381f"/>':''}${g.m?'<path d="M-36 0h-16" stroke="#ffc933" stroke-width="8"/>':''}</g>`;
function island(id,i,cols){
  const p=ctx.room.players[id], g=ctx.room.game[id]||START;
  const lands=Object.entries(LAND).map(([k,[n,x,y]])=>{
    const grew=g[k]>prev[id+k]; prev[id+k]=g[k];
    return `<g data-a="land" data-v="${k}" data-p="${id}" transform="translate(${x} ${y})"><circle r="42" fill="#0002"/><g class="${grew?'pop':''}">${art(k,g[k])}</g><text y="54">${n}</text></g>`;}).join('');
  return `<g data-a="isle" data-v="${id}" transform="translate(${(i%cols)*300} ${(i/cols|0)*320})"><path d="M150 24C240 18 288 80 278 160S250 282 150 284S22 250 20 158S62 30 150 24Z" fill="#f6dea0" stroke="#7fd3ee" stroke-width="12"/><path d="M150 46C222 42 264 92 256 158S226 258 150 260S46 232 44 158S80 50 150 46Z" fill="#8fd062"/>${lands}<rect x="138" y="264" width="24" height="30" fill="#a8743f"/>${boat(g)}<rect x="85" y="6" width="130" height="28" rx="14" fill="${COL[p.seat]}"/><text class="n" x="150" y="25">${esc(p.name)}</text></g>`;
}
function move(){
  cancelAnimationFrame(raf);
  cam=cam?cam.map((v,k)=>Math.abs(goal[k]-v)<1?goal[k]:v+(goal[k]-v)*.2):goal;
  $('.stage svg').setAttribute('viewBox',cam.join(' '));
  if(cam.some((v,k)=>v!==goal[k])) raf=requestAnimationFrame(move);
}
function roll(d){
  const o=$('.over'); let k=0;
  const face=n=>`<div class="die">${[...Array(9)].map((_,i)=>`<i class="${PIPS[n].includes(i)?'p':''}"></i>`).join('')}</div>`;
  SFX.dice(); o.hidden=false; o.innerHTML=face(d);
  const t=setInterval(()=>{
    if(prev.win) return clearInterval(t);
    if(++k<8) return void(o.innerHTML=face(Math.random()*6|0));
    clearInterval(t); o.innerHTML=face(d)+`<h2>${d+1}: ${DICE[d]}</h2>`; SFX.coin();
    setTimeout(()=>{if(!prev.win)o.hidden=true;},900);
  },90);
}
function save(v){
  const k=JSON.stringify(v);
  if(busy||k===failed) return false;
  busy=true;
  ctx.fb.set(ctx.r(`rooms/${ctx.code}/game/${ctx.uid}`),v).catch(e=>{failed=k;fail(e);}).finally(()=>{busy=false;draw();});
  return true;
}
function go(){
  const {room,uid,fb,r,code}=ctx, turn=room.turn, ref=r(`rooms/${code}/turn`);
  if(turn.who===uid&&!turn.ts) return void fb.runTransaction(ref,t=>t&&{...t,ts:fb.serverTimestamp()},{applyLocally:false}).catch(fail);
  const ids=order(), at=ids.indexOf(turn.who);
  const next=turn.who!==uid?uid:ids.map((_,k)=>ids[(at+1+k)%ids.length]).find(id=>room.players[id].online);
  sel=null; fb.set(ref,{n:turn.n+1,who:next,ts:0}).catch(fail);
}
function click(e){
  const t=e.target.closest('[data-a]'); if(!t) return;
  const {room,uid,fb,r,code}=ctx, me=room.game?.[uid], {a,v,p}=t.dataset;
  failed='';
  if(a==='land'){ if(p===uid){focus=uid;sel=v;} else {focus=p;sel=null;} }
  else if(a==='isle'){focus=v;sel=null;}
  else if(a==='view'){focus=focus?null:uid;sel=null;}
  else if(a==='boat'||a==='trade'||a==='menu') sel=sel===a?null:a;
  else if(a==='close') sel=null;
  else if(a==='mute') mute=!mute;
  else if(a==='leave') return document.getElementById('leave').click();
  else if(a==='up') save({...me,g:me.g-40,[sel]:me[sel]+1});
  else if(a==='part'){const [,res,gold]=PARTS[v];save({...me,[v]:1,[res]:me[res]-40,g:me.g-gold});}
  else if(a==='buy') save({...me,g:me.g-30,[v]:me[v]+20});
  else if(a==='escape') fb.set(r(`rooms/${code}/winner`),uid).catch(fail);
  else if(a==='go') go();
  draw();
}
export function game(c){
  if(!c.room.round) return;
  ctx=c;
  if(!el){
    focus=c.uid; document.body.classList.add('playing');
    el=document.createElement('div'); el.id='g';
    el.innerHTML='<div class="top"><div class="pl"></div><button data-a="menu">☰</button></div><div class="stage"><svg></svg><div class="banner"></div><button class="view" data-a="view"></button></div><div class="res"></div><div class="act"><button data-a="boat">القارب</button><button class="go" data-a="go"></button><button data-a="trade">التجارة</button></div><div class="sheet" hidden></div><div class="over" hidden></div>';
    el.onclick=click; document.body.append(el);
  }
  draw();
}
function draw(){
  const {fb,r,room,code,uid}=ctx, turn=room.turn;
  if(!turn){
    if(room.meta.host===uid&&!started){started=true;fb.set(r(`rooms/${code}/turn`),{n:1,who:uid,ts:0}).catch(fail);}
    return;
  }
  const me=room.game?.[uid];
  if(!me) return void save(START);
  const d=turn.ts%6;
  if(turn.ts&&me.r<turn.n&&!room.winner){
    const x=a=>d===a?20:d===5?10:0;
    if(save({...me,r:turn.n,w:me.w+me.l0*x(0),c:me.c+me.l1*x(1),i:me.i+me.l2*x(2),g:me.g+10+me.l3*x(3)*2+(d===4?30:0)})) return;
  }
  const mine=turn.who===uid, name=room.players[turn.who]?.name??'';
  if(turn.ts&&prev.roll!==turn.n){prev.roll=turn.n;roll(d);}
  if(prev.who!==turn.who){prev.who=turn.who;if(mine)SFX.turn();}
  const total=Object.values(room.game).reduce((s,g)=>s+g.l0+g.l1+g.l2+g.l3+g.h+g.s+g.m,0);
  if(total>prev.total) SFX.up(); prev.total=total;
  const ids=order(), cols=ids.length>2?2:1;
  $('.pl').innerHTML=ids.map(id=>{const p=room.players[id],g=room.game[id]||START;
    return `<button data-a="isle" data-v="${id}" class="${turn.who===id?'on':''} ${p.online?'':'off'}" style="--c:${COL[p.seat]}"><b>${esc(p.name)}</b><span>ذهب ${g.g|0}</span><span>${['h','s','m'].map(k=>`<u class="${g[k]?'f':''}"></u>`).join('')}</span></button>`;}).join('');
  $('.stage svg').innerHTML=ids.map((id,i)=>island(id,i,cols)).join('');
  const at=ids.indexOf(focus);
  goal=at<0?[0,-40,cols*300,Math.ceil(ids.length/cols)*320+40]:[(at%cols)*300,(at/cols|0)*320-40,300,360];
  move();
  $('.banner').textContent=turn.ts?`${name} رمى ${d+1}: ${DICE[d]}`:mine?'دورك! ارمِ النرد':`دور ${name}`;
  $('.view').textContent=focus?'كل الجزر':'جزيرتي';
  $('.res').innerHTML=Object.entries(RES).map(([k,[n,c]])=>`<div style="--c:${c}"><b>${me[k]|0}</b>${n}</div>`).join('');
  const can=mine&&turn.ts>0&&me.r===turn.n&&!room.winner&&!busy, skip=!mine&&!room.players[turn.who]?.online, b=$('.go');
  b.textContent=skip?'تخطَّ المنقطع':!mine?'انتظر دورك':turn.ts?'إنهاء الدور':'ارمِ النرد';
  b.disabled=!!room.winner||(!mine&&!skip)||(mine&&turn.ts>0&&me.r!==turn.n);
  const btn=(a,v,text,off)=>`<button data-a="${a}" data-v="${v}" ${off?'disabled':''}>${text}</button>`;
  let h='';
  if(sel==='boat') h='<h3>قاربك</h3>'+Object.entries(PARTS).map(([k,[n,res,gold]])=>btn('part',k,me[k]?`${n} جاهز ✓`:`${n}: 40 ${RES[res][0]} + ${gold} ذهب`,!can||me[k]||me[res]<40||me.g<gold)).join('')+(me.h&&me.s&&me.m?btn('escape','','اهرب من الجزيرة!',room.winner):'');
  else if(sel==='trade') h='<h3>التجارة: 30 ذهب = 20 مورد</h3>'+['w','c','i'].map(k=>btn('buy',k,`اشترِ 20 ${RES[k][0]}`,!can||me.g<30)).join('');
  else if(sel==='menu') h='<h3>طريقة اللعب</h3><p>ارمِ النرد، ثم ابنِ أو تاجر، ثم أنهِ دورك. أول من يكمل قاربه ويهرب يفوز.</p>'+btn('mute','',mute?'تشغيل الصوت':'كتم الصوت')+btn('leave','','مغادرة المباراة');
  else if(sel) h=`<h3>${LAND[sel][0]}: المستوى ${me[sel]} من 3</h3>`+(me[sel]<3?btn('up','',`${me[sel]?'طوّر':'ابنِ'} بـ 40 ذهب`,!can||me.g<40):'<p>وصلت أعلى مستوى</p>');
  $('.sheet').hidden=!sel; $('.sheet').innerHTML=h+btn('close','','إغلاق');
  if(room.winner&&!prev.win){
    prev.win=true; SFX.win(); const o=$('.over'); o.hidden=false;
    o.innerHTML=`<svg class="sail" viewBox="150 250 110 70">${boat({h:1,s:1,m:1})}</svg><h2>${esc(room.players[room.winner]?.name)} هرب من الجزيرة وفاز!</h2><button data-a="leave">العودة للقائمة</button>`;
  }
}
