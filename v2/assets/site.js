(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const qp=new URLSearchParams(location.search);
let lang=qp.get('lang')||store.get('kgc-lang')||'en';if(!T[lang])lang='en';
const base={};
$$('[data-i]').forEach(el=>{const k=el.dataset.i;if(!(k in base))base[k]=el.innerHTML});
const subs=[];
const t=k=>(T[lang]&&T[lang][k]!=null)?T[lang][k]:(T.en[k]!=null?T.en[k]:(base[k]!=null?base[k]:k));
const setLang=l=>{lang=l;store.set('kgc-lang',l);root.lang=l==='ka'?'ka':l;
 $$('[data-i]').forEach(el=>{const v=t(el.dataset.i);if(el.innerHTML!==v)el.innerHTML=v});
 $$('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
 subs.forEach(f=>f(l));
 $$('a[href]').forEach(a=>{const h=a.getAttribute('href');if(/^(index|residence)\.html/.test(h)){const u=new URL(h,location.href);if(l==='en')u.searchParams.delete('lang');else u.searchParams.set('lang',l);a.setAttribute('href',u.pathname.split('/').pop()+u.search+u.hash)}})};
window.KG={$,$$,t,get lang(){return lang},onLang:f=>subs.push(f),fmt:n=>n.toLocaleString(lang==='ru'?'ru-RU':lang==='ka'?'ka-GE':'en-US')};
$$('.lang button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.l)));

const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lenis=null;
if(fine&&!reduce&&window.Lenis){lenis=new Lenis({lerp:.09,wheelMultiplier:.9});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}
KG.lenis=lenis;
KG.scrollTo=(el,off=0)=>{if(lenis)lenis.scrollTo(el,{offset:off,duration:1.6});else{const y=(typeof el==='number'?el:el.getBoundingClientRect().top+scrollY)+off;scrollTo({top:y,behavior:'smooth'})}};

const hd=$('#hd'),burger=$('#burger'),menu=$('#menu');
const solid=document.body.classList.contains('solid');
let lastY=0;
const darkSecs=()=>$$('.dark').filter(s=>s.tagName==='SECTION'||s.tagName==='FOOTER');
const onScroll=()=>{const y=scrollY;
 if(!solid)hd.classList.toggle('sc',y>window.innerHeight*.8);
 if(!document.body.classList.contains('menu-open'))hd.classList.toggle('hide',y>lastY&&y>window.innerHeight&&!document.body.classList.contains('lock'));
 lastY=y;
 const mid=40;let dk=false;for(const s of darkSecs()){const r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid){dk=true;break}}
 hd.classList.toggle('dk',dk&&(solid||y>window.innerHeight*.8))};
addEventListener('scroll',onScroll,{passive:true});onScroll();
const toggleMenu=o=>{document.body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o);if(lenis)o?lenis.stop():lenis.start();document.body.style.overflow=o?'hidden':''};
burger.addEventListener('click',()=>toggleMenu(!document.body.classList.contains('menu-open')));
addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});

document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a)return;const u=new URL(a.href);if(u.pathname!==location.pathname)return;const id=u.hash.slice(1);const el=id==='top'?0:document.getElementById(id);if(el==null)return;e.preventDefault();toggleMenu(false);KG.scrollTo(el===0?0:el,id==='visit'||id==='top'?0:-10)});

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
KG.reveal=r=>$$('.rv',r).forEach(el=>io.observe(el));KG.reveal(document);

if(fine){const c=document.createElement('div');c.className='cur';document.body.appendChild(c);KG.cur=c;let x=0,y=0,cx=0,cy=0;
 addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY},{passive:true});
 const loop=()=>{cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.translate=cx+'px '+cy+'px';requestAnimationFrame(loop)};loop();
 KG.cursor=(on,txt)=>{c.classList.toggle('on',on);if(txt!=null)c.textContent=txt}}else KG.cursor=()=>{};

const f=$('#vform');
if(f){f.addEventListener('submit',e=>{e.preventDefault();let ok=true;$$('[required]',f).forEach(i=>{const bad=!i.value.trim()||(i.type==='tel'&&i.value.replace(/\D/g,'').length<7);i.classList.toggle('bad',bad);if(bad)ok=false});if(ok)f.classList.add('sent')});
 $$('input',f).forEach(i=>i.addEventListener('input',()=>i.classList.remove('bad')))}

KG.par=(els)=>{if(reduce)return;const run=()=>{const h=innerHeight;els.forEach(([el,k])=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>h)return;const p=(r.top+r.height/2-h/2)/h;el.style.transform=`translate3d(0,${(p*k).toFixed(1)}%,0)`});requestAnimationFrame(run)};requestAnimationFrame(run)};

setLang(lang);
})();
