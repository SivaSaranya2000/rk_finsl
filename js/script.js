const WA='918807589669';
// active nav link on scroll (custom scrollspy)
const navLinks=[...document.querySelectorAll('.navbar-nav .nav-link')],
 spySecs=navLinks.map(a=>document.querySelector(a.getAttribute('href')));
const setActive=()=>{
 const y=scrollY+120;let cur=0;
 spySecs.forEach((s,i)=>{if(s&&s.offsetTop<=y)cur=i});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=spySecs.length-1;
 navLinks.forEach((a,i)=>a.classList.toggle('active',i===cur));
};
setActive();addEventListener('scroll',setActive,{passive:true});addEventListener('resize',setActive);
// 3D hero showcase: auto-rotating slides + mouse tilt
(()=>{const sl=[...document.querySelectorAll('#tilt3d .slide')],dt=[...document.querySelectorAll('#dots3d button')],tl=document.getElementById('tilt3d'),cp=document.getElementById('cap3d');
 if(!sl.length)return;let i=0,t;
 const go=n=>{const p=sl[i];p.classList.remove('on');p.classList.add('out');setTimeout(()=>p.classList.remove('out'),600);
  i=(n+sl.length)%sl.length;sl[i].classList.add('on');cp.textContent=sl[i].querySelector('img').alt;dt.forEach((d,k)=>d.classList.toggle('on',k===i))};
 const run=()=>{clearInterval(t);t=setInterval(()=>go(i+1),4800)};
 dt.forEach((d,k)=>d.onclick=()=>{if(k!==i){go(k);run()}});dt[0].classList.add('on');run();
 const h=document.getElementById('home');
 h.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=h.getBoundingClientRect();
  tl.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*24+'deg');tl.style.setProperty('--rx',(-((e.clientY-r.top)/r.height-.5))*18+'deg')});
 h.addEventListener('pointerleave',()=>{tl.style.setProperty('--rx','0deg');tl.style.setProperty('--ry','0deg')});
})();
// navbar solid on scroll
const nb=document.querySelector('.navbar'),onS=()=>nb.classList.toggle('solid',scrollY>40);onS();addEventListener('scroll',onS);
// close mobile menu on click
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{const m=document.getElementById('nav');m.classList.contains('show')&&bootstrap.Collapse.getOrCreateInstance(m).hide()}));
// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
// enquiry via WhatsApp
document.getElementById('enq').addEventListener('submit',e=>{e.preventDefault();
 const m=`Hi RJ Jewellery, I am ${en.value} (${ep.value}). ${em.value}`;open(`https://wa.me/${WA}?text=${encodeURIComponent(m)}`,'_blank')});
// newsletter (static demo: connect to your mail service)
document.getElementById('sub').addEventListener('submit',e=>{e.preventDefault();subMsg.textContent='Thank you for subscribing!';e.target.reset()});
document.getElementById('yr').textContent=new Date().getFullYear();

// ===== Daily gold & silver rates in the navigation (auto-update) =====
// Free keyless sources: gold-api.com (XAU/XAG in USD per ounce) + frankfurter.app (USD to INR).
// Spot price differs from the local jeweller rate (duty, GST, margin). Adjust the two numbers below
// until the menu rate matches the shop's own board rate (example: 1.05 = add 5%).
const RATE={goldAdj:1,silverAdj:1,refreshMs:10*60*1000};
const inr=(n,d=0)=>'\u20B9'+n.toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d});
function showRates(d,stale){
 const day=new Date().toDateString();let o=JSON.parse(localStorage.getItem('rj_open')||'null');
 if(!o||o.day!==day){o={day,g22:d.g22,s:d.s};localStorage.setItem('rj_open',JSON.stringify(o))}
 const ar=(a,b)=>{const p=(a-b)/b*100;return Math.abs(p)<0.005?'':`<span class="${p>0?'up':'dn'}">${p>0?'\u25B2':'\u25BC'}</span>`};
 const row=(l,v,d,a,b)=>`<div><span class="lb">${l}</span><span class="vl">${inr(v,d)}<small>/g</small>${ar(a,b)}</span></div>`;
 const el=document.getElementById('navRate');
 el.innerHTML=row('22K GOLD',d.g22,0,d.g22,o.g22)+row('SILVER',d.s,d.s<1000?2:0,d.s,o.s);
 el.title=`24K Gold ${inr(d.g24)}/g | ${stale?'Last updated ':'Updated '}${new Date(d.t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})} | Indicative rate, final price at the showroom`;
}
async function fromManual(){ // optional: shop edits rates.json each morning (set today's date) to show the exact board rate
 const r=await fetch('rates.json?'+Date.now(),{cache:'no-store'});
 if(!r.ok)throw 0;const x=await r.json();
 const t=new Date(),today=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
 if(x.date!==today||!x.g22||!x.silver)throw 0;
 return {g22:+x.g22,g24:x.g22*24/22,s:+x.silver,t:Date.now()};
}
async function fromPublic(){ // automatic live rate: plain JavaScript calls the free APIs directly (no PHP, no jQuery needed)
 const [g,s,fx]=await Promise.all([
  fetch('https://api.gold-api.com/price/XAU').then(r=>r.json()),
  fetch('https://api.gold-api.com/price/XAG').then(r=>r.json()),
  fetch('https://api.frankfurter.app/latest?from=USD&to=INR').then(r=>r.json())]);
 const oz=31.1034768,x=fx.rates.INR,g24=g.price/oz*x*RATE.goldAdj;
 return {g24,g22:g24*22/24,s:s.price/oz*x*RATE.silverAdj,t:Date.now()};
}
async function loadRates(){
 try{
  let d;try{d=await fromManual()}catch(e){d=await fromPublic()}
  if(!isFinite(d.g22)||!isFinite(d.s))throw 0;
  localStorage.setItem('rj_rates',JSON.stringify(d));showRates(d,false);
 }catch(e){

  const c=JSON.parse(localStorage.getItem('rj_rates')||'null');
  if(c)showRates(c,true);else document.getElementById('navRate').innerHTML='<div><span class="lb">RATES</span><span class="vl"><a href="tel:+918807589669" class="text-reset text-decoration-none">Call us</a></span></div>';
 }
}
loadRates();setInterval(loadRates,RATE.refreshMs);

// ===== Shop-by scrollers: arrows + mouse drag =====
document.querySelectorAll('.shopby').forEach(root=>{
 const sc=root.querySelector('.scroller'),L=root.querySelector('.l'),R=root.querySelector('.r');
  const step=()=>(sc.querySelector('.s-item').offsetWidth+24)*(innerWidth>992?2:1);
  const upd=()=>{L.disabled=sc.scrollLeft<4;R.disabled=sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-4};
  L.onclick=()=>sc.scrollBy({left:-step()});R.onclick=()=>sc.scrollBy({left:step()});
  sc.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  // mouse drag to scroll
  let down=false,sx=0,sl=0,moved=false;
  sc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=false;sx=e.clientX;sl=sc.scrollLeft});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;sc.classList.add('drag')}sc.scrollLeft=sl-dx});
  addEventListener('pointerup',()=>{if(!down)return;down=false;sc.classList.remove('drag');setTimeout(upd,60)});
  sc.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}},true);
});

// ===== Gallery: category filter + lightbox (works on the plain HTML inside #gallery) =====
(()=>{
 const grid=document.getElementById('gGrid'),fl=document.getElementById('gFilters'),lb=document.getElementById('lbx');
 if(!grid||!fl||!lb)return;
 const items=[...grid.querySelectorAll('.g-item')],im=lb.querySelector('img'),cap=lb.querySelector('.cap');
 let shown=items.slice(),pos=0;
 // filter buttons
 fl.addEventListener('click',e=>{const b=e.target.closest('.g-pill');if(!b)return;
  fl.querySelectorAll('.g-pill').forEach(p=>p.classList.toggle('on',p===b));
  const c=b.textContent.trim();shown=[];
  items.forEach(el=>{const ok=c==='All'||el.dataset.c===c;el.hidden=!ok;if(ok){shown.push(el);el.style.animation='none';el.offsetWidth;el.style.animation=''}})});
 // lightbox
 const src=el=>el.querySelector('img').dataset.full;
 const show=p=>{pos=(p+shown.length)%shown.length;const el=shown[pos],t=el.querySelector('img').alt;
  im.src=src(el);im.alt=t;cap.innerHTML=t+'<small>'+(pos+1)+' / '+shown.length+'</small>';
  [1,-1].forEach(d=>{new Image().src=src(shown[(pos+d+shown.length)%shown.length])})};
 const open=el=>{show(Math.max(0,shown.indexOf(el)));lb.classList.add('open');document.body.style.overflow='hidden';lb.querySelector('.x').focus()};
 const close=()=>{lb.classList.remove('open');document.body.style.overflow='';im.removeAttribute('src')};
 grid.addEventListener('click',e=>{const f=e.target.closest('.g-item');if(f)open(f)});
 grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('g-item')){e.preventDefault();open(e.target)}});
 lb.querySelector('.x').onclick=close;lb.querySelector('.pv').onclick=()=>show(pos-1);lb.querySelector('.nx').onclick=()=>show(pos+1);
 lb.addEventListener('click',e=>{if(e.target===lb)close()});
 addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(pos-1);if(e.key==='ArrowRight')show(pos+1)});
 let sx=0;im.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX},{passive:true});
 im.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(pos+(dx<0?1:-1))});
})();
