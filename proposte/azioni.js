const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const imageURL=name=>photos[decodeURIComponent(name.replace(/^\/media\//,''))];
const element=(tag,cls,text)=>{
 const el=document.createElement(tag);
 el.className=cls;
 if(text)el.textContent=text;
 return el;
};
const burger=$('.burger');
function navigation(open){
 $('header').classList.toggle('open',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.setAttribute('aria-label',open?'Chiudi navigazione':'Apri navigazione');
}
burger.onclick=()=>navigation(burger.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{
 if(!burger.contains(e.target)) navigation(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('header.open')){navigation(false);burger.focus()}
});
const onScroll=()=>$('header').classList.toggle('solid',scrollY>35);
addEventListener('scroll',onScroll,{passive:true});
onScroll();
let current=0;
function showSlide(index){
 current=(index+slides.length)%slides.length;
 const [name,alt]=slides[current];
 const img=$('#shot');
 img.src=imageURL(name);
 img.alt=alt;
 $('.counter').textContent=String(current+1).padStart(2,'0');
 $('.track').style.setProperty('--pos',(current+1)*25+'%');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  img.animate([{opacity:.74,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],
    {duration:650,easing:'cubic-bezier(.16,1,.3,1)'});
}
showSlide(0);
$('.prev').onclick=()=>showSlide(current-1);
$('.next').onclick=()=>showSlide(current+1);
all('[data-src]').forEach(img=>img.src=imageURL(img.dataset.src));
all('[data-book]').forEach(btn=>btn.onclick=()=>$('#booking').showModal());
all('dialog').forEach(box=>{
 box.querySelector('.dismiss').onclick=()=>box.close();
 box.addEventListener('click',e=>{
  if(e.target!==box)return;
  const r=box.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
 });
});
function makePhoto(item){
 const btn=element('button','thumb');
 btn.setAttribute('aria-label','Ingrandisci la foto di '+item.name);
 const img=element('img','');
 img.loading='lazy';
 img.alt=item.name;
 img.src=imageURL(item.photo);
 btn.append(img);
 btn.onclick=()=>{
  $('#picture img').src=img.src;
  $('#picture img').alt=item.name;
  $('#caption').textContent=item.name;
  $('#picture').showModal();
 };
 return btn;
}
function itemRow(item,deal=false){
 const row=element('article',deal?'deal':'dish');
 if(item.photo)row.append(makePhoto(item));
 const words=element('div','words');
 words.append(element('h4','',item.name));
 if(item.tag)words.append(element('small','',item.tag));
 if(item.desc&&!item.desc.includes('§§AUTO§§'))words.append(element('p','',item.desc));
 row.append(words,element('span','price',item.price));
 return row;
}
for(const deal of deals) $('.deals').append(itemRow(deal,true));
const list=$('#list');
const search=$('input[type=search]');
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
let category=1;
function render(){
 const term=normalize(search.value.trim());
 list.replaceChildren();
 all('.categories button').forEach(b=>b.setAttribute('aria-pressed',String(!term&&+b.dataset.cat===category)));
 const groups=term?[...menuData.flatMap(c=>c.groups),{title:'Aperitivo',items:deals}]:menuData[category].groups;
 for(const group of groups){
  const found=group.items.filter(i=>normalize([i.name,i.desc,i.tag].join(' ')).includes(term));
  if(!found.length)continue;
  const details=element('details','');
  details.open=!!term||!list.childElementCount;
  const title=group.title.replace(/^[^\p{L}]+/u,'');
  const summary=element('summary','',title);
  summary.append(element('span','toggle'));
  details.append(summary,...found.map(item=>itemRow(item)));
  list.append(details);
 }
 if(!list.childElementCount){
  const clear=element('button','reset','Mostra il menù');
  clear.onclick=()=>{search.value='';render();search.focus()};
  list.append(element('p','','Nessun risultato. Prova con un altro nome o ingrediente.'),clear);
 }
}
all('[data-cat]').forEach(b=>b.addEventListener('click',()=>{
 category=Number(b.dataset.cat);
 search.value='';
 render();
}));
search.oninput=render;
render();
