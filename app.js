import {firebaseConfig} from './config.js';
import {game} from './game.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const $=id=>document.getElementById(id);
const say=t=>$('msg').textContent=t;
let fb,db,uid,code,room,unsubs=[];
const r=p=>fb.ref(db,p);

async function start(){
  if(!firebaseConfig.apiKey||!firebaseConfig.databaseURL) return say('لم تُضف إعدادات Firebase بعد في ملف config.js');
  const [a,au,d]=await Promise.all(['app.js','auth.js','database.js'].map(f=>import(V+f)));
  fb=d; const app=a.initializeApp(firebaseConfig); db=d.getDatabase(app);
  uid=(await au.signInAnonymously(au.getAuth(app))).user.uid;
  say(''); $('home').hidden=false;
  $('name').value=localStorage.getItem('name')||'';
  const invited=new URLSearchParams(location.search).get('room');
  if(invited){$('code').value=invited.toUpperCase();
    const me=await fb.get(r(`rooms/${$('code').value}/players/${uid}`));
    if(me.exists()) await enter($('code').value); // عودة بعد الانقطاع
  }
}
function myName(){
  const n=$('name').value.trim();
  if(!n) throw new Error('اكتب اسمك أولاً');
  localStorage.setItem('name',n); return n;
}
async function createRoom(){
  myName();
  const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  for(let i=0;i<5;i++){
    const c=[...crypto.getRandomValues(new Uint32Array(5))].map(x=>A[x%A.length]).join('');
    if((await fb.get(r(`rooms/${c}/meta`))).exists()) continue;
    await fb.set(r(`rooms/${c}/meta`),{host:uid,status:'lobby'});
    return join(c);
  }
  throw new Error('تعذر توليد رمز، حاول مجدداً');
}
async function join(c){
  const name=myName();
  const snap=await fb.get(r(`rooms/${c}`)), v=snap.val();
  if(!v?.meta) throw new Error('لا توجد غرفة بهذا الرمز');
  if(!v.players?.[uid]){
    if(v.meta.status!=='lobby') throw new Error('بدأت المباراة ولا يمكن الانضمام');
    let ok=false;
    for(let s=0;s<8&&!ok;s++){
      if(v.seats?.[s]) continue;
      try{ // المقعد واللاعب يُكتبان معاً: لا يمكن تجاوز 8
        await fb.update(r(`rooms/${c}`),{[`seats/${s}`]:uid,[`players/${uid}`]:{name,seat:String(s),online:true}});
        ok=true;
      }catch(e){ if(!String(e.message).toUpperCase().includes('PERMISSION')) throw e; }
    }
    if(!ok) throw new Error('الغرفة ممتلئة أو أُغلقت');
  }
  await enter(c);
}
async function enter(c){
  code=c; history.replaceState(null,'',`?room=${c}`);
  $('home').hidden=true; $('lobby').hidden=false; $('roomCode').textContent=c;
  const online=r(`rooms/${c}/players/${uid}/online`);
  unsubs=[
    fb.onValue(r('.info/connected'),async s=>{
      if(!s.val()) return say('انقطع الاتصال، جارٍ إعادة المحاولة…');
      say(''); await fb.onDisconnect(online).set(false); await fb.set(online,true);
    }),
    fb.onValue(r(`rooms/${c}`),s=>{room=s.val(); render();},e=>say('خطأ: '+e.message))
  ];
}
function render(){
  if(!room?.players) return;
  const {host,status}=room.meta, list=Object.entries(room.players).sort((a,b)=>a[1].seat-b[1].seat);
  $('players').replaceChildren(...list.map(([id,p])=>{
    const li=document.createElement('li');
    li.textContent=`${p.name}${id===host?' 👑':''}${id===uid?' (أنت)':''}${p.online?'':' – غير متصل'}`;
    li.className=p.online?'':'off'; return li;
  }));
  $('state').textContent=`${list.length} من 8 لاعبين. `+(status==='lobby'?'الغرفة مفتوحة.':'الغرفة مقفلة.');
  $('lock').hidden=host!==uid||!!room.round;
  $('lock').textContent='ابدأ المباراة';
  game({fb,r,room,code,uid,say});
  // انتقال القيادة إذا انقطع القائد
  const next=list.find(([,p])=>p.online);
  if(!room.players[host]?.online&&next?.[0]===uid)
    fb.set(r(`rooms/${code}/meta/host`),uid).catch(()=>{});
}
async function leave(){
  unsubs.forEach(u=>u());
  const me=r(`rooms/${code}/players/${uid}`);
  await fb.onDisconnect(r(`rooms/${code}/players/${uid}/online`)).cancel();
  if(room.meta.status==='lobby')
    await fb.update(r(`rooms/${code}`),{[`seats/${room.players[uid].seat}`]:null,[`players/${uid}`]:null});
  else await fb.update(me,{online:false});
  location.href=location.pathname;
}
const on=(id,f)=>$(id).onclick=async e=>{
  const b=e.currentTarget; b.disabled=true; say('');
  try{await f()}catch(err){say(err.message)} b.disabled=false;
};
on('create',createRoom);
on('join',()=>{const c=$('code').value.trim().toUpperCase();
  if(!/^[A-Z0-9]{5}$/.test(c)) throw new Error('الرمز مكوّن من 5 خانات'); return join(c);});
on('lock',async()=>{
  if(Object.keys(room.players).length<2) throw new Error('تحتاج لاعبين على الأقل');
  await fb.set(r(`rooms/${code}/meta/status`),'playing');
  await fb.set(r(`rooms/${code}/round`),1);
});
on('leave',leave);
on('share',async()=>{
  if(navigator.share) return navigator.share({title:'نجاة الجزيرة',url:location.href});
  await navigator.clipboard.writeText(location.href); say('نُسخ الرابط');
});
start().catch(e=>say('تعذر الاتصال: '+e.message));
