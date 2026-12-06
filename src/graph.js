// The graph itself: simulation, canvas, side panels. start() returns a cleanup function.
import { tr, locale } from './i18n.js';
import { ICON } from './view.js';
export function start(root, DATA, ctx, reload, keep){
let dead=false,raf=0;const offs=[],timers=new Set();
const on=(t,ev,fn)=>{t.addEventListener(ev,fn);offs.push(()=>t.removeEventListener(ev,fn))};
const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!dead)fn()},ms);timers.add(id);return id};
const ROOT=DATA.root.replace(/\/$/,'');
function act(a,n){
  n=n.real||n;   // presentation mode: the masked node keeps its real one for navigation only
  if(a==='file')ctx.navigate('/files?path='+encodeURIComponent(ROOT+'/'+n.path));
  else if(a==='dir')ctx.navigate('/files?path='+encodeURIComponent(ROOT+'/'+n.dir));
  else if(a==='session')ctx.navigate('/sessions?path='+encodeURIComponent(n.tpath)+'&session='+encodeURIComponent(n.sid));
  else if(a==='new')ctx.navigate('/sessions?path='+encodeURIComponent(n.dir)+'&new=1');
}

const TAU=Math.PI*2, $=s=>root.querySelector(s);
// ---------- theme: the app's colours, resolved to rgb for the canvas ----------
const px=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const RGB={};
function toRGB(c){let v=RGB[c];if(v)return v;px.clearRect(0,0,1,1);px.fillStyle='#000';px.fillStyle=c;px.fillRect(0,0,1,1);const d=px.getImageData(0,0,1,1).data;return RGB[c]=[d[0],d[1],d[2]]}
function rgba(c,a){const v=toRGB(c);return `rgba(${v[0]},${v[1]},${v[2]},${a})`}
const cs0=getComputedStyle(root),tv=(k,f)=>(cs0.getPropertyValue(k)||'').trim()||f;
const TH={bg:tv('--background','#0a0a0c'),fg:tv('--foreground','#f4f4f5'),mute:tv('--muted-foreground','#a1a1aa'),pop:tv('--popover','#18181b')};
const bgv=toRGB(TH.bg),DARK=(bgv[0]*.3+bgv[1]*.59+bgv[2]*.11)<128;
TH.bgs=`rgb(${bgv.join(',')})`;TH.bad=tv('--destructive','#ef4444');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TYPES={
  project:{lab:tr('Project'),col:DARK?'#e4e4e7':'#3f3f46',desc:tr('a working folder')},
  topic:{lab:tr('Topic'),col:DARK?'#60a5fa':'#3b82f6',desc:tr('a subject, where sessions live')},
  claude:{lab:tr('Instructions'),col:'#a78bfa',desc:tr('CLAUDE.md: what Claude must know')},
  memory:{lab:tr('Memory'),col:DARK?'#22d3ee':'#06b6d4',desc:tr('memory.md: what was learned')},
  plan:{lab:tr('Plan'),col:DARK?'#fbbf24':'#f59e0b',desc:tr('a project in progress, a roadmap')},
  skill:{lab:tr('Skill'),col:'#f472b6',desc:tr('a reusable recipe')},
  doc:{lab:tr('Doc'),col:DARK?'#a1a1aa':'#8b8b94',desc:tr('README, notes, guides')},
  session:{lab:tr('Session'),col:'#34d399',desc:tr('a conversation with Claude')}};
const LINKS={
  tree:{lab:tr('Contains'),col:'#71717a',dash:null},
  link:{lab:tr('File → file'),col:'#a78bfa',dash:null},
  mention:{lab:tr('Mentions a topic'),col:'#60a5fa',dash:[4,4]},
  in:{lab:tr('Session of the topic'),col:DARK?'#3f3f46':'#c4c4cc',dash:null},
  wrote:{lab:tr('Session wrote'),col:'#34d399',dash:[3,5]},
  read:{lab:tr('Session read'),col:'#10b981',dash:[1,4]}};
// ---------- icons (same shapes in SVG and canvas) ----------
function shapePath(c,k,x,y,r){
  c.beginPath();
  switch(k){
    case 'project':c.arc(x,y,r,0,TAU);break;
    case 'topic':for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath();break;
    case 'claude':case 'doc':{const w=r*.78,h=r,f=r*.45;c.moveTo(x-w,y-h);c.lineTo(x+w-f,y-h);c.lineTo(x+w,y-h+f);c.lineTo(x+w,y+h);c.lineTo(x-w,y+h);c.closePath();break}
    case 'memory':{const w=r*.85,h=r*.95,e=r*.32;c.moveTo(x-w,y-h+e);c.lineTo(x-w,y+h-e);c.ellipse(x,y+h-e,w,e,0,Math.PI,0,true);c.lineTo(x+w,y-h+e);c.ellipse(x,y-h+e,w,e,0,0,TAU);break}
    case 'plan':c.moveTo(x,y-r*1.1);c.lineTo(x+r*1.05,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r*1.05,y);c.closePath();break;
    case 'skill':{const P=[[.25,-1.1],[-.7,.18],[-.05,.18],[-.3,1.1],[.7,-.22],[.05,-.22]];P.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x+a*r,y+b*r));c.closePath();break}
    case 'session':c.roundRect(x-r,y-r*.78,r*2,r*1.4,r*.5);c.moveTo(x-r*.35,y+r*.58);c.lineTo(x-r*.7,y+r*1.1);c.lineTo(x+r*.15,y+r*.58);break;
  }
}
function svgIcon(k,col,s=16){
  const r=s*.36,x=s/2,y=s/2;let d='';
  const P=a=>a.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')+'Z';
  switch(k){
    case 'project':d=`<circle cx="${x}" cy="${y}" r="${r*1.1}"/>`;break;
    case 'topic':d=`<path d="${P([...Array(6)].map((_,i)=>{const a=Math.PI/6+i*Math.PI/3;return[x+r*1.15*Math.cos(a),y+r*1.15*Math.sin(a)]}))}"/>`;break;
    case 'claude':case 'doc':{const w=r*.8,h=r*1.1,f=r*.5;d=`<path d="${P([[x-w,y-h],[x+w-f,y-h],[x+w,y-h+f],[x+w,y+h],[x-w,y+h]])}"/>`+(k==='claude'?`<path d="M${x-w*.5} ${y}h${w}M${x-w*.5} ${y+h*.45}h${w*.7}" stroke="#0008" stroke-width="1.2"/>`:'');break}
    case 'memory':{const w=r*.9,h=r*1.05,e=r*.35;d=`<path d="M${x-w} ${y-h+e}V${y+h-e}A${w} ${e} 0 0 0 ${x+w} ${y+h-e}V${y-h+e}Z"/><ellipse cx="${x}" cy="${y-h+e}" rx="${w}" ry="${e}" style="filter:brightness(1.3)"/>`;break}
    case 'plan':d=`<path d="${P([[x,y-r*1.15],[x+r*1.1,y],[x,y+r*1.15],[x-r*1.1,y]])}"/>`;break;
    case 'skill':d=`<path d="${P([[.25,-1.1],[-.7,.18],[-.05,.18],[-.3,1.1],[.7,-.22],[.05,-.22]].map(([a,b])=>[x+a*r*1.1,y+b*r*1.1]))}"/>`;break;
    case 'session':d=`<rect x="${x-r*1.1}" y="${y-r*.85}" width="${r*2.2}" height="${r*1.5}" rx="${r*.55}"/><path d="M${x-r*.4} ${y+r*.6}L${x-r*.75} ${y+r*1.2}L${x+r*.15} ${y+r*.6}Z"/>`;break;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="${col}">${d}</svg>`;
}
// ---------- data ----------
const now=DATA.generated, DAY=86400;
$('#reload').title=tr('Recompute the map (data from {0})',new Date(now*1000).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));$('#reload').onclick=()=>{$('#reload').classList.add('spin');reload({fresh:true})};
const N=DATA.nodes.map((n,i)=>({...n,i,x:0,y:0,vx:0,vy:0,out:[],inn:[],v:0,tv:0,h:0,flags:[]}));
const byId=new Map(N.map(n=>[n.id,n]));
const E=DATA.edges.map((e,i)=>({s:byId.get(e.s),t:byId.get(e.t),k:e.k,ph:Math.random()})).filter(e=>e.s&&e.t);
E.forEach(e=>{e.s.out.push(e);e.t.inn.push(e)});
const projNodes=N.filter(n=>n.kind==='project');
const PCOL={};
projNodes.sort((a,b)=>a.label.localeCompare(b.label)).forEach((p,i)=>{const h=(i*137.5+210)%360;PCOL[p.label]=DARK?`hsl(${h} 68% 63%)`:`hsl(${h} 62% 47%)`});
PCOL['(workspace)']=DARK?'#d4d4d8':'#52525b';
N.forEach(n=>{
  n.deg=n.out.length+n.inn.length;
  n.links=n.out.concat(n.inn).filter(e=>e.k!=='tree').length;
  n.proj=n.kind==='project'?n:byId.get('p:'+n.project)||null;
  n.topic=n.where?byId.get('t:'+n.where):null;
  if(n.kind==='topic')n.topic=n;
  n.isRecent=n.kind==='session'&&now-n.updated<1.5*DAY;
});
projNodes.forEach(p=>p.members=N.filter(n=>n.proj===p&&n!==p));
const BASE={project:13,topic:7.5,claude:5.2,memory:5.2,plan:5.6,skill:5.6,doc:4.4,session:4};
N.forEach(n=>{n.r=BASE[n.kind]+(n.kind==='project'?Math.sqrt(n.members.length)*.9:n.kind==='topic'?Math.min(Math.sqrt(n.deg)*.7,5):n.kind==='session'?0:Math.min(Math.sqrt(n.links)*.8,4));
  n.q=n.kind==='topic'?90:n.kind==='session'?18:30});
// health
N.forEach(n=>{
  if(n.kind==='memory'&&!/(^|\/)memory\.md$/.test(n.path)&&!n.inn.some(e=>['link','wrote','read'].includes(e.k)))n.flags.push(tr('Forgotten side memories')+'|'+tr('Side memory never mentioned nor opened'));
  if(n.kind==='memory'&&n.size>12000)n.flags.push(tr('Memories to compact')+'|'+tr('Heavy memory ({0} KB): compact it',Math.round(n.size/1000)));
  if(n.kind==='topic'&&!n.inn.some(e=>e.k==='in'&&now-e.s.updated<21*DAY))n.flags.push(tr('Dormant topics')+'|'+tr('No session for 21 days'));
  if(n.kind==='plan'&&now-n.mtime>21*DAY)n.flags.push(tr('Plans to close or archive')+'|'+tr('Plan untouched for {0} days',Math.round((now-n.mtime)/DAY)));
});
// ---------- initial layout: projects on a spiral, children around ----------
projNodes.forEach((p,i)=>{const a=i*2.399,d=140*Math.sqrt(i+.5);p.x=Math.cos(a)*d;p.y=Math.sin(a)*d});
N.forEach(n=>{if(n.kind==='project')return;const a=Math.random()*TAU,base=n.topic&&n.topic!==n?n.topic:n.proj;
  const bx=base?base.x:0,by=base?base.y:0;n.x=bx+Math.cos(a)*(8+Math.random()*30);n.y=by+Math.sin(a)*(8+Math.random()*30)});
// ---------- state ----------
const st={mode:'global',focus:null,depth:2,projs:new Set(),kinds:new Set(Object.keys(TYPES)),ek:new Set(Object.keys(LINKS)),crons:localStorage.getItem('vector.agents')==='1',day0:null,day1:null,color:'type',groups:true,anim:true};
// time axis: from the start of the chosen period to today, by day (by week past 10 weeks)
const born=n=>n.created||n.updated;
const PERIOD=DATA.days||0,SINCE=Math.min(DATA.since||now-21*DAY,now-6*DAY);
const SPAN=Math.ceil((now-SINCE)/DAY)+1,STEP=SPAN>70?7*DAY:DAY;
const days=[];{const d0=new Date(SINCE*1000);d0.setHours(0,0,0,0);if(STEP>DAY)d0.setDate(d0.getDate()-((d0.getDay()+6)%7));for(let t=d0.getTime()/1000;t<=now;t+=STEP)days.push(t)}
const LAST=days.length-1;st.day1=LAST;
const PLAB=PERIOD===21?tr('last 21 days'):PERIOD===60?tr('last 2 months'):tr('since {0}',new Date(days[0]*1000).toLocaleDateString(locale(),{day:'numeric',month:'short'}));
const fmtD=(t,o)=>new Date(t*1000).toLocaleDateString(locale(),o);
// ---------- side lists ----------
function buildLeft(){
  const pc=$('#projs');pc.innerHTML='';
  projNodes.slice().sort((a,b)=>b.members.length-a.members.length).forEach(p=>{
    const d=document.createElement('div');d.className='row';d.dataset.p=p.label;
    d.innerHTML=`<span class="sw" style="background:${PCOL[p.label]}"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.label)}</span><span class="n">${p.members.length}</span>`;
    d.onclick=ev=>{if(ev.metaKey||ev.ctrlKey||ev.shiftKey){st.projs.has(p.label)?st.projs.delete(p.label):st.projs.add(p.label)}else{st.projs=st.projs.size===1&&st.projs.has(p.label)?new Set():new Set([p.label])}
      if(st.mode==='local'){leaveLocal();st.mode='global';st.focus=null;syncMode()}refresh(true)};
    d.onmouseenter=()=>{hoverExt=p};d.onmouseleave=()=>{hoverExt=null};
    pc.append(d)});
  $('#allp').onclick=()=>{st.projs=new Set();refresh(true)};
  const kc=$('#kinds');
  for(const[k,t] of Object.entries(TYPES)){const d=document.createElement('div');d.className='row';d.title=t.desc;
    d.innerHTML=`${svgIcon(k,t.col,16)}<span>${t.lab}</span><span class="n">${N.filter(n=>n.kind===k).length}</span>`;
    d.onclick=()=>{st.kinds.has(k)?st.kinds.delete(k):st.kinds.add(k);d.classList.toggle('off');refresh()};kc.append(d)}
  const ec=$('#ekinds');
  for(const[k,t] of Object.entries(LINKS)){const d=document.createElement('div');d.className='row';
    d.innerHTML=`<span class="line" style="border-color:${t.col};border-top-style:${t.dash?'dashed':'solid'}"></span><span>${t.lab}</span><span class="n">${E.filter(e=>e.k===k).length}</span>`;
    d.onclick=()=>{st.ek.has(k)?st.ek.delete(k):st.ek.add(k);d.classList.toggle('off');refresh()};ec.append(d)}
}
buildLeft();
// ---------- timeline ----------
const bars=$('#bars');let sessByDay=[];
function rebars(){
  sessByDay=days.map(d=>N.filter(n=>n.kind==='session'&&born(n)>=d&&born(n)<d+STEP&&(st.crons||!(n.source==='agent'||n.cron))));
  const maxB=Math.max(...sessByDay.map(a=>a.length),1);bars.replaceChildren();
  bars.style.gap=days.length>40?'2px':'3px';
  days.forEach((d,i)=>{const b=document.createElement('div');b.style.height=(4+28*sessByDay[i].length/maxB)+'px';
  b.title=tr('{0}: {1} new session(s)',(STEP>DAY?tr('week of '):'')+fmtD(d,{weekday:STEP>DAY?undefined:'short',day:'numeric',month:'short'}),sessByDay[i].length);
  const every=Math.max(1,Math.ceil(days.length/9));if(i%every===0||i===LAST)b.innerHTML=`<span>${fmtD(d,{day:'numeric',month:'numeric'})}</span>`;
  b.onclick=()=>{stopPlay();st.day1=i;refresh()};b.ondblclick=()=>{st.day1=LAST;refresh()};
  b.onmouseenter=()=>{hoverDay=i};b.onmouseleave=()=>{hoverDay=null};bars.append(b)});
  if(typeof syncBars==='function')syncBars()}
rebars();
var hoverDay=null,playT=null;
function stopPlay(){clearInterval(playT);playT=null;$('#play').innerHTML=ICON.play}
$('#play').onclick=()=>{if(playT)return stopPlay();st.day1=0;refresh();$('#play').innerHTML=ICON.pause;
  playT=setInterval(()=>{if(st.day1>=LAST)return stopPlay();st.day1++;refresh()},Math.max(140,Math.min(420,9000/days.length)))};
function syncBars(){[...bars.children].forEach((b,i)=>b.classList.toggle('in',i<=st.day1));
  $('#tlr').textContent=st.day1===LAST?PLAB:tr('up to {0}',fmtD(Math.min(now,days[st.day1]+STEP-DAY),{day:'numeric',month:'short'}))}
// ---------- visibility ----------
let V=[],VE=[],alpha=1,alphaT=0;
function sessionOk(n){if(n.kind!=='session')return true;if(born(n)>=days[st.day1]+STEP)return false;if(!st.crons&&(n.source==='agent'||n.cron))return false;return true}
function refresh(refit){
  let base=N.filter(n=>st.kinds.has(n.kind)&&sessionOk(n)&&(!st.projs.size||st.projs.has(n.project)));
  let set=new Set(base);
  let edges=E.filter(e=>st.ek.has(e.k)&&set.has(e.s)&&set.has(e.t));
  if(st.mode==='local'&&st.focus){
    const adj=new Map();const push=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)};
    E.filter(e=>st.ek.has(e.k)&&sessionOk(e.s)&&sessionOk(e.t)&&st.kinds.has(e.s.kind)&&st.kinds.has(e.t.kind)).forEach(e=>{push(e.s,e.t);push(e.t,e.s)});
    let fr=[st.focus],seen=new Set(fr),rings=[];const par=new Map();
    for(let d=0;d<st.depth;d++){const nx=[];fr.forEach(n=>(adj.get(n)||[]).forEach(m=>{if(!seen.has(m)&&(d<1||m.kind!=='project')){seen.add(m);nx.push(m);par.set(m,n)}}));rings.push(nx);fr=nx}
    set=seen;radial(st.focus,rings,par);edges=E.filter(e=>st.ek.has(e.k)&&set.has(e.s)&&set.has(e.t));
  }
  const linked=new Set();edges.forEach(e=>{linked.add(e.s);linked.add(e.t)});
  N.forEach(n=>n.tv=set.has(n)&&(linked.has(n)||n===st.focus||n.kind==='project')?1:0);
  V=N.filter(n=>n.tv);VE=edges.filter(e=>e.s.tv&&e.t.tv);
  // nodes appearing: start next to a visible neighbour so they grow out of it
  V.forEach(n=>{if(n.v<.05){const nb=n.out.concat(n.inn).map(e=>e.s===n?e.t:e.s).find(m=>m.v>.5);if(nb){n.x=nb.x+(Math.random()-.5)*12;n.y=nb.y+(Math.random()-.5)*12;n.vx=n.vy=0}}});
  alpha=Math.max(alpha,.55);
  root.querySelectorAll('#projs .row').forEach(r=>r.classList.toggle('off',st.projs.size>0&&!st.projs.has(r.dataset.p)));
  syncBars();badges();
  if(refit)later(fit,st.mode==='local'?30:250);
  if(!sel||st.mode==='health')overview();
}
// ---------- radial layout of the "Around" view: rings by distance, animated ----------
const KORD=['project','topic','claude','memory','plan','skill','doc','session'];
function radial(f,rings,par){
  N.forEach(n=>{if(!n.home)n.home=[n.x,n.y]});
  N.forEach(n=>n.goal=null);
  const cx0=f.home[0],cy0=f.home[1];f.goal=[cx0,cy0];
  let R=0;const ang=new Map([[f,0]]);
  rings.forEach((ring,d)=>{
    if(d===0)ring.sort((a,b)=>KORD.indexOf(a.kind)-KORD.indexOf(b.kind)||a.label.localeCompare(b.label));
    else ring.sort((a,b)=>(ang.get(par.get(a))||0)-(ang.get(par.get(b))||0)||KORD.indexOf(a.kind)-KORD.indexOf(b.kind));
    R+=Math.max(d?120:95,ring.length*22/TAU-R*.5);
    ring.forEach((n,i)=>{const a=-Math.PI/2+i/ring.length*TAU+(d?.5/ring.length*TAU:0);ang.set(n,a);n.goal=[cx0+Math.cos(a)*R,cy0+Math.sin(a)*R]})});
}
function unradial(){N.forEach(n=>{if(n.home){n.goal=n.home}});later(()=>N.forEach(n=>{if(st.mode!=='local'){n.goal=null;n.home=null}}),1800)}
// ---------- simulation ----------
function step(){
  for(const n of N)if(n.goal&&n!==drag){n.x+=(n.goal[0]-n.x)*.09;n.y+=(n.goal[1]-n.y)*.09;n.vx=n.vy=0}
  if(st.mode==='local')return;
  alpha+=(alphaT-alpha)*.03;
  if(alpha<.003)return;
  const A=V,cs=90,grid=new Map();
  for(const n of A){const k=Math.floor(n.x/cs)*65536+Math.floor(n.y/cs);let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(n)}
  for(const n of A){const gx=Math.floor(n.x/cs),gy=Math.floor(n.y/cs);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const g=grid.get((gx+i)*65536+gy+j);if(!g)continue;
      for(const m of g){if(m.i<=n.i)continue;let dx=n.x-m.x,dy=n.y-m.y,d2=dx*dx+dy*dy;if(d2>cs*cs)continue;if(d2<.01){dx=Math.random()-.5;dy=Math.random()-.5;d2=.1}
        const d=Math.sqrt(d2);let f=Math.sqrt(n.q*m.q)/d2*alpha*.9;
        const min=n.r+m.r+3;if(d<min)f+=(min-d)/d*.5;
        n.vx+=dx*f;n.vy+=dy*f;m.vx-=dx*f;m.vy-=dy*f}}}
  // clusters: projects keep their distance (disc radius from member count)
  const P=A.filter(n=>n.kind==='project');
  for(const p of P)p.R=24+Math.sqrt(p.members.filter(m=>m.tv).length)*17;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1;const min=a.R+b.R+30;
    if(d<min){const f=(min-d)/d*.08*alpha*4;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}}
  for(const e of VE){const a=e.s,b=e.t;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
    let L,s;switch(e.k){case 'tree':L=a.kind==='project'?a.R*.55:a.r+b.r+16;s=.08;break;case 'in':L=a.r+b.r+12;s=.07;break;
      case 'wrote':case 'read':L=60;s=.004;break;default:L=80;s=a.project===b.project?.012:.0015}
    const f=(d-L)/d*s*alpha*3;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}
  for(const n of A){
    if(n.kind==='project'){n.vx-=n.x*.0012*alpha;n.vy-=n.y*.0012*alpha}
    else if(n.proj&&n.proj.tv){const p=n.proj,dx=p.x-n.x,dy=p.y-n.y,d=Math.hypot(dx,dy);if(d>p.R*.75){const f=(d-p.R*.75)/d*.03*alpha;n.vx+=dx*f;n.vy+=dy*f;p.vx-=dx*f*.05;p.vy-=dy*f*.05}}
    else{n.vx-=n.x*.002*alpha;n.vy-=n.y*.002*alpha}
  }
  for(const n of A){if(n===drag||n.goal)continue;n.vx*=.62;n.vy*=.62;const sp=Math.hypot(n.vx,n.vy);if(sp>30){n.vx*=30/sp;n.vy*=30/sp}n.x+=n.vx;n.y+=n.vy}
}
// ---------- render ----------
const cv=$('#cv'),cx=cv.getContext('2d');let W=0,H=0,dpr=1;
const zc=document.createElement('canvas'),zx=zc.getContext('2d');
function size(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
const ro=new ResizeObserver(()=>{size();lastKey=''});ro.observe(cv);size();
const cam={x:0,y:0,z:.5},tgt={x:0,y:0,z:.5};
let hover=null,sel=null,drag=null,hoverExt=null,hl=0,T=0,frame=0;
const colOf=n=>(n.kind==='project'||n.kind==='topic'||st.color==='project')?PCOL[n.project]||TH.mute:TYPES[n.kind].col;
const toS=(x,y)=>[(x*cam.z+cam.x+W/2),(y*cam.z+cam.y+H/2)];
let hullCache=[];const SPR={};
function sprite(c,stops){const k=c+stops;if(SPR[k])return SPR[k];const o=document.createElement('canvas');o.width=o.height=128;const g=o.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,64);
  stops.split(',').forEach(p=>{const[a,o2]=p.split(':').map(Number);gr.addColorStop(a,rgba(c,o2))});g.fillStyle=gr;g.fillRect(0,0,128,128);return SPR[k]=o}
const HS=new Map();
function hulls(){hullCache=[];for(const p of projNodes){if(p.v<=.02){HS.delete(p);continue}const m=p.members.filter(n=>n.v>.3);let x=p.x,y=p.y,r=p.r*2.2;
  if(m.length){let sx=p.x,sy=p.y;for(const n of m){sx+=n.x;sy+=n.y}sx/=m.length+1;sy/=m.length+1;const ds=m.map(n=>Math.hypot(n.x-sx,n.y-sy)).sort((a,b)=>a-b);x=sx;y=sy;r=(ds[Math.floor(ds.length*.92)]||20)+26}
  let h=HS.get(p);if(!h){h={p,x,y,r};HS.set(p,h)}else{h.x+=(x-h.x)*.25;h.y+=(y-h.y)*.25;h.r+=(r-h.r)*.12}h.a=p.v;hullCache.push(h)}}
let lastKey='';
function draw(ts){
  if(dead)return;raf=requestAnimationFrame(draw);
  T=ts/1000;
  const moving=N.some(n=>n.goal&&Math.abs(n.goal[0]-n.x)+Math.abs(n.goal[1]-n.y)>.3);
  if(drag&&ptr){const p=world({clientX:ptr[0],clientY:ptr[1]});drag.x=p.x;drag.y=p.y;drag.vx=drag.vy=0}
  step();
  const dc=Math.abs(tgt.x-cam.x)+Math.abs(tgt.y-cam.y)+Math.abs(tgt.z-cam.z)*500;
  cam.x+=(tgt.x-cam.x)*.14;cam.y+=(tgt.y-cam.y)*.14;cam.z+=(tgt.z-cam.z)*.14;
  let dv=0;for(const n of N){const d=n.tv-n.v;if(d){n.v+=d*.09;if(Math.abs(d)<.005)n.v=n.tv;dv+=Math.abs(d)}}
  const fN=hover||sel||hoverExt;
  const key=[fN?.id,hoverDay,st.mode,st.color,st.groups,st.anim,W,H].join('|');
  const busy=alpha>.003||moving||dc>.05||dv>.01||Math.abs((fN?1:0)-hl)>.01||N.some(n=>Math.abs(n.h-((!fN)?1:n.h>.5?1:0))>.02)||(fN&&st.anim)||drag||key!==lastKey;
  if(!busy)return;
  lastKey=key;frame++;
  const focusN=hover||sel||hoverExt;
  hl+=((focusN?1:0)-hl)*.15;
  const nb=new Set();if(focusN){nb.add(focusN);if(focusN.kind==='project'&&focusN===hoverExt)focusN.members.forEach(m=>nb.add(m));focusN.out.concat(focusN.inn).forEach(e=>{nb.add(e.s);nb.add(e.t)})}
  const dayHL=hoverDay!=null?new Set(sessByDay[hoverDay]):null;
  for(const n of N){const want=(!focusN||nb.has(n))&&(!dayHL||dayHL.has(n)||n.kind!=='session')?1:0;n.h+=(want-n.h)*.18}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  cx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*(W/2+cam.x),dpr*(H/2+cam.y));
  const z=cam.z,health=st.mode==='health';
  // project zones
  hulls();
  // project zones: soft blobs drawn on a quarter-resolution layer (blurred anyway), then scaled up in one draw
  if(st.groups){const q=.25,zw=Math.ceil(W*q),zh=Math.ceil(H*q);if(zc.width!==zw||zc.height!==zh){zc.width=zw;zc.height=zh}else{zx.setTransform(1,0,0,1,0,0);zx.clearRect(0,0,zw,zh)}zx.setTransform(q*z,0,0,q*z,q*(W/2+cam.x),q*(H/2+cam.y));
    for(const h of hullCache){const c=PCOL[h.p.label];
      zx.globalAlpha=h.a*(health?.4:1)*(focusN&&!nb.has(h.p)&&hoverExt!==h.p?.5:1);zx.drawImage(sprite(c,'0:.09,.75:.05,1:0'),h.x-h.r,h.y-h.r,h.r*2,h.r*2)}
    zx.globalAlpha=1;cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(zc,0,0,W,H);
    cx.setTransform(dpr*z,0,0,dpr*z,dpr*(W/2+cam.x),dpr*(H/2+cam.y));
    const he=hoverExt&&HS.get(hoverExt);if(he){cx.strokeStyle=rgba(PCOL[he.p.label],.45);cx.lineWidth=1/z;cx.setLineDash([2/z,5/z]);cx.beginPath();cx.arc(he.x,he.y,he.r,0,TAU);cx.stroke();cx.setLineDash([])}}
  if(st.mode==='local'&&st.focus&&st.focus.goal){const f=st.focus;const rs=[...new Set(V.filter(n=>n.goal&&n!==f).map(n=>Math.round(Math.hypot(n.goal[0]-f.goal[0],n.goal[1]-f.goal[1]))))];
    cx.strokeStyle=rgba(TH.fg,.09);cx.lineWidth=1/z;cx.setLineDash([3/z,6/z]);rs.forEach(r=>{cx.beginPath();cx.arc(f.goal[0],f.goal[1],r,0,TAU);cx.stroke()});cx.setLineDash([])}
  // edges
  const dim=1-.86*hl;
  const curve=e=>e.k==='link'||e.k==='mention'||e.k==='wrote'||e.k==='read';
  const ctrl=e=>{const mx=(e.s.x+e.t.x)/2,my=(e.s.y+e.t.y)/2,dx=e.t.x-e.s.x,dy=e.t.y-e.s.y;return[mx-dy*.18,my+dx*.18]};
  for(const k of Object.keys(LINKS)){if(!st.ek.has(k))continue;const L=LINKS[k];
    for(const layer of [0,1]){ // 0: dimmed, 1: highlighted
      cx.beginPath();let any=false;
      for(const e of VE){if(e.k!==k)continue;const on=focusN&&(e.s===focusN||e.t===focusN);if((layer===1)!==!!on)continue;
        const a=Math.min(e.s.v,e.t.v);if(a<.05)continue;any=true;cx.moveTo(e.s.x,e.s.y);if(curve(e)){const[c1,c2]=ctrl(e);cx.quadraticCurveTo(c1,c2,e.t.x,e.t.y)}else cx.lineTo(e.t.x,e.t.y)}
      if(!any)continue;
      const base=k==='tree'?.28:k==='in'?.35:k==='link'?.45:k==='mention'?.32:.5;
      cx.strokeStyle=k==='tree'&&layer===0?rgba(TH.mute,base*dim*(health?.5:1)*(DARK?1:.9)):rgba(L.col,layer?.95:base*dim*(health?.4:1));
      cx.lineWidth=(layer?1.8:k==='tree'?.8:1)/z;
      if(L.dash&&(layer||z>.6)){cx.setLineDash(L.dash.map(v=>v/z));cx.lineDashOffset=layer&&st.anim?-T*14/z:0}else cx.setLineDash([]);
      cx.stroke()}}
  cx.setLineDash([]);
  // flowing particles: what sessions wrote, and around the focused node
  if(st.anim){for(const e of VE){const on=focusN&&(e.s===focusN||e.t===focusN);if(!on)continue;if(Math.min(e.s.v,e.t.v)<.3)continue;
    const n=on?2:1;for(let j=0;j<n;j++){const t=(T*(on?.45:.3)+e.ph+j/n)%1;const[c1,c2]=curve(e)?ctrl(e):[(e.s.x+e.t.x)/2,(e.s.y+e.t.y)/2];
      const u=1-t,px=u*u*e.s.x+2*u*t*c1+t*t*e.t.x,py=u*u*e.s.y+2*u*t*c2+t*t*e.t.y;
      cx.fillStyle=rgba(LINKS[e.k].col,(on?1:.8*dim)*Math.sin(t*Math.PI));cx.beginPath();cx.arc(px,py,(on?2.4:1.8)/z,0,TAU);cx.fill()}}}
  // nodes
  const lowDetail=z<.45;
  for(const n of V.concat(N.filter(n=>!n.tv&&n.v>.02))){
    if(n.v<.02)continue;
    let a=n.v*(.12+.88*n.h);
    if(health&&!n.flags.length&&n.kind!=='project')a*=.22;
    const c=colOf(n);const s=n.r*(.35+.65*n.v)*(n===hover?1.18:1);
    cx.globalAlpha=a;
    if(lowDetail&&n.kind!=='project'&&n.kind!=='topic'){cx.fillStyle=c;cx.beginPath();cx.arc(n.x,n.y,Math.max(s*.75,1.6/z),0,TAU);cx.fill();continue}
    if(n.kind==='project')cx.drawImage(sprite(c,'0:.35,1:0'),n.x-s*2.4,n.y-s*2.4,s*4.8,s*4.8);
    shapePath(cx,n.kind,n.x,n.y,s);
    cx.fillStyle=n.kind==='project'?TH.bgs:c;cx.fill();
    cx.lineWidth=(n.kind==='project'?2.4:1.2)/z;cx.strokeStyle=n.kind==='project'?c:rgba(TH.bg,.9);cx.stroke();
    if(n.kind==='project'){cx.fillStyle=c;cx.font=`700 ${s*.95}px Inter,system-ui`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(DATA.masked?'P'+n.label.replace(/\D/g,''):n.label.slice(0,2).toUpperCase(),n.x,n.y+.5)}
    if(n.kind==='claude'&&s*z>5){cx.strokeStyle='rgba(0,0,0,.45)';cx.lineWidth=.9/z;cx.beginPath();cx.moveTo(n.x-s*.4,n.y);cx.lineTo(n.x+s*.4,n.y);cx.moveTo(n.x-s*.4,n.y+s*.4);cx.lineTo(n.x+s*.2,n.y+s*.4);cx.stroke()}
    if(n.isRecent&&!lowDetail){cx.globalAlpha=a*.6;cx.strokeStyle=c;cx.lineWidth=1.2/z;cx.beginPath();cx.arc(n.x,n.y,s*1.9,0,TAU);cx.stroke()}
    if(health&&n.flags.length){cx.globalAlpha=n.v*.85;cx.strokeStyle=TH.bad;cx.lineWidth=2/z;cx.beginPath();cx.arc(n.x,n.y,s+4/z,0,TAU);cx.stroke()}
    if(n===sel){cx.globalAlpha=1;cx.strokeStyle=TH.fg;cx.lineWidth=1.6/z;cx.setLineDash([3/z,3/z]);cx.lineDashOffset=0;cx.beginPath();cx.arc(n.x,n.y,s+5/z,0,TAU);cx.stroke();cx.setLineDash([])}
  }
  cx.globalAlpha=1;
  // labels in screen space, with collision avoidance
  cx.setTransform(dpr,0,0,dpr,0,0);
  const taken=[];const fits=(x,y,w,h)=>{for(const r of taken)if(x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1])return false;taken.push([x,y,w,h]);return true};
  const prio=n=>(n===sel||n===hover?0:nb.has(n)&&focusN?1:n.kind==='project'?2:n.kind==='topic'?3:4);
  const cand=V.filter(n=>n.v>.4&&(n.h>.5||!focusN)).filter(n=>{if(n===sel||n===hover||(focusN&&nb.has(n)))return true;
    if(n.kind==='project')return true;if(n.kind==='topic')return z>.6;if(n.kind==='session')return z>2.4;return z>1.35}).sort((a,b)=>prio(a)-prio(b)||b.r-a.r);
  for(const n of cand.slice(0,140)){const[sx,sy]=toS(n.x,n.y);if(sx<-80||sx>W+80||sy<-30||sy>H+30)continue;
    const big=n.kind==='project';const txt=n.label.length>38?n.label.slice(0,36)+'…':n.label;
    cx.font=big?'650 12.5px Inter,system-ui':n.kind==='topic'?'550 11.5px Inter,system-ui':'11px Inter,system-ui';
    const w=(n._lw??=cx.measureText(txt).width)+12,h=big?20:18;const ly=sy+n.r*z*(big?1:1)+(big?10:6);
    if(!fits(sx-w/2,ly,w,h))continue;
    const pr=prio(n);cx.globalAlpha=n.v*(pr<=1?1:big?.95:.85);
    if(pr<=1||big){cx.fillStyle=pr<=1?rgba(TH.pop,.95):rgba(TH.bg,.78);cx.beginPath();cx.roundRect(sx-w/2,ly,w,h,7);cx.fill();if(pr<=1){cx.strokeStyle=rgba(colOf(n),.5);cx.lineWidth=1;cx.stroke()}}
    cx.fillStyle=big?PCOL[n.label]:pr<=1?TH.fg:n.kind==='topic'?rgba(TH.fg,.82):TH.mute;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(txt,sx,ly+h/2+.5)}
  cx.globalAlpha=1;
}
// ---------- camera ----------
function fit(pad=70){const A=V.filter(n=>n.tv);if(!A.length)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;A.forEach(n=>{const[x,y]=st.mode==='local'&&n.goal?n.goal:[n.x,n.y];x0=Math.min(x0,x-n.r);x1=Math.max(x1,x+n.r);y0=Math.min(y0,y-n.r);y1=Math.max(y1,y+n.r)});
  const z=Math.min(2.6,Math.min((W-pad*2)/(x1-x0+1),(H-pad*2-70)/(y1-y0+1)));tgt.z=z;tgt.x=-(x0+x1)/2*z;tgt.y=-(y0+y1)/2*z-25}
function flyTo(n,z){tgt.z=Math.max(tgt.z,z||1.6);tgt.x=-n.x*tgt.z;tgt.y=-n.y*tgt.z}
// ---------- interaction ----------
function world(ev){const r=cv.getBoundingClientRect();return{x:(ev.clientX-r.left-W/2-cam.x)/cam.z,y:(ev.clientY-r.top-H/2-cam.y)/cam.z}}
function pick(ev){const p=world(ev);let best=null,bd=1e9;for(const n of V){if(n.v<.5)continue;const d=(n.x-p.x)**2+(n.y-p.y)**2,r=n.r+5/cam.z;if(d<r*r&&d<bd){bd=d;best=n}}return best}
let pan=null,moved=0,down=null,ptr=null;
// two fingers: pinch to zoom around their middle
const pts=new Map();let pinch=null;
function pinchState(){const[a,b]=[...pts.values()];const r=cv.getBoundingClientRect();return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,mx:(a[0]+b[0])/2-r.left-W/2,my:(a[1]+b[1])/2-r.top-H/2}}
cv.onpointerdown=ev=>{pts.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pts.size===2){if(drag){drag=null;alphaT=0}pan=null;moved=99;const p=pinchState();tgt.x=cam.x;tgt.y=cam.y;tgt.z=cam.z;pinch={...p,z:cam.z,x:cam.x,y:cam.y};return}if(pts.size>2)return;cv.setPointerCapture(ev.pointerId);moved=0;down=[ev.clientX,ev.clientY];const n=pick(ev);if(n){drag=n;alphaT=.3;n.vx=n.vy=0}else pan={x:ev.clientX-tgt.x,y:ev.clientY-tgt.y};cv.style.cursor='grabbing'};
cv.onpointercancel=ev=>{pts.delete(ev.pointerId);if(pts.size<2)pinch=null;drag=null;pan=null;down=null};
cv.onpointerup=ev=>{pts.delete(ev.pointerId);if(pinch){if(pts.size<2){pinch=null;const q=[...pts.values()][0];if(q){pan={x:q[0]-tgt.x,y:q[1]-tgt.y};down=q.slice()}}drag=null;return}const was=drag;if(was&&was.goal&&moved>4){was.goal=[was.x,was.y];if(was.home)was.home=[was.x,was.y]}drag=null;ptr=null;pan=null;alphaT=0;cv.style.cursor=hover?'pointer':'default';
  if(moved<5){const n=pick(ev);if(!n&&narrow()&&(isOpen('no-left')||isOpen('no-right'))){panels(false,false,false);return}select(n,true)}};
cv.onpointermove=ev=>{if(pts.has(ev.pointerId))pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
  if(pinch&&pts.size===2){const p=pinchState(),z=Math.min(7,Math.max(.12,pinch.z*p.d/pinch.d));tgt.x=cam.x=p.mx-(pinch.mx-pinch.x)*z/pinch.z;tgt.y=cam.y=p.my-(pinch.my-pinch.y)*z/pinch.z;tgt.z=cam.z=z;return}
  if(down)moved=Math.max(moved,Math.hypot(ev.clientX-down[0],ev.clientY-down[1]));
  if(drag&&moved>4){ptr=[ev.clientX,ev.clientY];if(alpha<.3)alpha=.3;tip();return}
  if(pan&&moved>2){tgt.x=cam.x=ev.clientX-pan.x;tgt.y=cam.y=ev.clientY-pan.y;return}
  const n=pick(ev);if(n!==hover){hover=n;cv.style.cursor=n?'pointer':'default'}tip(ev,n)};
cv.addEventListener('gesturestart',e=>e.preventDefault());
cv.onpointerleave=()=>{hover=null;tip()};
cv.ondblclick=ev=>{const n=pick(ev);if(!n)return fit();sel=n;st.focus=n;st.mode='local';syncMode();refresh(true);show(n)};
cv.onwheel=ev=>{ev.preventDefault();const r=cv.getBoundingClientRect(),mx=ev.clientX-r.left-W/2,my=ev.clientY-r.top-H/2;const f=Math.exp(-ev.deltaY*(ev.ctrlKey?.01:.0018));
  const z=Math.min(7,Math.max(.12,tgt.z*f));tgt.x=mx-(mx-tgt.x)*z/tgt.z;tgt.y=my-(my-tgt.y)*z/tgt.z;tgt.z=z};
on(window,'pointerup',()=>{down=null});
on(window,'keydown',ev=>{const ae=document.activeElement,typing=ae&&(ae.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
  if(ev.key==='/'&&!typing&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();if(!isOpen('no-left'))$('#tgLeft').click();$('#q').focus()}
  if((ev.key==='['||ev.key===']')&&!typing&&!ev.ctrlKey&&!ev.metaKey){(ev.key==='['?$('#tgLeft'):$('#tgRight')).click();return}
  if(ev.key==='Escape'&&typing&&ae!==$('#q'))return;
  if(ev.key==='Escape'){if(document.activeElement===$('#q')){$('#q').blur();$('#results').style.display='none';return}if(st.mode==='local'){leaveLocal();st.mode='global';st.focus=null;syncMode();refresh(true)}select(null)}});
function select(n,fly){sel=n;if(n){show(n);if(narrow())panels(false,true,false);if(st.mode==='local'){st.focus=n;refresh(true)}else if(fly&&tgt.z<1.1)flyTo(n,1.3)}else overview()}
const tipEl=$('#tip');
function tip(ev,n){if(!n){tipEl.classList.remove('show');return}
  const r=cv.getBoundingClientRect();let x=ev.clientX-r.left+16,y=ev.clientY-r.top+16;if(x>W-310)x-=330;if(y>H-140)y-=150;tipEl.style.left=x+'px';tipEl.style.top=y+'px';
  const ex=n.excerpt||'';tipEl.innerHTML=`<div class="t">${svgIcon(n.kind,colOf(n),15)}${esc(n.label)}</div><div class="k">${TYPES[n.kind].lab}${n.where&&n.kind!=='topic'?' · '+esc(n.where):n.kind==='topic'?' · '+esc(n.project):''}${n.kind==='session'?' · '+ago(n.updated):''}</div>${ex?`<div class="e">${esc(ex)}</div>`:''}${st.mode==='health'&&n.flags.length?`<div class="f">⚠ ${n.flags.map(f=>esc(f.split('|')[1])).join('<br>⚠ ')}</div>`:''}`;
  tipEl.classList.add('show')}
// ---------- mode / toolbar ----------
const HINTS={global:tr('The whole map: each zone is a project. Hover to see the links, click for the details.'),local:tr('Only what touches the chosen item. Double-click another one to move.'),health:tr('In red: what needs a clean-up (heavy or forgotten memories, topics without activity, old plans).')};
function syncMode(){$('#side').scrollTop=0;root.querySelectorAll('#mode button').forEach(b=>b.classList.toggle('on',b.dataset.m===st.mode));
  const b=$(`#mode button[data-m=${st.mode}]`),pill=$('#mode .pill');pill.style.left=b.offsetLeft+'px';pill.style.width=b.offsetWidth+'px';
  $('#depthBox').style.display=st.mode==='local'?'block':'none';$('#modeHint').textContent=HINTS[st.mode]}
function leaveLocal(){if(st.mode==='local'||N.some(n=>n.home))unradial()}
root.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>{if(b.dataset.m!=='local')leaveLocal();st.mode=b.dataset.m;if(st.mode==='local'){if(!st.focus)st.focus=sel||V.filter(n=>n.kind==='topic').sort((a,b)=>b.deg-a.deg)[0];sel=st.focus;show(sel)}else st.focus=null;syncMode();refresh(true)});
$('#depth').oninput=e=>{st.depth=+e.target.value;$('#dv').textContent=st.depth;refresh(true)};
$('#crons').checked=st.crons;$('#crons').onchange=e=>{st.crons=e.target.checked;try{localStorage.setItem('vector.agents',st.crons?'1':'0')}catch{}rebars();refresh()};
$('#colBtn').onclick=()=>{st.color=st.color==='type'?'project':'type';$('#colBtn span').textContent=st.color==='type'?tr('By type'):tr('By project')};
$('#grpBtn').onclick=e=>{st.groups=!st.groups;e.currentTarget.classList.toggle('on',st.groups)};
$('#animBtn').onclick=e=>{st.anim=!st.anim;e.currentTarget.classList.toggle('on',st.anim)};
$('#zi').onclick=()=>{tgt.z=Math.min(7,tgt.z*1.4);tgt.x*=1.4;tgt.y*=1.4};$('#zo').onclick=()=>{tgt.z=Math.max(.12,tgt.z/1.4);tgt.x/=1.4;tgt.y/=1.4};$('#fitBtn').onclick=()=>fit();
function badges(){const f=V.filter(n=>n.flags.length);let h=`<span class="badge">${tr('<b>{0}</b> items · <b>{1}</b> links',V.length,VE.length)}</span>`;
  if(st.projs.size)h+=`<span class="badge">${[...st.projs].map(p=>`<span class="sw" style="background:${PCOL[p]}"></span>${esc(p)}`).join(' ')}<span class="close" id="xp">${ICON.x}</span></span>`;
  if(st.mode==='health')h+=`<span class="badge red">${tr('<b>{0}</b> to review',f.length)}</span>`;
  if(st.mode==='local'&&st.focus)h+=`<span class="badge">${tr('around <b>{0}</b>',esc(st.focus.label))}<span class="close" id="xl">${ICON.x}</span></span>`;
  $('#badges').innerHTML=h.replace(/class="badge/g,'class="glass badge');const xl=$('#xl');const xp=$('#xp');if(xp)xp.onclick=()=>{st.projs=new Set();refresh(true)};if(xl)xl.onclick=()=>{leaveLocal();st.mode='global';st.focus=null;syncMode();refresh(true)}}
// ---------- panels ----------
// phone layout: the panels become drawers over the map (same breakpoint as style.js)
const narrow=()=>matchMedia('(max-width:760px)').matches;
const PK='vector.panels';let pan0={};try{pan0=JSON.parse(localStorage.getItem(PK)||'{}')}catch{}
function panels(l,r,save){if(narrow()&&save)save=false;root.classList.toggle('no-left',!l);root.classList.toggle('no-right',!r);$('#tgLeft').classList.toggle('on',l);$('#tgRight').classList.toggle('on',r);
  if(save)try{localStorage.setItem(PK,JSON.stringify({l,r}))}catch{}}
const isOpen=k=>!root.classList.contains(k);
if(narrow())panels(false,false,false);else panels(pan0.l!==false,pan0.r!==false,false);
$('#tgLeft').onclick=()=>panels(!isOpen('no-left'),!narrow()&&isOpen('no-right'),true);
$('#tgRight').onclick=()=>panels(!narrow()&&isOpen('no-left'),!isOpen('no-right'),true);
$('#closeLeft').onclick=()=>panels(false,isOpen('no-right'),true);
$('#closeRight').onclick=()=>panels(isOpen('no-left'),false,true);
root.querySelectorAll('#period button').forEach(b=>{b.classList.toggle('on',+b.dataset.d===PERIOD);b.onclick=()=>{if(+b.dataset.d===PERIOD)return;root.querySelectorAll('#period button').forEach(x=>x.classList.toggle('on',x===b));stopPlay();reload({days:+b.dataset.d})}});
// keep the view centred while a panel opens or closes
on(root,'transitionend',e=>{if(e.target===root)lastKey=''});
// ---------- search ----------
let res=[],ri=0;
$('#q').oninput=e=>{const q=e.target.value.trim().toLowerCase();const R=$('#results');if(!q){R.style.display='none';return}
  res=N.filter(n=>n.label.toLowerCase().includes(q)||(n.path||'').toLowerCase().includes(q)).sort((a,b)=>(a.label.toLowerCase().startsWith(q)?0:1)-(b.label.toLowerCase().startsWith(q)?0:1)||['project','topic','claude','memory','plan','skill','doc','session'].indexOf(a.kind)-['project','topic','claude','memory','plan','skill','doc','session'].indexOf(b.kind)).slice(0,9);ri=0;
  R.innerHTML=res.length?res.map((n,i)=>`<a data-i="${i}" class="${i?'':'on'}">${svgIcon(n.kind,colOf(n),14)}<span>${esc(n.label)}</span><small>${esc(n.where||n.project||'')}</small></a>`).join(''):`<div class="hint" style="padding:6px 8px">${tr('Nothing found')}</div>`;R.style.display='block';
  R.querySelectorAll('a').forEach(a=>a.onmousedown=ev=>{ev.preventDefault();go(res[+a.dataset.i])})};
$('#q').onkeydown=e=>{const R=$('#results');if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ri=(ri+(e.key==='ArrowDown'?1:-1)+res.length)%res.length;R.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('on',i===ri))}if(e.key==='Enter'&&res[ri])go(res[ri])};
$('#q').onblur=()=>later(()=>$('#results').style.display='none',120);
function go(n){$('#results').style.display='none';$('#q').blur();if(!n.tv){st.projs=new Set();st.kinds.add(n.kind);if(n.kind==='session'){st.day1=LAST;if(n.source==='agent'||n.cron){st.crons=true;$('#crons').checked=true}}if(st.mode==='local')st.focus=n;refresh()}sel=n;show(n);if(narrow())panels(false,true,false);later(()=>flyTo(n,1.8),60);if(st.mode==='local'){st.focus=n;refresh(true)}}
// ---------- side panel ----------
const ago=t=>{const d=(now-t)/DAY;return d<1/24?tr('just now'):d<1?tr('{0} h ago',Math.round(d*24)):tr('{0} d ago',Math.round(d))};
function item(n,why){return `<a data-id="${esc(n.id)}">${svgIcon(n.kind,colOf(n),14)}<span class="l">${esc(n.label)}${n.where&&n.kind!=='session'&&n.kind!=='topic'&&(!sel||n.where!==(sel.where||(sel.kind==='topic'?sel.project+'/'+sel.label:'')))?`<small>${esc(n.where)}</small>`:''}</span><em>${why||''}</em></a>`}
function bindLists(box){box.querySelectorAll('.list a,.crumb a').forEach(a=>a.onclick=()=>{const m=byId.get(a.dataset.id);if(m)go(m)})}
function overview(){
  const box=$('#info');
  if(st.mode==='health'){
    const groups={};V.forEach(n=>n.flags.forEach(f=>{const k=f.split('|')[0];(groups[k]=groups[k]||[]).push(n)}));
    box.innerHTML=`<div class="fade"><div class="head"><div class="ic" style="background:color-mix(in oklch,var(--bad) 12%,transparent);color:var(--bad)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/></svg></div><div><h1>${tr('Workspace health')}</h1><div class="crumb">${tr('To review: {0}',V.filter(n=>n.flags.length).length)}</div></div></div>`+
      Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).map(([k,ns])=>`<h2>${esc(k)} <span class="x">${ns.length}</span></h2><div class="list">${ns.sort((a,b)=>(b.size||0)-(a.size||0)).slice(0,12).map(n=>item(n,n.kind==='plan'?ago(n.mtime):n.size?Math.round(n.size/1000)+' '+tr('KB'):'')).join('')}</div>`).join('')+`</div>`;
    return bindLists(box);
  }
  const top=N.filter(n=>n.kind!=='project'&&n.kind!=='session').sort((a,b)=>b.links-a.links).slice(0,7);
  const cnt=k=>N.filter(n=>n.kind===k).length;
  box.innerHTML=`<div class="fade"><div class="head"><div class="ic" style="background:color-mix(in oklch,var(--acc) 14%,transparent)"><svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" style="color:var(--acc)" stroke-width="1.5"><circle cx="4" cy="4" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="7" cy="12" r="2"/><path d="M5.6 5 6.5 10M6 4.2l4 .6M10.8 6.5 8.4 10.6"/></svg></div><div><h1>${tr('Your workspace as a map')}</h1><div class="crumb">${tr('What Claude knows, where, and who touched it')}</div></div></div>
  <div class="stats" style="margin-top:16px"><div class="stat"><b>${cnt('project')}</b><span>${tr('projects')}</span></div><div class="stat"><b>${cnt('topic')}</b><span>${tr('topics')}</span></div><div class="stat"><b>${cnt('memory')+cnt('claude')}</b><span>${tr('memories and instructions')}</span></div><div class="stat"><b>${cnt('session')}</b><span>${tr('sessions ({0})',PLAB)}</span></div></div>
  <h2>${tr('How to read the map')}</h2><div class="legend">${Object.entries(TYPES).map(([k,t])=>`<div>${svgIcon(k,t.col,20)}<span><b>${t.lab}</b><small>${t.desc}</small></span></div>`).join('')}</div>
  <h2>${tr('Most linked')}</h2><div class="list">${top.map(n=>item(n,tr('{0} links',n.links))).join('')}</div>
  <h2>${tr('Shortcuts')}</h2><div class="hint">${tr('Hover: highlighted links · click: details · double-click: “Around” view · <code>/</code>: search · <code>Esc</code>: back · Ctrl+click on a project: add another one')}</div></div>`;
  bindLists(box);
}
function show(n){
  if(!n)return overview();
  const box=$('#info');const c=colOf(n);
  const out=n.out.filter(e=>!['tree','in'].includes(e.k)&&e.t.kind!=='session'),inn=n.inn.filter(e=>!['tree','in','wrote','read'].includes(e.k));
  const sess=[...new Set(n.inn.concat(n.out).filter(e=>['in','wrote','read'].includes(e.k)).map(e=>e.s===n?e.t:e.s).filter(m=>m.kind==='session'))].sort((a,b)=>b.updated-a.updated);
  const touched=n.kind==='session'?n.out.filter(e=>e.k==='wrote'||e.k==='read'):[];
  const kids=n.out.filter(e=>e.k==='tree').map(e=>e.t);
  const crumbs=[];if(n.proj&&n.proj!==n)crumbs.push(n.proj);if(n.topic&&n.topic!==n)crumbs.push(n.topic);
  let h=`<div class="fade"><div class="head"><div class="ic" style="background:${rgba(c,.12)}">${svgIcon(n.kind,c,24)}</div><div style="min-width:0"><h1>${esc(n.label)}</h1>
    <div class="crumb">${crumbs.map(m=>`<a data-id="${esc(m.id)}">${esc(m.label)}</a>`).join(' › ')||esc(n.project||'')}</div>
    <span class="kbadge" style="color:${c};border-color:${rgba(c,.4)};background:${rgba(c,.08)}">${TYPES[n.kind].lab}</span></div></div>`;
  if(n.excerpt)h+=`<div class="excerpt ${n.kind==='session'?'q':''}">${n.kind==='session'?tr('Last answer: '):''}${esc(n.excerpt)}</div>`;
  const ch=[];if(n.size)ch.push(`<b>${(n.size/1000).toFixed(1)}</b> ${tr('KB')}`);if(n.mtime)ch.push(tr('modified {0}',ago(n.mtime)));
  if(n.kind==='session')ch.push(tr('<b>{0}</b> turns',n.turns),ago(n.updated),n.source==='agent'||n.cron?tr('agent / job'):tr('Session').toLowerCase());
  if(n.kind!=='session')ch.push(tr('<b>{0}</b> outgoing',out.length),tr('<b>{0}</b> incoming',inn.length));
  h+=`<div class="chips">${ch.map(x=>`<span>${x}</span>`).join('')}</div>`;
  if(n.flags.length)h+=`<div class="flag">⚠ ${n.flags.map(f=>esc(f.split('|')[1])).join('<br>⚠ ')}</div>`;
  if(touched.length)h+=`<h2>${tr('Files touched')}</h2><div class="list">${touched.map(e=>item(e.t,e.k==='wrote'?tr('wrote'):tr('read'))).join('')}</div>`;
  if(out.length)h+=`<h2>${tr('Points to')}</h2><div class="list">${out.slice(0,20).map(e=>item(e.t,e.k==='mention'?tr('mentions'):tr('link'))).join('')}</div>`;
  if(inn.length)h+=`<h2>${tr('Backlinks')} <span class="x">${inn.length}</span></h2><div class="list">${inn.slice(0,20).map(e=>item(e.s,e.k==='mention'?tr('mentions'):tr('link'))).join('')}</div>`;
  if(n.kind!=='session'&&kids.length)h+=`<h2>${tr('Contains')} <span class="x">${kids.length}</span></h2><div class="list">${kids.sort((a,b)=>b.links-a.links).slice(0,24).map(m=>item(m,m.kind==='topic'?tr('{0} files',m.out.filter(e=>e.k==='tree').length):'')).join('')}</div>`;
  if(sess.length)h+=`<h2>${tr('Sessions')} <span class="x">${sess.length}</span></h2><div class="list">${sess.slice(0,12).map(m=>item(m,ago(m.updated))).join('')}</div>`;
  h+=`<div class="btns">`;
  if(n.path)h+=`<button class="ui-btn ui-sm" data-act="file">${tr('Open the file')}</button>`;
  if(n.kind==='session')h+=`<button class="ui-btn ui-sm" data-act="session">${tr('Open the session')}</button>`;
  if(n.kind==='topic')h+=`<button class="ui-btn ui-sm" data-act="new">${tr('New session here')}</button><button class="ui-btn ui-outline ui-sm" data-act="dir">${tr('Folder')}</button>`;
  if(n.kind==='project')h+=`<button class="ui-btn ui-outline ui-sm" data-act="dir">${tr('Folder')}</button>`;
  if(st.mode!=='local')h+=`<button class="ui-btn ui-outline ui-sm" id="loc">${tr('Look around')}</button>`;
  h+=`</div></div>`;
  box.innerHTML=h;bindLists(box);$('#side').scrollTop=0;
  box.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act,n));
  const l=$('#loc');if(l)l.onclick=()=>{st.focus=n;st.mode='local';syncMode();refresh(true)};
}
// ---------- start: bloom out of the project centres ----------
for(let i=0;i<260;i++){V=N;VE=E;N.forEach(n=>n.tv=1);step()}
const settled=new Map(N.map(n=>[n,[n.x,n.y]]));
N.forEach(n=>{const p=n.proj||n;n.x=p.x*.6;n.y=p.y*.6;n.tv=0;n.v=0});
syncMode();refresh();alpha=.9;
if(keep&&keep.pos&&keep.pos.length===N.length){
  // redrawn in place (presentation mode switched): same positions and camera, no bloom
  N.forEach((n,i)=>{n.x=keep.pos[i][0];n.y=keep.pos[i][1];n.v=n.tv});alpha=.05;Object.assign(cam,keep.cam);Object.assign(tgt,keep.cam);
}else{
  N.forEach(n=>{const[x,y]=settled.get(n);n.x=x*.55+(Math.random()-.5)*4;n.y=y*.55+(Math.random()-.5)*4});
  later(()=>fit(),60);later(()=>fit(),1400);
}
raf=requestAnimationFrame(draw);

root.__gv={N,snap:()=>({pos:N.map(n=>[n.x,n.y]),cam:{...tgt}}),toS:(n)=>{const r=cv.getBoundingClientRect(),q=toS(n.x,n.y);return[r.left+q[0],r.top+q[1]]}};
return ()=>{dead=true;cancelAnimationFrame(raf);clearInterval(playT);timers.forEach(clearTimeout);offs.forEach(f=>f());ro.disconnect()};
}
