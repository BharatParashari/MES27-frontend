/* ============================================================
   EDIT THIS: the only place content lives.
   date: null until confirmed, then 'YYYY-MM-DD'
   ============================================================ */
const AGENDA = [
  { elev:0,    name:'Base camp', date:null, sessions:[
    {s:'09:30',e:'10:30',t:'Opening ceremony',            v:'Venue TBA',  type:'ceremony'},
    {s:'11:00',e:'12:00',t:'Keynote: session title TBA', v:'Main stage', type:'talk'},
    {s:'13:30',e:'15:30',t:'Workshop: topic TBA',         v:'Room TBA',   type:'workshop'},
    {s:'16:00',e:'18:00',t:'Pitch competition: preliminary round', v:'Room TBA', type:'competition'} ]},
  { elev:1200, name:'The ridge', date:null, sessions:[
    {s:'10:00',e:'11:00',t:'Panel: topic TBA',            v:'Main stage', type:'talk'},
    {s:'11:30',e:'13:00',t:'Workshop: topic TBA',         v:'Room TBA',   type:'workshop'},
    {s:'14:30',e:'17:30',t:'Build challenge',             v:'Room TBA',   type:'competition'},
    {s:'19:00',e:'21:00',t:'Founders’ evening',      v:'Venue TBA',  type:'networking'} ]},
  { elev:2027, name:'The summit', date:null, sessions:[
    {s:'10:00',e:'11:00',t:'Keynote: session title TBA', v:'Main stage', type:'talk'},
    {s:'11:30',e:'14:00',t:'Pitch competition: finals',  v:'Main stage', type:'competition'},
    {s:'15:00',e:'16:00',t:'Startup showcase',           v:'Venue TBA',  type:'networking'},
    {s:'16:30',e:'17:30',t:'Closing ceremony and awards',v:'Main stage', type:'ceremony'} ]}
];
const TYPES = {ceremony:'Ceremony',talk:'Talk',workshop:'Workshop',competition:'Competition',networking:'Networking'};
const PLURAL = {ceremony:'Ceremonies',talk:'Talks',workshop:'Workshops',competition:'Competitions',networking:'Networking'};
const PLACEHOLDER = 'Full description, speakers and takeaways will be announced once this session is confirmed.';
const SUMMIT_ALT = 2027;   // metres: the year, as the summit height

/* ---------- render ---------- */
const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main = $('#routeMain');
let G=null;   // route geometry (filled by layout())
const fmtM = n=>Math.round(n).toLocaleString('en-US');
const total = AGENDA.reduce((a,d)=>a+d.sessions.length,0);

AGENDA.forEach((d,i)=>{
  const dateTxt = d.date ? new Date(d.date+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}) : 'Date to be announced';
  const art = document.createElement('article');
  art.className='day'; art.style.setProperty('--n',i); art.dataset.day=i;
  art.innerHTML = `
    <div class="day-meta">
      <p class="elev">Elevation ${fmtM(d.elev)} m</p>
      <h3 class="day-no">Day 0${i+1}</h3>
      <p class="day-sub">${esc(d.name)}</p>
      <p class="day-date">${dateTxt}</p>
    </div>
    <ol class="sessions">${d.sessions.map((x,j)=>`
      <li class="session" data-type="${x.type}">
        <span class="node" data-day="${i}"></span>
        <button class="row" aria-expanded="false" aria-controls="d${i}-${j}">
          <span class="time">${x.s}–${x.e}</span>
          <span><span class="s-title">${esc(x.t)}</span><span class="s-venue" style="display:block">${esc(x.v)}</span></span>
          <span class="chip" data-t="${x.type}">${TYPES[x.type]}</span>
        </button>
        <div class="detail" id="d${i}-${j}"><div><p>${PLACEHOLDER}</p><small>Speaker: to be announced</small></div></div>
      </li>`).join('')}
    </ol>`;
  main.appendChild(art);
});

/* ---------- filters ---------- */
const fbar = $('#filters');
fbar.innerHTML = `<span class="filters-label">Filter</span>` +
  ['all',...Object.keys(TYPES)].map(k=>`<button class="fbtn" data-f="${k}" aria-pressed="${k==='all'}">${k==='all'?'All':TYPES[k]}</button>`).join('') +
  `<span class="filters-count" id="fcount"></span>`;
function applyFilter(f){
  let n=0;
  $$('.session').forEach(li=>{const hit=f==='all'||li.dataset.type===f; li.classList.toggle('is-hidden',!hit); if(hit)n++;});
  $$('.day').forEach(d=>d.classList.toggle('is-hidden',!d.querySelector('.session:not(.is-hidden)')));
  $$('.fbtn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));
  const dayN=$$('.day:not(.is-hidden)').length;
  $('#fsubT').textContent = f==='all' ? 'Full schedule' : PLURAL[f];
  $('#fsubN').textContent = f==='all' ? `${total} sessions across ${dayN} days` : `${n} ${n===1?'session':'sessions'} across ${dayN} ${dayN===1?'day':'days'}`;
  $('#fcount').textContent = f==='all' ? `${total} sessions` : `${n} of ${total} sessions`;
  if(G){ // keep the reader at the top of the (now shorter) route, then re-draw the line through what is left
    const top=main.getBoundingClientRect().top;
    if(top<0) scrollTo({top:scrollY+top-(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))+60),behavior:'instant'});
    layout();
  }
}
fbar.addEventListener('click',e=>{const b=e.target.closest('.fbtn'); if(b) applyFilter(b.dataset.f);});
applyFilter('all');

/* ---------- expand rows ---------- */
main.addEventListener('click',e=>{
  const r=e.target.closest('.row');
  if(r){const li=r.closest('.session'); const o=li.classList.toggle('open'); r.setAttribute('aria-expanded',o);}
});

/* ---------- route path + scroll progress ---------- */
const NS='http://www.w3.org/2000/svg';
const svg=$('#routeSvg'), base=$('#rBase'), prog=$('#rProg'), head=$('#rHead'), halo=$('#rHalo');
const altVal=$('#altVal'), altMark=$('#altMark'), altTrack=$('#altTrack');

function layout(){
  const mr=main.getBoundingClientRect();
  const pts=$$('.node').filter(n=>n.offsetParent).map(n=>{const r=n.getBoundingClientRect();
    return {x:r.left+r.width/2-mr.left,y:r.top+r.height/2-mr.top,day:+n.dataset.day,li:n.closest('.session')};});
  let d='';
  pts.forEach((p,i)=>{
    if(!i){d=`M${p.x} ${p.y}`;return;}
    const q=pts[i-1];
    if(q.day===p.day) d+=` L${p.x} ${p.y}`;
    else {const k=(p.y-q.y)*.56; d+=` C${q.x} ${q.y+k},${p.x} ${p.y-k},${p.x} ${p.y}`;}
  });
  // carry the route past the last session, down to the section's bottom edge, so it flows into the next section
  const last=pts[pts.length-1], endY=$('#agenda').getBoundingClientRect().bottom-mr.top;
  if(endY>last.y+10) d+=` L${last.x} ${endY}`;
  svg.setAttribute('viewBox',`0 0 ${mr.width} ${mr.height}`);
  base.setAttribute('d',d); prog.setAttribute('d',d);
  const L=prog.getTotalLength();
  prog.style.strokeDasharray=`${L} ${L}`;
  const starts=[...new Set(pts.map(p=>p.day))].map(i=>({y:pts.find(p=>p.day===i).y,elev:AGENDA[i].elev}));
  G={pts,L,starts,y0:pts[0].y,y1:Math.max(endY,last.y)};
  update();
}
function lenAtY(y){
  if(y<=G.y0) return 0; if(y>=G.y1) return G.L;
  let lo=0,hi=G.L;
  for(let i=0;i<26;i++){const m=(lo+hi)/2; prog.getPointAtLength(m).y<y?lo=m:hi=m;}
  return lo;
}
function altitudeAt(y){
  const s=G.starts; if(y<=s[0].y) return s[0].elev;
  for(let i=1;i<s.length;i++) if(y<=s[i].y){const t=(y-s[i-1].y)/(s[i].y-s[i-1].y);return s[i-1].elev+t*(s[i].elev-s[i-1].elev);}
  return s[s.length-1].elev;
}
let raf=0;
function update(){
  raf=0; if(!G) return;
  const mr=main.getBoundingClientRect();
  // reading line sits at 55% of the viewport, easing down to the bottom edge when the page runs out of scroll
  const left=document.documentElement.scrollHeight-innerHeight-scrollY;
  const f=.55+.45*(1-Math.min(1,Math.max(0,left/(innerHeight*.8))));
  const ref=innerHeight*f-mr.top;
  const len=lenAtY(ref);
  prog.style.strokeDashoffset=G.L-len;
  if(len>0){const p=prog.getPointAtLength(len);head.setAttribute('cx',p.x);head.setAttribute('cy',p.y);halo.setAttribute('cx',p.x);halo.setAttribute('cy',p.y);head.style.opacity=1;halo.style.opacity=.18;}
  else {head.style.opacity=0;halo.style.opacity=0;}
  G.pts.forEach(p=>p.li.classList.toggle('reached',p.y<=ref));
  const alt=altitudeAt(ref);
  altVal.textContent=fmtM(alt)+' m';
  altMark.style.bottom=(alt/SUMMIT_ALT*100)+'%';
}
const req=()=>{if(!raf)raf=requestAnimationFrame(update)};
addEventListener('scroll',req,{passive:true});
addEventListener('resize',req);
new ResizeObserver(()=>layout()).observe(main);      // re-measure on expand / filter / resize
(document.fonts?.ready||Promise.resolve()).then(layout);

/* ---------- reveal days ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
$$('.day').forEach(d=>io.observe(d));
layout();
