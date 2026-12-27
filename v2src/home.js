(()=>{
const {$,$$,t}=KG;
const U=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const IMG={v:'res-villa',g:'arch-1',l:'res-lowrise'};
const SVGNS='http://www.w3.org/2000/svg';

const pre=$('#pre'),pct=$('#pct'),heroM=$('#heroM');
let seen=false;try{seen=sessionStorage.getItem('kgc-intro')==='1'}catch(e){}
const finish=()=>{document.body.classList.add('ready')};
if(seen||!pre){if(pre)pre.remove();heroM.classList.add('done');finish()}
else{
 const imgs=$$('img').slice(0,6);let n=0,shown=0;
 const tick=()=>{const tgt=Math.max(n/imgs.length*100,Math.min(100,(performance.now()-t0)/22));shown+=(tgt-shown)*.12;pct.textContent=Math.round(shown);
  if(shown>99.4&&performance.now()-t0>1900){pct.textContent='100';go();return}requestAnimationFrame(tick)};
 const t0=performance.now();imgs.forEach(i=>{if(i.complete)n++;else i.addEventListener('load',()=>n++,{once:true})});
 if(KG.lenis)KG.lenis.stop();document.body.style.overflow='hidden';
 requestAnimationFrame(tick);
 const go=()=>{pre.classList.add('out');try{sessionStorage.setItem('kgc-intro','1')}catch(e){}
  setTimeout(()=>{heroM.classList.add('go')},120);
  setTimeout(()=>{finish();document.body.style.overflow='';if(KG.lenis)KG.lenis.start()},900);
  setTimeout(()=>{heroM.classList.add('done');pre.remove()},2600)}}

const say=$('#say');let words=[];
const split=()=>{const txt=say.textContent;say.innerHTML=txt.split(/(\s+)/).map(w=>/\s+/.test(w)?w:`<span class="w">${w}</span>`).join('');words=$$('.w',say)};
split();KG.onLang(()=>{split();sayRun()});
const sayRun=()=>{const r=say.getBoundingClientRect(),h=innerHeight;const p=Math.min(1,Math.max(0,(h*.85-r.top)/(r.height+h*.35)));const k=Math.round(p*words.length);words.forEach((w,i)=>w.classList.toggle('on',i<k))};
addEventListener('scroll',sayRun,{passive:true});sayRun();

const ctxL=$$('#ctxL li'),ctxP=$$('#ctxPics img');let ci=0;
const ctxSet=i=>{if(i===ci)return;ctxP.forEach((p,j)=>{p.classList.toggle('was',j===ci);p.classList.toggle('on',j===i)});ctxL.forEach((l,j)=>l.classList.toggle('on',j===i));ci=i};
ctxL.forEach((l,i)=>l.addEventListener('mouseenter',()=>ctxSet(i)));
addEventListener('scroll',()=>{const h=innerHeight/2;let best=ci,bd=1e9;ctxL.forEach((l,i)=>{const r=l.getBoundingClientRect();const d=Math.abs(r.top+r.height/2-h);if(d<bd&&r.top<innerHeight&&r.bottom>0){bd=d;best=i}});if(bd<innerHeight*.3)ctxSet(best)},{passive:true});

const mp=$('#masterplan'),gB=$('#mpB'),gP=$('#mpP'),card=$('#mcard'),st=$('#mpSt');
const isMob=()=>innerWidth<=760;
MP.forEach(b=>{const u=U[b.n];const p=document.createElementNS(SVGNS,'polygon');p.setAttribute('points',b.p);p.setAttribute('class','bd s-'+u.st);p.dataset.t=b.t;p.dataset.n=b.n;gB.appendChild(p)});
PINS.forEach(p=>{const g=document.createElementNS(SVGNS,'g');g.setAttribute('class','pin');g.dataset.k=p.k;g.dataset.img=p.img;g.setAttribute('transform',`translate(${p.x} ${p.y})`);g.innerHTML='<circle r="22" fill="transparent"/><circle class="pr" r="10"/><circle class="pd" r="5"/>';gP.appendChild(g)});
const bds=$$('.bd',gB),pins=$$('.pin',gP);
const stLab=s=>t('s_'+s);
const unitCard=u=>{
 const fl=u.t==='l';const av=fl?u.apts.filter(a=>a.st==='a').length:0;
 const dl=fl?`<div><dt>${t('k_floors')}</dt><dd>${u.floors}</dd></div><div><dt>${t('k_apts')}</dt><dd>${u.apts.length}</dd></div><div><dt>${t('k_free')}</dt><dd>${av}</dd></div>`
  :`<div><dt>${t('k_area')}</dt><dd>${u.area} m²</dd></div><div><dt>${t('k_beds')}</dt><dd>${u.beds}</dd></div><div><dt>${t('k_plot')}</dt><dd>${u.plot} m²</dd></div>`;
 return `<button class="x" aria-label="Close"></button><div class="mi"><img src="../img/${IMG[u.t]}.jpg" alt=""></div><div class="mb"><div style="display:flex;justify-content:space-between;align-items:center"><span class="lab">${t('ty_'+u.t)}</span><span class="chip s-${u.st}">${stLab(u.st)}</span></div><b>${u.id}</b><dl>${dl}</dl><a class="btn" href="residence.html?id=${u.id}${KG.lang!=='en'?'&lang='+KG.lang:''}"><span>${t('m_view')}</span><svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></a></div>`};
const pinCard=p=>`<button class="x" aria-label="Close"></button><div class="mi"><img src="../img/${p.dataset.img}.jpg" alt=""></div><div class="mb"><span class="lab">${t('m_inf')}</span><b>${t('pin_'+p.dataset.k)}</b><p>${t('pind_'+p.dataset.k)}</p></div>`;
let cur=null;
const place=(cx,cy)=>{if(isMob())return;const r=mp.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;let x=cx-r.left+28,y=cy-r.top-h/2;if(x+w>r.width-16)x=cx-r.left-w-28;y=Math.max(16,Math.min(r.height-h-16,y));card.style.left=x+'px';card.style.top=y+'px'};
const show=(el,html,cx,cy)=>{if(cur)cur.classList.remove('on');cur=el;el.classList.add('on');card.innerHTML=html;card.classList.add('on');
 if(cx==null){const b=el.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2}place(cx,cy);
 const x=card.querySelector('.x');if(x)x.addEventListener('click',e=>{e.stopPropagation();hide()})};
const hide=()=>{card.classList.remove('on');if(cur)cur.classList.remove('on');cur=null};
bds.forEach(b=>{
 b.addEventListener('mouseenter',e=>{if(isMob())return;show(b,unitCard(U[b.dataset.n]),e.clientX,e.clientY);KG.cursor(true,t('m_open'))});
 b.addEventListener('mousemove',e=>{if(!isMob())place(e.clientX,e.clientY)});
 b.addEventListener('mouseleave',()=>{if(isMob())return;KG.cursor(false)});
 b.addEventListener('click',()=>{if(isMob()){show(b,unitCard(U[b.dataset.n]));return}location.href=`residence.html?id=${b.dataset.n}${KG.lang!=='en'?'&lang='+KG.lang:''}`})});
pins.forEach(p=>{p.addEventListener('mouseenter',e=>{if(!isMob())show(p,pinCard(p),e.clientX,e.clientY)});p.addEventListener('click',()=>{show(p,pinCard(p));if(isMob())panTo(p)})});
mp.addEventListener('mouseleave',()=>{if(!isMob())hide()});
card.addEventListener('mouseenter',()=>KG.cursor(false));
const panTo=el=>{const r=el.getBoundingClientRect(),s=st.getBoundingClientRect();st.scrollBy({left:r.left+r.width/2-(s.left+s.width/2),behavior:'smooth'})};
$$('#mpF button').forEach(b=>b.addEventListener('click',()=>{$$('#mpF button').forEach(x=>x.classList.toggle('on',x===b));mp.classList.remove('f-v','f-g','f-l','f-pins');if(b.dataset.f!=='all')mp.classList.add('f-'+b.dataset.f);hide();
 if(isMob()&&b.dataset.f!=='all'){const first=b.dataset.f==='pins'?pins[0]:bds.find(x=>x.dataset.t===b.dataset.f);if(first)panTo(first)}}));
const centerMob=()=>{if(isMob())st.scrollLeft=(st.scrollWidth-st.clientWidth)*.45};centerMob();addEventListener('resize',centerMob);
KG.onLang(()=>{if(cur&&card.classList.contains('on'))card.innerHTML=cur.classList.contains('pin')?pinCard(cur):unitCard(U[cur.dataset.n])});
st.addEventListener('scroll',()=>{if(isMob())hide()},{passive:true});

const cps=$$('#collG .cp');cps.forEach(c=>c.addEventListener('mouseenter',()=>{if(isMob())return;cps.forEach(x=>x.classList.toggle('on',x===c))}));
cps.forEach(c=>{c.addEventListener('mouseenter',()=>{if(!isMob())KG.cursor(true,t('m_open'))});c.addEventListener('mouseleave',()=>KG.cursor(false))});

const life=$('#life'),la=$$('#lifeA img'),lb=$$('#lifeB img'),lt=$$('#lifeT>div'),ln=$$('#lifeN i');let li=0;
const lifeSet=i=>{if(i===li)return;[la,lb].forEach(set=>set.forEach((im,j)=>{im.classList.toggle('was',j===li);im.classList.toggle('on',j===i)}));lt.forEach((d,j)=>d.classList.toggle('on',j===i));ln.forEach((d,j)=>d.classList.toggle('on',j===i));li=i};
addEventListener('scroll',()=>{const r=life.getBoundingClientRect();const p=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight)));lifeSet(Math.floor(p*4))},{passive:true});

const sl=$('#sl'),sn=$('#slN'),fig=$$('figure',sl);
const step=d=>{const w=fig[0].getBoundingClientRect().width+parseFloat(getComputedStyle(sl).gap);sl.scrollBy({left:d*w,behavior:'smooth'})};
$('#slP').addEventListener('click',()=>step(-1));$('#slX').addEventListener('click',()=>step(1));
sl.addEventListener('scroll',()=>{const w=fig[0].getBoundingClientRect().width;const i=Math.min(fig.length-1,Math.round(sl.scrollLeft/w));sn.textContent=String(i+1).padStart(2,'0')+' / '+String(fig.length).padStart(2,'0')},{passive:true});
let dn=false,sx=0,sL=0,moved=false;
sl.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dn=true;moved=false;sx=e.clientX;sL=sl.scrollLeft;sl.classList.add('drag')});
addEventListener('pointermove',e=>{if(!dn)return;const d=e.clientX-sx;if(Math.abs(d)>3)moved=true;sl.scrollLeft=sL-d});
addEventListener('pointerup',()=>{if(!dn)return;dn=false;sl.classList.remove('drag');const w=fig[0].getBoundingClientRect().width;sl.scrollTo({left:Math.round(sl.scrollLeft/w)*w,behavior:'smooth'})});
sl.addEventListener('mouseenter',()=>KG.cursor(true,t('m_drag')));sl.addEventListener('mouseleave',()=>KG.cursor(false));

KG.par([[$('.pano-i'),8],[$('.kb-m img'),10]]);
})();
