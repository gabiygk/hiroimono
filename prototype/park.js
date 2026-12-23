// The park where the daily question happens, in the same flat colours as the stories.
// Light follows the clock, leaves follow the season.
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296;
const LIGHT={
 morning:{sky:'#ffd9c4',low:'#fff0c9',cloud:'#fff',belly:'#ffc7b0',town:'#f2a99a',sun:[306,300,30,'#fff'],pond:'#8fd6ff',tint:'#fff',op:0,man:'none'},
 day:{sky:'#35b6ff',low:'#8fd6ff',cloud:'#fff',belly:'#cfeeff',town:'#63b4ee',sun:[0,0,0,'#fff'],pond:'#1f8fe8',tint:'#fff',op:0,man:'none'},
 sunset:{sky:'#ff7a59',low:'#ffb84d',cloud:'#ffe3a8',belly:'#ff9d6b',town:'#c9487a',sun:[292,396,46,'#fff3c4'],pond:'#ff9d6b',tint:'#ff9a5c',op:.2,man:'sepia(.14) saturate(1.15)'},
 night:{sky:'#1b2a78',low:'#2f49ad',cloud:'#5b76d6',belly:'#425cc0',town:'#17205c',sun:[306,262,24,'#ffe9a0'],pond:'#3f63d0',tint:'#3b4bb0',op:.42,man:'brightness(.86) saturate(.95)'}};
const SEASON=m=>m>=2&&m<=3?{n:'petal',a:['#f0649a','#ff9cc0','#ffd0e2'],g:['#5fcf63','#17a050']}:m>=4&&m<=8?{n:'leaf',a:['#0c7a38','#17a050','#6fd65c'],g:['#5fcf63','#17a050']}:m>=9?{n:'ginkgo',a:['#f28a1f','#ffb81f','#ffd94a'],g:['#b5cf45','#7fae3a']}:{n:'snow',a:['#9cc7e6','#d6ecfb','#ffffff'],g:['#ffffff','#d6e8f5']};
const lightAt=h=>h<5||h>=19?'night':h<9?'morning':h<16?'day':'sunset';
const blob=(a,c,dx=0,dy=0)=>`<g fill="${c}">${a.map(([x,y,r])=>`<circle cx="${x+dx}" cy="${y+dy}" r="${r}"/>`).join('')}</g>`;
const puff=(x,y,s,L)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-84 34Q-92 4 -60 2Q-52 -34 -14 -26Q12 -56 44 -26Q82 -26 80 6Q96 12 92 34Z" fill="${L.cloud}"/><path d="M-84 34Q-86 22 -80 14Q-50 26 -22 14Q8 28 36 12Q62 24 88 12Q96 20 92 34Z" fill="${L.belly}"/></g>`;

function park(light,month){const L=LIGHT[light],F=SEASON(month),night=light==='night',R=rng(9),[A,B,C]=F.a;
 const crown=[[18,120,92],[108,96,74],[176,132,52],[44,226,78],[126,206,62],[-14,280,56],[170,40,58]];
 return`<svg class="pk-bg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="390" height="844" fill="${L.sky}"/><path d="M0 352Q96 322 196 346T390 336V520H0Z" fill="${L.low}"/>
 ${night?Array.from({length:34},()=>`<circle cx="${(R()*390).toFixed(0)}" cy="${(R()*320).toFixed(0)}" r="${(1+R()*1.4).toFixed(1)}" fill="#ffe9a0"/>`).join(''):''}
 ${L.sun[2]?`<circle cx="${L.sun[0]}" cy="${L.sun[1]}" r="${L.sun[2]}" fill="${L.sun[3]}"/>`:''}
 ${puff(300,216,.82,L)}${puff(86,392,.9,L)}${puff(342,398,.7,L)}
 <path d="M0 470V404H26V380H52V412H74V362H82V350H88V362H104V396H136V378H162V418H232V384H256V366H284V404H304V372H330V398H352V384H390V470Z" fill="${L.town}"/>
 ${blob([[4,452,34],[48,458,28],[92,454,32],[140,460,26],[250,460,28],[296,454,32],[342,456,28],[386,450,36]],A)}${blob([[0,456,28],[50,464,22],[94,461,25],[298,461,25],[388,458,28]],B)}
 <rect y="466" width="390" height="50" fill="${L.pond}"/><g fill="#fff" opacity=".85">${[[20,478,34],[92,490,22],[268,480,30],[322,494,40],[230,500,20],[150,478,18]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="3.4" rx="1.7"/>`).join('')}</g>
 <path d="M0 508Q110 494 210 508T390 500V844H0Z" fill="${F.g[0]}"/><path d="M0 640Q150 596 390 650V844H0Z" fill="${F.g[1]}"/><path d="M262 505Q306 580 390 622V724Q262 650 232 506Z" fill="${F.n==='snow'?'#c3d9ea':'#ffe3a8'}"/>
 <g><rect x="333" y="322" width="8" height="216" fill="${'#1b1a22'}"/><path d="M320 324H354L348 284H326Z" fill="${night||light==='sunset'?'#ffd94a':'#fff'}"/><path d="M314 286H360L337 264Z" fill="#1b1a22"/><rect x="316" y="320" width="42" height="7" rx="3" fill="#1b1a22"/></g>${night?'<circle cx="337" cy="304" r="62" fill="#ffd94a" opacity=".22"/>':''}
 <path d="M-20 716Q22 590 4 300H58Q52 380 60 416Q92 356 116 250L136 258Q112 380 76 462Q66 610 104 716Z" fill="#8a4f2a"/><path d="M58 300Q52 380 60 416Q92 356 116 250L136 258Q112 380 76 462Q66 610 104 716H64Q38 600 44 300Z" fill="#6b3a1e"/>
 ${blob(crown,A)}${blob(crown.map(([x,y,r])=>[x,y,r*.82]),B,5,-7)}${blob(crown.map(([x,y,r])=>[x,y,r*.5]),C,18,-24)}
 ${F.n==='snow'?'':`<g fill="${B}">${Array.from({length:26},()=>`<ellipse cx="${(R()*390).toFixed(0)}" cy="${(650+R()*180).toFixed(0)}" rx="${(4+R()*4).toFixed(1)}" ry="2.6"/>`).join('')}</g>`}
 <g>${[538,568,598].map(y=>`<rect x="10" y="${y}" width="370" height="20" rx="6" fill="#ff8a1f"/><rect x="10" y="${y+14}" width="370" height="6" rx="3" fill="#d9690a"/>`).join('')}<rect x="32" y="526" width="14" height="250" rx="4" fill="#1b1a22"/><rect x="344" y="526" width="14" height="250" rx="4" fill="#1b1a22"/><rect x="0" y="700" width="390" height="26" rx="6" fill="#ff8a1f"/><rect x="0" y="718" width="390" height="8" rx="4" fill="#d9690a"/></g>
 ${L.op?`<rect width="390" height="844" fill="${L.tint}" opacity="${L.op}" style="mix-blend-mode:multiply"/>`:''}</svg>`}

// the same kind of face as Ren and Mika, seen up close
function grandpa(){const K='#1b1a22',S='#ffd9bf',SD='#f7b995',H='#fff',HD='#cfdcf0';return`<svg class="pk-man" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><clipPath id="m-f"><ellipse cx="195" cy="386" rx="94" ry="90"/></clipPath></defs>
 <g class="body"><path d="M30 844Q26 586 112 520Q195 486 278 520Q364 586 360 844Z" fill="#1f63d6"/><path d="M278 520Q364 586 360 844H282Q300 640 226 504Z" fill="#153f96"/><path d="M96 640Q108 740 98 844" stroke="#153f96" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M195 540V844" stroke="${K}" stroke-width="4"/>${[612,684,756].map(y=>`<circle cx="212" cy="${y}" r="8" fill="#ffd23f"/>`).join('')}<path d="M140 506L195 590L250 506Z" fill="#fff"/><path d="M195 590L250 506H212Z" fill="${HD}"/></g>
 <g class="headg"><path d="M118 492Q195 448 272 492Q286 522 262 538Q195 562 128 538Q104 522 118 492Z" fill="#e5322d"/><path d="M262 538Q195 562 128 538Q116 530 112 518Q195 546 278 518Q274 530 262 538Z" fill="#b81f22"/><path d="M226 530Q250 522 262 530L276 632H226Z" fill="#e5322d"/><path d="M262 530L276 632H256L246 526Z" fill="#b81f22"/><path d="M226 618H274" stroke="#fff" stroke-width="7"/>
 <circle cx="101" cy="402" r="19" fill="${S}"/><circle cx="289" cy="402" r="19" fill="${SD}"/>
 ${blob([[106,352,25],[96,376,20],[288,352,25],[296,376,20]],HD,1,5)}${blob([[106,352,25],[96,376,20],[286,352,25],[294,376,20]],H)}
 <ellipse cx="195" cy="386" rx="94" ry="90" fill="${S}"/><g clip-path="url(#m-f)"><path d="M300 290V490H150Q262 470 268 330Z" fill="${SD}" opacity=".75"/><path d="M90 340Q195 300 300 340V366Q195 326 90 366Z" fill="${SD}"/></g>
 <ellipse cx="128" cy="422" rx="17" ry="11" fill="#ff8f8f"/><ellipse cx="262" cy="422" rx="17" ry="11" fill="#ff7f7f"/>
 <path d="M136 446Q195 476 254 446Q262 506 195 532Q128 506 136 446Z" fill="${H}"/><path d="M254 446Q262 506 195 532Q176 524 162 514Q232 500 236 456Z" fill="${HD}"/>
 <g class="eyes">${[156,234].map(x=>`<ellipse cx="${x}" cy="399" rx="12.500" ry="16" fill="${K}"/><path d="M${x-10} 406Q${x} 400 ${x+10} 406Q${x+6} 415 ${x} 415Q${x-6} 415 ${x-10} 406Z" fill="#8a4f2a"/><circle cx="${x+4}" cy="392" r="5" fill="#fff"/><circle cx="${x-4.500}" cy="405" r="2.400" fill="#fff"/><path d="M${x-17} 391Q${x} 374 ${x+17} 391" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>
 <g class="joy" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M140 404Q156 382 172 404M218 404Q234 382 250 404"/></g>
 <g class="brows"><path d="M132 377Q146 355 176 361" stroke="${HD}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M258 377Q244 355 214 361" stroke="${HD}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M132 374Q146 352 176 358M258 374Q244 352 214 358" stroke="${H}" stroke-width="14" fill="none" stroke-linecap="round"/></g>
 <g class="lips"><path d="M174 456Q195 464 216 456Q214 484 195 485Q176 484 174 456Z" fill="#8a1c2a"/><path d="M182 476Q195 468 208 476Q204 485 195 485Q186 485 182 476Z" fill="#ff7f7f"/></g>
 <path d="M195 431Q168 418 146 436Q134 448 116 440Q126 468 158 466Q184 462 195 448Q206 462 232 466Q264 468 274 440Q256 448 244 436Q222 418 195 431Z" fill="${HD}" transform="translate(0 4)"/><path d="M195 431Q168 418 146 436Q134 448 116 440Q126 468 158 466Q184 462 195 448Q206 462 232 466Q264 468 274 440Q256 448 244 436Q222 418 195 431Z" fill="${H}"/>
 <ellipse cx="195" cy="421" rx="16" ry="12" fill="#f79a7c"/><ellipse cx="190" cy="417" rx="5" ry="3" fill="#ffd0b8"/>
 <path d="M98 346Q90 262 195 258Q300 262 292 346Q195 306 98 346Z" fill="#ffd23f"/><path d="M228 262Q300 276 292 346Q274 338 252 333Q256 290 228 262Z" fill="#f0a91e"/><path d="M88 344Q195 288 302 344Q310 362 296 364Q195 322 94 364Q80 362 88 344Z" fill="#f0a91e"/></g></svg>`}

// falling petals, leaves or snow, whatever the month brings
function falling(month){const F=SEASON(month),R=rng(44),P={petal:'M0 0Q6 -8 12 0Q8 8 0 0Z',leaf:'M0 0Q6 -8 14 0Q6 6 0 0Z',ginkgo:'M6 12L5 7Q-1 4 0 0Q3 -3 6 -1Q9 -3 12 0Q13 4 7 7Z',snow:'M6 2A3 3 0 1 0 6.100 2Z'}[F.n];
 return`<div class="fall">${Array.from({length:11},()=>`<i style="left:${(R()*104-2).toFixed(0)}%;--d:${(10+R()*9).toFixed(1)}s;--w:-${(R()*18).toFixed(1)}s;--s:${(1+R()*.9).toFixed(2)};--x:${(-70+R()*50).toFixed(0)}px"><svg viewBox="-2 -5 17 19" width="17" height="19"><path d="${P}" fill="${F.a[F.n==='snow'?2:1]}"/></svg></i>`).join('')}</div>`}
