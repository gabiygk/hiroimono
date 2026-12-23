#!/usr/bin/env node
// Turns the editable text files in content/ into the JSON the app reads.
//   node tools/import.mjs         everything
//   node tools/import.mjs news    only the news; nothing else is touched
// Nothing is dropped or shortened. Problems are listed in content/IMPORT_REPORT.md.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import '../prototype/kana.js';
const {romaji,fold}=globalThis.Kana;
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), SRC=path.join(ROOT,'content'), OUT=path.join(ROOT,'prototype/content');
const len=s=>[...s].length, split=s=>s.split(' | ').map(x=>x.trim());
const issues=[]; let here='';
const flag=(level,kind,msg)=>issues.push({level,kind,at:here,msg});   // level: error | check

// ---- text file -> blocks of {label, value, rows, line}
function blocks(file){
  const rows=fs.readFileSync(file,'utf8').replace(/^﻿/,'').split(/\r?\n/), out=[]; let cur=null,f=null;
  rows.forEach((raw,i)=>{const s=raw.trim(); if(!s)return;
    const m=/^([A-Z][A-Z ]*?(?: \d+)?):(?:\s+(.*))?$/.exec(s);
    if(m){ if(m[1]==='TYPE'){cur={type:(m[2]||'').trim(),fields:[],line:i+1,file:path.relative(SRC,file)};out.push(cur)}
      if(!cur){here=`${path.relative(SRC,file)}:${i+1}`;flag('error','unplaced line',s);return}
      f={label:m[1],value:(m[2]||'').trim(),rows:[],line:i+1};cur.fields.push(f);return}
    if(!f){here=`${path.relative(SRC,file)}:${i+1}`;flag('error','unplaced line',s);return}
    f.rows.push({text:s,line:i+1})});
  return out}
const get=(b,l,need=true)=>{const a=b.fields.filter(f=>f.label===l);if(!a.length&&need)flag('error','missing field',l);if(a.length>1)flag('error','repeated field',l);return a[0]?.value??''};
const allow=(b,set)=>b.fields.forEach(f=>{if(!set.includes(f.label.replace(/ \d+$/,' #')))flag('error','unknown field',`${f.label} (line ${f.line})`)});
const noRows=(b,ok)=>b.fields.forEach(f=>{if(f.rows.length&&!ok.includes(f.label))f.rows.forEach(r=>flag('error','unplaced line',`line ${r.line}: ${r.text}`))});

// ---- checks on readings
const KANJI=/[㐀-鿿々]/;
function reading(w,k,r){ if(KANJI.test(k))flag('check','kanji in the kana column',`${w} | ${k}`);
  else if(!/[0-9A-Za-z]/.test(k)&&r){const part={は:'wa',へ:'e',を:'o'}[k]; if(part?fold(r)!==part&&fold(r)!==fold(romaji(k)):fold(romaji(k))!==fold(r)){
    const soft=fold(romaji(k).replace(/ha/g,'wa'))===fold(r).replace(/ha/g,'wa'); if(!soft)flag('check','kana and romaji disagree',`${w} | ${k} | ${r}`)}}}
const words=f=>f.rows.map(({text,line})=>{const star=/^\*\s*/.test(text),p=split(text.replace(/^\*\s*/,''));
  if(p.length!==4)flag('error','word line needs 4 parts',`line ${line}: ${text}`);
  const[w,k='',r='',m='']=p; if(!w||!k||!r||!m)flag('error','empty part in word line',`line ${line}: ${text}`);
  if(!star&&/^[はがをにでとのもへ] /.test(w))flag('check','particle merged into a word',`line ${line}: ${w} | ${k}. the particle has no line of its own`);
  reading(w,k,r); return star?{w,k,r,m,s:1}:{w,k,r,m}});
// lay the words back over the sentence; whatever is between them is punctuation
function lay(j,ws){const t=[];let at=0,ok=true;
  for(const w of ws){const i=j.indexOf(w.w,at);if(i<0){flag('error','word not found in sentence',`${w.w} in ${j}`);ok=false;t.push(w);continue}
    const gap=j.slice(at,i);if(gap){if(/[\p{L}\p{N}]/u.test(gap))flag('check','part of the sentence has no word line',`"${gap}" in ${j}`);t.push({p:gap})}t.push(w);at=i+w.w.length}
  const rest=j.slice(at);if(rest){if(/[\p{L}\p{N}]/u.test(rest))flag('check','part of the sentence has no word line',`"${rest}" in ${j}`);t.push({p:rest})}
  if(ok&&t.map(x=>x.w??x.p).join('')!==j)flag('error','sentence does not rebuild',j);return t}
const limit=(what,s,n)=>{if(len(s)>n)flag('check','longer than the guide',`${what}: ${len(s)} characters, guide says ${n}. kept in full: ${s}`)};

// sentences inside stories, news and words share this
const sentence=(fs0)=>{const v=l=>fs0.find(f=>f.label===l);const j=v('SENTENCE')?.value||'',e=v('ENGLISH')?.value||'',w=v('WORDS');
  if(!j)flag('error','missing field','SENTENCE');if(!e)flag('error','missing field','ENGLISH');if(!w?.rows.length)flag('error','missing field','WORDS');
  return{j,e,t:lay(j,w?words(w):[])}};

const READ={
 'daily-words':{type:'daily word',key:x=>x.w,read(b){allow(b,['TYPE','WORD','SHORT MEANING','FULL MEANING','PICTURE','SENTENCE','ENGLISH','WORDS']);noRows(b,['WORDS']);
   const[w,k,r]=split(get(b,'WORD'));reading(w,k||'',r||'');limit('word',w,5);const s=sentence(b.fields);limit('sentence',s.j,25);
   if(!s.j.includes(w)&&!s.t.some(t=>t.k===k))flag('check','sentence does not contain its word',`${w} in ${s.j}`);
   return{w,k,r,m:get(b,'SHORT MEANING'),f:get(b,'FULL MEANING'),pic:get(b,'PICTURE'),...s}}},
 'daily-questions':{type:'daily question',key:x=>x.q,read(b){allow(b,['TYPE','QUESTION','ROMAJI','ENGLISH','HINTS','EXAMPLE ANSWER','EXAMPLE ENGLISH']);noRows(b,['HINTS']);
   const h=(b.fields.find(f=>f.label==='HINTS')?.rows||[]).map(({text,line})=>{const p=split(text);if(p.length!==3)flag('error','hint needs 3 parts',`line ${line}: ${text}`);return p});
   if(h.length!==7)flag('check','hint count',`${h.length} hints, guide says 7`);const q=get(b,'QUESTION');limit('question',q,15);if((q.match(/、/g)||[]).length!==1)flag('check','question needs one 、',q);
   const a=get(b,'EXAMPLE ANSWER');limit('example answer',a,25);return{q,r:get(b,'ROMAJI'),m:get(b,'ENGLISH'),h,a,ae:get(b,'EXAMPLE ENGLISH')}}},
 'stories':{type:'story',key:x=>x.t,read(b){allow(b,['TYPE','TITLE','STOP #','SCENE','LINE','SENTENCE','ENGLISH','WORDS','YOUR TURN','REPLY','HAPPENS']);noRows(b,['WORDS']);
   const[t,e]=split(get(b,'TITLE')),stops=[];let s=null,l=null,rep=null;const base=here,close=()=>{if(l){s.lines.push({who:l.who,...sentence(l.f)});l=null}};
   for(const f of b.fields){here=`${b.file}:${f.line} (${t})`;
     if(/^STOP \d/.test(f.label)){close();const[w,k,r,m]=split(f.value);if(!m)flag('error','stop needs 4 parts',f.value);reading(w,k,r);s={w,k,r,m,scene:'',lines:[]};stops.push(s)}
     else if(['TYPE','TITLE'].includes(f.label));
     else if(!s)flag('error','field before the first stop',f.label);
     else if(f.label==='SCENE')s.scene=f.value;
     else if(f.label==='LINE'){close();l={who:f.value,f:[]}}
     else if(['SENTENCE','ENGLISH','WORDS'].includes(f.label)){if(l)l.f.push(f);else flag('error','field outside a line',f.label)}
     else if(f.label==='YOUR TURN'){close();if(stops.some(x=>x.ask))flag('check','more than one your turn',t);s.ask={q:f.value,o:[]}}
     else if(f.label==='REPLY'){const[ok,j,r]=split(f.value);if(!['works','wrong'].includes(ok)||!r)flag('error','reply format',f.value);rep={ok:ok==='works',j,r,h:''};if(s.ask)s.ask.o.push(rep);else flag('error','reply without your turn',f.value)}
     else if(f.label==='HAPPENS'){if(rep&&!rep.h)rep.h=f.value;else flag('error','happens without a reply',f.value)}}
   close();here=base;if(stops.length!==3)flag('check','stop count',`${stops.length} stops`);
   const ask=stops.filter(x=>x.ask);if(ask.length!==1)flag('check','your turn count',`${ask.length}`);ask.forEach(x=>{if(x.ask.o.length!==3||x.ask.o.filter(o=>o.ok).length!==2||x.ask.o.some(o=>!o.h))flag('check','reply set','expected 2 that work, 1 wrong, each with what happens')});
   stops.forEach(x=>{if(!x.scene)flag('error','missing field','SCENE');x.lines.forEach(y=>limit('story line',y.j,15))});return{t,e,stops}}},
 'news':{type:'news',key:x=>x.hl,read(b){allow(b,['TYPE','DATE','BIG CHARACTER','HEADLINE','HEADLINE ENGLISH','SOURCE','SENTENCE','ENGLISH','WORDS','TRUE OR FALSE','ANSWER','WHY']);noRows(b,['WORDS']);
   const s=[];let cur=null;for(const f of b.fields){if(f.label==='SENTENCE'){cur=[f];s.push(cur)}else if(['ENGLISH','WORDS'].includes(f.label)&&cur)cur.push(f)}
   const[src,url]=split(get(b,'SOURCE'));if(!/^https:\/\/\S+$/.test(url||''))flag('error','source link',url||'none');if(/-$/.test(url||''))flag('check','source link looks cut off',url);
   const ans=get(b,'ANSWER');if(!['true','false'].includes(ans))flag('error','answer must be true or false',ans);const[j,r]=split(get(b,'TRUE OR FALSE'));
   const date=get(b,'DATE');if(!/^\d{4}-\d\d-\d\d$/.test(date))flag('error','date format',date);const hl=get(b,'HEADLINE');limit('headline',hl,10);
   return{date,big:get(b,'BIG CHARACTER'),hl,he:get(b,'HEADLINE ENGLISH'),src,url,lines:s.map(x=>{const y=sentence(x);limit('news sentence',y.j,27);return y}),tf:{j,r,a:ans==='true',why:get(b,'WHY')}}}},
 'grammar-drinks':{type:'grammar drink',key:x=>x.set+x.s+x.m,read(b){allow(b,['TYPE','SET','NEW LABELS','SENTENCE','ROMAJI','ENGLISH','ANSWER','WHY']);noRows(b,[]);
   const nl=get(b,'NEW LABELS',false),labels=nl?nl.split(/[,、]\s*/):['は','が','を','に','で','と'],s=get(b,'SENTENCE'),r=get(b,'ROMAJI'),a=get(b,'ANSWER');
   if(s.split('___').length!==2)flag('error','sentence needs one ___',s);if(r.split('___').length!==2)flag('error','romaji needs one ___',r);
   if(labels.length!==6||new Set(labels).size!==6)flag('error','needs six different drinks',labels.join(' '));if(!labels.includes(a))flag('error','answer is not one of the drinks',`${a} / ${labels.join(' ')}`);
   const set=+get(b,'SET');if(!set)flag('error','set number',get(b,'SET'));limit('drink sentence',s.replace('___',a),14);return{set,...(nl?{labels}:{}),s,r,m:get(b,'ENGLISH'),a,why:get(b,'WHY')}}},
 'picture-cards':{type:'picture card',key:x=>x.w+'|'+x.m,read(b){allow(b,['TYPE','WORD','ENGLISH','PICTURE','ALSO ACCEPT']);noRows(b,[]);const[w,k,r]=split(get(b,'WORD'));if(!r)flag('error','word needs 3 parts',w);reading(w,k,r);
   return{w,k,r,m:get(b,'ENGLISH'),pic:get(b,'PICTURE'),also:get(b,'ALSO ACCEPT',false).split(/[,、]\s*/).filter(Boolean)}}},
 'lookup-words':{type:'lookup words',key:x=>x.w+'|'+x.m,many:1,read(b){const f=b.fields[0];b.fields.slice(1).forEach(x=>flag('error','unknown field',x.label));
   return f.rows.map(({text,line})=>{here=`${b.file}:${line}`;const p=split(text);if(p.length!==4)flag('error','lookup line needs 4 parts',text);const[w,k,r,m]=p;reading(w,k,r||'');return{w,k,r,m}})}}
};

const only=process.argv.slice(2), kinds=only.length?only:Object.keys(READ); kinds.forEach(k=>{if(!READ[k]){console.error(`unknown content type "${k}". use: ${Object.keys(READ).join(', ')}`);process.exit(1)}});
fs.mkdirSync(OUT,{recursive:true}); const counts=[]; let failed=false;
for(const kind of kinds){const R=READ[kind],dir=path.join(SRC,kind),files=fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort(),all=[],per=[];
  for(const f of files){const bs=blocks(path.join(dir,f));let n=0;for(const b of bs){here=`${b.file}:${b.line}`;if(b.type!==R.type){flag('error','wrong TYPE',`"${b.type}", expected "${R.type}"`);continue}
      const x=R.read(b);(R.many?x:[x]).forEach(y=>{all.push(y);n++})}per.push(`${f}: ${n}`)}
  const seen=new Map();all.forEach((x,i)=>{const k=R.key(x);if(seen.has(k)){here=kind;flag('check','appears twice',`${k} (entries ${seen.get(k)+1} and ${i+1}, both kept)${JSON.stringify(all[seen.get(k)])===JSON.stringify(x)?'. the two are word for word identical':''}`)}else seen.set(k,i)});
  if(!all.length){here=kind;flag('error','empty','no entries found, so the old file was left alone');failed=true}
  else fs.writeFileSync(path.join(OUT,kind+'.json'),'[\n'+all.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
  counts.push([kind,all.length,per.join('; ')])}

const err=issues.filter(i=>i.level==='error'),chk=issues.filter(i=>i.level==='check'),group=a=>Object.entries(a.reduce((o,i)=>((o[i.kind]??=[]).push(i),o),{}));
const md=`# Import report\n\nMade by \`node tools/import.mjs${only.length?' '+only.join(' '):''}\`. Every entry below is in the app, including the flagged ones.\n\n| Content | Entries | From |\n| --- | --- | --- |\n${counts.map(c=>`| ${c.join(' | ')} |`).join('\n')}\n\n## Errors: ${err.length}\n\n${group(err).map(([k,a])=>`### ${k} (${a.length})\n\n${a.map(i=>`- \`${i.at}\` ${i.msg}`).join('\n')}`).join('\n\n')||'None.'}\n\n## Worth checking: ${chk.length}\n\n${group(chk).map(([k,a])=>`### ${k} (${a.length})\n\n${a.map(i=>`- \`${i.at}\` ${i.msg}`).join('\n')}`).join('\n\n')||'None.'}\n`;
fs.writeFileSync(path.join(SRC,only.length?`IMPORT_REPORT-${only.join('-')}.md`:'IMPORT_REPORT.md'),md);
console.table(counts.map(([a,b])=>({content:a,entries:b})));console.log(`${err.length} errors, ${chk.length} things to check`);group(issues).forEach(([k,a])=>console.log(`  ${a[0].level}: ${k} x${a.length}`));
process.exitCode=failed||err.length?1:0;
