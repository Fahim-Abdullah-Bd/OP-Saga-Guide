/* Secondary saga nav: arrows, wheel-scroll, centered current page, mobile sidebar.
   Shared by saga-hub.html and every saga page. */
const list=document.getElementById('subnavList'),
      prev=document.getElementById('subnavPrev'),
      next=document.getElementById('subnavNext'),
      toggle=document.getElementById('subnavToggle'),
      mobile=matchMedia('(max-width:700px)');

function centerActive(){
  if(mobile.matches) return;
  const a=list.querySelector('a.on');
  if(a) list.scrollLeft=a.offsetLeft-(list.clientWidth-a.offsetWidth)/2;
  updateArrows();
}
function updateArrows(){
  prev.disabled=list.scrollLeft<=12;
  next.disabled=list.scrollLeft>=list.scrollWidth-list.clientWidth-12;
}
const step=()=>(list.querySelector('a').offsetWidth+10)*2;
prev.addEventListener('click',()=>list.scrollBy({left:-step(),behavior:'smooth'}));
next.addEventListener('click',()=>list.scrollBy({left: step(),behavior:'smooth'}));
list.addEventListener('scroll',updateArrows);
addEventListener('load',centerActive);
addEventListener('resize',centerActive);

list.addEventListener('wheel',e=>{
  if(mobile.matches) return;
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){ e.preventDefault(); list.scrollLeft+=e.deltaY; }
},{passive:false});

function setOpen(open){
  document.body.classList.toggle('nav-open',open);
  toggle.setAttribute('aria-expanded',open);
}
toggle.addEventListener('click',()=>setOpen(!document.body.classList.contains('nav-open')));
document.getElementById('subnavClose').addEventListener('click',()=>setOpen(false));
document.getElementById('subnavBackdrop').addEventListener('click',()=>setOpen(false));
addEventListener('keydown',e=>{ if(e.key==='Escape') setOpen(false); });
