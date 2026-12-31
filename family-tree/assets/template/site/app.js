// Family site. Data: people.json, stories.json, media.json ... (made by build.py). Words between double braces are filled in from language/*.json..
(async()=>{
const $=i=>document.getElementById(i),view=$('view'),NS='http://www.w3.org/2000/svg';
const get=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()});
let P,K,M,F,V,S;
try{[P,K,M,F,V,S]=await Promise.all(['people.json','stories.json','media.json','famous.json','voyages.json','places.json'].map(get));ART.f=S.drawings}
catch(e){view.innerHTML='<h1>{{t:the_family_tree_did}}</h1><p>{{t:reload_the_page_to}}</p>';return}
const by=new Map(P.map(p=>[p.n,p]));for(const p of P)if(p.same)for(const[k,v]of Object.entries(by.get(p.same)))p[k]??=v;
const TALL=LG.numbers;
const up1=s=>s[0].toUpperCase()+s.slice(1),NTALL=up1(TALL[S.start.length]||String(S.start.length)),NHIST=S.start.length===1?{{s:one_story}}:NTALL+' '+{{s:n_stories}};
const main=P.filter(p=>!p.same),anc=main.filter(p=>p.n>1),gen=n=>Math.floor(Math.log2(n)+1e-9),maxG=gen(P.at(-1).n);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const words=['confirmed','probable','book','guess','gap'],BOK=FAM.single_book,vis_=words.filter(w=>w!=='book'||BOK),label={confirmed:{{s:confirmed}},probable:{{s:probable}},book:BOK?.label||{{s:one_book_only}},guess:{{s:guess}},gap:{{s:not_found_yet}}};
const ringName=g=>LG.rings[g]??LG.ring_far.replace('{n}',g-LG.far_from);
const relOf=(n,who)=>OF(who,LG.grandparents[n-4]??LG.kin[gen(n)]?.[n%2]??LG.kin_far[n%2].replace('{n}',gen(n)-LG.far_from));
const relation=(n,short)=>{if(ME.root===1)return n===1?{{s:in_the_middle_of}}:relOf(n,short?'':ME.gen);if(n===1)return ME.kids.length>1?{{s:the_children}}:{{s:the_child}};if(n===ME.root)return{{s:at_the_foot_of}};const h=ME.half(n);return n===h?(h===3?{{s:the_mother}}:{{s:the_father}})+' '+{{s:parent_of}}+' '+ME.barna:relOf(n-(h-1)*2**(gen(n)-1),h===ME.root?(short?'':ME.gen):ME.eier(h))};
const ringAt=g=>ME.root===1?g?ringName(g):ME.first:g>1?ringName(g-1):g?ME.og([ME.eier(2,1),ME.eier(3,1)]):ME.kids.length>1?{{s:the_children}}:{{s:the_child}};
const side=n=>n===1?'me':n.toString(2)[1]==='0'?'sea':'red';
const branch=n=>n<4?'b'+n:'b'+(n>>gen(n)-2),tone=n=>n===1?'me':side(n)+' '+branch(n);
// Dates arrive in one fixed form: 1901-05-10, about 1840, before 1790, after 1790, 1764 or 1765, mentioned 1701
const when=s=>{const y=(s.match(/\d{4}/)||[''])[0];if(!y)return'';return/^before/.test(s)?`{{t:before}}`:/^after/.test(s)?`{{t:or_later}}`:/^about|or \d/.test(s)?`{{t:c}}`:y};
const life=p=>{const nb=/^mentioned/.test(p.b),nd=/^mentioned/.test(p.d),b=nb?DAY(p.b):when(p.b),d=nd?DAY(p.d):when(p.d);
  return nb||nd?[nb?b:b&&`{{t:b}}`,nd?d:d&&`{{t:d}}`].filter(Boolean).join(', '):b&&d?`${b}–${d}`:b?`{{t:b}}`:d?`{{t:d}}`:''};
const weakest=n=>{let w=0;for(;n>1;n>>=1){const p=by.get(n);w=Math.max(w,p?words.indexOf(p.c):4)}return words[w]},via=w=>({gap:{{s:a_gap}},guess:{{s:a_guess}},book:{{s:a_link_found_only}}+(BOK?.name||{{s:one_book}})}[w]||{{s:a_probable_link}});
const link=n=>{const p=by.get(n);return`<a href="#p-${p.same||n}">${E(p.cell)}</a>`};
const first=p=>FIRST(p.name),gapName=n=>{const c=by.get(n>>1);return c?`{{t:of}}`:''};
const told=p=>(p.story||'').replace(/<[^>]+>/g,' ').replace(/\s+([,.;:)])/g,'$1').trim(),storyOf=n=>K.filter(k=>k.p.includes(n));
// the picture at the top of a person page, where another choice than the first one is better
const OVERST=FAM.top_pictures||{};
const pics=n=>M.filter(m=>m.p.includes(n)).sort((a,b)=>b.me-a.me);
const rights=m=>{const c=m.r.match(/^CC BY(-SA)? (\d\.\d)/);return c?`<a href="https://creativecommons.org/licenses/by${c[1]?'-sa':''}/${c[2]}/">${E(c[0])}</a>`:E(m.r)};
const figure=(m,who)=>{const cap=[E(m.t),who?m.p.map(link).join(', '):'',[m.by?{{s:by}}+E(m.by):'',E(m.s),rights(m)].filter(Boolean).join('. ').replace(/\.\. /g,'. '),m.u?`<a href="${E(m.u)}">{{t:see_the_source}}</a>`:''].filter(Boolean).join('<br>');
  return`<figure${m.doc?' class="doc"':''}>${m.f?`<img tabindex="0" role="button" src="media/${E(m.f)}" width="${m.w}" height="${m.h}" loading="lazy" alt="${E(m.t)}" style="width:100%;height:auto;max-width:${Math.max(m.w,220)}px${m.h>m.w?';object-position:50% 6%':''}">`:''}<figcaption>${m.doc?'<b>{{t:document}}</b> ':''}${cap}</figcaption></figure>`};

// A story with its pictures and reference marks in place. Pictures used are noted so they are not shown twice.
const vis=VIS({S,V,FIG:S.figures||{}}),g_=GRAPHS({P,main,anc,by,gen,side,E,relation,ringName,life,weakest,pics,tone,ringAt,S,K});
const weave=(html,used,arts,who)=>(html||'').replace(/<div data-vis="(\w+):([^"]+)" data-cap="([^"]*)"><\/div>/g,(_,t,k,c)=>{arts?.add(k);const x=t==='draw'?ART(k,k):t==='map'?vis.map(k):vis.fig(k,who);return x?`<figure class="vis v-${t}">${x}${c?`<figcaption>${c}</figcaption>`:''}</figure>`:''}).replace(/<div data-photo="([^"]+)"><\/div>/g,(_,f)=>{const m=M.find(m=>m.f&&E(m.o)===f);if(!m)return'';used?.add(m);return figure(m)});

// ---------- Highlights: kept with the page, one entry per person ----------
let H=new Set(),store=null,local=0,note={{s:highlights_could_not_be}};
const starred=n=>H.has(n),stars=()=>{document.querySelectorAll('[data-star]').forEach(b=>{const on=starred(+b.dataset.star);b.setAttribute('aria-pressed',on);b.textContent=on?'★ '+{{s:highlighted}}:'☆ '+{{s:highlight}}});const c=$('hcount');if(c)c.textContent=H.size;if(location.hash==='#stories')mine()};
const star=async n=>{const on=!H.has(n);on?H.add(n):H.delete(n);stars();if(!store)return;try{const d=store.doc('highlights/p'+n);on?await d.set({n}):await d.delete()}catch{store=null;local=1;const s=$('hnote');if(s)s.textContent={{s:your_highlights_last_until}}}};
(async()=>{try{const db=await window.claude?.use?.('db');if(!db)return;db.collection('highlights').onSnapshot(s=>{if(local)return;store=db;H=new Set(s.docs.map(d=>+d.data()?.n).filter(n=>by.has(n)));stars()},()=>{})}catch{}})();
const starBtn=n=>`<button data-star="${n}" aria-pressed="${starred(n)}">${starred(n)?'★ '+{{s:highlighted}}:'☆ '+{{s:highlight}}}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-star]');if(b)star(+b.dataset.star);
  const r=e.target.closest?.('.ref');if(r){const l=$('ref'+r.dataset.r);if(l){l.scrollIntoView({block:'center'});l.classList.add('hit');setTimeout(()=>l.classList.remove('hit'),2500)}}});

// ---------- Who stands in the middle ----------
const one={...by.get(1)},seat=()=>{const p=by.get(1),me=FAM.people.find(q=>q.k===ME.k);Object.assign(p,one,{idx:null},ME.k===FAM.default?{}:ME.root>1?{name:ME.og(ME.kids),cell:ME.kids.length>1?{{s:the_children}}:ME.kids[0],b:'',src:[],story:''}:{name:ME.full,cell:ME.full,b:me?.f||'',bp:me?.fs||'',src:[],story:me?.story?`<p>${E(me.story)}</p>`:''})};seat();
const sit=k=>{ME.set(k);seat();focus=sel=ME.root;depth=Math.min(show(),need(focus));const y=scrollY;go(true);scrollTo(0,y)};
// The question comes the first time the page is opened, and again from the middle of the fan.
const hv=$('hvem');let tips='';
function hvem(){const c=(k,t='',x='')=>`<button data-who="${k}" class="${x}${k===tips?' tips':''}" aria-pressed="${ME.chosen&&k===ME.k}"><i aria-hidden="true">${WHOS[k][0]}</i><span>${WHOS[k]}${t?`<small>${t}</small>`:''}</span></button>`;
  hv.innerHTML=`<svg class="bue" viewBox="0 0 150 80" aria-hidden="true">${['slate','olive','ochre','terra'].map((q,i)=>[24,42,58].map((r,j)=>{const a=i*Math.PI/4+.02,b=a+Math.PI/4-.04,R=r+[15,13,11][j],o=(r,t)=>`${(75-r*Math.cos(t)).toFixed(1)} ${(76-r*Math.sin(t)).toFixed(1)}`;return`<path d="M${o(r,a)}A${r} ${r} 0 0 1 ${o(r,b)}L${o(R,b)}A${R} ${R} 0 0 0 ${o(R,a)}Z" fill="var(--${q})" opacity="${[1,.62,.34][j]}"/>`}).join('')).join('')}<circle cx="75" cy="76" r="0"/><path d="M55 76a20 20 0 0 1 40 0Z" fill="var(--ink)"/></svg><h2 id="hvemt">{{t:who_are_you}}</h2><p>{{t:we_put_you_in}}</p><div class="valg">${FAM.people.map(q=>c(q.k,q.n===2?{{s:father_word}}:q.n===3?{{s:mother_word}}:'',q.n===2?'far':q.n===3?'mor':'')).join('')}</div>`;if(!hv.open)hv.showModal()}
hv.oncancel=e=>{if(!ME.chosen)e.preventDefault()};hv.onclose=()=>{if(!ME.chosen)hvem()};hv.onclick=e=>{if(e.target===hv&&ME.chosen)hv.close()};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-hvem]')){$('mer').close();return hvem()}const b=e.target.closest?.('[data-who]');if(b){choose(b.dataset.who);hv.close();sit(ME.k)}});
// Where Claude shows the first name on the account, that name is marked in the question. The choice is still theirs.
(async()=>{try{const n=(await (await window.claude?.use?.('user'))?.me())?.name||'';tips=n&&FAM.people.find(q=>q.name.split(' ')[0].toLowerCase()===n.split(' ')[0].toLowerCase())?.k||'';hv.querySelector(`[data-who="${tips}"]`)?.classList.add('tips')}catch{}})();
// The rest of the pages, on a phone
const mer=$('mer');$('merk').onclick=()=>{const s=q=>document.querySelector(q)?.innerHTML||'';mer.innerHTML=`<div class="grip"></div><div class="g">${[...document.querySelectorAll('nav a.m')].map(a=>`<a href="${a.hash}">${a.innerHTML}</a>`).join('')}${S.start.length?`<a href="#start"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span>{{t:start_here}}</span></a>`:''}</div><div class="g"><button data-hvem><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0"/></svg><span>${WHOS[ME.k]}</span></button><button id="m1">${s('#mode')}</button></div>`;mer.showModal();$('m1').onclick=()=>{$('mode').click();mer.close()}};
mer.onclick=e=>{if(e.target===mer||e.target.closest('a'))mer.close()};

// ---------- Tree ----------
const el=(t,a={},x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const under=(n,f)=>{const g=gen(n)-gen(f);return g>=0&&Math.floor(n/2**g)===f?g:-1};
const need=f=>Math.max(2,...P.map(p=>under(p.n,f)))+1,show=()=>innerWidth<700?3:5;
let focus=ME.root,depth=Math.min(show(),need(focus)),sel=focus,ro;
const cx=document.createElement('canvas').getContext('2d');
const wide=(s,z,w)=>{cx.font=`${w} ${z}px "Hanken Grotesk",system-ui,sans-serif`;return cx.measureText(s).width};
const wrap=(s,z,w,max)=>{const o=[''];for(const t of s.split(' ')){const i=o.length-1,j=o[i]?o[i]+' '+t:t;if(o[i]&&wide(j,z,w)>max)o.push(t);else o[i]=j}return o.every(l=>wide(l,z,w)<=max)?o:null};
// The longest form of the name that fits a box, with years if there is room.
function fit(p,n,w,ht){
  const nm=p?p.cell:gapName(n),t=nm.split(' '),a=t[0],z1=t.at(-1),short=!p||t.length<2?[nm]:[...new Set([nm,`${a} ${z1}`,`${a[0]}. ${z1}`,a,`${a[0]}. ${z1[0]}.`])];
  const ex=p?[p.maiden&&!nm.includes(p.maiden)?`{{t:n_e}}`:'',life(p)||p.place||p.bp].filter(Boolean):[];
  for(const x of[ex,ex.slice(-1),[]])for(const s of x.length?short.slice(0,3):short)for(const z of p?(short.indexOf(s)>1?[13,12,11]:[16,14,13,12,11]):[13,12,11]){
    const q=wrap(s,z,p?700:400,w);if(!q)continue;const e=x.filter(l=>wide(l,Math.min(13,z),400)<=w);if(e.length<x.length)continue;
    const L=[...q.map(l=>[l,z,p?700:400]),...e.map(l=>[l,Math.min(13,z),400])];if(L.reduce((r,l)=>r+l[1]*1.22,0)<=ht)return L}
  return[]}
// One colour per grandparent, paler for each step outwards. Confirmed is filled, probable is a tint with an outline.
const HUE={light:{4:[63,96,159],5:[86,122,44],6:[194,147,47],7:[180,83,47],0:[255,254,251],k:[27,39,52],w:[255,255,255]},dark:{4:[92,128,200],5:[90,127,50],6:[192,145,48],7:[188,80,48],0:[29,35,41],k:[20,26,32],w:[245,240,228]}};
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>`rgb(${a.map(Math.round)})`,lum=a=>{const[x,y,z]=a.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*x+.7152*y+.0722*z},onc=(a,H)=>{const l=lum(a),c=b=>{const m=lum(b);return(Math.max(l,m)+.05)/(Math.min(l,m)+.05)};return c(H.w)>=4.4||c(H.w)>c(H.k)?rgb(H.w):rgb(H.k)};
const hueOf=(n,H)=>n<4?mixc(H[n*2],H[n*2+1],.5):H[n>>gen(n)-2],fade=g=>[0,0,0,.13,.27,.4,.5,.58,.64][Math.min(g,8)];
const look=(n,c)=>{if(n===1)return{f:'var(--ink)',t:'var(--bg)'};const H=HUE[root.dataset.mode==='dark'?'dark':'light'],h=hueOf(n,H),g=gen(n);if(c==='confirmed'){const f=mixc(h,H[0],fade(g));return{f:rgb(f),t:onc(f,H)}}
  if(c==='probable')return{f:rgb(mixc(h,H[0],.84)),t:'var(--ink)',s:rgb(mixc(h,H[0],.35))};if(c==='guess'||c==='book')return{f:'var(--card)',t:'var(--ink)',s:rgb(mixc(h,H[0],.2)),d:c==='book'?'1.5 3':'6 4'};return{f:'var(--linen)',t:'var(--soft)',o:.6}};
function draw(){
  const svg=$('fan');if(!svg)return;
  const W=Math.max(depth<4?320:depth<5?480:depth<6?640:860,$('wrap').clientWidth),R=W/2-6,r0=Math.max(66,R*.2),wt=g=>g>3?1.6:g>2?1.35:1,sum=Array.from({length:depth},(_,i)=>wt(i+1)).reduce((a,b)=>a+b),X=W/2,Y=R+6;
  svg.setAttribute('width',W);svg.setAttribute('height',R+42);svg.replaceChildren();
  const defs=el('defs'),pt=el('pattern',{id:'hatch',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});
  pt.append(el('rect',{width:7,height:7,style:'fill:var(--bg)'}),el('rect',{width:3,height:7,style:'fill:var(--gap)'}));defs.append(pt);svg.append(defs);
  const at=(r,a)=>`${(X-r*Math.cos(a)).toFixed(1)} ${(Y-r*Math.sin(a)).toFixed(1)}`;
  const cell=(n,shape,lab)=>{const p=by.get(n),g=el('g',{class:'cell'+(n===sel?' on':''),tabindex:p||by.get(n>>1)?0:-1,role:'button','aria-label':p?`${p.name}, ${label[p.c]}`:gapName(n)||{{s:not_found_yet}}}),k=look(n,p?p.c:'gap');
    shape.setAttribute('class','s');shape.style.cssText=`fill:${k.f};stroke:${k.s||'var(--bg)'};stroke-width:${k.s?1.3:0};stroke-dasharray:${k.d||'none'};opacity:${k.o||1}`;
    g.append(shape);lab(g,p,k.t);g.onclick=()=>n===ME.root&&n===focus?hvem():pick(n);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(n===ME.root&&n===focus)return hvem();pick(n);document.querySelector('.on')?.focus()}};svg.append(g)};
  let edge=r0;for(let g=1;g<=depth;g++){const N=2**g,A=Math.PI/N,T=(R-r0)*wt(g)/sum,r1=edge,r2=r1+T;edge=r2;for(let i=0;i<N;i++){
    const n=focus*N+i,a=i*A+1.2/r2,b=(i+1)*A-1.2/r2,I=r1+1.5,O=r2-1.5,m=(a+b)/2;
    cell(n,el('path',{d:`M${at(I,a)}A${I} ${I} 0 0 1 ${at(I,b)}L${at(O,b)}A${O} ${O} 0 0 0 ${at(O,a)}Z`}),(H,p,ink)=>{
      const arc=(b-a)*(r1+T*.45)-6,L1=fit(p,n,arc,T-12),L2=fit(p,n,T-12,(b-a)*(r1+T*.4)-4),len=L=>L.filter(l=>l[2]===700).map(l=>l[0]).join(' ').length;
      const bend=L1.length&&(arc>84||len(L1)>len(L2)||!L2.length),L=bend?L1:L2,tot=L.reduce((q,l)=>q+l[1]*1.22,0);let y=bend?(r1+r2)/2+tot/2:-tot/2;
      L.forEach(([s,z,w],j)=>{const st=`font-size:${z}px;font-weight:${w};fill:${ink}`;
        if(bend){y-=z*1.22;const id=`t${n}_${j}`,r=y+z*.3;defs.append(el('path',{id,d:`M${at(r,a)}A${r} ${r} 0 0 1 ${at(r,b)}`}));const t=el('text',{'text-anchor':'middle',style:st});t.append(el('textPath',{href:'#'+id,startOffset:'50%'},s));H.append(t)}
        else{const d=m*180/Math.PI,[x0,y0]=at((r1+r2)/2,m).split(' ');y+=z*1.22;H.append(el('text',{'text-anchor':'middle',transform:`translate(${x0} ${y0}) rotate(${d>90?d-180:d})`,y:y-z*.3,style:st},s))}})});
    if(g===depth&&P.some(p=>under(p.n,n)>0)){const[x,y]=at(R+2,m).split(' ');svg.append(el('circle',{cx:x,cy:y,r:3.5,style:'fill:var(--ink)'}))}}}
  const c=r0-2;cell(focus,el('path',{d:`M${X-c} ${Y+32}V${Y}A${c} ${c} 0 0 1 ${X+c} ${Y}V${Y+32}Z`}),(H,p,ink)=>{const L=fit(p,focus,c*1.4,c*(focus===ME.root?.62:.95));if(focus===ME.root)L.push([{{s:change_person}},12.5,500]);const tot=L.reduce((q,l)=>q+l[1]*1.22,0);let y=Y+26-Math.max(tot,(tot+c*.8)/2);for(const[s,z,w]of L){y+=z*1.22;H.append(el('text',{x:X,y:y-4,'text-anchor':'middle',style:`font-size:${z}px;font-weight:${w};fill:${ink}${w===500?';opacity:.72;text-decoration:underline;text-underline-offset:3px':''}`},s))}});
  $('gens').textContent=`{{t:generations}}`;$('less').disabled=depth<2;$('more').disabled=depth>7;$('home').hidden=focus===ME.root;document.querySelectorAll('[data-fo]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fo===focus));
}
function info(){const n=sel,p=by.get(n),a=$('info');
  if(!p){a.innerHTML=`<div class="tx"><h2>{{t:gapname_unknown_person}}</h2><p>{{t:not_found_yet_2}}</p></div>`;return}
  const wk=weakest(n),im=pics(p.same||n).find(m=>m.f&&!m.av)||pics(p.same||n).find(m=>m.f),copies=P.filter(q=>(q.same||q.n)===(p.same||p.n)).length,t=told(p),txt=t?t.slice(0,170).replace(/\s\S*$/,'')+'…':'';
  a.innerHTML=`${im?`<div class="im"><img src="media/${E(im.f)}" alt="${E(im.t)}"></div>`:''}<div class="tx"><h2>${E(p.name)}</h2><p class="soft">${E([relation(n),life(p)].filter(Boolean).join(', '))}</p>${txt?`<p>${txt}</p>`:n>3&&(p.hl?.length||p.ev?.length)?`<ul>${[...p.hl,...p.ev.map(e=>e[1])].slice(0,4).map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
  <p class="small soft">{{t:the_link_to_the}}</p>
  <a class="btn" href="#p-${p.same||n}">{{t:read_the_whole_page}}</a>${n!==focus?'<button id="centre">{{t:put_in_the_middle}}</button>':''}</div>`;
  if($('centre'))$('centre').onclick=()=>{focus=n;depth=Math.min(show(),need(n));draw();info()}}
function pick(n){sel=n;draw();info()}
function tree(){
  const faces=main.filter(p=>pics(p.n).some(m=>m.av&&m.f));
  const mitt=n=>ME.root===1||under(n,ME.root)>0,mine=[...new Set(P.filter(p=>p.n>1&&mitt(p.n)).map(p=>p.same||p.n))].map(n=>by.get(n)),gaps=new Set(main.flatMap(p=>[p.n*2,p.n*2+1]).filter(n=>!by.has(n)&&mitt(n))).size,cnt=c=>c==='gap'?gaps:mine.filter(p=>p.c===c).length;
  const mineN=mine.length,eldst=Math.min(9999,...mine.map(p=>+(String(p.b||p.d).match(/\d{4}/)||[9999])[0]));
  view.innerHTML=`<h1>{{t:ancestors}}</h1><p class="lede">{{t:press_a_person_to}}</p>
  <div class="bar"><div class="seg" role="group" aria-label="{{t:which_side}}"><button data-fo="1">{{t:both_sides}}</button><button data-fo="2">${E(FAM.sides.father)}</button><button data-fo="3">${E(FAM.sides.mother)}</button></div><div class="tools"><button id="home">{{t:back_to}}</button><button id="less" aria-label="{{t:one_generation_fewer}}">−</button><span id="gens"></span><button id="more" aria-label="{{t:one_generation_more}}">+</button></div></div>
  <div class="top"><div class="scroll" id="wrap"><svg id="fan" role="group" aria-label="{{t:fan_chart_of_the}}"></svg></div><aside id="info" aria-live="polite"></aside></div>
  <div class="under">${vis_.map(c=>`<span><svg width="30" height="18" aria-hidden="true">${[4,6].map((n,i)=>{const k=look(n,c);return`<rect x="${1+i*14}" y="1" width="13" height="16" style="fill:${k.f};stroke:${k.s||'none'};stroke-width:1.3;stroke-dasharray:${k.d?c==='book'?'1.5 2':'5 3':'none'}"/>`}).join('')}</svg>${label[c]} (${cnt(c)})</span>`).join('')}</div>
  <p class="small soft" style="margin:18px auto 0;text-align:center">{{t:a_dot_at_the}}</p>
  <div class="vei">${S.start.length?`<a href="#start"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><b>{{t:start_here}}</b><span>{{t:to_swipe_through}}</span></a>`:''}<a href="#places"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/></svg><b>{{t:the_map}}</b><span>{{t:the_farms_the_shops}}</span></a><a href="#graphs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg><b>{{t:the_graphs}}</b><span>{{t:who_could_have_met}}</span></a><a href="#remember"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/></svg><b>{{t:do_you_remember}}</b><span>{{t:how_to_add_what}}</span></a></div>
  ${faces.length?`<h2>{{t:faces_from_the_family}}</h2><div class="faces">${faces.map(p=>`<a href="#p-${p.n}"><img src="media/${E(pics(p.n).find(m=>m.av&&m.f).f)}" alt=""><b>${E(p.cell)}</b><small>${E(life(p))}</small></a>`).join('')}</div>`:''}
  ${K.length>2?`<h2>{{t:three_stories_to_begin}}</h2><div class="grid">${K.slice(0,3).map(card).join('')}</div>`:''}<p style="margin-top:20px">${K.length?`<a class="btn" href="#stories">{{t:all_stories}}</a>`:''}<a class="btn alt" href="#graphs">{{t:see_the_family_in}}</a></p>`;
  $('home').onclick=()=>{focus=ME.root;depth=Math.min(show(),need(focus));pick(focus)};view.querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{focus=+b.dataset.fo;depth=Math.min(show(),need(focus));pick(focus)});$('less').onclick=()=>{depth--;draw()};$('more').onclick=()=>{depth++;draw()};
  info();const mid=()=>{const w=$('wrap');if(w){draw();w.scrollLeft=(w.scrollWidth-w.clientWidth)/2}};mid();ro=new ResizeObserver(mid);ro.observe($('wrap'));document.fonts?.ready.then(draw)}

// ---------- Stories ----------
const kind={record:{{s:from_the_sources}},tradition:{{s:local_tradition}},both:{{s:sources_and_local_tradition}}};
const art=k=>{const m=k.p.flatMap(n=>pics(n)).find(m=>m.f&&m.f===k.f)||M.find(m=>k.f&&m.f===k.f);return m?`<img src="media/${E(m.f)}" alt="${E(m.t)}">`:ART(k.a,k.t)};
const body=k=>`<p>${E(k.x)}</p><p class="small soft">${k.k==='family'?'':kind[k.k]+'. '}${E(k.s)}</p><div class="who">${k.p.map(link).join('')}</div>`;
const les=k=>'#read-'+k.id,pic1=k=>`<a class="pic1" href="${les(k)}" tabindex="-1" aria-hidden="true">${art(k)}</a>`,tit=k=>`<a class="tit" href="${les(k)}">${E(k.t)}</a>`,more=k=>`<p class="mer"><a href="${les(k)}" aria-label="{{t:read_the_story}}">{{t:read_the_story_2}}</a></p>`;
function card(k){return`<article class="card">${pic1(k)}<h3>${tit(k)}</h3>${body(k)}${more(k)}</article>`}
// open a story where it is told: on the person's page, at the right paragraph
function read(i,y){const k=K.find(k=>k.id===i);if(!k)return stories();person(k.at[0]);const p=[...view.querySelectorAll('#tale p')].filter(e=>!e.closest('figure'))[k.at[1]];if(!p||y)return;p.classList.add('her');const at=()=>{if(location.hash==='#read-'+i&&p.isConnected)scrollTo(0,p.getBoundingClientRect().top+scrollY-(innerWidth<700?document.querySelector('header')?.offsetHeight||57:0)-(view.querySelector('.jump')?.offsetHeight||0)-(p.previousElementSibling?.tagName==='H3'?64:28))};at();let on=1;const off=()=>on=0;for(const e of['wheel','touchstart','keydown','pointerdown'])addEventListener(e,off,{once:true,passive:true});view.querySelectorAll('img').forEach(m=>m.complete||m.addEventListener('load',()=>on&&at(),{once:true}))}
function mine(){const o=$('mine');if(!o)return;const L=[...H].sort((a,b)=>a-b);o.innerHTML=L.length?`<h2>{{t:people_you_have_highlighted}}</h2><div class="who">${L.map(link).join('')}</div>`:''}
function stories(){const[a,...z]=K;if(!a){view.innerHTML='<h1>{{t:stories}}</h1><p>{{t:the_stories_will_come}}</p>';return}view.innerHTML=`<h1>{{t:stories_worth_telling}}</h1><p>{{t:the_best_finds_so}}</p>
  <p>${S.start.length?`<a class="btn" href="#start">{{t:start_here_2}}</a>`:''}<a class="btn alt" href="#show">{{t:show_on_a_big}}</a><a class="btn alt" href="#show-highlights">{{t:show_the_highlighted_people}}<span id="hcount">${H.size}</span>)</a></p><p class="small soft" id="hnote">{{t:looking_at_this_together}}</p><div id="mine"></div><article class="lead">${pic1(a)}<div><h2>${tit(a)}</h2>${body(a)}${more(a)}</div></article><div class="grid">${z.map(card).join('')}</div>`;mine()}

// ---------- One person ----------
function person(n){
  const p=by.get(n);if(!p)return people();if(p.same)return person(p.same);
  const places=P.filter(q=>(q.same||q.n)===n),ks=storyOf(n),im=pics(n),kids=[...new Set(places.map(q=>q.n>>1).filter(i=>by.has(i)).map(i=>by.get(i).same||i))];
  const kin=(i,r)=>{const q=by.get(i);return q?`<li><a href="#p-${q.same||i}">${g_.dot(q,i)}<span><small>${r}${q.c==='confirmed'||i<n?'':`, ${label[q.c].toLowerCase()}`}</small>${E(q.name)}<small>${E(life(q))}</small></span></a></li>`:`<li><a aria-disabled="true">${g_.dot(0,i)}<span><small>${r}</small>{{t:not_found_yet}}</span></a></li>`};
  const mate=n>1&&n<=P.at(-1).n?by.get(n^1):0,wk=weakest(n),order=main.map(q=>q.n),at=order.indexOf(n);
  // Near the top: mother, father, partner and all the children. People in our line are links, the others are grey and plain.
  const three=ME.kids,all=n===1?[]:n<4?three.map(f=>f===ME.first||ME.root>1?{n:1,f}:{f}):[...(p.kids||[]),...kids.filter(i=>!(p.kids||[]).some(c=>c.n===i)).map(i=>({n:i}))];
  const short=q=>{if(FAM.family_name_first)return first(q);const w=q.name.replace(/\(.*?\)/g,'').trim().split(/\s+/),e=w.findIndex((x,i)=>i&&(i===w.length-1||PATRO.test(x)));return w.slice(0,e<1?1:Math.min(e,2)).join(' ')},ini=t=>/^(stillborn|unnamed|unknown)/i.test(t)?'':t.split(/\s+/).filter((_,i,a)=>!i||i===a.length-1).map(w=>w[0]).join('');
  const node=(lab,q,i,f)=>`<li>${lab?`<small class="lab">${lab}</small>`:''}${q?`<a href="#p-${q.same||q.n}">${g_.dot(q,i)}<b>${E(f||short(q))}</b></a>`:'<span class="ute"><span class="dot">?</span><b>{{t:not_found}}</b></span>'}</li>`;
  const barn=(c,k)=>c.n?node(k?'':`{{t:children}}`,by.get(c.n),c.n,c.f):`<li>${k?'':`<small class="lab">{{t:children_2}}</small>`}<span class="ute"${c.y||c.x?` title="${E([c.f,c.y,c.x].filter(Boolean).join(', '))}"`:''}><span class="dot" aria-hidden="true">${c.i?`<img src="media/${E(c.i)}" alt="">`:E(ini(c.f))}</span><b>${E(n<4?c.f:c.f.split(' ').slice(0,2).join(' '))}</b></span></li>`;
  const row=`<div class="folkrad" role="group" aria-label="{{t:close_family}}"><ul>{{t:node_mother_get}}</ul>${mate?`<ul>${node({{s:partner}},mate,n^1)}</ul>`:''}${all.length?`<ul>${all.map(barn).join('')}</ul>`:''}</div>`,utenom=all.some(c=>!c.n);
  const facts=[[{{s:born}},[DAY(p.b),p.bp].filter(Boolean).join(', ')],[{{s:died}},[DAY(p.d),p.dp].filter(Boolean).join(', ')],[{{s:maiden_name}},p.maiden],[{{s:lived_at}},p.place],[{{s:relationship}},relation(n)],[{{s:how_sure_2}},n===1?'':p.c==='confirmed'?{{s:confirmed_link}}:p.c==='probable'?{{s:probable_link_not_proven}}:p.c==='book'?(BOK?.sentence||{{s:found_only_in_one}}):{{s:a_guess_that_must}}],[{{s:the_line_to}}+ME.down(n),words.indexOf(wk)>words.indexOf(p.c)?`{{t:goes_through}}`:'']].filter(f=>f[1]);
  const used=new Set(),arts=new Set(),tale=weave(p.story,used,arts,n),head=im.find(m=>m.f&&m.av),top=im.find(m=>m.f&&m.o===OVERST[n])||im.find(m=>m.f&&!m.av&&!used.has(m)&&(m.me||!used.size)),rest=im.filter(m=>m.f&&!m.av&&m!==top&&!used.has(m)),away=im.filter(m=>!m.f);
  const drawn=!top&&ks[0]&&!ks[0].f&&ks[0].a&&!arts.has(ks[0].a),secs=[['line',{{s:the_line_to}}+ME.down(n),n>1],['tale',n===1?{{s:about}}:{{s:the_story}},p.story],['pix',{{s:photos}},rest.length||away.length],['refs',{{s:sources}},p.src?.length]].filter(s=>s[2]);
  view.innerHTML=`<p class="sti"><a href="#tree">{{t:family_tree}}</a><a href="#people">{{t:people}}</a><span>${E(p.cell)}</span></p><section class="hero ${tone(n)}${top||drawn?'':' bare'}${head?' ansikt':''}"><div class="txt">${head?`<img class="face" src="media/${E(head.f)}" alt="${E(head.t)}">`:''}<div class="hvem"><p class="rel">${E(relation(n))}</p><h1>${E(p.name)}</h1>${life(p)?`<p class="yrs">${E(life(p))}</p>`:''}</div><p class="acts">${starBtn(n)}<button class="infan">{{t:show_in_the_fan}}</button></p></div>${top?figure(top):drawn?`<figure>${ART(ks[0].a,ks[0].t)}<figcaption>{{t:drawing_for_the_story}}</figcaption></figure>`:`<div class="inmini">${g_.mini(n)}</div>`}${row}</section>
  <dl class="facts">${facts.filter(f=>f[0]!=={{s:relationship}}).map(f=>`<div><dt>${f[0]}</dt><dd>${E(f[1])}</dd></div>`).join('')}</dl>
  ${secs.length>1?`<div class="jump" role="group" aria-label="{{t:on_this_page}}">${secs.map(s=>`<button data-to="${s[0]}">${s[1]}</button>`).join('')}</div>`:''}
  <div class="person"><div>
  ${p.hl?.length||p.ev?.length?`<section>${p.hl?.length?`<ul class="hl">${p.hl.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${p.ev?.length?`<ul class="time">${p.ev.map(([y,x])=>`<li><b>${y}</b><span>${x}</span></li>`).join('')}</ul>`:''}</section>`:''}
  ${n>1?'<section id="line" class="panel"></section>':''}
  ${p.story?`<section id="tale"><h2>{{t:about_this_tree}}</h2><div class="story">${tale}</div>${S.trips.filter(t=>t.p.includes(n)).map(t=>`<p class="first"><a class="btn alt" href="#journey-${t.id}">{{t:follow_the_journey_on}}</a></p>`).join('')}</section>`:''}
  ${V.folk[n]?.ships.length?'<div id="voy"></div>':''}
  ${p.rec?(p.story?`<details><summary>{{t:more_from_the_sources}}</summary>${p.rec}</details>`:`<h2>{{t:from_the_sources}}</h2>${p.rec}`):''}
  <div id="pix">${rest.length?`<h2>{{t:photos}}</h2><div class="grid">${rest.map(m=>figure(m)).join('')}</div>`:''}
  ${away.length?`<h2>{{t:pictures_you_can_see}}</h2><ul>${away.map(m=>`<li><a href="${E(m.u)}">${E(m.t)}</a> <span class="soft small">${E(m.r)}</span></li>`).join('')}</ul>`:''}</div>
  ${p.src?.length?`<section id="refs"><h2>{{t:sources}}</h2><ol class="src">${p.src.map((s,i)=>`<li id="ref${i+1}">${s.u?`<a href="${E(s.u)}">${E(s.t)}</a>`:E(s.t)}</li>`).join('')}</ol></section>`:''}${n<64?'<p class="first"><a class="btn alt" href="#remember">{{t:do_you_remember_something}}</a></p>':''}</div>
  <aside><h2>{{t:close_family}}</h2><ul class="kin">{{t:kin_father_kin}}${all.map(c=>c.n?(n<4?`<li><a href="#p-1">${g_.dot(by.get(1),1)}<span><small>{{t:children_3}}</small>${E(c.f)}</span></a></li>`:kin(c.n,{{s:child}})):`<li><span class="ute"><span class="dot" aria-hidden="true">${c.i?`<img src="media/${E(c.i)}" alt="">`:E(ini(c.f))}</span><span><small>{{t:children_4}}</small>${E(c.f)}<small>${E([c.y,c.x].filter(Boolean).join(', '))}</small></span></span></li>`).join('')}</ul>${utenom?'<p class="small soft">{{t:those_in_grey_are}}</p>':''}${p.kidsmore?'<p class="small soft">{{t:there_may_have_been}}</p>':''}
  ${top||drawn?`<button class="infan plain ${tone(n)}" aria-label="{{t:show_in_the_fan}}">${g_.mini(n)}</button>`:''}
  ${kart.at(n).length?`<h2>{{t:places}}</h2><ul class="kin">${kart.at(n).map(s=>`<li><a href="#place-${s.id}"><span class="dot confirmed ${s.s}">${kart.icon(s.k)}</span><span>${E(s.t)}<small>${kart.yrs(s)}</small></span></a></li>`).join('')}</ul>`:''}
  ${ks.length?`<h2>{{t:stories}}</h2><ul class="kin">${ks.map(k=>`<li><a href="#stories">${E(k.t)}</a></li>`).join('')}</ul>`:''}
  <p class="turn">${at>0?`<a class="btn alt" href="#p-${order[at-1]}">{{t:previous}}</a>`:''}${at<order.length-1?`<a class="btn alt" href="#p-${order[at+1]}">{{t:next}}</a>`:''}</p></aside></div>`;
  if($('line'))g_.lineage($('line'),n);
  document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>$(b.dataset.to).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
  const shipPic=s=>{const w=norm(s.replace(/^[DMS]\/\S+ /,'')),m=M.find(m=>m.f&&m.k==='ship'&&norm(m.t).includes(w));return m?`<img src="media/${E(m.f)}" alt="${E(m.t)}"><small>${E(m.t)}</small>`:''};if($('player'))vis.player($('player'),shipPic,0,V.folk[n]);if($('warplayer'))vis.player($('warplayer'),shipPic,1,V.folk[n]);
  if($('voy'))voyages(n);
  document.querySelectorAll('.infan').forEach(b=>b.onclick=()=>{sel=n;focus=ME.root===1?1:ME.half(n);const up=gen(n)-gen(focus);if(up>show())focus=n>>Math.min(2,up);depth=Math.min(show(),need(focus));location.hash='tree'})}

// ---------- A sailor's ships and harbours, from data/sjofolk/ ----------
function voyages(n){const D=V.folk[n],ships=D.ships,ports=D.ports;
  const PEN=['var(--sea)','var(--red)','#5d9bbf','#8a6a3a','#8b9299'],roles=[...new Set(ships.map(s=>s.r))].map((r,i)=>[r,PEN[Math.min(i,4)]]),col=r=>roles.find(x=>x[0]===r)[1];
  const hit={};for(const s of ships)for(const k of[s.ap,s.bp])if(k)hit[k]=(hit[k]||0)+1;
  const map=(names,lab)=>{const xy=([o,a])=>vis.wor([o,a]),Q=Object.keys(hit).map(k=>xy(ports[k])),X=Q.map(q=>q[0]),Y=Q.map(q=>q[1]),w=Math.max(Math.max(...X)-Math.min(...X),(Math.max(...Y)-Math.min(...Y))*1.7,12)*1.35,h=w/1.7,x0=(Math.max(...X)+Math.min(...X)-w)/2,y0=(Math.max(...Y)+Math.min(...Y)-h)/2,u=w/42,mid=x0+w/2;return`<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="${lab}">${vis.land(w)}${ships.filter(s=>s.ap&&s.bp&&s.ap!==s.bp).map(s=>{const[a,b]=xy(ports[s.ap]),[c,e]=xy(ports[s.bp]),q=Math.hypot(c-a,e-b)*.18;return`<path d="M${a} ${b}Q${(a+c)/2} ${(b+e)/2-q} ${c} ${e}" fill="none" stroke="${col(s.r)}" stroke-width="${u*.16}" opacity=".8"/>`}).join('')}${Object.keys(hit).map(k=>{const[x,y]=xy(ports[k]),o=names.includes(k)?[x>mid?-.6:.6,.35]:0;return`<circle cx="${x}" cy="${y}" r="${u*(.22+.07*Math.sqrt(hit[k]))}" fill="var(--ink)"/>${o?`<text x="${x+o[0]*u}" y="${y+o[1]*u}" font-size="${u}" font-weight="700" text-anchor="${o[0]<0?'end':'start'}" fill="var(--ink)" stroke="var(--seap)" stroke-width="${u*.2}" paint-order="stroke">${k}</text>`:''}`}).join('')}</svg>`};
  const big=Object.keys(hit).sort((a,b)=>hit[b]-hit[a]),nm=big.slice(0,10),ys=ships.flatMap(s=>[s.a,s.b]).filter(Boolean),y0=Math.floor(Math.min(...ys)/5)*5,y1=Math.ceil(Math.max(...ys)/5)*5+1,krig=[[1914.6,1918.87],[1939.67,1945.35]].filter(q=>q[0]<y1&&q[1]>y0),pc=v=>(v-y0)/(y1-y0)*100;
  $('voy').innerHTML=`<h2>{{t:all_the_ports_and}}</h2><p>{{t:the_dots_are_ports}}</p>
  <figure class="sea-map">{{t:map_map_the}}</figure>
  <h3>{{t:engagements_to}}</h3><div class="key" style="margin-bottom:12px">${roles.map(([t,c])=>`<span><i style="width:16px;height:16px;border-radius:3px;background:${c}"></i>${t}</span>`).join('')}</div>
  <div class="ships"><div class="axis"><b></b><span>${Array.from({length:12},(_,i)=>Math.ceil((y0+1)/10)*10+i*10).filter(y=>y<y1-2).map(y=>`<i style="left:${pc(y)}%">${y}</i>`).join('')}</span></div>${ships.filter(s=>s.a||s.b).map(s=>{const a=s.a||s.b,b=s.b||a+.15;return`<div title="{{t:to}}"><b>${E(s.s.replace(/^\S+ /,''))}</b><span>${krig.map(q=>`<i class="war" style="left:${pc(q[0])}%;width:${pc(q[1])-pc(q[0])}%"></i>`).join('')}<i style="left:${pc(a)}%;width:${Math.max(.9,pc(b)-pc(a))}%;background:${col(s.r)}"></i></span></div>`}).join('')}</div><p class="small soft">{{t:krig_length_the}}</p>`}

// ---------- Start here: ten stories to swipe through ----------
function start(){const L=S.start;if(!L.length)return stories();view.innerHTML=`<h1 class="tight">{{t:start_here}}</h1><p class="lede">{{t:the_closest_generations_first}}</p><div class="deck" id="deck" tabindex="0" aria-label="${NHIST}">${L.map((x,i)=>`<article class="slide ${tone(x.p)}" aria-label="{{t:of_2}}"><a class="pic1${x.fit?' fit':''}" href="${x.go[0][0]}" tabindex="-1" aria-hidden="true"><img src="${E(x.f)}" alt="${E(x.alt)}" ${i>1?'loading="lazy"':''}></a><div><small>{{t:of_3}}</small><h2><a class="tit" href="${x.go[0][0]}">${E(x.t)}</a></h2><p>${E(x.x)}</p><div class="go">${x.go.map(([u,t],j)=>`<a class="btn${j?' alt':''}" href="${u}">${E(t)}</a>`).join('')}</div></div></article>`).join('')}</div><div class="dots"><button id="dp" aria-label="{{t:previous_2}}">←</button><span>${L.map((_,i)=>`<i data-i="${i}"></i>`).join('')}</span><button id="dn" aria-label="{{t:next_2}}">→</button></div>`;
  const d=$('deck'),cards=[...d.children],soft=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';let i=0;const to=j=>d.scrollTo({left:cards[Math.max(0,Math.min(j,L.length-1))].offsetLeft-d.offsetLeft-(d.clientWidth-cards[0].clientWidth)/2,behavior:soft});
  const mark=()=>{if(!d.isConnected)return;const c=d.scrollLeft+d.clientWidth/2;i=cards.reduce((b,x,j)=>Math.abs(x.offsetLeft-d.offsetLeft+x.clientWidth/2-c)<Math.abs(cards[b].offsetLeft-d.offsetLeft+cards[b].clientWidth/2-c)?j:b,0);view.querySelectorAll('.dots i').forEach((e,j)=>e.classList.toggle('on',j===i));$('dp').disabled=!i;$('dn').disabled=i===L.length-1;startAt=i};
  d.onscroll=mark;$('dp').onclick=()=>to(i-1);$('dn').onclick=()=>to(i+1);d.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();to(i+1)}if(e.key==='ArrowLeft'){e.preventDefault();to(i-1)}};if(startAt){const s=startAt;d.scrollLeft=cards[s].offsetLeft-d.offsetLeft-(d.clientWidth-cards[0].clientWidth)/2}mark()}
let startAt=0;

// ---------- How sure is the tree ----------
function sure(){
  const up=(n,f)=>{while(n>f)n>>=1;return n===f},link1=n=>{let w=0;for(let i=n;i>1;i>>=1)if(by.get(i)&&by.get(i).c!=='confirmed')w=i;return w};
  const rows=[8,9,10,11,12,13,14,15].filter(n=>by.has(n)).map(f=>{const B=P.filter(p=>p.n>=f&&up(p.n,f)),best=new Map;for(const p of B){const k=p.same||p.n,l=words.indexOf(weakest(p.n));best.set(k,Math.min(best.get(k)??9,l))}const v=[...best.values()],yr=[...best].filter(([,l])=>!l).map(([k])=>+(String(by.get(k).b).match(/\d{4}/)||[9999])[0]);return{f,a:v.filter(l=>l===0).length,b:v.filter(l=>l===1).length,c:v.filter(l=>l>1).length,y:Math.min(...yr)}}),mx=Math.max(...rows.map(r=>r.a+r.b+r.c));
  const all=new Map;for(const p of P)if(p.n>1){const k=p.same||p.n,l=words.indexOf(weakest(p.n));all.set(k,Math.min(all.get(k)??9,l))}const tot=[0,1,2].map(i=>[...all.values()].filter(l=>i===2?l>1:l===i).length);
  const weak=new Map;for(const p of P)if(p.n>1){const w=link1(p.n);if(w){const s=weak.get(w)||weak.set(w,new Set).get(w);s.add(p.same||p.n)}}const list=[...weak].map(([n,s])=>({n,k:s.size-1})).sort((a,b)=>gen(a.n)-gen(b.n)||b.k-a.k||a.n-b.n);
  const row=({n,k})=>{const p=by.get(n),c=by.get(n>>1);return`<li><a href="#p-${p.same||n}">${g_.dot(p,n)}<span><b>${E(p.name)}</b><small>{{t:of_4}}</small></span></a></li>`};
  view.innerHTML=`<h1>{{t:how_sure_is_the}}</h1><p class="lede">{{t:a_family_line_is}}</p>
  <div class="tri"><div class="ok"><b>${tot[0]}</b>{{t:with_only_confirmed_links}}</div><div class="so"><b>${tot[1]}</b>{{t:with_at_least_one}}</div><div class="nei"><b>${tot[2]}</b>{{t:with_a_guess_on}}</div></div>
  <section class="panel"><h2>{{t:and_the_lines_behind}}</h2><p>{{t:a_dark_bar_is}}</p>${rows.map(r=>`<div class="sik ${tone(r.f)}"><a href="#p-${r.f}"><b>${E(by.get(r.f).cell)}</b><small>{{t:sure_back_someone}}</small></a><span>${r.a?`<i class="a" style="flex:${r.a}">${r.a}</i>`:''}${r.b?`<i class="b" style="flex:${r.b}">${r.b}</i>`:''}${r.c?`<i class="c" style="flex:${r.c}">${r.c}</i>`:''}<i class="rest" style="flex:${mx-r.a-r.b-r.c}"></i></span></div>`).join('')}</section>
  <h2>{{t:the_weak_links_closest}}</h2><p>{{t:if_we_find_a}}</p><ul class="ppl">${list.slice(0,12).map(row).join('')}</ul>${list.length>12?`<details><summary>{{t:all_weak_links}}</summary><ul class="ppl">${list.slice(12).map(row).join('')}</ul></details>`:''}
  <h2>{{t:what_the_words_mean}}</h2><ul><li><b>{{t:confirmed_2}}</b> {{t:a_source_we_have}}</li><li><b>{{t:probable_2}}</b> {{t:name_place_and_age}}</li>${BOK?`<li><b>${E(BOK.label)}:</b> {{t:the_link_is_in}}</li>`:''}<li><b>{{t:guess_2}}</b> {{t:a_possibility_that_must}}</li></ul>${BOK?.about?`<section class="panel"><h2>{{t:about_2}}</h2><p>${E(BOK.about)}</p><p>{{t:people_are_known_to}}</p></section>`:''}<p class="soft">{{t:books_and_old_sources}}</p>`}

// ---------- Show on a big screen ----------
let at=0,deck='';
function slides(which){
  const list=which==='highlights'?[...H].sort((a,b)=>a-b).map(n=>({n})):K.map(k=>({k}));if(deck!==which){deck=which;at=0}at=Math.max(0,Math.min(at,list.length-1));
  if(!list.length){view.innerHTML='<h1>{{t:nobody_is_highlighted_yet}}</h1><p>{{t:open_a_person_s}}</p><p><a class="btn" href="#people">{{t:choose_people}}</a></p>';return}
  const{k,n}=list[at],p=n&&by.get(n);let pic,title,text,sub,go;
  if(k){pic=art(k);title=E(k.t);text=`<p>${E(k.x)}</p>`;sub=kind[k.k];go=k.p.map(link).join('')}
  else{const m=pics(n).find(m=>m.f),s=storyOf(n)[0],par=(p.story||'').match(/<p>.*?<\/p>/gs)||[];pic=m?`<img src="media/${E(m.f)}" alt="${E(m.t)}"><p class="small soft">${E(m.t)}</p>`:s&&!s.f&&s.a?ART(s.a,s.t):'';title=E(p.name);sub=E([relation(n),life(p)].filter(Boolean).join(', '));text=par.length?par.slice(0,2).join('').replace(/<button.*?<\/button>/g,''):`<ul>${[...(p.hl||[]),...(p.ev||[]).map(e=>e.join(': '))].slice(0,5).map(x=>`<li>${x}</li>`).join('')}</ul>`;go=`<a href="#p-${n}">{{t:read_the_whole_story}}</a>`}
  view.innerHTML=`<section class="show${pic?'':' solo'}">${pic?`<div class="pic">${pic}</div>`:''}<div><p class="soft">${sub}</p><h1>${title}</h1><div class="say">${text}</div><div class="who">${go}</div></div></section><div class="step"><button id="prev" ${at?'':'disabled'}>{{t:previous_2}}</button><span>{{t:of_5}}</span><button id="next" ${at<list.length-1?'':'disabled'}>{{t:next_2}}</button><button id="full">{{t:full_screen}}</button><a href="#stories">{{t:close}}</a></div>`;
  $('prev').onclick=()=>{at--;slides(which)};$('next').onclick=()=>{at++;slides(which)};$('full').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{$('full').textContent={{s:full_screen_is_not}}})}}
addEventListener('keydown',e=>{if(!location.hash.startsWith('#show')||/INPUT|SELECT/.test(e.target.tagName))return;const b=e.key==='ArrowRight'?$('next'):e.key==='ArrowLeft'?$('prev'):0;if(b&&!b.disabled)b.click()});

// ---------- People ----------
let q={s:'',side:'',only:''};
function people(){
  view.innerHTML=`<h1>{{t:everyone_we_have_found}}</h1><p>{{t:people_including}}</p><div class="find"><input id="q" type="search" placeholder="{{t:name_place_or_word}}" aria-label="{{t:search_for_people}}" value="${E(q.s)}"><select id="side" aria-label="{{t:side_of_the_family}}"><option value="">{{t:both_sides}}</option><option value="sea">${E(FAM.sides.father)}</option><option value="red">${E(FAM.sides.mother)}</option></select><select id="only" aria-label="{{t:filter}}"><option value="">{{t:all}}</option><option value="story">{{t:with_a_story}}</option><option value="pic">{{t:with_pictures}}</option><option value="star">{{t:highlighted}}</option><option value="weak">{{t:not_confirmed}}</option></select></div><div id="out"></div>`;
  const run=()=>{q={s:$('q').value,side:$('side').value,only:$('only').value};const w=norm(q.s).split(/\s+/).filter(Boolean);
    const f=main.filter(p=>(!q.side||side(p.n)===q.side)&&(!q.only||(q.only==='star'?starred(p.n):q.only==='story'?p.story:q.only==='pic'?pics(p.n).length||p.pic?.length:p.c!=='confirmed'))&&w.every(x=>idx(p).includes(x)));
    let h=`<p class="soft">${f.length} ${f.length===1?{{s:n_person}}:{{s:n_people}}}</p>`;for(let g=0;g<=maxG;g++){const r=f.filter(p=>gen(p.n)===g);if(r.length)h+=`<h3>${ringAt(g)}</h3><ul class="ppl">${r.map(p=>`<li><a href="#p-${p.n}">${g_.dot(p,p.n)}<span><b>${E(p.name)}</b><small>${E([life(p),p.bp||p.dp||p.place].filter(Boolean).join(', '))}</small></span>${p.story?'<em>{{t:story}}</em>':''}</a></li>`).join('')}</ul>`}
    $('out').innerHTML=h};
  $('side').value=q.side;$('only').value=q.only;$('q').oninput=$('side').onchange=$('only').onchange=run;run()}

// ---------- Places ----------
const PL=FAM.other_places||[];
const kart=KART({S,P,main,by,E,link,life,g_,pics,M,weave,figure,view,PL,tone});

// ---------- Photos ----------
let pf={k:'',side:'',s:''};
function photos(){
  const have=M.filter(m=>m.f&&!m.av),away=M.filter(m=>!m.f),book=main.filter(p=>p.pic?.length&&!M.some(m=>!m.f&&m.p.includes(p.n))),KD=[['',{{s:all}}],['folk',{{s:people_2}}],['sted',{{s:places}}],['skip',{{s:ships}}],['dok',{{s:documents}}]],SD=[['',{{s:both_sides}}],['sea',FAM.sides.father],['red',FAM.sides.mother]];
  const era=m=>!m.y?9999:m.y<1850?Math.floor(m.y/100)*100+.5:Math.floor(m.y/10)*10,eraT=e=>e===9999?{{s:no_year}}:e%1?`{{t:s}}`:`{{t:s_2}}`;
  const text=m=>m.idx??=norm([m.t,m.by,m.y||'',...m.p.map(n=>by.get(n)?.name||'')].join(' ')),ok=(m,skip)=>(skip==='k'||!pf.k||m.k===pf.k)&&(!pf.side||m.p.some(n=>side(n)===pf.side))&&norm(pf.s).split(/\s+/).every(w=>!w||text(m).includes(w));
  view.innerHTML=`<h1>{{t:photos}}</h1><p class="lede">{{t:pictures_sorted_by_decade}}</p>
  <div class="filt"><div class="rad" role="group" aria-label="{{t:choose_pictures}}">${KD.map(([k,t])=>`<button class="kd" data-pk="${k}"></button>`).join('')}<i></i><select id="pside" aria-label="{{t:side_of_the_family}}">${SD.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select><input id="ps" type="search" placeholder="{{t:name_place_or_year}}" aria-label="{{t:search_the_pictures}}" value="${E(pf.s)}"></div><div class="rad tid1" id="ptid" role="group" aria-label="{{t:jump_to_a_decade}}"></div></div>
  <div class="valgt" id="pv" aria-live="polite"></div><div id="pl"></div>
  ${away.length?`<h2>{{t:pictures_you_can_see}}</h2><p>{{t:these_cannot_be_shown}}</p><ul>${away.map(m=>`<li>${m.p.map(link).join(', ')}${m.p.length?': ':''}${m.u?`<a href="${E(m.u)}">${E(m.t)}</a>`:E(m.t)}${m.s?`. ${E(m.s)}`:''}</li>`).join('')}</ul>`:''}
  ${book.length?`<h2>{{t:mentioned_in_the_books}}</h2><p>{{t:according_to_the_research}}</p><ul>${book.map(p=>`<li>${link(p.n)}: ${p.pic.join('. ')}</li>`).join('')}</ul>`:''}`;
  $('pside').value=pf.side;
  const run=()=>{const L=have.filter(m=>ok(m)).sort((a,b)=>era(a)-era(b)||a.y-b.y),G_=new Map;for(const m of L){const e=era(m);(G_.get(e)||G_.set(e,[]).get(e)).push(m)}
    view.querySelectorAll('[data-pk]').forEach((b,i)=>{const n=have.filter(m=>ok(m,'k')&&(!KD[i][0]||m.k===KD[i][0])).length;b.textContent=`${KD[i][1]} (${n})`;b.setAttribute('aria-pressed',KD[i][0]===pf.k)});view.querySelectorAll('.filt .kd').forEach(b=>b.closest('.rad').classList.add('chips1'));
    const on=[pf.k&&['k',KD.find(x=>x[0]===pf.k)[1]],pf.side&&['side',SD.find(x=>x[0]===pf.side)[1]],pf.s.trim()&&['s',`«${pf.s.trim()}»`]].filter(Boolean);
    $('pv').innerHTML=on.length?`<span>{{t:of_pictures}}</span>${on.map(([k,t])=>`<button data-av="${k}" aria-label="{{t:remove_the_choice}}">${E(t)} ×</button>`).join('')}${on.length>1?'<button data-av="">{{t:reset}}</button>':''}`:'';
    $('pv').querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{for(const k of b.dataset.av?[b.dataset.av]:['k','side','s'])pf[k]='';$('pside').value=pf.side;$('ps').value=pf.s;run()});
    $('ptid').innerHTML=[...G_.keys()].map(e=>`<button data-til="${e}">{{t:erat}}</button>`).join('');
    $('pl').innerHTML=L.length?[...G_].map(([e,a])=>`<section class="tiar" id="t${String(e).replace('.','_')}" data-e="${e}"><h2>${eraT(e)}<small>${a.length} ${a.length===1?{{s:n_picture}}:{{s:n_pictures}}}</small></h2><div class="mur">${a.map(m=>figure(m,1).replace('<figure',`<figure style="--r:${Math.max(.62,Math.min(2.1,m.w/m.h)).toFixed(3)}"`)).join('')}</div></section>`).join(''):`<p class="big">{{t:no_pictures_match_remove}}</p>`;
    view.querySelectorAll('[data-til]').forEach(b=>b.onclick=()=>{const s=$('t'+b.dataset.til.replace('.','_')),f=view.querySelector('.filt');scrollTo({top:s.getBoundingClientRect().top+scrollY-f.offsetHeight-(innerWidth<700?57:0)-10,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});seen()};
  // the decade you are looking at is marked in the row
  const seen=()=>{const S_=[...view.querySelectorAll('.tiar')];if(!S_.length)return;const y=innerWidth<700?200:150,s=S_.findLast(s=>s.getBoundingClientRect().top<y)||S_[0];view.querySelectorAll('[data-til]').forEach(b=>{const on=b.dataset.til===s.dataset.e;if(on===b.hasAttribute('aria-current'))return;if(on){b.setAttribute('aria-current','true');const r=$('ptid');r.scrollLeft=b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2}else b.removeAttribute('aria-current')})};
  const sc=()=>{if(!$('ptid')){removeEventListener('scroll',sc);return}seen()};addEventListener('scroll',sc,{passive:true});
  view.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{pf.k=b.dataset.pk;run()});$('pside').onchange=()=>{pf.side=$('pside').value;run()};$('ps').oninput=()=>{pf.s=$('ps').value;run()};run()}

// ---------- Famous relatives ----------
// How the viewer and a known relative meet: up our line, over the shared ancestor and down theirs.
const kin=f=>{const mine=f.b.includes(ME.root),who=mine?ME.root:f.b.at(-2),our=f.b.slice(0,f.b.indexOf(who)+1),u=our.length,d=f.a?f.a.length:0,k=Math.min(u,d),off=Math.abs(u-d),
    eier=mine?ME.gen:ME.eier(who),up=s=>s[0].toUpperCase()+s.slice(1),
    rel=f.r?f.r.replace(/\{(\d+)\}/g,(_,n)=>relation(+n)):!d?relation(f.top[0]):k===1?`{{t:of_6}}`:`${OF(eier,LG.cousins[k]||LG.cousin_far.replace('{n}',k-1))}${off?', '+(LG.removed[off]||LG.removed_far.replace('{n}',TALL[off]||off)):''}`;
  return{f,mine,who,our,u,d,rel:up(rel),far:u+d,unsure:f.c!=='confirmed'}};
const myk=t=>E(t).replace(/(\wsd|\ws)(atter|dtr|datter)/g,(_,a,b)=>a.endsWith('sd')?a.slice(0,-1)+'&shy;d'+b:a+'&shy;'+b);
const face2=f=>`<span class="dot fam-dot" aria-hidden="true">${f.f?`<img src="${E(f.f)}" alt="" loading="lazy">`:E(f.n.split(' ').map(w=>w[0]).filter((_,i,a)=>!i||i===a.length-1).join(''))}</span>`;
function famous(){
  const A=F.map(kin).sort((a,b)=>a.far-b.far||a.u-b.u),max=Math.max(...A.map(x=>x.u)),lo=Math.min(0,...A.map(x=>x.u-x.d)),pos=i=>(i-lo)/(max-lo)*100,nam=x=>x.f.top?ME.og(x.f.top.map(link)):E(x.f.t[0]);
  const pin=x=>{const tn=tone(x.our[0]),e=x.u-x.d,dots=(a,b,c)=>Array.from({length:Math.max(0,b-a-1)},(_,i)=>`<i class="hp" style="left:${pos(a+i+1)}%;top:${c}"></i>`).join('');
    return`<div class="pin2 ${tn}${x.d?'':' rett'}${x.unsure?' usikker':''}${weakest(x.our[0])==='confirmed'?'':' usikker2'}" role="img" aria-label="{{t:e_generations_up}}"><div><u style="left:${pos(0)}%;width:${pos(x.u)-pos(0)}%"></u>${dots(0,x.u,'var(--a)')}${x.d?`<s style="left:${pos(e)}%;width:${pos(x.u)-pos(e)}%"></s><em style="left:${pos(x.u)}%"></em>${dots(e,x.u,'var(--b)')}`:''}<span class="hd" style="left:${pos(0)}%;top:var(--a)">${g_.dot(by.get(x.who),x.who)}</span><span class="hd" style="left:${pos(e)}%;top:var(--${x.d?'b':'a'})">${face2(x.f)}</span></div></div>`};
  const bro=x=>{const L=Math.max(x.u,x.d),r=[];for(let i=0;i<L;i++){const n=x.our[i],a=x.f.a?.[i],[nm,...yr]=(a||'').split(', '),last=i===x.d-1;
      r.push(n?`<a class="l ${tone(n)}${i===x.u-1?' ende':''}" href="#p-${by.get(n).same||n}">${g_.dot(by.get(n),n)}<span><b>${myk(by.get(n).cell)}</b><small>${E(life(by.get(n)))}</small></span></a>`:'<span></span>');
      if(x.d)r.push(a?`<div class="r${last?' ende':''}">${last?face2(x.f):`<span class="dot liten" aria-hidden="true"></span>`}<span><b>${myk(last?x.f.n:nm)}</b><small>${E(last?x.f.y:yr.join(', '))}</small></span></div>`:'<span></span>')}
    return`<div class="bro${x.d?'':' en'}"><p class="topp"><small>{{t:the_ancestors_the}}</small><b>${nam(x)}</b></p>${x.d?`<p class="kol">{{t:mine_your_line}}</p><p class="kol">${E(OF(FIRST(x.f.n),{{s:line_word}}))}</p>`:''}${r.join('')}</div>`};
  if(!A.length){view.innerHTML='<h1>{{t:known_relatives}}</h1><p class="lede">{{t:we_have_not_found}}</p>';return}
  view.innerHTML=`<h1>{{t:known_relatives}}</h1><p class="lede">{{t:follow_the_line_from}}</p>
  <div class="hpkey"><span><i class="hp"></i> {{t:one_generation}}</span><span><i class="kapp"></i> {{t:the_lines_meet_here}}</span><span><i class="strek"></i> {{t:probable_not_confirmed}}</span></div>
  <div class="kjente">${A.map((x,i)=>`<article class="kj"><div class="kh">${face2(x.f)}<div><h2>${E(x.f.n)}</h2><p class="soft">${E(x.f.y)}</p></div></div><p class="kf">${E(x.f.k)}</p>${pin(x)}<p class="rl"><b>${E(x.rel)}</b></p><p class="soft small">{{t:meet_nam_tall}}</p>
  <details${i?'':' open'}><summary>{{t:the_story_and_the}}</summary><p>${E(x.f.x)}</p>${bro(x)}${x.f.fk?`<p class="small soft">{{t:portrait}}</p>`:''}<p class="small">{{t:sources_2}} ${x.f.s.map(([t,u])=>`<a href="${E(u)}">${E(t)}</a>`).join(', ')}</p></details></article>`).join('')}</div>
  <p class="small soft">{{t:five_times_removed_means}}</p>`}

// ---------- Do you remember something: how to leave a comment ----------
function remember(){const mock=`<svg viewBox="0 0 560 300" role="img" aria-label="{{t:drawing_the_comment_button}}"><rect x="1" y="1" width="558" height="298" rx="18" fill="var(--bg)" stroke="var(--soft)" stroke-opacity=".45"/><path d="M1 56h558" stroke="var(--soft)" stroke-opacity=".45"/><text x="22" y="36" font-size="17" fill="var(--soft)">${E(OF(ME.gen,{{s:tree_word}}))}</text><rect x="404" y="12" width="134" height="34" rx="17" fill="var(--ink)"/><text x="471" y="35" font-size="17" text-anchor="middle" fill="var(--bg)">{{t:comment}}</text><circle cx="388" cy="29" r="14" fill="#efb93f"/><text x="388" y="35" font-size="17" font-weight="700" text-anchor="middle" fill="#171b20">1</text><g fill="var(--soft)" opacity=".35"><rect x="52" y="84" width="190" height="16" rx="8"/><rect x="52" y="122" width="210" height="9" rx="4"/><rect x="52" y="142" width="196" height="9" rx="4"/><rect x="52" y="162" width="206" height="9" rx="4"/><rect x="52" y="206" width="200" height="9" rx="4"/><rect x="52" y="226" width="150" height="9" rx="4"/></g><rect x="42" y="112" width="232" height="70" rx="10" fill="none" stroke="#efb93f" stroke-width="3"/><circle cx="42" cy="112" r="14" fill="#efb93f"/><text x="42" y="118" font-size="17" font-weight="700" text-anchor="middle" fill="#171b20">2</text><rect x="304" y="102" width="234" height="128" rx="14" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><circle cx="304" cy="102" r="14" fill="#efb93f"/><text x="304" y="108" font-size="17" font-weight="700" text-anchor="middle" fill="#171b20">3</text><g font-size="16" fill="var(--ink)"><text x="326" y="138">{{t:i_remember_that_garden}}</text><text x="326" y="160">{{t:we_played_there_every}}</text><text x="326" y="182">{{t:summer}}</text></g><circle cx="514" cy="206" r="14" fill="var(--sea)"/><path d="M514 213v-14m-6 6 6-6 6 6" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  view.innerHTML=`<h1>{{t:do_you_remember}}</h1><p class="lede">{{t:a_story_a_name}}</p>
  <div class="husk"><ol><li><b>{{t:press_comment}}</b> {{t:at_the_top_above}}</li><li><b>{{t:press_what_you_want}}</b>{{t:for_example_a_paragraph}}</li><li><b>{{t:write_and_send}}</b> {{t:say_who_it_is}}</li></ol><figure>${mock}<figcaption>{{t:drawing_the_button_may}}</figcaption></figure></div>
  <div class="husk to"><section class="panel"><h2>{{t:everyone_invited_can_read}}</h2><p>{{t:what_you_write_in}}</p></section><section class="panel"><h2>{{t:private_send_it_to}}</h2><p>{{t:send_private_things_and}}</p></section></div>
  ${FAM.questions?.length?`<h2>{{t:what_we_wonder_about}}</h2><ul class="lurer">${FAM.questions.map(q=>`<li>${link(q.n)}: ${E(q.x)}</li>`).join('')}</ul>`:''}
  <p class="small soft">{{t:can_t_find_the}}</p>
  <p class="first">${S.start.length?`<a class="btn" href="#start">{{t:start_here_2}}</a>`:''}<a class="btn alt" href="#tree">{{t:to_the_family_tree}}</a></p>`}

// ---------- Search from anywhere ----------
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae');
const idx=p=>p.idx??=norm([p.name,p.maiden,p.bp,p.dp,p.place,p.b,p.d,...(p.hl||[]),...(p.ev||[]).map(e=>e[1]),told(p)].join(' '));
const fd=$('finder'),fq=$('fq');
const seek=()=>{const w=norm(fq.value).split(/\s+/).filter(Boolean),hit=w.length?main.filter(p=>w.every(x=>idx(p).includes(x))).sort((a,b)=>w.every(x=>norm(b.name).includes(x))-w.every(x=>norm(a.name).includes(x))||a.n-b.n):main.filter(p=>p.story).slice(1,7);
  const st=w.length?kart.spots.filter(s=>w.every(x=>norm(s.t+' '+s.x+' '+kart.kind(s)).includes(x))).slice(0,3):[];$('fr').innerHTML=`${st.map(s=>`<li><a href="#place-${s.id}"><span class="dot confirmed ${s.s}">${kart.icon(s.k)}</span><span><b>${E(s.t)}</b><small>${kart.kind(s)}${kart.yrs(s)?', '+kart.yrs(s):''}</small></span></a></li>`).join('')}${hit.slice(0,8).map(p=>`<li><a href="#p-${p.n}">${g_.dot(p,p.n)}<span><b>${E(p.name)}</b><small>${E([relation(p.n),life(p)].filter(Boolean).join(', '))}</small></span></a></li>`).join('')}${hit.length>8?`<li><a href="#people" data-find="${E(fq.value)}"><span><b>{{t:see_all}}</b></span></a></li>`:''}${hit.length||st.length?'':'<li class="none">{{t:nothing_found_try_a}}</li>'}`};
$('find').onclick=()=>{fq.value='';seek();fd.showModal();fq.focus()};fq.oninput=seek;
fd.querySelector('form').onsubmit=()=>{};fq.onkeydown=e=>{const A=[...$('fr').querySelectorAll('a')];if(e.key==='Enter'){e.preventDefault();if(fq.value)A[0]?.click()}if(e.key==='ArrowDown'){e.preventDefault();A[0]?.focus()}};
$('fr').onkeydown=e=>{const A=[...$('fr').querySelectorAll('a')],i=A.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();A[Math.min(i+1,A.length-1)].focus()}if(e.key==='ArrowUp'){e.preventDefault();i>0?A[i-1].focus():fq.focus()}};
fd.onclick=e=>{if(e.target===fd||e.target.closest('a'))fd.close()};
document.addEventListener('click',e=>{const f=e.target.closest?.('[data-find]');if(f){q={s:f.dataset.find,side:'',only:''};if(location.hash==='#people'){e.preventDefault();people();scrollTo(0,0)}}});
addEventListener('keydown',e=>{if((e.key==='/'||e.key==='k'&&(e.metaKey||e.ctrlKey))&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('find').click()}});

// ---------- Pictures full size ----------
const bx=$('box');let shots=[],si=0;
const shot=i=>{si=i;const im=shots[i];$('bi').src=im.src;$('bi').alt=im.alt;$('bc').innerHTML=im.closest('figure')?.querySelector('figcaption')?.innerHTML||E(im.alt);bx.classList.remove('zoom');$('bz').textContent={{s:zoom_in}};$('bp').disabled=!i;$('bn').disabled=i===shots.length-1};
const openShot=im=>{shots=[...view.querySelectorAll('figure img')];shot(shots.indexOf(im));bx.showModal()};
const zoom=()=>{const z=bx.classList.toggle('zoom');$('bz').textContent=z?{{s:zoom_out}}:{{s:zoom_in}}};
view.addEventListener('click',e=>{if(e.target.matches('figure img'))openShot(e.target)});
view.addEventListener('keydown',e=>{if(e.target.matches('figure img')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openShot(e.target)}});
$('bp').onclick=()=>shot(si-1);$('bn').onclick=()=>shot(si+1);$('bz').onclick=$('bi').onclick=zoom;$('bx').onclick=()=>bx.close();
bx.onclick=e=>{if(e.target===bx||e.target.closest('a[href^="#"]'))bx.close()};
bx.onkeydown=e=>{if(e.key==='ArrowRight'&&!$('bn').disabled)shot(si+1);if(e.key==='ArrowLeft'&&!$('bp').disabled)shot(si-1)};

const pages={start,sure,tree,stories,graphs:()=>g_.page(view),people,places:()=>kart.page(),famous,photos,remember,show:()=>slides('stories'),'show-highlights':()=>slides('highlights')};
// a tap on a link starts at the top; back and forward return to where you were
const was={};let here=location.hash,tapped=false;history.scrollRestoration='manual';document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(a){tapped=true;setTimeout(()=>tapped=false,400)}},true);addEventListener('scroll',()=>{if(location.hash===here)was[here]=scrollY},{passive:true});
function go(first){if(byLink())seat();document.body.classList.toggle('screen',location.hash.startsWith('#show'));ro?.disconnect();kart.stop();document.querySelectorAll('dialog[open]').forEach(d=>{if(d!==hv||ME.chosen)d.close()});const h=location.hash.slice(1),m=h.match(/^p-(\d+)$/),l=h.match(/^read-([\w-]+)$/),z=h.match(/^(place|map|journey|point)-([\w-]+)$/),k=m?'people':l?'stories':z?'places':pages[h]?h:'tree';m?person(+m[1]):l?0:z?(z[1]==='place'?kart.sted(z[2]):z[1]==='map'?kart.page(z[2]):z[1]==='point'?kart.page('','',z[2]):kart.page('',z[2])):pages[k]();
  const nav=k.startsWith('show')||k==='start'?'stories':k;document.querySelectorAll('header nav a').forEach(a=>a.hash==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));const mb=$('merk');document.querySelector('header nav a.m[aria-current]')?mb.setAttribute('aria-current','true'):mb.removeAttribute('aria-current');const y=!tapped&&first!==true?was[location.hash]:0;here=location.hash;tapped=false;if(l)read(l[1],y);if(first!==true){if(!l||y)scrollTo(0,y||0);view.focus({preventScroll:true})}}
addEventListener('hashchange',go);addEventListener('farger',()=>{if($('fan')){const y=scrollY;go(true);scrollTo(0,y)}});go(true);if(!ME.chosen)hvem();
})();
