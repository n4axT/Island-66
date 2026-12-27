const P={l0:['الغابة','خشب',128,125],l1:['المزرعة','قماش',232,125],l2:['المنجم','حديد',284,215],l3:['السوق','ذهب',232,305],x4:['الورشة','',128,305],x5:['برج المراقبة','',76,215]};
const FILL={l0:'#1f9a4c',l1:'#e8b120',l2:'#98a2a6',l3:'#e2702f',x4:'#b98a5e',x5:'#7f93b5'};
const SEAT=['#e0742f','#d63b3b','#3d3d46','#2766d6','#8b4fc2','#15967f','#d44f93','#8a6a2f'];
const HEX='0,-59 51,-29.5 51,29.5 0,59 -51,29.5 -51,-29.5';
const ICON={g:'<circle r="8" fill="#ffc933" stroke="#a86f00" stroke-width="2"/>',w:'<rect x="-9" y="-5" width="18" height="10" rx="5" fill="#8a5a33"/><circle cx="6" r="4" fill="#e0b07a"/>',c:'<path d="M-8-7Q0-3 8-7V7Q0 3-8 7Z" fill="#e8e0ff" stroke="#7a63c7"/>',i:'<path d="M-9 6L-5-6H5L9 6Z" fill="#aab6c4" stroke="#4a5868" stroke-width="2"/>'};
const CSS=`body.playing{padding-inline:6px}body.playing header,body.playing #lobby>h2,body.playing #share,body.playing #players,body.playing #state{display:none}
body.playing main{padding:6px;background:#0b69a6;margin-top:6px}.hud{display:flex;gap:5px;margin-bottom:6px}.hud span{flex:1;background:#ffe9b8;border-radius:12px;font-weight:800;padding:4px;color:#08384a}.hud svg{width:20px;height:20px;vertical-align:middle}
.chips{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 0}.chips div{background:#0a4a7a;border-radius:10px;overflow:hidden;color:#fff}.chips b{display:block;background:var(--c);font-size:.85rem;white-space:nowrap;overflow:hidden}.chips small{display:block;font-size:.68rem;padding:3px}.map{position:relative;border-radius:20px;overflow:hidden}.map>svg{display:block;width:100%;height:auto;max-height:64vh;background:#0b69a6;transition:.3s}
.zoom{position:absolute;top:8px;left:8px;width:44px}.zoom button{padding:6px}.wave{animation:w 4s ease-in-out infinite alternate}@keyframes w{to{transform:translateX(14px)}}
.pop{animation:p .7s;transform-box:fill-box;transform-origin:bottom}@keyframes p{0%{transform:scale(.2)}70%{transform:scale(1.2)}}.plot{cursor:pointer}
.sheet{background:#ffe9b8;border-radius:16px;padding:10px;margin-top:6px}.sheet p{margin:4px}@media(prefers-reduced-motion:reduce){.wave,.pop{animation:none}}`;
const tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-6" width="6" height="14" fill="#7a4b2a"/><path d="M0-36L15-12H-15Z" fill="#2f9e5e"/><path d="M0-26L17 0H-17Z" fill="#1f7a49"/></g>`;
const palm=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0Q8-18 2-36" stroke="#9a6a3a" stroke-width="5" fill="none"/><path d="M2-36q-22-8-26 10q12-12 26-8q-6-18-24-14q18-6 25 10q6-18 24-10q-16 0-22 14q18-6 24 10q-12-10-27-12" fill="#2fae5a"/></g>`;
const house=(x,y,wall,roof,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18-14L0-6V14L-18 6Z" fill="${wall}"/><path d="M0-6L18-14V6L0 14Z" fill="${wall}" style="filter:brightness(.8)"/><path d="M-21-13L0-32L21-13L0-4Z" fill="${roof}"/><path d="M-12 1l7 3v7l-7-3Z" fill="#4a2c17"/></g>`;
const ART={
l0:n=>tree(-18,2)+tree(14,-4)+(n>1?tree(0,14,1.15)+tree(28,10,.8):'')+(n>2?house(-24,18,'#b9854f','#7a3f24',.8)+tree(2,-14,1.2):''),
l1:n=>[0,1,2,3].map(i=>`<path d="M${-34+i*11} ${-i*5+4}l30 15" stroke="#f2c230" stroke-width="6" stroke-dasharray="3 3"/>`).join('')+(n>1?house(18,-4,'#d9534f','#8c2f2b'):'')+(n>2?'<g transform="translate(-16 -14)"><path d="M-6 16L-3-14H3L6 16Z" fill="#eee"/><path d="M-16-28L16 0M16-28L-16 0" stroke="#7a4b2a" stroke-width="5"/></g>':''),
l2:n=>'<path d="M-38 12L-8-34L6-16L18-28L38 12L0 24Z" fill="#7d8794"/><path d="M-8-34L-16-21L-6-24L0-20Z" fill="#fff"/><path d="M-10 18V4Q0-10 10 4V20Z" fill="#2b2018"/>'+(n>1?'<rect x="12" y="12" width="20" height="11" fill="#a9632f"/><circle cx="16" cy="25" r="4"/><circle cx="28" cy="25" r="4"/>':'')+(n>2?house(-27,14,'#c9a36a','#4a5868',.75):''),
l3:n=>house(-12,4,'#fff1d0','#ff6f59')+(n>1?house(20,8,'#fff1d0','#3b82c4',.85):'')+(n>2?house(4,-16,'#ffe08a','#8e5bc0',1.15)+'<circle cx="4" cy="-58" r="6" fill="#ffc933"/>':''),
x4:()=>house(0,4,'#9aa3a8','#6c757b'),
x5:()=>'<g fill="#8b9499"><path d="M-14 18L-7-24H7L14 18Z"/><path d="M-13-24H13L0-42Z" fill="#6c757b"/></g>'};
let box,els,busy=false,sel=null,zoom=1,last={},ctx;
function setup(){
  document.head.insertAdjacentHTML('beforeend',`<style>${CSS}</style>`);
  document.body.classList.add('playing');
  box=document.createElement('div');
  box.innerHTML='<div class="hud"></div><div class="chips"></div><div class="map"><svg></svg><div class="zoom"><button>+</button><button>−</button></div></div><div class="sheet" hidden></div><button class="alt"></button>';
  document.getElementById('lobby').prepend(box);
  const [hud,chips,map,sheet,done]=box.children; const info=document.createElement('p'); info.style.cssText='color:#fff;font-weight:800;margin:6px'; map.before(info); els={info,hud,chips,svg:map.firstChild,sheet,done};
  map.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{zoom=Math.min(1.8,Math.max(1,zoom+(n?-.4:.4)));draw();});
  els.svg.onclick=e=>{sel=e.target.closest('.plot')?.dataset.k||null;draw();};
}
export function game(c){
  if(!c.room.round) return;
  if(!box) setup();
  ctx=c; draw();
}
async function save(v){
  if(busy) return; busy=true;
  try{await ctx.fb.set(ctx.r(`rooms/${ctx.code}/game/${ctx.uid}`),v)}catch(e){ctx.say('تعذر تنفيذ الحركة: '+e.message)}
  busy=false; draw();
}
const PARTS={h:['الهيكل','w',20,'40 خشب + 20 ذهب'],s:['الشراع','c',20,'40 قماش + 20 ذهب'],m:['الدفة','i',40,'40 حديد + 40 ذهب']};
const DICE=['الغابات تنتج','المزارع تنتج','المناجم تنتج','الأسواق تنتج','ذهب إضافي للجميع','كل الأراضي تنتج'];
function draw(){
  const {fb,r,room,code,uid}=ctx, turn=room.turn, me=room.game?.[uid];
  if(!turn){ if(room.meta.host===uid) fb.set(r(`rooms/${code}/turn`),{n:1,who:uid,ts:0}).catch(e=>ctx.say(e.message)); return; }
  if(!me) return void save({g:100,w:0,c:0,i:0,l0:1,l1:0,l2:0,l3:0,h:0,s:0,m:0,r:0});
  const d=turn.ts%6;
  if(turn.ts&&me.r<turn.n){
    const x=a=>d===a?20:d===5?10:0;
    return void save({...me,r:turn.n,w:me.w+me.l0*x(0),c:me.c+me.l1*x(1),i:me.i+me.l2*x(2),g:me.g+10+me.l3*x(3)*2+(d===4?30:0)});
  }
  const mine=turn.who===uid, can=mine&&turn.ts>0&&me.r===turn.n&&!room.winner;
  els.hud.innerHTML=['g','w','c','i'].map(k=>`<span><svg viewBox="-10 -10 20 20">${ICON[k]}</svg> ${Number(me[k])}</span>`).join('');
  els.chips.replaceChildren(...Object.entries(room.players).sort((a,b)=>a[1].seat-b[1].seat).map(([id,p])=>{
    const g=room.game?.[id], card=document.createElement('div'), n=document.createElement('b'), t=document.createElement('small');
    card.style.setProperty('--c',SEAT[p.seat]); if(!p.online) card.style.opacity=.45;
    n.textContent=p.name+(turn.who===id?' 🎲':'');
    t.textContent=g?`ذهب ${g.g} | القارب ${g.h+g.s+g.m}/3`:'…';
    card.append(n,t); return card;
  }));
  const plots=Object.entries(P).map(([k,[name,,x,y]])=>{
    const lv=me[k]||0, locked=k[0]==='x', grew=last[k]!==undefined&&lv>last[k]; last[k]=lv;
    return `<g class="plot" data-k="${k}" transform="translate(${x} ${y})"><polygon points="${HEX}" fill="${locked||lv?FILL[k]:'#d9c38f'}" stroke="${sel===k?'#fff':'#00000040'}" stroke-width="${sel===k?5:3}"/>
    <polygon points="${HEX}" transform="scale(.87)" fill="none" stroke="#fff6" stroke-width="2"/>
    <g transform="translate(0 -6) scale(.8)"><g class="${grew?'pop':''}" opacity="${locked?.65:1}">${locked?ART[k]():lv?ART[k](lv):'<path d="M0 10V-22" stroke="#7a4b2a" stroke-width="5"/><path d="M0-22h26l-7 8 7 8H0Z" fill="'+FILL[k]+'"/>'}</g></g>
    <rect x="-36" y="20" width="72" height="28" rx="7" fill="#fbf6e9"/><text y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#173a2a">${name}</text><text y="44" text-anchor="middle" font-size="11" fill="${lv?'#c4302b':'#666'}">${locked?'قريباً':lv?'●'.repeat(lv):'للبيع'}</text></g>`;}).join('');
  const w=360/zoom,h=370/zoom, all=[...Object.values(P).map(p=>[p[2],p[3]]),[180,215]];
  els.svg.setAttribute('viewBox',`${(360-w)/2} ${30+(370-h)/2} ${w} ${h}`);
  const coast=(c,sw)=>all.map(([x,y])=>`<polygon points="${HEX}" transform="translate(${x} ${y})" fill="${c}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`).join('');
  els.svg.innerHTML=`<g class="wave" fill="none" stroke="#7fc3ea" stroke-width="3">${[[20,60],[300,60],[10,370],[295,375]].map(([x,y])=>`<path d="M${x} ${y}q10-8 20 0t20 0"/>`).join('')}</g>
  ${coast('#8fd8ef',34)+coast('#fdf1c8',24)+coast('#e8b868',10)}${plots}
  <g transform="translate(180 215)"><polygon points="${HEX}" fill="#2aa5c9" stroke="#fdf1c8" stroke-width="3"/><g class="plot" data-k="boat"><circle r="45" fill="transparent"/><path d="M-30 4H30L18 20H-18Z" fill="${me.h?'#8a5a33':'none'}" stroke="#fff" stroke-width="3"/><path d="M0 4V-30L22-4Z" fill="${me.s?'#fff':'none'}" stroke="#fff" stroke-width="3"/><path d="M-32 12l-10 12" stroke="${me.m?'#ffc933':'#ffffff66'}" stroke-width="6"/></g><text y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">قاربك</text></g>`;
  els.sheet.hidden=!sel;
  const button=(text,off,act)=>{const b=document.createElement('button');b.textContent=text;b.disabled=off||busy;b.onclick=()=>{b.disabled=true;act();};els.sheet.append(b);};
  if(sel==='boat'){
    els.sheet.innerHTML='<p><b>قاربك</b></p>';
    for(const [k,[name,res,gold,cost]] of Object.entries(PARTS))
      button(me[k]?`✓ ${name}`:`${name}: ${cost}`,!can||!!me[k]||me[res]<40||me.g<gold,()=>save({...me,[k]:1,[res]:me[res]-40,g:me.g-gold}));
    if(me.h&&me.s&&me.m) button('اهرب من الجزيرة!',!!room.winner,()=>fb.set(r(`rooms/${code}/winner`),uid).catch(e=>ctx.say(e.message)));
  }else if(sel){
    const [name]=P[sel], lv=me[sel]||0;
    els.sheet.innerHTML=`<p><b>${name}</b></p><p>${sel[0]==='x'?'تأتي مع البطاقات.':'المستوى الأعلى يضاعف إنتاجك.'}</p>`;
    if(sel[0]!=='x'&&lv<3) button((lv?'طوّر':'اشترِ')+' بـ 40 ذهب',!can||me.g<40,()=>save({...me,g:me.g-40,[sel]:lv+1}));
  }
  const who=room.players[turn.who];
  const won=room.winner&&room.players[room.winner]?.name;
  els.info.textContent=won?`🏆 ${won} هرب من الجزيرة وفاز!`:turn.ts?`النرد ${d+1}: ${DICE[d]}`:`دور ${who?.name??'…'}`;
  const skip=!mine&&!who?.online;
  els.done.textContent=room.winner?'انتهت المباراة':skip?'تخطَّ اللاعب المنقطع':!mine?`انتظر دور ${who?.name??''}`:turn.ts?'إنهاء دوري':'ارمِ النرد';
  els.done.disabled=!!room.winner||(!mine&&!skip)||(mine&&turn.ts>0&&me.r!==turn.n);
  els.done.onclick=()=>{
    els.done.disabled=true;
    const ref=r(`rooms/${code}/turn`), fail=e=>ctx.say('تعذر تنفيذ الحركة: '+e.message);
    if(mine&&!turn.ts) return fb.runTransaction(ref,t=>t&&{...t,ts:fb.serverTimestamp()},{applyLocally:false}).catch(fail);
    const ids=Object.keys(room.players).sort((a,b)=>room.players[a].seat-room.players[b].seat), at=ids.indexOf(turn.who);
    const next=skip?uid:ids.map((_,k)=>ids[(at+1+k)%ids.length]).find(id=>room.players[id].online);
    fb.set(ref,{n:turn.n+1,who:next,ts:0}).catch(fail);
  };
}
