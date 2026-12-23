// The app's own labels. All learning content lives in content/*.json, made by tools/import.mjs.
// who can speak in a story: the name in the content file, then how they look (k), their sign, and their voice pitch
const CAST={Ren:{k:'r',n:'レン',r:'Ren',p:.8},Mika:{k:'m',n:'ミカ',r:'Mika',p:1.35},clerk:{k:'c',n:'店員',r:'clerk',p:1.05},staff:{k:'s',n:'係員',r:'staff',p:.95},receptionist:{k:'p',n:'受付',r:'reception',p:1.2},waiter:{k:'w',n:'店員',r:'waiter',p:.9}};
const ROLE={は:['wa','marks the topic, what you’re talking about'],が:['ga','points at who or what does it'],を:['o','marks the thing you act on'],に:['ni','pins a time, or a destination'],で:['de','marks where an action happens, or with what'],と:['to','means “with” or “and”']};
const LABEL_ROMAJI={誰:'dare',何:'nani',少し:'sukoshi',へ:'e',もう:'mō',どう:'dō',よう:'yō',しょう:'shō'};
const START=new Date(2026,11,15,12);   // the first day of the content
const FILES=['daily-words','daily-questions','stories','news','grammar-drinks','picture-cards','lookup-words'];
const LOAD=Promise.all(FILES.map(f=>fetch(`content/${f}.json`).then(r=>r.ok?r.json():[]).catch(()=>[])));
