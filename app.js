'use strict';
const products = window.PRODUCTS;
const $ = id => document.getElementById(id);
const categoryNames = {all:'All jackets',collared:'Collared',hooded:'Hooded',puffer:'Puffer & vests',biker:'Biker-style',casual:'Casual'};
const categoryDisplay = {collared:'Collared',hooded:'Hooded',puffer:'Puffer & vests',biker:'Biker-style',casual:'Casual'};
const byId = new Map(products.map(p=>[p.id,p]));
const escapeHtml = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const rackIds = [38,24,39,40,64,71,72].map(n=>'AI-'+String(n).padStart(3,'0'));
let rackIndex=2, filter='all', limit=20, detail=null, toastTimer;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let dragStart=null, suppressRackClick=false, autoTimer=null;
let showroomIndex=2,showroomSwipe=null,showroomOrigin=null;
let bag=[];
try { const data=JSON.parse(localStorage.getItem('ai-quote-v1')||'[]'); if(Array.isArray(data)) bag=data.filter(i=>byId.has(i.id)&&typeof i.size==='string'&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=99999); }catch{}
let lastFocus=null;
function setRack(idx){
 rackIndex=(idx+rackIds.length)%rackIds.length;
 const p=byId.get(rackIds[rackIndex]);
 $('rackName').textContent=p.name; $('rackCategory').textContent=categoryDisplay[p.cat]; $('rackRef').textContent=p.id+' · View details';
 [...$('rack').children].forEach((el,i)=>{
  const n=rackIds.length;
  const d=((i-rackIndex+Math.floor(n/2)+n)%n)-Math.floor(n/2);
  const depth=Math.abs(d), old=Number(el.dataset.offset);
  if(Number.isFinite(old)&&Math.abs(old-d)>3){el.classList.add('rack-wrap');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('rack-wrap')));}
  el.dataset.offset=String(d);
  el.style.setProperty('--rack-x',(d*91-50)+'%');
  el.style.setProperty('--rack-z',(depth===0?87:-depth*38)+'px');
  el.style.setProperty('--rack-angle',(-d*16)+'deg');
  el.style.setProperty('--rack-scale',String(depth===0?1.12:Math.max(.76,.98-depth*.06)));
  el.style.setProperty('--rack-lift',(depth===0?-9:depth*3)+'px');
  el.style.zIndex=String(12-depth);
  el.classList.toggle('is-active',i===rackIndex);el.classList.toggle('mobile-hidden',depth>1);
  el.setAttribute('aria-pressed',String(i===rackIndex));
 });
}
rackIds.forEach((id,i)=>{
 const p=byId.get(id); const b=document.createElement('button'); b.type='button';b.className='rack-item'; b.setAttribute('aria-label',p.name);
 b.innerHTML='<span class="hanger" aria-hidden="true"></span><img class="rack-product" draggable="false" src="'+'assets/r'+String(p.n).padStart(3,'0')+'.webp" alt="'+escapeHtml(p.name)+'">';
 b.addEventListener('click',()=>{if(suppressRackClick)return;stopAuto();rackIndex===i?openProduct(id):setRack(i)});$('rack').append(b);
});
$('rackPrev').onclick=()=>{stopAuto();setRack(rackIndex-1)};
$('rackNext').onclick=()=>{stopAuto();setRack(rackIndex+1)};
$('rackDetail').onclick=()=>{stopAuto();openProduct(rackIds[rackIndex])};
$('rack').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stopAuto();setRack(rackIndex+(e.key==='ArrowRight'?1:-1));$('rack').children[rackIndex].focus();}});
setRack(rackIndex);
function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;} $('rackPlay').setAttribute('aria-pressed','false');$('rackPlayLabel').textContent='Play showcase';$('rackPlay').querySelector('.play-icon').textContent='▶';}
$('rackPlay').onclick=()=>{
 if(autoTimer){stopAuto();return;}
 $('rackPlay').setAttribute('aria-pressed','true');$('rackPlayLabel').textContent='Pause showcase';$('rackPlay').querySelector('.play-icon').textContent='Ⅱ';
 autoTimer=setInterval(()=>{if(!document.hidden&&!$('productDialog').open&&!$('quoteDialog').open)setRack(rackIndex+1);},3200);
};
const rackEl=$('rack');
function clearDrag(){rackEl.classList.remove('rack-dragging');rackEl.style.setProperty('--drag-x','0px');rackEl.style.setProperty('--drag-roll','0deg');}
function resetRackParallax(){rackEl.style.setProperty('--tilt-x','0deg');rackEl.style.setProperty('--tilt-y','0deg');}
rackEl.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragStart={id:e.pointerId,x:e.clientX,y:e.clientY};suppressRackClick=false;stopAuto();});
rackEl.addEventListener('pointermove',e=>{
 if(dragStart&&dragStart.id===e.pointerId&&!reducedMotion.matches){
   const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;
   if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.2){
     rackEl.classList.add('rack-dragging');
     rackEl.style.setProperty('--drag-x',Math.max(-100,Math.min(100,dx*.48))+'px');
     rackEl.style.setProperty('--drag-roll',Math.max(-13,Math.min(13,dx*.06))+'deg');
   }
 }
 if(reducedMotion.matches||e.pointerType==='touch')return;
 const r=rackEl.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;
 rackEl.style.setProperty('--tilt-x',(-ny*5)+'deg');rackEl.style.setProperty('--tilt-y',(nx*8)+'deg');
});
function endDrag(e){
 if(!dragStart||dragStart.id!==e.pointerId)return;
 const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;dragStart=null;clearDrag();
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4){suppressRackClick=true;setRack(rackIndex+(dx<0?1:-1));setTimeout(()=>suppressRackClick=false,260);}
}
window.addEventListener('pointerup',endDrag);rackEl.addEventListener('dragstart',e=>e.preventDefault());
rackEl.addEventListener('pointercancel',()=>{dragStart=null;clearDrag();resetRackParallax()});
rackEl.addEventListener('pointerleave',()=>{resetRackParallax();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto();});
reducedMotion.addEventListener('change',e=>{if(e.matches){stopAuto();resetRackParallax()}});
let revealObserver=null;
function observeCards(){
 if(!revealObserver)return;
 [...$('products').children].forEach((card,i)=>{card.classList.add('reveal-ready');card.style.setProperty('--reveal-delay',(i%4)*60+'ms');revealObserver.observe(card)});
}
function initScrollMotion(){
 if(reducedMotion.matches)return;
 if('IntersectionObserver' in window){
  revealObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('is-revealed');revealObserver.unobserve(entry.target)}}},{threshold:.08,rootMargin:'0px 0px -15px 0px'});
  const sections=document.querySelectorAll('.section-head,.filterbar,.wholesale-image,.wholesale-copy,.wholesale-copy li,.contact > div:first-child,.contact-cards article,.footer-inner');
  sections.forEach((el,i)=>{el.classList.add('reveal-ready');el.style.setProperty('--reveal-delay',(i%3)*65+'ms');revealObserver.observe(el)});
  observeCards();
 }
}
function renderFilters(){ $('filters').innerHTML=Object.entries(categoryNames).map(([key,label])=>'<button type="button" class="filter '+(key===filter?'active':'')+'" data-filter="'+key+'" aria-pressed="'+(key===filter)+'">'+label+'</button>').join('');}
function renderProducts(){
 const q=$('search').value.trim().toLowerCase();
 const matches=products.filter(p=>(filter==='all'||p.cat===filter)&&(!q||[p.name,p.id,p.sub,p.description,categoryDisplay[p.cat]].some(v=>v.toLowerCase().includes(q))));
 $('resultCount').textContent=matches.length+' catalogue references';$('noResults').hidden=matches.length!==0;
 $('products').innerHTML=matches.slice(0,limit).map(p=>`<article class="card"><button class="product-img" type="button" data-detail="${p.id}" aria-label="View ${escapeHtml(p.name)} ${p.id}"><img src="${p.thumb}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async"><span class="ref">${p.id}</span></button><div class="product-info"><p class="category">${categoryDisplay[p.cat]}</p><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.sub)}</p><div class="card-actions"><button type="button" data-detail="${p.id}">Details</button><button type="button" data-add="${p.id}">Add to quote</button></div></div></article>`).join('');
 $('loadMore').hidden=matches.length<=limit;
 if(typeof observeCards==='function')observeCards();
}
$('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;limit=20;renderFilters();renderProducts();}});
$('search').addEventListener('input',()=>{limit=20;renderProducts();});
$('clearSearch').onclick=()=>{filter='all';limit=20;$('search').value='';renderFilters();renderProducts();};
$('loadMore').onclick=()=>{limit+=20;renderProducts();};
$('products').addEventListener('click',e=>{const d=e.target.closest('[data-detail]'),a=e.target.closest('[data-add]');if(d)openProduct(d.dataset.detail);else if(a)openProduct(a.dataset.add);});
renderFilters();renderProducts();initScrollMotion();
function tiltSurface(node,x,y,max){
 if(reducedMotion.matches)return;
 const r=node.getBoundingClientRect(),nx=Math.max(-.5,Math.min(.5,(x-r.left)/r.width-.5)),ny=Math.max(-.5,Math.min(.5,(y-r.top)/r.height-.5));
 node.style.setProperty('--card-rx',(-ny*max)+'deg');node.style.setProperty('--card-ry',(nx*max)+'deg');node.style.setProperty('--light-x',((nx+.5)*100)+'%');node.style.setProperty('--light-y',((ny+.5)*100)+'%');
}
function resetTilt(node){node.style.setProperty('--card-rx','0deg');node.style.setProperty('--card-ry','0deg');node.style.setProperty('--light-x','50%');node.style.setProperty('--light-y','50%');}
$('products').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const card=e.target.closest('.card');if(card)tiltSurface(card,e.clientX,e.clientY,15);});
$('products').addEventListener('pointerout',e=>{const card=e.target.closest('.card');if(card&&!card.contains(e.relatedTarget))resetTilt(card);});
const detailSurface=document.querySelector('.detail-image');
detailSurface.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')tiltSurface(detailSurface,e.clientX,e.clientY,22)});
detailSurface.addEventListener('pointerleave',()=>resetTilt(detailSurface));
function setShowroom(idx){
 showroomIndex=(idx+rackIds.length)%rackIds.length;
 const p=byId.get(rackIds[showroomIndex]);
 const photo=$('showroomImage');photo.src='assets/r'+String(p.n).padStart(3,'0')+'.webp';photo.alt=p.name;
 $('showroomName').textContent=p.name;$('showroomRef').textContent=p.id+' / '+categoryDisplay[p.cat];$('showroomDesc').textContent=p.description;
 $('showroomIndex').textContent=(showroomIndex+1)+' / '+rackIds.length;
 $('showroomThumbs').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('selected',i===showroomIndex);b.setAttribute('aria-pressed',String(i===showroomIndex))});
 const wrap=$('showroomImageWrap');wrap.classList.remove('showroom-change');void wrap.offsetWidth;wrap.classList.add('showroom-change');resetTilt($('showroomVisual'));
}
rackIds.forEach((id,i)=>{const p=byId.get(id),b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show '+p.name);b.innerHTML='<img src="assets/r'+String(p.n).padStart(3,'0')+'.webp" alt="">';b.onclick=()=>setShowroom(i);$('showroomThumbs').append(b)});
function openShowroom(){stopAuto();showroomOrigin=document.activeElement;setShowroom(rackIndex);$('showroomDialog').showModal();$('showroomClose').focus()}
$('enterShowroom').onclick=openShowroom;$('expandShowroom').onclick=openShowroom;
$('showroomPrev').onclick=()=>setShowroom(showroomIndex-1);$('showroomNext').onclick=()=>setShowroom(showroomIndex+1);
$('showroomClose').onclick=()=>$('showroomDialog').close();
$('showroomDialog').addEventListener('close',()=>{setRack(showroomIndex);if(showroomOrigin&&document.contains(showroomOrigin))showroomOrigin.focus()});
$('showroomDialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setShowroom(showroomIndex+(e.key==='ArrowRight'?1:-1))}});
$('showroomDetails').onclick=()=>{const id=rackIds[showroomIndex];$('showroomDialog').close();openProduct(id)};
$('showroomVisual').addEventListener('pointerdown',e=>{if(e.button===0)showroomSwipe={id:e.pointerId,x:e.clientX,y:e.clientY}});
$('showroomVisual').addEventListener('pointermove',e=>{if(e.pointerType!=='touch')tiltSurface($('showroomVisual'),e.clientX,e.clientY,28)});
$('showroomVisual').addEventListener('pointerleave',()=>resetTilt($('showroomVisual')));
window.addEventListener('pointerup',e=>{if(showroomSwipe&&showroomSwipe.id===e.pointerId){const dx=e.clientX-showroomSwipe.x,dy=e.clientY-showroomSwipe.y;showroomSwipe=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)setShowroom(showroomIndex+(dx<0?1:-1))}});
window.addEventListener('pointercancel',()=>{showroomSwipe=null});
function openProduct(id){
 detail=byId.get(id);if(!detail)return;
 stopAuto();resetTilt(detailSurface);lastFocus=document.activeElement;$('detailImage').src=detail.img;$('detailImage').alt=detail.name;$('detailName').textContent=detail.name;$('detailRef').textContent=detail.id+' · '+categoryDisplay[detail.cat];$('detailSub').textContent=detail.sub;$('detailDescription').textContent=detail.description;
 $('detailSize').innerHTML='<option value="Confirm with shop">Confirm with shop</option>'+detail.sizes.map(s=>'<option>'+escapeHtml(s)+'</option>').join('')+'<option value="Assorted sizes">Assorted sizes</option>';
 $('detailQty').value='1';$('productDialog').showModal();$('detailClose').focus();
}
function closeDetail(){if($('productDialog').open)$('productDialog').close();}
$('detailClose').onclick=closeDetail;
$('productDialog').addEventListener('click',e=>{if(e.target===$('productDialog'))closeDetail();});
$('productDialog').addEventListener('close',()=>{if(lastFocus&&document.contains(lastFocus))lastFocus.focus();});
function showToast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},2600);}
function saveBag(){try{localStorage.setItem('ai-quote-v1',JSON.stringify(bag));}catch{} $('bagCount').textContent=String(bag.length); }
function addCurrent(open){
 if(!detail)return;
 const qty=Number($('detailQty').value);if(!Number.isInteger(qty)||qty<1||qty>99999){$('detailQty').reportValidity();return;}
 const size=$('detailSize').value;const old=bag.find(i=>i.id===detail.id&&i.size===size);
 if(old)old.qty=Math.min(99999,old.qty+qty);else bag.push({id:detail.id,size,qty});
 saveBag();closeDetail();if(open)openBag();else showToast(detail.id+' added to quote list.');
}
$('addQuote').onclick=()=>addCurrent(false);$('quickQuote').onclick=()=>addCurrent(true);
function updateWhatsApp(){
 let content='Hello A.I. Enterprises, I would like a wholesale quotation for jackets.';
 if(bag.length)content+='\n\nSelected catalogue references:\n'+bag.map(i=>{const p=byId.get(i.id);return '- '+i.id+' '+p.name+' | Qty: '+i.qty+' | Size: '+i.size;}).join('\n');
 const note=$('quoteNote').value.trim(); if(note)content+='\n\nAdditional requirement: '+note;
 content+='\n\nPlease confirm available colours, sizes, stock and wholesale rates. Thank you.';
 $('sendQuote').href='https://wa.me/'+$('quoteContact').value+'?text='+encodeURIComponent(content);
}
function renderBag(){
 $('quoteItems').innerHTML=bag.length?bag.map((x,i)=>{const p=byId.get(x.id);return `<div class="quote-row"><img src="${p.thumb}" alt=""><div><strong>${escapeHtml(p.name)}</strong><small>${x.id} · ${escapeHtml(x.size)}</small></div><input type="number" min="1" max="99999" value="${x.qty}" data-qty="${i}" aria-label="Quantity for ${x.id}"><button type="button" aria-label="Remove ${x.id}" data-remove="${i}">×</button></div>`}).join(''):'<div class="quote-empty">No styles selected yet. You can still send a general wholesale enquiry.</div>';
 saveBag();updateWhatsApp();
}
function openBag(){stopAuto();renderBag();if(!$('quoteDialog').open)$('quoteDialog').showModal();$('bagClose').focus();}
$('bagOpen').onclick=openBag;$('wholesaleQuote').onclick=openBag;$('floatingQuote').onclick=openBag;
$('bagClose').onclick=()=>$('quoteDialog').close();$('quoteDialog').addEventListener('click',e=>{if(e.target===$('quoteDialog'))$('quoteDialog').close();});
$('quoteItems').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){bag.splice(Number(b.dataset.remove),1);renderBag();}});
$('quoteItems').addEventListener('change',e=>{if(e.target.hasAttribute('data-qty')){const n=Number(e.target.value),i=Number(e.target.dataset.qty);if(Number.isInteger(n)&&n>=1&&n<=99999){bag[i].qty=n;saveBag();updateWhatsApp();}else e.target.value=bag[i].qty;}});
$('quoteContact').onchange=updateWhatsApp;$('quoteNote').oninput=updateWhatsApp;
$('sendQuote').addEventListener('click',()=>updateWhatsApp());
saveBag();

let scrollFrame=0;
function updateScrollMotion(){
 scrollFrame=0;
 const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 $('scrollProgress').style.transform='scaleX('+Math.min(1,Math.max(0,window.scrollY/max))+')';
 if(reducedMotion.matches)return;
 const img=document.querySelector('.wholesale-image'),r=img.getBoundingClientRect();
 if(r.bottom>0&&r.top<window.innerHeight){let t=(r.top+r.height/2-window.innerHeight/2)/window.innerHeight;img.style.setProperty('--photo-y',Math.max(-30,Math.min(30,-t*48))+'px')}
 const hero=document.querySelector('.rack-stage'),h=hero.getBoundingClientRect();
 if(h.bottom>0&&h.top<window.innerHeight){let y=(h.top+h.height*.5-window.innerHeight*.5)/window.innerHeight;hero.style.setProperty('--spot-y',Math.max(24,Math.min(58,38-y*15))+'%')}
}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollMotion)},{passive:true});
window.addEventListener('resize',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollMotion)});
reducedMotion.addEventListener('change',e=>{if(e.matches){if(revealObserver)revealObserver.disconnect();revealObserver=null;document.querySelectorAll('.reveal-ready').forEach(el=>el.classList.add('is-revealed'));}});
updateScrollMotion();
