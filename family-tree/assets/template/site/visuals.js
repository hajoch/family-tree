// Maps and diagrams that go between the paragraphs of a story.
const VIS=(D=>{
const E=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),SEA='var(--sea)',RED='var(--red)',INK='var(--ink)';
// Web Mercator, the world 1000 wide: the same as the map pictures in maps/, which are laid under every small map
const wor=([o,a])=>{const s=Math.sin(a*Math.PI/180);return[(o+180)/360*1000,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*1000]};
const land=(w=300)=>Object.entries(D.S.frames).map(([k,[a,b,c,d]])=>({k,a:a*1000,b:b*1000,w:(c-a)*1000,h:(d-b)*1000})).filter(f=>f.w>w*.4).sort((p,q)=>q.w-p.w).map(f=>['light','dark'].map(m=>`<image class="only-${m}" href="maps/${f.k}-${m}.webp" x="${f.a}" y="${f.b}" width="${f.w}" height="${f.h}" preserveAspectRatio="none"/>`).join('')).join('');
const text=(x,y,s,z,o='start',f=INK)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="${o}" fill="${f}" stroke="var(--seap)" stroke-width="${z*.22}" stroke-linejoin="round" paint-order="stroke">${E(s)}</text>`;
const poly=(pts,c,w,d='')=>`<path d="${pts.map((q,i)=>(i&&Math.abs(q[0]-pts[i-1][0])<500?'L':'M')+q.map(v=>v.toFixed(2)).join(' ')).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${d?`stroke-dasharray="${w*2} ${w*2}"`:''}/>`;
// lines: [points, colour, dashed]; dots: [lon, lat, name, side]
function map(lines,dots,label,min=0){
  const all=[...lines.flatMap(l=>l[0]),...dots].map(wor),box=[Math.min(...all.map(q=>q[0])),Math.max(...all.map(q=>q[0])),Math.min(...all.map(q=>q[1])),Math.max(...all.map(q=>q[1]))];
  let[x0,x1,y0,y1]=box,w,h,cx,cy,u;
  for(let k=0;k<8;k++){w=Math.max((x1-x0)*1.08,(y1-y0)*1.7,min,(box[1]-box[0])*1.3);h=Math.max(w*.56,(y1-y0)*1.15);cx=(x0+x1)/2;cy=(y0+y1)/2;u=w/36;[x0,x1,y0,y1]=box;
    for(const d of dots){const[x,y]=wor(d),s=d[3]||'r',t=(d[2].length*.62*1.35+1)*u;x0=Math.min(x0,x-(s==='l'?t:s==='r'?0:t/2));x1=Math.max(x1,x+(s==='r'?t:s==='l'?0:t/2));y0=Math.min(y0,y-2*u);y1=Math.max(y1,y+2*u)}}
  return`<svg viewBox="${cx-w/2} ${cy-h/2} ${w} ${h}" role="img" aria-label="${E(label)}">${land(w)}${lines.map(l=>poly(l[0].map(wor),l[1],u*.32,l[2])).join('')}${dots.map(d=>{const[x,y]=wor(d),s=d[3]||'r';return`<circle cx="${x}" cy="${y}" r="${u*.42}" fill="${INK}" stroke="var(--bg)" stroke-width="${u*.12}"/>`+text(x+(s==='l'?-.8:s==='r'?.8:0)*u,y+(s==='b'?1.9:s==='t'?-.9:.45)*u,d[2],u*1.35,s==='l'?'end':s==='r'?'start':'middle')}).join('')}</svg>`}
const COL=q=>q==='mother'?RED:q==='father'?SEA:q||RED;
// Maps and small figures are data: content/figures*.json. See references/data-format.md
const mapOf=k=>{const m=D.FIG.maps?.[k];return m&&map((m.lines||[]).map(l=>[l.points,COL(l.side),l.dashed]),m.places||[],m.text||k)};
const day=s=>s?DAY(s,1):{{s:not_noted}};
const bars=(a,m)=>`<div class="bars">${a.map(([t,v,c])=>`<div><span>${E(t)}</span><i style="width:${v/m*100}%;background:${c}"></i><b>${v}</b></div>`).join('')}</div>`;
const figs={
bars:f=>bars(f.rows.map(([t,v,s])=>[t,v,COL(s)]),Math.max(...f.rows.map(r=>r[1]))),
tiles:f=>`<ul class="five">${f.rows.map(([a,b,c,x])=>`<li${x?' class="red"':''}><b>${E(a)}</b>${c?`<strong>${E(b)}</strong><span>${E(c)}</span>`:`<span>${E(b)}</span>`}</li>`).join('')}</ul>`,
chain:f=>`<ol class="chain">${f.rows.map(([a,b,x])=>`<li class="${x?'no':''}"><strong>${E(a)}</strong>${b?` <span>${E(b)}</span>`:''}</li>`).join('')}</ol>`};
const figOf=k=>k==='player'||k==='war'?`<div id="${k==='war'?'warplayer':'player'}"></div>`:(f=>f&&figs[f.type]?.(f))(D.FIG.figures?.[k]);

// Follow one ship after another. Works without animation when reduced motion is asked for.
function player(el,photo,war,FK){
  const S=war?FK.war.map(q=>({s:q.s,ap:q.a,bp:q.b,route:q.route,col:q.c?RED:SEA,lines:[q.a===q.b?`{{t:turned_back}}`:`{{t:to_2}}`,`{{t:day_day_day}}`,q.c?`{{t:convoy}}`:{{s:no_convoy_listed}},q.note]})):FK.ships.map(s=>({...s,col:SEA,lines:[s.r||{{s:position_not_given}},`{{t:signed_on}}`,`{{t:signed_off}}`]})),still=matchMedia('(prefers-reduced-motion:reduce)').matches,speed=war?1700:2600,what=war?'reise':'skip';let i=0,on=false,raf=0,timer=0,view=null;
  el.innerHTML=`<svg id="pmap" viewBox="300 180 560 315" role="img" aria-label="{{t:map_of_the}}">${land(20)}<g id="pold"></g><g id="pnow"></g></svg><div class="pinfo" aria-live="polite"><div id="ptext"></div><div id="pimg"></div></div><div class="pbar"><button id="pback" aria-label="{{t:previous_3}}">◀</button><button id="pplay">{{t:play_the_journey}}</button><button id="pnext" aria-label="{{t:next_4}}">▶</button><input id="pr" type="range" min="0" max="${S.length-1}" value="0" aria-label="{{t:choose}}"></div>`;
  const $=k=>el.querySelector('#'+k),svg=$('pmap');
  const frame=pts=>{const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),w=Math.min(900,Math.max(Math.max(...xs)-Math.min(...xs),(Math.max(...ys)-Math.min(...ys))*1.78,war?14:24)*1.6),h=w/1.78;return[(Math.max(...xs)+Math.min(...xs)-w)/2,((Math.max(...ys)+Math.min(...ys)-h)/2),w,h]};
  function go(k){cancelAnimationFrame(raf);clearTimeout(timer);i=k;const s=S[i],pts=(s.route||[s.ap,s.bp].filter(Boolean).map(p=>FK.ports[p])).map(wor),to=pts.length?frame(pts):[300,180,560,315],from=view||to;
    $('pr').value=i;$('pback').disabled=!i;$('pnext').disabled=i===S.length-1;
    $('ptext').innerHTML=`<small>{{t:of_9}}</small><strong>${E(s.s)}</strong>${s.lines.filter(Boolean).map(x=>`<span>${E(x)}</span>`).join('')}`;$('pimg').innerHTML=photo(s.s);
    $('pold').innerHTML=S.slice(0,i).filter(q=>q.route).map(q=>poly(q.route.map(wor),'var(--soft)',to[2]/420)).join('');
    const u=to[2]/36,len=[0];for(let j=1;j<pts.length;j++)len.push(len[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));const L=len.at(-1),t0=performance.now(),dur=still?1:speed;
    const at=d=>{let j=1;while(j<pts.length-1&&len[j]<d)j++;const f=L?(d-len[j-1])/(len[j]-len[j-1]||1):0;return pts.length<2?pts[0]:[pts[j-1][0]+(pts[j][0]-pts[j-1][0])*f,pts[j-1][1]+(pts[j][1]-pts[j-1][1])*f,j]};
    const ends=(s.ap&&s.bp&&s.ap!==s.bp?[[s.ap,pts[0]],[s.bp,pts.at(-1)]]:pts.length?[[s.ap||s.bp,pts[0]]]:[]).map(([q,[x,y]],j,a)=>{const left=a.length>1&&x<a[1-j][1][0];return`<circle cx="${x}" cy="${y}" r="${u*.4}" fill="${INK}"/>`+text(x+(left?-.7:.7)*u,y+1.5*u,q,u*1.3,left?'end':'start')}).join('');
    const tick=t=>{const f=Math.min(1,(t-t0)/dur),e=f<.3?f/.3:1,z=from.map((v,j)=>v+(to[j]-v)*(e*(2-e)));view=z;svg.setAttribute('viewBox',z.join(' '));
      if(pts.length){const g=Math.max(0,(f-.2)/.8),q=at(L*g),done=[...pts.slice(0,q[2]||1),q.slice(0,2)];$('pnow').innerHTML=(pts.length>1?poly(pts,'var(--soft)',u*.12,1)+poly(done,s.col,u*.36):'')+ends+`<g transform="translate(${q[0]} ${q[1]}) scale(${u*.05})"><path d="M-22 -4H22L15 10H-16Z" fill="#171b20"/><path d="M-14 6H17L15 10H-16Z" fill="#b3262e"/><path d="M-6 -4v-9h16v9z" fill="#fff"/><path d="M2 -13v-9h6v9z" fill="#efb93f"/></g>`}else $('pnow').innerHTML='';
      if(!el.isConnected)return;if(f<1)raf=requestAnimationFrame(tick);else if(on)timer=setTimeout(()=>i<S.length-1?go(i+1):stop(),war?900:1500)};tick(still?t0+dur:t0)}
  const stop=()=>{on=false;clearTimeout(timer);$('pplay').textContent={{s:play_the_journey}}};
  $('pback').onclick=()=>{stop();go(i-1)};$('pnext').onclick=()=>{stop();go(i+1)};$('pr').oninput=e=>{stop();go(+e.target.value)};
  $('pplay').onclick=()=>{if(on)return stop();on=true;$('pplay').textContent={{s:pause}};go(i===S.length-1?0:i)};go(0)}
return{map:mapOf,fig:figOf,player,land,wor}});
