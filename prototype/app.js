LOAD.then(([WORDS,QUESTIONS,STORIES,NEWS,DRINKS,CARDS,LOOKUP])=>{
document.body.insertAdjacentHTML('afterbegin',DEFS);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=new Date(), day=`${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
const N=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate(),12)-START)/864e5)+(parseInt(new URLSearchParams(location.search).get('day'))||0); // ?day=12 previews a later day
// content files group similar things together, so each day steps through them instead of walking in a row
const gcd=(a,b)=>b?gcd(b,a%b):a, mod=(n,l)=>((n%l)+l)%l;
const mix=(n,l,step)=>{if(!l)return 0;while(gcd(step,l)>1)step++;return mod(n*step,l)};
const inOrder=(a,step)=>a.map((_,i)=>a[mix(i,a.length,step)]);
const YOBI='日月火水木金土'[now.getDay()], JDATE=`令和${now.getFullYear()-2018}年${now.getMonth()+1}月${now.getDate()}日（${YOBI}）`;
const WORD=WORDS[mix(N,WORDS.length,37)], Q=QUESTIONS[mix(N,QUESTIONS.length,51)], PICK=CARDS[mix(N,CARDS.length,37)];
const TIES=new Set('は が を に で と から まで より だけ でも ので の も か へ や'.split(' ')), tiesOnly=n=>(DRINKS.find(d=>d.set===n).labels||[]).every(x=>TIES.has(x));
const SETS=[...new Set(DRINKS.map(d=>d.set))].sort((a,b)=>tiesOnly(b)-tiesOnly(a)||a-b);   // particles first, endings and little words after
const ask=new URLSearchParams(location.search), LIT=()=>lightAt(ask.has('hour')?+ask.get('hour'):new Date().getHours()), MONTH=ask.has('month')?ask.get('month')-1:now.getMonth();
const PICS=new Map([...WORDS,...CARDS].map(c=>[c.w,c.m])), picOf=w=>{const m=PICS.get(w);return m&&hasPic(m)?m:''};
const sid=s=>s.t+'|'+s.stops.map(x=>x.w+x.lines[0].j).join('|'), cid=c=>c.w+'|'+c.m;

// ---------- saved state ----------
const KEY='hiroimono-1';
let S={day,done:{},words:[],ema:[],diary:[],draft:'',emaDraft:'',strokes:[],read:[],sets:[],cards:{},asked:0};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o){S={...S,...o}; if(S.day!==day){S.day=day;S.done={};S.emaDraft='';S.asked=0}
 for(const c of S.won||[])S.cards[c]??={r:1,w:0,s:1,t:N};delete S.won}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const done=k=>{if(!S.done[k]){S.done[k]=1;save();drawHome()}};
const keep=w=>{if(!S.words.some(x=>x.w===w.w)){S.words.push({w:w.w,k:w.k||'',r:w.r,m:w.m,day});save();drawHome();return true}return false};
const has=w=>S.words.some(x=>x.w===w);

// ---------- voice ----------
const say=(t,pitch=1)=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.85;u.pitch=pitch;const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ja'));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}};
const ear=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9H8L13 5V19L8 15H4Z" fill="currentColor"/><path d="M16 9Q18 12 16 15M18.5 6.5Q22.5 12 18.5 17.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const hear=(t,p=1)=>`<button class="ear" data-say="${esc(t)}" data-pitch="${p}" aria-label="listen">${ear}</button>`;

// ---------- sentences you can tap ----------
const plain=t=>t.map(x=>x.w||x.p).join('');
const HUES=['#e5322d','#1f63d6','#0f9a4f','#f0438b','#c95500','#8a3fe0'];
// words marked * in the content files (s) are particles and endings: they stay quiet
const colour=a=>{let n=-1;return a.map(t=>t.p?t:t.s?{...t,bit:1}:{...t,c:HUES[++n%HUES.length]})};
// closing punctuation stays glued to the word before it
const sent=s=>{const out=[];let open='';for(const t of colour(s)){if(t.p){if(/^[「“『（(]$/.test(t.p)||!out.length)open+=t.p;else out[out.length-1].post+=t.p}else{out.push({...t,pre:open,post:''});open=''}}
 return out.map(t=>`<span class="tk">${esc(t.pre)}<button class="w${t.bit?' bit':''}" ${t.c?`style="--c:${t.c}"`:''} data-w="${esc(JSON.stringify({w:t.w,r:t.r,m:t.m,k:t.k}))}"><i class="ro">${esc(t.r)}</i><i class="ka">${t.k===t.w?'':esc(t.k)}</i><b>${esc(t.w)}</b></button>${esc(t.post)}</span>`).join('')};
const parts=s=>`<dl class="parts">${colour(s).filter(t=>!t.p).map(t=>`<div class="${t.bit?'bit':''}" ${t.c?`style="--c:${t.c}"`:''}><dt lang="ja">${esc(t.w)}<small>${esc(t.r)}</small></dt><dd>${esc(t.m)}</dd></div>`).join('')}</dl>`;
const more=`<button class="more" data-more aria-expanded="false"><span>each word</span><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 7L10 13L16 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const chev=d=>`<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d<0?'M12 4L6 10L12 16':'M8 4L14 10L8 16'}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let read='romaji', eng=false;
const modes=()=>`<div class="modes" role="group" aria-label="reading help">${[['romaji','romaji'],['kana','かな'],['none','none']].map(([k,l])=>`<button data-mode="${k}" aria-pressed="${read===k}">${l}</button>`).join('')}<button data-eng aria-pressed="${eng}">english</button></div>`;
const line=(x,p=1)=>`<p class="jp" lang="ja">${sent(x.t)}</p><p class="en">${esc(x.e)}</p><div class="tools">${hear(x.j,p)}${more}</div>${parts(x.t)}`;
const lines=a=>a.map(x=>`<div class="ln">${line(x)}</div>`).join('');
const talk=a=>a.map(x=>{const c=CAST[x.who]||{k:'s',n:x.who,r:'',p:1};return`<div class="ln talk ${c.k}"><div class="who">${face(c.k)}<b lang="ja">${esc(c.n)}</b><span>${esc(c.r)}</span></div><div class="bub">${line(x,c.p)}</div></div>`}).join('');

function gloss(t,own){const g=$('#gloss');g.hidden=false;
 g.innerHTML=`<div><b lang="ja">${esc(t.w)}</b> <span>${t.k&&t.k!==t.w?esc(t.k)+' / ':''}${esc(t.r)}</span><p>${esc(t.m)}</p></div>${hear(t.w)}<button class="btn" id="pick">${own?'peel off':has(t.w)?'in your book':'keep it'}</button>`;
 $('#pick').onclick=e=>{if(own){S.words=S.words.filter(x=>x.w!==t.w);save();drawHome();unGloss();own()}else{keep(t);e.target.textContent='in your book';const at=$('#gloss').firstChild;setTimeout(()=>{if($('#gloss').firstChild===at)unGloss()},900)}}}
const unGloss=()=>{$('#gloss').hidden=true;$$('.w.on').forEach(x=>x.classList.remove('on'))};

// ---------- the sheet ----------
const unread=()=>inOrder(STORIES,6).find(x=>!S.read.includes(sid(x)))||STORIES[mod(N,STORIES.length)];
const caption=()=>{const p=Q.q.split('、'),f=t=>Math.min(16,142/[...t].length),row=(t,y)=>`<text x="85" y="${y}" text-anchor="middle" font-family="Yusei Magic" font-size="${f(t)}" fill="${INK}">${esc(t)}</text>`;return p[1]?row(p[0]+'、',117)+row(p[1],136):row(p[0],126)};
const ITEMS=[
 ['gacha','today’s word',()=>gacha(),WORDS],
 ['news','news',()=>`<div class="paper"><div class="mast" lang="ja">ひろいもの新聞</div><div class="pic" lang="ja">${esc(NEWS[0].big)}</div><div class="hl" lang="ja">${esc(NEWS[0].hl)}</div><div class="cols"></div></div>`,NEWS],
 ['story','short stories',()=>{const x=unread(),a=x.stops,z=a[a.length-1];return`<div class="ticket" lang="ja"><small>${esc(x.t)}　ゆき</small><b style="--n:${Math.max(6,[...a[0].w+z.w].length)}">${esc(a[0].w)} <em></em> ${esc(z.w)}</b><small>${a.length}駅　発売当日限り有効</small></div>`},STORIES],
 ['ema','talk in the park',()=>snapshot(LIT(),MONTH,caption()),QUESTIONS],
 ['vending','particles',()=>vending(),DRINKS],
 ['diary','diary',()=>diaryArt(),[1]],
 ['cards','picture cards',()=>`<div class="fan">${card('moon')}${card(PICK.m)}${card('tree')}</div>`,CARDS],
 ['receipt','your words',()=>book()+(S.words.length?`<span class="cnt">${S.words.length}</span>`:''),[1]]
].filter(x=>x[3].length);
let bites=0;
function drawHome(){
 const top=$('#home').scrollTop;
 $('#home').innerHTML=`<div class="sheet"><i class="gr a"></i><i class="gr b"></i><i class="gr c"></i><i class="gr d"></i>
 <div class="name"><b lang="ja">ひろいもの</b><span lang="ja">${JDATE}</span></div>
 ${ITEMS.map(([k,l,f])=>`<button class="it ${k}" data-go="${k}">${f()}<span class="tape">${l}</span>${S.done[k]?'<span class="sumi" lang="ja" aria-label="done today">済</span>':''}</button>`).join('')}
 <button class="it oni" aria-label="rice ball">${onigiri(bites)}</button></div>`;
 $('#home').scrollTop=top;
}

// ---------- moving between sheet and object ----------
let cur=null;
const BACK={gacha:'#ff9cc0',story:'#ffffff',news:'#f4f1e8',vending:'#26225a',diary:'#ff7a1a',cards:'#1f63d6',receipt:'#e5322d',ema:'#35b6ff'};
const tint=c=>{document.documentElement.style.setProperty('--back',c);$('meta[name=theme-color]').content=c};
function go(k,from){
 if(!SCREENS[k])return; cur=k; unGloss(); tint(k==='ema'?LIGHT[LIT()].sky:BACK[k]);
 const sc=$('#screen'),R=$('#app').getBoundingClientRect(),b=from?.getBoundingClientRect();
 const x=b?Math.min(R.width,Math.max(0,b.left+b.width/2-R.left)):R.width/2, y=b?Math.min(R.height,Math.max(0,b.top+b.height/2-R.top)):R.height/2;
 sc.style.setProperty('--x',x+'px');sc.style.setProperty('--y',y+'px');
 sc.className='s-'+k;sc.hidden=false;sc.innerHTML='';
 sc.innerHTML=`<div class="top"><button class="back" id="back"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12 4L6 10L12 16" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>put it back</button></div><div class="body" data-read="${read}" data-eng="${eng}"></div>`;
 sc.scrollTop=0;SCREENS[k]($('.body',sc));$('#home').inert=true;$('#back').focus({preventScroll:true});
}
function back(){cur=null;unGloss();tint('#1f63d6');$('#screen').hidden=true;$('#screen').innerHTML='';$('#home').inert=false;try{speechSynthesis.cancel()}catch{}}

// what the old man thinks of a reply, marked the way a teacher would
const VERDICT={right:['○','correct'],almost:['△','almost'],wrong:['✕','not quite']};
const JP=/[\u3040-\u30ff\u4e00-\u9fff]/;
// the characters of b that weren't in a
const changed=(a,b)=>{a=[...a];b=[...b];const L=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 let i=0,j=0,o='';while(j<b.length){if(i<a.length&&a[i]===b[j]){o+=esc(b[j]);i++;j++}else if(i<a.length&&L[i+1][j]>=L[i][j+1])i++;else{o+=/[。、！？]/.test(b[j])?esc(b[j]):`<mark>${esc(b[j])}</mark>`;j++}}return o.replaceAll('</mark><mark>','')};
const marked=(t,c)=>{const [m,l]=VERDICT[c.v]||VERDICT.almost,same=c.f.replace(/[。、\s]/g,'')===t.replace(/[。、\s]/g,'');return`<div class="vd ${esc(c.v)}"><i lang="ja" aria-hidden="true">${m}</i><b>${l}</b></div>${c.v==='right'&&same?'':`<p class="fx" lang="ja">${c.v==='right'||!JP.test(t)?esc(c.f):changed(t,c.f)}</p>`}<p class="rom">${esc(c.r)}</p><p>${esc(c.n)}</p>`};

const SCREENS={
 gacha(el){
  let n=N;const at=()=>WORDS[mix(n,WORDS.length,37)];
  const draw=()=>{el.innerHTML=`<div class="machine">${gacha()}<button id="crank" aria-label="turn the handle"></button><i class="ball"></i></div><button class="btn big" id="turn">turn the handle</button><div id="slip"></div>`;
   const turn=()=>{const m=$('.machine',el);if(m.classList.contains('go'))return;m.classList.add('go');$('#turn').disabled=true;setTimeout(open,1500)};
   $('#crank').onclick=$('#turn').onclick=turn};
  const open=()=>{if(cur!=='gacha'||!$('#turn'))return;const w=at();
   el.innerHTML=`<div class="leaflet"><div class="half top2"></div><article><div class="duo">${card(w.m)}<div><h2 lang="ja" style="--n:${[...w.w].length}">${esc(w.w)}</h2><p class="kana" lang="ja">${w.k===w.w?'':esc(w.k)}</p><p class="rom">${esc(w.r)}</p>${hear(w.w)}</div></div><p class="mean">${esc(w.m)}</p>${w.f&&w.f!==w.m?`<p class="full">${esc(w.f)}</p>`:''}<div class="ex ln" data-read="none"><p class="jp" lang="ja">${sent(w.t)}</p><p class="rom">${esc(w.t.filter(t=>t.r).map(t=>t.r).join(' '))}</p><p>${esc(w.e)}</p><div class="tools">${hear(w.j)}${more}</div>${parts(w.t)}</div></article><div class="half bot2"></div></div><div class="row"><button class="btn" id="kp">${has(w.w)?'in your book':'keep this word'}</button><button class="btn line" id="again">another coin</button></div>`;
   done('gacha');
   $('#kp').onclick=e=>{keep(w);e.target.textContent='in your book'};
   $('#again').onclick=()=>{n++;draw()}};
  draw();
 },

 story(el){
  let st=unread(),i=0;
  let show='all';const isDone=x=>S.read.includes(sid(x)),mark=(x,on)=>{S.read=S.read.filter(k=>k!==sid(x));if(on)S.read.push(sid(x));save();drawHome()};
  const list=()=>{unGloss();tint('#1b1a22');$('#screen').scrollTop=0;
   el.innerHTML=`<div class="depart"><h2>departures</h2><p id="sc"></p><i class="bar"><b></b></i><div class="chips" role="group" aria-label="which stories">${[['all','all'],['todo','to read'],['done','completed']].map(([k,l])=>`<button data-f="${k}" aria-pressed="${show===k}">${l}</button>`).join('')}</div><input id="sf" type="text" placeholder="umbrella, train, hotel" aria-label="find a story" autocomplete="off"><div id="sl"></div></div>`;
   const tally=()=>{const n=STORIES.filter(isDone).length;$('#sc').textContent=`${n} of ${STORIES.length} completed`;$('.bar b',el).style.width=n/STORIES.length*100+'%'};
   const fill=()=>{const q=$('#sf').value.trim().toLowerCase(),a=STORIES.filter(x=>(show==='all'||(show==='done')===isDone(x))&&(!q||(x.e+' '+x.t+' '+x.stops.map(y=>y.m+y.w).join(' ')).toLowerCase().includes(q)));
    $('#sl').innerHTML=a.map(x=>`<div class="${isDone(x)?'fin':''}"><button class="go" data-s="${STORIES.indexOf(x)}"><b lang="ja">${esc(x.t)}</b><span>${esc(x.e)}</span></button><button class="tick" data-t="${STORIES.indexOf(x)}" aria-pressed="${isDone(x)}" aria-label="completed: ${esc(x.e)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12.5L10 17.5L19 7" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`).join('')||`<p>${q?'no story by that name.':show==='done'?'none completed yet. finish a story and it lands here.':'you’ve read every story.'}</p>`;
    $$('#sl .go').forEach(b=>b.onclick=()=>{st=STORIES[b.dataset.s];i=0;draw();$('#screen').scrollTop=0});
    $$('#sl .tick').forEach(b=>b.onclick=()=>{const x=STORIES[b.dataset.t];mark(x,!isDone(x));$$('#sl .tick').forEach(o=>{const d=isDone(STORIES[o.dataset.t]);o.setAttribute('aria-pressed',d);o.parentElement.className=d?'fin':''});tally()})};
   $$('.chips button',el).forEach(b=>b.onclick=()=>{show=b.dataset.f;$$('.chips button',el).forEach(o=>o.setAttribute('aria-pressed',o===b));fill()});
   $('#sf').oninput=fill;tally();fill()};
  const draw=()=>{tint(BACK.story);const s=st.stops[i],p=st.stops[i-1],n=st.stops[i+1];
   el.innerHTML=`<div class="view" role="img" aria-label="${esc(s.scene)}">${scene(st,i)}</div>
   <div class="sign"><b lang="ja">${esc(s.k)}</b>${s.w!==s.k?`<span lang="ja">${esc(s.w)}</span>`:''}<div class="rail"><span lang="ja">${p?esc(p.k):''}</span><i></i><span lang="ja">${n?esc(n.k):'おわり'}</span></div><small>${esc(s.r)}, ${esc(s.m)}</small></div>
   <div class="read">${i?'':`<h2 class="ttl"><span lang="ja">${esc(st.t)}</span><small>${esc(st.e)}</small>${isDone(st)?'<em>completed</em>':''}</h2>`}<p class="place">${esc(s.scene)}</p>${modes()}${talk(s.lines)}
   ${s.ask?`<div class="ask"><p>${esc(s.ask.q)}</p>${s.ask.o.map((o,j)=>`<button data-o="${j}"><b lang="ja">${esc(o.j)}</b><span>${esc(o.r)}</span></button>`).join('')}<p id="re" aria-live="polite"></p></div>`:''}
   <div class="row">${i?`<button class="btn line" id="pv">back a stop</button>`:''}<button class="btn" id="nx">${n?'next stop':isDone(st)?'next story':'finish this story'}</button></div><div class="row"><button class="txtb" id="all">all ${STORIES.length} stories</button></div></div>`;
   $$('.ask button',el).forEach(b=>b.onclick=()=>{const o=s.ask.o[b.dataset.o];$$('.ask button',el).forEach(x=>x.className='');b.className=o.ok?'ok':'no';$('#re').textContent=o.h;say(o.j)});
   $('#all').onclick=list;
   $('#nx').onclick=()=>{unGloss();if(n)i++;else if(!isDone(st)){mark(st,1);done('story');$('.read',el).insertAdjacentHTML('beforeend',`<div class="finis" role="status"><b lang="ja">済</b><p>completed. ${S.read.length} of ${STORIES.length}</p></div>`);$('#nx').textContent='next story';$('.finis').scrollIntoView({behavior:'smooth',block:'center'});return}else{st=unread();i=0}draw();$('#screen').scrollTop=0};
   if(i)$('#pv').onclick=()=>{unGloss();i--;draw();$('#screen').scrollTop=0}};
  draw();
 },

 news(el){
  let i=0;const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const draw=()=>{const a=NEWS[i];
   el.innerHTML=`<div class="sheet2"><div class="fm"><div class="mast" lang="ja">ひろいもの新聞</div><h2 lang="ja">${esc(a.hl)}</h2><div class="pic" lang="ja">${esc(a.big)}</div></div>
   <p class="by">${esc(nice(a.date))} / ${esc(a.he)}</p>${modes()}${lines(a.lines)}
   <div class="mb"><p>true or false?</p><p lang="ja" class="qq">${esc(a.tf.j)}</p><p class="rom">${esc(a.tf.r)}</p><div><button data-a="1" aria-label="true">${svg('40 40','<circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="6"/>')}</button><button data-a="" aria-label="false">${svg('40 40','<path d="M9 9L31 31M31 9L9 31" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>')}</button></div><p id="re" aria-live="polite"></p></div>
   <p class="src">Real story, rewritten in simple Japanese. <a href="${esc(a.url)}" target="_blank" rel="noopener">Read the original at ${esc(a.src)}</a></p>
   <div class="row">${i?'<button class="btn line" id="pv">back a page</button>':''}<button class="btn" id="nx">${i<NEWS.length-1?'turn the page':'front page'}</button></div><p class="pg">page ${i+1} of ${NEWS.length}</p></div>`;
   $$('.mb button',el).forEach(b=>b.onclick=()=>{const ok=!!b.dataset.a===a.tf.a;$$('.mb button',el).forEach(x=>x.className='');b.className=ok?'ok':'no';$('#re').textContent=ok?`right: ${a.tf.why}`:'not quite. look at the story again.';if(ok)done('news')});
   const to=n=>{unGloss();i=n;draw();$('#screen').scrollTop=0};$('#nx').onclick=()=>to((i+1)%NEWS.length);if(i)$('#pv').onclick=()=>to(i-1)};
  draw();
 },

 vending(el){
  const C=[BLU,RED,'#f28a2e','#19a08d','#e8729f','#8f6ad8'],BASE=Object.keys(ROLE),rom=p=>ROLE[p]?.[0]||LABEL_ROMAJI[p]||Kana.romaji(p),size=p=>`--n:${[...p].length}`;
  let at=0,i=0,tray=[],set=[];
  // a random pack each time: particles you haven't finished, then the other packs, then anything again
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const open=n=>{const keep1=S.lastDrink;at=n;i=0;tray=[];set=shuffle(DRINKS.filter(d=>d.set===SETS[at]));if(set.length>1&&set[0].s===keep1)set.push(set.shift());S.lastSet=SETS[at];S.lastDrink=set[0].s;save();draw()};
  const deal=()=>{const left=SETS.filter(x=>!S.sets.includes(x)),ties=left.filter(tiesOnly),all=ties.length?ties:left.length?left:SETS,pool=all.length>1?all.filter(x=>x!==S.lastSet):all;open(SETS.indexOf(pool[Math.floor(Math.random()*pool.length)]))};
  const draw=()=>{const d=set[i],L=d.labels||BASE,[a,b]=d.s.split('___'),[ra,rb]=d.r.split('___'),last=i===set.length-1;
   el.innerHTML=`<div class="vm"><div class="sets"><button id="ps" aria-label="pack before" ${at?'':'disabled'}>${chev(-1)}</button><b>${tiesOnly(SETS[at])?'particles':'endings and little words'}<small>pack ${at+1} of ${SETS.length}, drink ${i+1} of ${set.length}</small></b>${S.sets.includes(SETS[at])?'<i lang="ja" aria-label="finished">済</i>':''}<button id="ns" aria-label="next pack" ${at<SETS.length-1?'':'disabled'}>${chev(1)}</button></div>
   <div class="lcd"><p class="en2">${esc(d.m)}</p><p class="jp" lang="ja">${esc(a)}<u id="gap"></u>${esc(b)}</p><p class="rom">${esc(ra)}<span id="gr">＿</span>${esc(rb)}</p></div>
   <div class="shelf">${L.map((p,n)=>`<button data-p="${esc(p)}" style="--c:${C[n%6]}"><span class="can" style="${size(p)}"><b lang="ja">${esc(p)}</b><small>${esc(rom(p))}</small></span><em><span>120円</span><span class="so" lang="ja">売切</span></em></button>`).join('')}</div>
   <div class="low"><p id="why" aria-live="polite">press the drink that fills the gap.</p><div class="slot">${tray.map(([p,c])=>`<span class="can s" style="--c:${c};${size(p)}"><b lang="ja">${esc(p)}</b></span>`).join('')}</div><button class="btn" id="nx" hidden>${last?'another pack':'next drink'}</button></div></div>`;
   $('#ps').onclick=()=>open(at-1);$('#ns').onclick=()=>open(at+1);
   $$('.shelf button',el).forEach(b=>b.onclick=()=>{const p=b.dataset.p,c=C[L.indexOf(p)%6];
    if(p===d.a){b.classList.add('drop');$('#gap').textContent=p;$('#gap').className='in';$('#gr').textContent=rom(p);$('#why').textContent=d.why;tray.push([p,c]);
     $$('.shelf button',el).forEach(x=>x.disabled=true);const s=document.createElement('span');s.className='can s fall';s.style.cssText=`--c:${c};${size(p)}`;s.innerHTML=`<b lang="ja">${esc(p)}</b>`;$('.slot',el).append(s);$('#nx').hidden=false;say(d.s.replace('___',p));
     if(last){if(!S.sets.includes(d.set))S.sets.push(d.set);save();done('vending')}}
    else{b.classList.add('out');b.disabled=true;$('#why').textContent=ROLE[p]&&!d.labels?`sold out. ${p} (${rom(p)}) ${ROLE[p][1]}.`:`sold out. ${p} (${rom(p)}) isn’t the one for this gap.`}});
   $('#nx').onclick=()=>{if(!last){i++;draw()}else{deal();$('#screen').scrollTop=0}}};
  deal();
 },

 ema(el){
  const light=LIT();let cur1=null,busy=false;
  const pick=()=>QUESTIONS[mix(N+S.asked*29,QUESTIONS.length,51)];
  el.innerHTML=`<div class="park ${light}"><div class="lay">${park(light,MONTH)}</div><div class="lay man" style="filter:${LIGHT[light].man}">${grandpa()}</div>${falling(MONTH)}
   <button class="past" id="pt">past talks</button>
   <div class="bal his" aria-live="polite"><b class="nm"><span lang="ja">おじいさん</span> ojiisan</b><div id="hs"></div></div>
   <div class="foot"><div class="bal mine" id="me" lang="ja" hidden></div><div class="mark" id="mk" aria-live="polite" hidden></div><form id="tf"><textarea id="ans" lang="ja" rows="1" maxlength="120" placeholder="返事を書こう" aria-label="your reply in Japanese" enterkeyhint="send"></textarea><button aria-label="say it"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 12H19M13 5L20 12L13 19" stroke="currentColor" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form><div class="next" id="nxt" hidden><button class="btn" id="an">ask me another</button><button class="btn lt" id="by">see you</button></div></div>
   <div class="talks" id="tk" hidden></div></div>`;
  const P=$('.park',el),t=$('#ans');let hush;
  const speak=(j,r,m)=>{$('#hs').innerHTML=`<p class="l1" lang="ja">${esc(j).replace('、','、<wbr>')}</p>${r?`<p class="l2">${esc(r)}</p>`:''}<p class="l3">${esc(m)}</p>${hear(j,.6)}`;const b=$('.his',el);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');P.classList.add('talking');clearTimeout(hush);hush=setTimeout(()=>P.classList.remove('talking'),Math.min(3200,500+j.length*130))};
  const question=()=>{cur1=pick();busy=false;P.classList.remove('smile');$('#me').hidden=$('#mk').hidden=$('#nxt').hidden=true;$('#tf').hidden=false;speak(cur1.q,cur1.r,cur1.m)};
  const grow=()=>{t.style.height='auto';t.style.height=Math.min(112,t.scrollHeight)+'px'};
  t.value=S.emaDraft;t.oninput=()=>{S.emaDraft=t.value;save();grow()};
  t.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('#tf').requestSubmit()}};
  $('#tf').onsubmit=e=>{e.preventDefault();const v=t.value.trim();if(!v||busy){t.focus();return}busy=true;t.blur();const q=cur1,e1={d:day,q:q.q,t:v,a:q.a};
   const me=$('#me');me.textContent=v;me.hidden=false;S.ema.push(e1);S.emaDraft='';S.asked++;save();t.value='';grow();done('ema');$('#tf').hidden=true;read1(q,v,e1)};
  const here=e=>cur==='ema'&&$('#me')&&$('#me').textContent===e.t;
  const read1=async(q,v,e1)=>{const mk=$('#mk');$('#nxt').hidden=true;mk.hidden=false;mk.className='mark';mk.innerHTML='<p>he’s reading it…</p>';$('#hs').innerHTML='<p class="dots" aria-label="thinking"><i></i><i></i><i></i></p>';
   let c=null,why='';try{const r=await fetch('/api/check',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:q.q,m:q.m,t:v}),signal:AbortSignal.timeout(28000)});const j=await r.json();if(r.ok&&VERDICT[j.verdict])c=j;else why=r.status===429?'that’s all the checking he can do today. here is one good answer.':''}catch{}
   if(c){e1.c={v:c.verdict,f:c.fixed,r:c.romaji,n:c.note};save()}
   if(!here(e1))return;$('#nxt').hidden=false;
   if(c){P.classList.toggle('smile',c.verdict==='right');mk.innerHTML=marked(v,e1.c);speak(c.reply,c.reply_romaji,c.reply_english);say(c.reply,.6)}
   else{mk.innerHTML=`<p><b>not checked.</b> ${why||'he couldn’t be reached just now. here is one good answer.'}</p>${why?'':'<button class="btn line" id="rt">check it again</button>'}`;if($('#rt'))$('#rt').onclick=()=>read1(q,v,e1);speak(q.a,'',q.ae)}};
  $('#an').onclick=question;$('#by').onclick=back;
  $('#pt').onclick=()=>{const k=$('#tk');k.hidden=false;k.innerHTML=`<button class="btn" id="cl">back to the park</button><h2>past talks</h2>${S.ema.length?S.ema.slice().reverse().map(e=>`<div class="tlk"><small>${esc(e.d.split('-').slice(1).reverse().join('/'))}</small>${e.q?`<p class="h" lang="ja">${esc(e.q)}</p>`:''}<p class="m" lang="ja">${esc(e.t)}</p>${e.c?`<div class="mark">${marked(e.t,e.c)}</div>`:''}</div>`).join(''):'<p>you haven’t talked yet. he’s waiting on the bench.</p>'}`;$('#cl').onclick=()=>{k.hidden=true};$('#cl').focus({preventScroll:true})};
  question();grow();
 },

 diary(el){
  let wx=S.wx||'晴',pen='#e5322d';
  const PENS=[['#e5322d','red'],['#ff7a1a','orange'],['#ffd400','yellow'],['#17b457','green'],['#1f63d6','blue'],['#ff4f9a','pink'],['#1b1a22','black']];
  const BAG=[...LOOKUP,...CARDS,...WORDS,...S.words].filter((w,i,a)=>a.findIndex(x=>x.w===w.w&&x.m===w.m)===i).map(w=>({...w,q:w.m.toLowerCase(),f:Kana.fold(w.r||'')}));
  const rank=(w,q,f)=>{const ms=w.q.split(/[,;/(]\s*/).map(x=>x.replace(/\)$/,'').replace(/^to /,'').trim());return ms.includes(q)?0:w.w===q||w.k===q||w.f===f?1:ms.some(m=>m.startsWith(q))?2:w.q.split(/[^a-z’']+/).some(x=>x.startsWith(q))?3:f.length>1&&w.f.startsWith(f)?4:w.w.includes(q)||(w.k||'').startsWith(q)?5:9};
  el.innerHTML=`<div class="note"><div class="wx"><span lang="ja">${now.getMonth()+1}月${now.getDate()}日（${YOBI}）</span><div role="group" aria-label="weather">${[['晴','sunny'],['曇','cloudy'],['雨','rain'],['雪','snow']].map(([k,m])=>`<button data-x="${k}" lang="ja" aria-label="${m}" aria-pressed="${k===wx}">${k}</button>`).join('')}</div></div>
   <div class="draw"><canvas id="cv" width="640" height="380" aria-label="drawing area"></canvas><p id="ph">draw your day, or skip it</p></div>
   <div class="pens" role="group" aria-label="crayons">${PENS.map(([c,n])=>`<button data-c="${c}" style="--c:${c}" aria-label="${n}" aria-pressed="${c===pen}"></button>`).join('')}<button id="un" class="txt">undo</button></div>
   <textarea id="dt" lang="ja" rows="5" placeholder="今日は…" aria-label="write your diary in Japanese"></textarea></div>
  <div class="help"><label for="look">how do i say…</label><input id="look" type="text" placeholder="tired, friend, movie" autocomplete="off"><div class="found" id="found"></div></div>
  <div class="row"><button class="btn big2" id="seal">done for today</button></div><p id="msg" aria-live="polite"></p><div class="old" id="old"></div>`;
  const t=$('#dt'),cv=$('#cv'),x=cv.getContext('2d');
  const paint=()=>{x.fillStyle='#fff';x.fillRect(0,0,640,380);x.lineWidth=13;x.lineCap=x.lineJoin='round';for(const s of S.strokes){x.strokeStyle=s.c;x.beginPath();x.moveTo(s.p[0],s.p[1]);if(s.p.length===2)x.lineTo(s.p[0]+.1,s.p[1]);for(let i=2;i<s.p.length;i+=2)x.lineTo(s.p[i],s.p[i+1]);x.stroke()}$('#ph').hidden=!!S.strokes.length};
  const at=e=>{const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*640),Math.round((e.clientY-r.top)/r.height*380)]};
  let on=false;
  cv.onpointerdown=e=>{on=true;try{cv.setPointerCapture(e.pointerId)}catch{}S.strokes.push({c:pen,p:at(e)});paint()};
  cv.onpointermove=e=>{if(on){S.strokes[S.strokes.length-1].p.push(...at(e));paint()}};
  cv.onpointerup=cv.onpointercancel=()=>{if(on){on=false;save()}};
  $$('[data-c]',el).forEach(b=>b.onclick=()=>{pen=b.dataset.c;$$('[data-c]',el).forEach(o=>o.setAttribute('aria-pressed',o===b))});
  $('#un').onclick=()=>{S.strokes.pop();save();paint()};
  const grow=()=>{t.style.height='auto';t.style.height=Math.max(200,t.scrollHeight)+'px'};
  const look=()=>{const q=$('#look').value.trim().toLowerCase().replace(/^to (?=.)/,''),f=Kana.fold(q),seen=new Set;
   const r=(q?BAG.map(w=>[rank(w,q,f),w]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).map(x=>x[1]):LOOKUP.slice(0,6)).filter(w=>!seen.has(w.w)&&seen.add(w.w)).slice(0,8);
   $('#found').innerHTML=r.map(w=>`<button data-h="${esc(w.w)}"><b lang="ja">${esc(w.w)}</b> ${esc(w.r)}<small>${esc(w.m)}</small></button>`).join('')||'<p>not in the word list yet. try a simpler word.</p>';
   $$('#found button').forEach(b=>b.onclick=()=>put(t,b.dataset.h))};
  const old=()=>{$('#old').innerHTML=S.diary.length?'<h3>your pages</h3>'+S.diary.map((d,i)=>`<article>${(d.pic||'').startsWith('data:image/')?`<img src="${esc(d.pic)}" alt="your drawing">`:''}<span lang="ja">${esc(d.j)} ${esc(d.x)}</span><p lang="ja">${esc(d.t)}</p><button data-rm="${i}">tear out</button></article>`).reverse().join(''):'';
   $$('[data-rm]',el).forEach(b=>b.onclick=()=>{if(b.dataset.sure){S.diary.splice(+b.dataset.rm,1);save();old()}else{b.dataset.sure=1;b.textContent='tear it out for good?'}})};
  t.value=S.draft;t.oninput=()=>{S.draft=t.value;save();grow()};$('#look').oninput=look;
  $$('[data-x]',el).forEach(b=>b.onclick=()=>{wx=S.wx=b.dataset.x;save();$$('[data-x]',el).forEach(o=>o.setAttribute('aria-pressed',o===b))});
  $('#seal').onclick=()=>{if($('.praise',el))return;if(!t.value.trim()){$('#msg').textContent='write one line first. one word counts.';t.focus();return}
   S.diary.push({d:day,j:JDATE,x:wx,t:t.value.trim(),pic:S.strokes.length?cv.toDataURL('image/jpeg',.75):''});S.draft='';S.strokes=[];save();done('diary');
   const h=document.createElement('span');h.className='praise';h.innerHTML=praise();$('.note',el).append(h);$('#msg').textContent='よくできました means “well done”. page kept.';
   setTimeout(()=>{if(cur!=='diary')return;h.remove();t.value='';grow();paint();old()},2200)};
  paint();look();old();grow();
 },

 cards(el){
  const SHOE=inOrder(CARDS,37),start=SHOE.indexOf(PICK),pile=[...SHOE.slice(start),...SHOE.slice(0,start)];
  let deck=[],round=[],got=[],hint=0,slip=false;
  const st=c=>S.cards[cid(c)],slips=c=>{const x=st(c);return!!x&&x.w>0&&x.s<2},knows=c=>{const x=st(c);return!!x&&!slips(c)};
  // what keeps slipping comes first, then new cards; the ones you always know wait at the back
  const bySlip=()=>pile.filter(slips).sort((a,b)=>st(a).s-st(b).s||st(b).w-st(a).w||st(a).t-st(b).t),fresh=()=>pile.filter(c=>!st(c)),byKnown=()=>pile.filter(knows).sort((a,b)=>st(a).s-st(b).s||st(a).t-st(b).t);
  const log=(c,ok)=>{const x=S.cards[cid(c)]??={r:0,w:0,s:0,t:N};x.t=N;if(ok){x.r++;x.s++}else{x.w++;x.s=0}save()};
  const deal=only=>{const a=bySlip(),b=fresh();deck=(only?a:[...a.slice(0,5),...b.slice(0,10-Math.min(5,a.length)),...a.slice(5),...byKnown()]).slice(0,10);round=deck.map(c=>({c,ok:true}));got=[]};
  const pileOf=k=>k==='slip'?bySlip():k==='new'?fresh():byKnown(),NAMES={slip:'keep slipping',new:'new',know:'you know'};
  const piles=()=>`<div class="piles">${['slip','new','know'].map(k=>`<button data-k="${k}"><b>${pileOf(k).length}</b>${NAMES[k]}</button>`).join('')}</div>`;
  const wirePiles=()=>$$('[data-k]',el).forEach(b=>b.onclick=()=>look(b.dataset.k));
  const look=k=>{const a=pileOf(k).slice(0,k==='new'?30:500);$('#screen').scrollTop=0;
   el.innerHTML=`<div class="won"><h2>${{slip:'these keep slipping',new:'not dealt yet',know:'you know these'}[k]}</h2><p>${{slip:'they come up first until you get them right twice in a row.',new:'the next thirty cards in the deck.',know:'they come up last.'}[k]}</p><div class="row">${k==='slip'&&a.length?'<button class="btn" id="pr">practise these</button>':''}<button class="btn line" id="bk">back to the deck</button></div><div class="mine">${a.map(c=>`<figure>${card(c.m)}<figcaption>${k==='new'?'':`<span lang="ja">${esc(c.w)}</span>`}<small>${k==='new'?'':esc(c.r)+'<br>'}${esc(c.m)}${st(c)?`<br>${st(c).r} right, ${st(c).w} missed`:''}</small></figcaption></figure>`).join('')||'<p>nothing here yet.</p>'}</div></div>`;
   $('#bk').onclick=()=>{if(!deck.length)deal();draw()};if($('#pr'))$('#pr').onclick=()=>{deal(true);draw();$('#screen').scrollTop=0}};
  const draw=()=>{const c=deck[0];hint=0;slip=false;const miss=()=>{if(!slip){slip=true;log(c,false);const x=round.find(y=>y.c===c);if(x)x.ok=false}};
   if(!c){if(got.length)done('cards');const n=round.filter(x=>x.ok).length;
    el.innerHTML=`<div class="won"><h2>that’s this hand</h2><p>${n} right first time${n<round.length?`, ${round.length-n} to see again soon`:''}</p>${piles()}<div class="mine">${round.map(({c,ok})=>`<figure class="${ok?'':'mis'}">${card(c.m)}<figcaption lang="ja">${esc(c.w)}<small>${esc(c.r)}<br>${esc(c.m)}${ok?'':'<br><em>missed</em>'}</small></figcaption></figure>`).join('')}</div><button class="btn" id="re2">deal ten more</button></div>`;
    $('#re2').onclick=()=>{deal();draw();$('#screen').scrollTop=0};wirePiles();return}
   el.innerHTML=`<div class="deck">${deck[2]?'<i></i>':''}${deck[1]?'<i></i>':''}<div class="now">${card(c.m)}<span class="eng">${esc(c.m)}</span></div></div>
   <form id="f"><label for="g">how do you say “${esc(c.m)}”?</label><div><input id="g" type="text" lang="ja" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="kanji, kana or romaji"><button class="btn">check</button></div></form>
   <p id="re" aria-live="polite"></p><div class="row"><button class="btn line" id="hi">hint</button><button class="btn line" id="sh">show me</button></div>
   <div class="mine sm" aria-label="cards won this hand">${got.map(x=>card(x.m)).join('')}</div><p class="tally">${deck.length} left in this hand</p>${piles()}`;
   const say2=x=>$('#re').textContent=x,show=()=>{$('#re').innerHTML=`<b lang="ja">${esc(c.w)}</b> ${c.k===c.w?'':`<span lang="ja">${esc(c.k)}</span> `}${esc(c.r)}`};
   $('#hi').onclick=()=>{hint=Math.min(hint+1,c.k.length);say2(c.k.slice(0,hint)+'＿'.repeat(c.k.length-hint)+(hint===1&&c.k.length>1?`  starts with “${Kana.romaji(c.k.slice(0,'ゃゅょャュョ'.includes(c.k[1])?2:1))}”`:''))};
   wirePiles();
   $('#sh').onclick=()=>{miss();show();say(c.w);$('#f').hidden=true;$('#hi').hidden=true;$('#sh').textContent='put it back in the deck';$('#sh').onclick=()=>{deck.push(deck.shift());draw()}};
   $('#f').onsubmit=e=>{e.preventDefault();const v=$('#g').value;if(!v.trim())return;
    if(Kana.matches(v,[c.w,c.k,c.r,...c.also])){show();say(c.w);$('.now',el).classList.add('win');$('#f').inert=true;if(!slip&&!hint)log(c,true);else if(!slip){const x=S.cards[cid(c)]??={r:0,w:0,s:0,t:N};x.r++;x.t=N;save()}got.push(c);keep(c);setTimeout(()=>{if(cur==='cards'){deck.shift();draw();$('#g')?.focus({preventScroll:true})}},1300)}
    else{miss();say2('not this one. try again, or take a hint.');const n=$('.now',el);n.classList.remove('no');void n.offsetWidth;n.classList.add('no')}}};
  deal();draw();
 },

 receipt(el){
  const draw=()=>{
  el.innerHTML=`<div class="won"><h2>your words</h2><p>${S.words.length?`${S.words.length} card${S.words.length>1?'s':''} on the ring. tap one to hear it.`:'no cards yet. tap any word in a story or the news and keep it.'}</p></div><div class="stk">${S.words.map((w,i)=>{const a=picOf(w.w);
    return`<button data-i="${i}" style="--c:${['#1f63d6','#ff8a1f','#17a050','#ff4f9a','#8a3fe0','#19a08d'][i%6]}"><span class="pk">${a?square(a):`<em lang="ja" style="--n:${Math.max(2,[...w.w].length)}">${esc(w.w)}</em>`}</span><b lang="ja">${esc(a?w.w:w.k||w.w)}</b><span>${esc(w.r)}</span><small>${esc(w.m.split(/[:(]/)[0])}</small></button>`}).join('')}</div>`;
  $$('.stk button',el).forEach(b=>b.onclick=()=>{const w=S.words[b.dataset.i];say(w.w);gloss(w,draw)})};
  draw();
 },
};

const put=(t,s)=>{const a=t.selectionStart??t.value.length,b=t.selectionEnd??a;if(t.maxLength>0&&t.value.length+s.length>t.maxLength)return;t.value=t.value.slice(0,a)+s+t.value.slice(b);t.selectionStart=t.selectionEnd=a+s.length;t.dispatchEvent(new Event('input'))};

// ---------- one listener for the shared things ----------
// the yellow word bar belongs to the word that was tapped: anything else that gets pressed puts it away
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t){if(!e.target.closest('#gloss'))unGloss();return}
 if(!t.closest('#gloss,.stk')&&!t.classList.contains('w')&&!t.dataset.say)unGloss();
 if(t.closest('.stk'))return;
 if(t.id==='back')return back();
 if('more'in t.dataset){const l=t.closest('.ln'),o=l.classList.toggle('open');t.setAttribute('aria-expanded',o);$('span',t).textContent=o?'fold it up':'each word';return}
 if('say'in t.dataset)return say(t.dataset.say,+t.dataset.pitch||1);
 if('go'in t.dataset)return go(t.dataset.go,t.closest('#home')?t:null);
 if(t.classList.contains('oni')){bites=(bites+1)%3;t.innerHTML=onigiri(bites);return}
 if(t.classList.contains('w')){$$('.w.on').forEach(x=>x.classList.remove('on'));t.classList.add('on');return gloss(JSON.parse(t.dataset.w))}
 if('mode'in t.dataset){read=t.dataset.mode;$('#screen .body').dataset.read=read;$$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
 if('eng'in t.dataset){eng=!eng;$('#screen .body').dataset.eng=eng;t.setAttribute('aria-pressed',eng)}
});
const vv=window.visualViewport,app1=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
// opened from the home screen, iOS reports a page shorter than the screen, so take the screen's own height unless the keyboard is up
const fit=()=>{if(!vv||innerWidth>560)return;const tall=Math.max(innerHeight,app1?(innerWidth>innerHeight?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height)):0),keys=/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&vv.height<tall-160;
 document.documentElement.style.setProperty('--vh',(keys?vv.height:tall)+'px');$('#app').classList.toggle('short',keys);$('#app').classList.toggle('keys',keys);scrollTo(0,0);const a=document.activeElement;if(keys&&cur==='cards')$('#screen').scrollTop=0;else if(keys&&cur!=='ema')a.scrollIntoView({block:'center'})};
if(vv){vv.addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300));document.addEventListener('focusout',()=>setTimeout(fit,120));fit()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&!e.isComposing)back()});
if(!WORDS.length&&!CARDS.length)$('#home').innerHTML='<p class="oops">the content didn’t load. check your connection, then reload.</p>';else{drawHome();const to=new URLSearchParams(location.search).get('open');if(to&&SCREENS[to]){go(to);history.replaceState(null,'',location.pathname)}}   // ?open=gacha, used by the phone widget
});
// offline copy and lasting storage once it's a real site (not inside a preview frame)
if('serviceWorker'in navigator&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
try{navigator.storage?.persist?.()}catch{}
