const LANDS=[['l0','🌲 الغابة','خشب'],['l1','🌾 المزرعة','قماش'],['l2','⛏️ المنجم','حديد'],['l3','🏪 السوق','ذهب']];
let box,busy=false;
export function game({fb,r,room,code,uid,say}){
  if(!room.round) return;
  if(!box){box=document.createElement('div');document.getElementById('lobby').prepend(box);}
  const round=room.round, me=room.game?.[uid], mine=r(`rooms/${code}/game/${uid}`);
  const save=async v=>{
    if(busy) return; busy=true;
    try{await fb.set(mine,v)}catch(e){say('تعذر تنفيذ الحركة: '+e.message)}
    busy=false;
  };
  if(!me) return void save({g:100,w:0,c:0,i:0,l0:1,l1:0,l2:0,l3:0,r:0,ready:0});
  // جمع إنتاج كل جولة مرة واحدة فقط (تتحقق منه القواعد)
  if(me.r<round-1) return void save({...me,r:me.r+1,w:me.w+me.l0*10,c:me.c+me.l1*10,i:me.i+me.l2*10,g:me.g+20+me.l3*20});
  const el=(tag,text)=>{const x=document.createElement(tag);x.textContent=text;return x;};
  box.replaceChildren(el('h2',`جزيرتك – الجولة ${round}`),el('p',`💰 ${me.g}  🪵 ${me.w}  🧵 ${me.c}  🔩 ${me.i}`));
  for(const [k,name,res] of LANDS){
    const lv=me[k], card=el('li',`${name} (${res}) – المستوى ${lv} من 3`);
    if(lv<3){
      const b=el('button',`${lv?'طوّر':'اشترِ'} بـ 40 ذهب`);
      b.disabled=me.g<40||me.ready===round;
      b.onclick=()=>{b.disabled=true;save({...me,g:me.g-40,[k]:lv+1});};
      card.append(b);
    }
    box.append(card);
  }
  const done=el('button',me.ready===round?'بانتظار بقية اللاعبين…':'أنهيت دوري');
  done.className='alt'; done.disabled=me.ready===round;
  done.onclick=()=>{done.disabled=true;save({...me,ready:round});};
  box.append(done);
  const online=Object.keys(room.players).filter(id=>room.players[id].online);
  if(room.meta.host===uid&&online.every(id=>room.game?.[id]?.ready===round))
    fb.set(r(`rooms/${code}/round`),round+1).catch(()=>{});
}
