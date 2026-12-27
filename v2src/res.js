(()=>{
const {$,$$,t}=KG;
const SVGNS='http://www.w3.org/2000/svg';
const qp=new URLSearchParams(location.search);
const U=Object.fromEntries(UNITS.map(u=>[u.id,u]));
let u=U[qp.get('id')]||U['V-03'];
const fl=u.t==='l';
const IMG={v:['res-villa','villa','garden'],g:['arch-1','ls-walks','hero'],l:['res-lowrise','intro','j-3']};
const INT={v:['int-living','int-kitchen','int-terrace','int-bedroom','int-bath'],g:['int-living','int-bedroom','int-kitchen','int-bath','int-terrace'],l:['int-kitchen','int-living','int-bedroom','int-bath','int-terrace']};
let apt=null;
if(fl){apt=u.apts.find(a=>a.n===qp.get('apt'))||u.apts.find(a=>a.st==='a')||u.apts[0]}
let floor=fl?apt.f:1;
const same=UNITS.filter(x=>x.t===u.t),ix=same.indexOf(u);
const lq=()=>KG.lang!=='en'?'&lang='+KG.lang:'';
const m2=v=>`${KG.fmt(v)}<small>m²</small>`;

const plans=()=>u.t==='v'?['v1','v2']:u.t==='g'?['g1','g2']:[apt.ty];
const target=()=>fl?apt.area:u.area/u.floors;

const drawPlan=()=>{
 const key=plans()[fl?0:floor-1],P=PLANS[key];
 const base=P.rooms.reduce((s,r)=>s+r[3]*r[4],0);const k=Math.sqrt(target()/base);
 const S=40*k,pad=46;
 const all=[...P.rooms,...(P.out||[])];
 const minX=Math.min(...all.map(r=>r[1])),minY=Math.min(...all.map(r=>r[2])),maxX=Math.max(...all.map(r=>r[1]+r[3])),maxY=Math.max(...all.map(r=>r[2]+r[4]));
 let vx=minX*S-pad,vy=minY*S-pad,vw=(maxX-minX)*S+pad*2,vh=(maxY-minY)*S+pad*2;const mob=innerWidth<=760,mw=mob?0:760,mh=mob?0:560;if(vw<mw){vx-=(mw-vw)/2;vw=mw}if(vh<mh){vy-=(mh-vh)/2;vh=mh}
 let h=`<svg viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" xmlns="${SVGNS}">`;
 (P.out||[]).forEach(([n,x,y,w,hh])=>{h+=`<rect class="${n==='pool'?'pool':'out'}" x="${x*S}" y="${y*S}" width="${w*S}" height="${hh*S}"/>`;
  h+=`<text x="${(x+w/2)*S}" y="${(y+hh/2)*S-2}">${t('rm_'+n)}</text><text class="a" x="${(x+w/2)*S}" y="${(y+hh/2)*S+15}">${(w*hh*k*k).toFixed(1)} m²</text>`});
 P.rooms.forEach(([n,x,y,w,hh])=>{h+=`<rect class="rm" x="${x*S}" y="${y*S}" width="${w*S}" height="${hh*S}"/>`});
 const W=P.w*S,H=P.h*S;
 P.rooms.forEach(([n,x,y,w,hh])=>{const seg=(x1,y1,x2,y2)=>{h+=`<line class="win" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="win2" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`};
  const L=.42;if(y===0)seg((x+w*(.5-L/2))*S,0,(x+w*(.5+L/2))*S,0);if(Math.abs(y+hh-P.h)<.01)seg((x+w*(.5-L/2))*S,H,(x+w*(.5+L/2))*S,H);
  if(x===0&&hh>2.4)seg(0,(y+hh*(.5-L/2))*S,0,(y+hh*(.5+L/2))*S);if(Math.abs(x+w-P.w)<.01&&hh>2.4)seg(W,(y+hh*(.5-L/2))*S,W,(y+hh*(.5+L/2))*S)});
 h+=`<rect class="ow" x="0" y="0" width="${W}" height="${H}"/>`;
 if(P.stairs){const [x,y,w,hh]=P.stairs;for(let i=0;i<=8;i++){const yy=(y+hh*i/8)*S;h+=`<line class="st" x1="${x*S}" y1="${yy}" x2="${(x+w)*S}" y2="${yy}"/>`}}
 P.rooms.forEach(([n,x,y,w,hh])=>{const cx=(x+w/2)*S,cy=(y+hh/2)*S;const small=w*S<90||hh*S<70;
  h+=`<text x="${cx}" y="${cy-(small?0:4)}" ${small?'style="font-size:8.5px;letter-spacing:.06em"':''}>${t('rm_'+n)}</text>`;
  if(!small)h+=`<text class="a" x="${cx}" y="${cy+14}">${(w*hh*k*k).toFixed(1)} m²</text>`});
 h+='</svg>';$('#plan').innerHTML=h;
 requestAnimationFrame(()=>{const sv=$('#plan svg');if(!sv)return;const bw=sv.getBoundingClientRect().width;const ppm=bw/vw*S;$('#scale').innerHTML=`<span>0</span><i style="width:${(ppm*5).toFixed(0)}px"></i><span>5 m</span>`})};

const floorBtns=()=>{const el=$('#rxFl');
 if(fl){el.innerHTML='';return}
 el.innerHTML=[1,2].map(f=>`<button class="${f===floor?'on':''}" data-f="${f}">${t(f===1?'r_f1':'r_f2')}</button>`).join('');
 $$('button',el).forEach(b=>b.addEventListener('click',()=>{floor=+b.dataset.f;floorBtns();drawPlan()}))};

const yes=v=>v?t('r_yes'):t('r_no');
const views=()=>u.view.map(v=>t('vw_'+v)).join(', ');
const card=()=>{
 document.title=`${u.id} — ${t('ty_'+u.t)} — King's Garden Collection`;
 $('#rxType').textContent=t('ty_'+u.t);$('#rxName').textContent=fl?apt.n:u.id;
 const stc=$('#rxSt');const s=fl?apt.st:u.st;stc.className='chip s-'+s;stc.textContent=t('s_'+s);
 let sp;
 if(fl){$('#rxSub').innerHTML=`${t('r_bld')} ${u.id} · ${t('k_floor')} ${apt.f} ${t('r_of')} ${u.floors} · ${t('r_view')}: ${views()}`;
  sp=[['k_area',m2(apt.area)],['k_beds',apt.beds],['k_terr',m2(apt.terr)],['k_floor',`${apt.f}<small>/ ${u.floors}</small>`],['k_type',t('ap_'+apt.ty)],['k_park',t('r_under')]]}
 else{$('#rxSub').innerHTML=`${t('r_face')} ${t('ori_'+u.ori)} · ${t('r_view')}: ${views()}`;
  sp=[['k_area',m2(u.area)],['k_plot',m2(u.plot)],['k_beds',u.beds],['k_baths',u.baths],['k_floors',u.floors],['k_terr',m2(u.terr)]];
  if(u.t==='v')sp.push(['k_pool',yes(u.pool)],['k_park',u.park]);else sp.push(['k_garden',m2(u.plot)],['k_park',u.park])}
 $('#rxSpec').innerHTML=sp.map(([k,v])=>`<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('');
 const ra=$('#rxApt');
 if(fl){ra.hidden=false;const onF=u.apts.filter(a=>a.f===floor);
  ra.innerHTML=`<span class="lab">${t('r_sel')}</span><div class="mp-f light">${Array.from({length:u.floors},(_,i)=>`<button class="${i+1===floor?'on':''}" data-f="${i+1}">${t('k_floor')} ${i+1}</button>`).join('')}</div><div class="mp-f light">${onF.map(a=>`<button class="${a===apt?'on':''}" data-a="${a.n}" ${a.st==='s'?'style="opacity:.4"':''}>${a.n.split('.')[1]} · ${a.beds}${t('u_bd')}</button>`).join('')}</div>`;
  $$('[data-f]',ra).forEach(b=>b.addEventListener('click',()=>{floor=+b.dataset.f;const c=u.apts.filter(a=>a.f===floor);selApt(c.find(a=>a.st==='a')||c[0])}));
  $$('[data-a]',ra).forEach(b=>b.addEventListener('click',()=>selApt(u.apts.find(a=>a.n===b.dataset.a))))}
 const p=same[(ix-1+same.length)%same.length],n=same[(ix+1)%same.length];
 $('#rxPrev').href=`residence.html?id=${p.id}${lq()}`;$('#rxPrev span').textContent=p.id;
 $('#rxNext').href=`residence.html?id=${n.id}${lq()}`;$('#rxNext span').textContent=n.id};

const selApt=a=>{apt=a;floor=a.f;history.replaceState(null,'',`residence.html?id=${u.id}&apt=${a.n}${lq()}`);card();drawPlan();table()};

const table=()=>{if(!fl)return;$('#apts').hidden=false;const b=+($('#aptF .on')||{dataset:{b:0}}).dataset.b;
 const rows=u.apts.filter(a=>!b||a.beds===b);
 $('#aptT').innerHTML=`<div class="tr hd2"><span>${t('k_apt')}</span><span>${t('k_floor')}</span><span>${t('k_beds')}</span><span>${t('k_area')}</span><span>${t('k_terr')}</span><span>${t('k_status')}</span><span></span></div>`+
 rows.map(a=>`<div class="tr s-${a.st} ${a===apt?'on':''}" data-a="${a.n}"><b>${a.n}</b><span>${a.f}</span><span>${a.beds}</span><span>${a.area} m²</span><span>${a.terr} m²</span><span class="chip s-${a.st}">${t('s_'+a.st)}</span><span class="ar"><svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></span></div>`).join('');
 $$('#aptT .tr[data-a]').forEach(r=>r.addEventListener('click',()=>{selApt(u.apts.find(a=>a.n===r.dataset.a));KG.scrollTo(0)}))};
$$('#aptF button').forEach(b=>b.addEventListener('click',()=>{$$('#aptF button').forEach(x=>x.classList.toggle('on',x===b));table()}));

$$('#rxTabs button').forEach(b=>b.addEventListener('click',()=>{$$('#rxTabs button').forEach(x=>x.classList.toggle('on',x===b));$$('.rx-pane').forEach(p=>p.classList.toggle('on',p.dataset.v===b.dataset.v));if(b.dataset.v==='plan')drawPlan()}));
$('#rxExt').src=`../img/${IMG[u.t][0]}.jpg`;
$('#rxInt').innerHTML=INT[u.t].slice(0,3).map(i=>`<img src="../img/${i}.jpg" alt="">`).join('');

const mini=$('#miniSvg');const cw=520,chh=520*756/1344;
const vx=Math.max(0,Math.min(1344-cw,u.cx-cw/2)),vy=Math.max(0,Math.min(756-chh,u.cy-chh/2));
mini.setAttribute('viewBox',`${vx} ${vy} ${cw} ${chh}`);$('#mini img').style.cssText=`width:${1344/cw*100}%;height:${756/chh*100}%;left:${-vx/cw*100}%;top:${-vy/chh*100}%;inset:auto;max-width:none;object-fit:fill`;
mini.setAttribute('preserveAspectRatio','none');
mini.innerHTML=MP.map(b=>`<polygon class="bd ${b.n===u.id?'me':''}" points="${b.p}"/>`).join('')+`<text class="tg" x="${u.cx}" y="${u.cy-26}">${u.id}</text>`;

const HL={v:[['hl_pool','hl_poold'],['hl_gar','hl_gard'],['hl_glz','hl_glzd'],['hl_smart','hl_smartd']],g:[['hl_gar','hl_gard2'],['hl_park','hl_parkd'],['hl_glz','hl_glzd'],['hl_smart','hl_smartd']],l:[['hl_ter','hl_terd'],['hl_lift','hl_liftd'],['hl_glz','hl_glzd'],['hl_conc','hl_concd']]};
const hl=()=>{$('#hlG').innerHTML=HL[u.t].map(([a,b],i)=>`<div><small>0${i+1}</small><b>${t(a)}</b><p>${t(b)}</p></div>`).join('')};
const gal=()=>{const caps=['t1','t2','t3','t4','t5'];const pics=[...INT[u.t]];
 $('#galG').innerHTML=pics.map(p=>`<figure><img src="../img/${p}.jpg" alt="" loading="lazy"><figcaption>${t({'int-living':'t1','int-kitchen':'t2','int-bedroom':'t3','int-bath':'t4','int-terrace':'t5'}[p])}</figcaption></figure>`).join('')};
const sim=()=>{const pool=same.filter(x=>x!==u&&(fl?x.apts.some(a=>a.st==='a'):x.st==='a'));const pick=[];for(let i=1;pick.length<3&&i<same.length;i++){const c=same[(ix+i)%same.length];if(pool.includes(c))pick.push(c)}
 $('#simG').innerHTML=pick.map((x,i)=>`<a class="sc2" href="residence.html?id=${x.id}${lq()}"><div class="si"><img src="../img/${IMG[x.t][i%3]}.jpg" alt="" loading="lazy"></div><div class="sr"><b>${x.id}</b><span>${fl?`${x.floors} ${t('k_floors').toLowerCase()} · ${x.apts.length} ${t('k_apts').toLowerCase()}`:`${x.area} m² · ${x.beds} ${t('k_beds').toLowerCase()}`}</span></div></a>`).join('')};

$('#rxReq').addEventListener('click',()=>{const fu=$('#funit');if(fu)fu.value=fl?apt.n:u.id;const r=document.querySelector(`#vform input[name=int][value=${u.t==='v'?'villa':u.t==='g'?'garden':'apt'}]`);if(r)r.checked=true});
$('#rxPrint').addEventListener('click',()=>print());

const all=()=>{card();floorBtns();drawPlan();table();hl();gal();sim()};
all();KG.onLang(all);addEventListener('resize',()=>drawPlan());
})();
