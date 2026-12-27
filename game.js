const P={l0:['الغابة','خشب',105,125],l1:['المزرعة','قماش',255,125],l2:['المنجم','حديد',85,235],l3:['السوق','ذهب',275,235],x4:['ورشة النجارة','',120,345],x5:['برج المراقبة','',245,345]};
const ICON={g:'<circle r="8" fill="#ffc933" stroke="#a86f00" stroke-width="2"/>',w:'<rect x="-9" y="-5" width="18" height="10" rx="5" fill="#8a5a33"/><circle cx="6" r="4" fill="#e0b07a"/>',c:'<path d="M-8-7Q0-3 8-7V7Q0 3-8 7Z" fill="#e8e0ff" stroke="#7a63c7"/>',i:'<path d="M-9 6L-5-6H5L9 6Z" fill="#aab6c4" stroke="#4a5868" stroke-width="2"/>'};
const CSS=`body.playing{padding-inline:6px}body.playing header,body.playing #lobby>h2,body.playing #share,body.playing #players,body.playing #state{display:none}
body.playing main{padding:6px;background:#08384a;margin-top:6px}.hud{display:flex;gap:5px;margin-bottom:6px}.hud span{flex:1;background:#ffe9b8;border-radius:12px;font-weight:800;padding:4px;color:#08384a}.hud svg{width:20px;height:20px;vertical-align:middle}
.chips{color:#fff;font-size:.85rem;margin:4px}.map{position:relative;border-radius:20px;overflow:hidden}.map>svg{display:block;width:100%;height:auto;max-height:64vh;background:#1597b8;transition:.3s}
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
  const [hud,chips,map,sheet,done]=box.children; els={hud,chips,svg:map.firstChild,sheet,done};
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
function draw(){
  const {fb,r,room,code,uid}=ctx, round=room.round, me=room.game?.[uid];
  if(!me) return void save({g:100,w:0,c:0,i:0,l0:1,l1:0,l2:0,l3:0,r:0,ready:0});
  if(me.r<round-1) return void save({...me,r:me.r+1,w:me.w+me.l0*10,c:me.c+me.l1*10,i:me.i+me.l2*10,g:me.g+20+me.l3*20});
  const ready=me.ready===round;
  els.hud.innerHTML=['g','w','c','i'].map(k=>`<span><svg viewBox="-10 -10 20 20">${ICON[k]}</svg> ${Number(me[k])}</span>`).join('');
  els.chips.textContent=`الجولة ${round}: `+Object.entries(room.players).map(([id,p])=>p.name+(room.game?.[id]?.ready===round?' ✓':'')+(p.online?'':' (منقطع)')).join('، ');
  const plots=Object.entries(P).map(([k,[name,,x,y]])=>{
    const lv=me[k]||0, locked=k[0]==='x', grew=last[k]!==undefined&&lv>last[k]; last[k]=lv;
    return `<g class="plot" data-k="${k}" transform="translate(${x} ${y})"><path d="M-52 4L0-24L52 4L0 34Z" fill="${lv?'#8fd36b':'#d8b77e'}" stroke="${sel===k?'#fff':'#5d8f45'}" stroke-width="${sel===k?4:2}"/><path d="M-52 4L0 34L52 4V10L0 40L-52 10Z" fill="#8a6a45"/>
    <g class="${grew?'pop':''}" opacity="${locked?.6:1}">${locked?ART[k]():lv?ART[k](lv):'<path d="M0 10V-18" stroke="#7a4b2a" stroke-width="4"/><path d="M0-18h22l-6 7 6 7H0Z" fill="#ff6f59"/>'}</g>
    <text y="48" text-anchor="middle" font-size="12" font-weight="800" fill="#08384a" stroke="#fff" stroke-width="3" paint-order="stroke">${name}${locked?' (قريباً)':lv?' '+'★'.repeat(lv):''}</text></g>`;}).join('');
  const w=360/zoom,h=430/zoom;
  els.svg.setAttribute('viewBox',`${(360-w)/2} ${(430-h)/2} ${w} ${h}`);
  els.svg.innerHTML=`<g class="wave" fill="none" stroke="#9be7ee" stroke-width="3" opacity=".7">${[[20,30],[290,45],[5,385],[300,400],[150,18]].map(([x,y])=>`<path d="M${x} ${y}q10-8 20 0t20 0"/>`).join('')}</g>
  <path d="M180 38C300 30 352 120 344 220S320 410 185 415S14 340 16 225S60 46 180 38Z" fill="#f6d98f" stroke="#bff0ee" stroke-width="10"/>
  <path d="M180 62C280 55 326 135 320 222S295 385 185 392S40 325 40 228S85 68 180 62Z" fill="#6dbf57"/>
  ${palm(45,110)+palm(318,130)+palm(52,370)+palm(312,360)}<g fill="#8d9aa0"><ellipse cx="180" cy="232" rx="14" ry="9"/><ellipse cx="193" cy="238" rx="8" ry="6"/></g>${plots}`;
  els.sheet.hidden=!sel;
  if(sel){
    const [name,res]=P[sel], lv=me[sel]||0;
    els.sheet.innerHTML=`<p><b>${name}</b></p><p>${sel[0]==='x'?'تُفتح مع صناعة القارب والبطاقات.':`الإنتاج كل جولة: ${sel==='l3'?20+lv*20:lv*10} ${res}`}</p>`;
    if(sel[0]!=='x'&&lv<3){
      const b=document.createElement('button');
      b.textContent=(lv?'طوّر':'اشترِ')+' بـ 40 ذهب';
      b.disabled=me.g<40||ready||busy;
      b.onclick=()=>{b.disabled=true;save({...me,g:me.g-40,[sel]:lv+1});};
      els.sheet.append(b);
    }
  }
  els.done.textContent=ready?'بانتظار بقية اللاعبين…':'أنهيت دوري';
  els.done.disabled=ready;
  els.done.onclick=()=>{els.done.disabled=true;save({...me,ready:round});};
  const online=Object.keys(room.players).filter(id=>room.players[id].online);
  if(room.meta.host===uid&&online.every(id=>room.game?.[id]?.ready===round))
    fb.set(r(`rooms/${code}/round`),round+1).catch(()=>{});
}
