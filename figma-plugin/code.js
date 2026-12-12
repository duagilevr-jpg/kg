figma.showUI(__html__,{width:360,height:560});
const STY={300:'Light',400:'Regular',500:'Medium',600:'SemiBold',700:'Bold',800:'ExtraBold'};
const fontKey=(fam,w)=>fam==='Manrope'?{family:'Manrope',style:STY[Math.round(w/100)*100]||'Regular'}:{family:fam,style:'Regular'};
const loaded={};const fallback={family:'Inter',style:'Regular'};
const limit=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
const errs=[];const say=t=>figma.ui.postMessage({text:t});const pause=()=>new Promise(r=>setTimeout(r,0));
async function ensureFont(f){const k=f.family+'|'+f.style;if(k in loaded)return loaded[k];try{await limit(figma.loadFontAsync(f),15000);loaded[k]=f}catch(e){loaded[k]=null;errs.push('Font '+k+': '+e.message)}return loaded[k]}
const imgCache={};
async function imageHash(src){if(src in imgCache)return imgCache[src];try{const im=await limit(figma.createImageAsync(src),30000);imgCache[src]=im.hash}catch(e){imgCache[src]=null;errs.push('Image '+src.split('/').pop()+': '+e.message)}return imgCache[src]}
function collect(n,set,fonts){if(n.type==='img'&&n.src)set.add(n.src);for(const f of n.fills||[])if(f.type==='img')set.add(f.src);if(n.type==='text')for(const r of n.runs||[])fonts.add(JSON.stringify(fontKey(r.fam,r.w)));for(const c of n.children||[])collect(c,set,fonts)}
async function preload(docs){const set=new Set(),fonts=new Set();docs.forEach(d=>collect(d.root,set,fonts));
 say('Loading fonts…');await ensureFont(fallback);for(const f of fonts)await ensureFont(JSON.parse(f));
 const srcs=[...set];let done=0;say('Loading photos 0/'+srcs.length+'…');
 const q=srcs.slice();const worker=async()=>{while(q.length){const s=q.shift();await imageHash(s);done++;say('Loading photos '+done+'/'+srcs.length+'…')}};
 await Promise.all([worker(),worker(),worker(),worker()])}
const rgb=c=>({r:c.r,g:c.g,b:c.b});
function gradT(a){const r=(a-90)*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return [[c,s,0.5-c/2-s/2],[-s,c,0.5+s/2-c/2]]}
async function paints(list){const out=[];for(const f of list||[]){
 if(f.type==='solid')out.push({type:'SOLID',color:rgb(f.c),opacity:f.c.a});
 else if(f.type==='grad')out.push({type:'GRADIENT_LINEAR',gradientTransform:gradT(f.angle),gradientStops:f.stops.map(s=>({position:Math.min(1,Math.max(0,s.p)),color:{r:s.c.r,g:s.c.g,b:s.c.b,a:s.c.a}}))});
 else if(f.type==='img'){const h=await imageHash(f.src);if(h)out.push({type:'IMAGE',imageHash:h,scaleMode:'FILL'})}}return out}
function applyBox(node,n){
 if('cornerRadius' in node&&n.radius){const [a,b,c,d]=n.radius;if(a===b&&b===c&&c===d)node.cornerRadius=a;else{node.topLeftRadius=a;node.topRightRadius=b;node.bottomRightRadius=c;node.bottomLeftRadius=d}}
 if(n.strokes){node.strokes=[{type:'SOLID',color:rgb(n.strokes.c),opacity:n.strokes.c.a}];node.strokeAlign='INSIDE';const [t,r,b,l]=n.strokes.w;if(t===r&&r===b&&b===l)node.strokeWeight=t;else if('strokeTopWeight' in node){node.strokeTopWeight=t;node.strokeRightWeight=r;node.strokeBottomWeight=b;node.strokeLeftWeight=l}}
 if(n.opacity!=null&&n.opacity<1)node.opacity=n.opacity;
 if(n.effects&&n.effects.length){try{node.effects=n.effects.map(e=>({type:'BACKGROUND_BLUR',radius:e.r,visible:true}))}catch(e){try{node.effects=n.effects.map(e=>({type:'BACKGROUND_BLUR',blurType:'NORMAL',radius:e.r,visible:true}))}catch(e2){}}}}
let count=0;const shift=new Map(),hug=new Set();
let cur='';
async function make(n){try{return await make0(n)}catch(e){errs.push(cur+' › '+(n.name||n.type)+': '+e.message);return null}}
async function make0(n){count++;if(count%25===0){say('Building '+cur+'… '+count+' layers');await pause()}
 const W=Math.max(0.01,n.w),H=Math.max(0.01,n.h);
 if(n.type==='text'){const t=figma.createText();const first=fontKey(n.runs[0].fam,n.runs[0].w);const f0=(await ensureFont(first))||(await ensureFont(fallback));t.fontName=f0;
  const chars=n.runs.map(r=>r.t).join('');t.characters=chars;let i=0;
  for(const r of n.runs){const e=i+r.t.length;if(e>i){const f=(await ensureFont(fontKey(r.fam,r.w)))||f0;t.setRangeFontName(i,e,f);t.setRangeFontSize(i,e,Math.max(1,r.size));t.setRangeFills(i,e,[{type:'SOLID',color:rgb(r.c),opacity:r.c.a*(r.op??1)}]);if(r.ls)t.setRangeLetterSpacing(i,e,{value:r.ls,unit:'PIXELS'});if(r.u)t.setRangeTextDecoration(i,e,'UNDERLINE')}i=e}
  t.lineHeight={value:n.lh,unit:'PIXELS'};t.textAlignHorizontal=n.align;t.name=n.name||chars.slice(0,40);if(n.opacity!=null&&n.opacity<1)t.opacity=n.opacity;
  const lines=n.lines||Math.max(1,Math.round(H/n.lh));let dx=0;
  if(lines===1&&chars.indexOf('\n')<0){t.textAutoResize='WIDTH_AND_HEIGHT';const nw=t.width;if(nw<=W){t.textAutoResize='HEIGHT';t.resize(W,Math.max(1,t.height))}else{hug.add(t.id);dx=n.align==='CENTER'?(W-nw)/2:n.align==='RIGHT'?W-nw:0}}
  else{t.textAutoResize='HEIGHT';t.resize(W,H);let k=1;while(t.height>H+n.lh*.5&&k<1.16){k+=.02;t.resize(W*k,H)}dx=n.align==='CENTER'?(W-W*k)/2:n.align==='RIGHT'?W-W*k:0}
  shift.set(t.id,dx);return t}
 if(n.type==='img'){const r=figma.createRectangle();r.name=n.name||'Photo';r.resize(W,H);r.fills=await paints([{type:'img',src:n.src}]);applyBox(r,n);return r}
 if(n.type==='rect'){const r=figma.createRectangle();r.name=n.name||'Shape';r.resize(W,H);r.fills=await paints(n.fills);applyBox(r,n);return r}
 if(n.type==='svg'){try{const s=figma.createNodeFromSvg(n.svg);s.name=n.name||'Icon';s.resize(W,H);s.clipsContent=true;if(n.opacity<1)s.opacity=n.opacity;return s}catch(e){return null}}
 const f=figma.createFrame();f.name=n.name||'Frame';f.resize(W,H);f.fills=await paints(n.fills);f.clipsContent=!!n.clip;applyBox(f,n);
 const L=n.layout;
 if(L){const P=v=>Math.max(0,Math.round((v||0)*100)/100);f.layoutMode=L.mode;f.itemSpacing=P(L.gap);f.paddingTop=P(L.pa.t);f.paddingBottom=P(L.pa.b);f.paddingLeft=P(L.pa.l);f.paddingRight=P(L.pa.r);f.primaryAxisAlignItems='MIN';f.counterAxisAlignItems=L.cross||'MIN';f.primaryAxisSizingMode='FIXED';f.counterAxisSizingMode='FIXED';f.resize(W,H)}
 for(const c of n.children||[]){const cn=await make(c);if(!cn)continue;try{f.appendChild(cn)}catch(e){errs.push(cur+' › append '+(c.name||'')+': '+e.message);try{cn.remove()}catch(_){}continue}
  if(L&&!c.abs){if(cn.type==='TEXT'){try{cn.layoutSizingHorizontal=hug.has(cn.id)?'HUG':'FIXED';cn.layoutSizingVertical='HUG'}catch(e){}}else if('layoutSizingHorizontal' in cn){try{cn.layoutSizingHorizontal='FIXED';cn.layoutSizingVertical='FIXED'}catch(e){}}}
  else{if(L)cn.layoutPositioning='ABSOLUTE';cn.x=c.x-n.x+(shift.get(cn.id)||0);cn.y=c.y-n.y}}
 if(L)f.resize(W,H);return f}
figma.ui.onmessage=async m=>{if(m.type!=='build')return;count=0;errs.length=0;
 try{await preload(m.docs);
  let page=figma.currentPage;let x=0;for(const ch of page.children)x=Math.max(x,ch.x+ch.width+200);const made=[];
  for(const d of m.docs){cur=d.name;say('Building '+d.name+'…');await pause();const root=d.root;root.x=0;root.y=0;const node=await make(root);if(!node)continue;node.name=d.name;page.appendChild(node);node.x=x;node.y=0;x+=node.width+200;made.push(node)}
  if(made.length)figma.viewport.scrollAndZoomIntoView(made);
  figma.ui.postMessage({text:'Done: '+count+' layers'+(errs.length?' · '+errs.length+' issue(s)':''),errors:errs.slice(0,30),done:true})}
 catch(e){figma.ui.postMessage({text:'Error: '+(e&&e.message||e),errors:errs.slice(0,30),done:true})}};
