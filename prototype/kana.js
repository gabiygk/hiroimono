// Shared by the app and the importer: kana to romaji, and forgiving answer matching.
(function(g){
const B={};'あ a い i う u え e お o か ka き ki く ku け ke こ ko さ sa し shi す su せ se そ so た ta ち chi つ tsu て te と to な na に ni ぬ nu ね ne の no は ha ひ hi ふ fu へ he ほ ho ま ma み mi む mu め me も mo や ya ゆ yu よ yo ら ra り ri る ru れ re ろ ro わ wa を o ん n が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo だ da ぢ ji づ zu で de ど do ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po ゔ vu ぁ a ぃ i ぅ u ぇ e ぉ o'.split(' ').forEach((x,i,a)=>{if(i%2===0)B[x]=a[i+1]});
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
// plain romaji without long-vowel marks: おう -> ou, ー repeats the vowel
function romaji(k){k=hira(k);let o='';for(let i=0;i<k.length;i++){const c=k[i],n=k[i+1];
 if(c==='っ'){const r=B[n]||'';o+=r.startsWith('ch')?'t':(r[0]||'');continue}
 if(c==='ー'){o+=(o.match(/[aeiou]$/)||[''])[0];continue}
 let r=B[c];if(!r){o+=c;continue}
 if('ゃゅょ'.includes(n)&&n){const y={ゃ:'a',ゅ:'u',ょ:'o'}[n];r=/^(sh|ch|j)/.test(r)?r.slice(0,-1)+y:r.slice(0,-1)+'y'+y;i++}
 else if('ぁぃぅぇぉ'.includes(n)&&n&&/[iueo]$/.test(r)&&!'あいうえお'.includes(c)){r=(r==='u'?'w':r.slice(0,-1))+B[n];i++}
 if(c==='ん'&&n&&/^[aeiouy]/.test(B[n]||''))r="n'";
 o+=r}return o}
// tōkyō, toukyou, tookyoo, tokyo all fold to the same thing. ii stays, so ojisan and ojiisan stay different.
const MAC={ā:'a',ī:'ii',ū:'u',ē:'e',ō:'o',â:'a',î:'ii',û:'u',ê:'e',ô:'o'};
const fold=s=>s.toLowerCase().normalize('NFC').replace(/[āīūēōâîûêô]/g,c=>MAC[c]).replace(/[\s'’\-.,!?。、！？]/g,'').replace(/m(?=[bp])/g,'n').replace(/ou|oo/g,'o').replace(/uu/g,'u').replace(/aa/g,'a').replace(/ee/g,'e');
const matches=(typed,forms)=>{const t=typed.trim();if(!t)return false;const h=hira(t).replace(/\s/g,''),latin=/^[\x00-ɏ’]+$/.test(t);
 return forms.some(f=>f&&(hira(f).replace(/\s/g,'')===h||(latin&&/^[\x00-ɏ’]+$/.test(f)&&fold(f)===fold(t))))};
g.Kana={romaji,fold,hira,matches};
})(typeof globalThis!=='undefined'?globalThis:window);
