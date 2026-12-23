'use strict';
const slides=[
 ['media/aperitivo-frittini.webp','Spritz, chips e fritti da condividere'],
 ['media/carosello1.webp','Il bancone del bistrot di sera'],
 ['media/ravioliamatriciana.webp','Ravioli all’amatriciana'],
 ['media/colazione%20francese.webp','Colazione con caffè, pane e confetture']
];
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const imageURL=name=>name.replace(/^\//,'');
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
function swipe(target,action){
 let start;
 target.addEventListener('touchstart',e=>start=e.touches.length===1 ? e.touches[0] : null,{passive:true});
 target.addEventListener('touchend',e=>{
  if(!start) return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) action(dx<0 ? 1 : -1);
  start=null;
 },{passive:true});
}
swipe($('.intro'),step=>showSlide(current+step));
all('[data-book]').forEach(btn=>btn.onclick=()=>$('#booking').showModal());
all('dialog').forEach(box=>{
 box.querySelector('.dismiss').onclick=()=>box.close();
 box.addEventListener('click',e=>{
  if(e.target!==box)return;
  const r=box.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
 });
});

// Le immagini grandi si scaricano solo quando si apre la galleria.
const picture=$('#picture');
let gallery=[];
let selected=0;
function selectPhoto(step){
 selected=(selected+step+gallery.length)%gallery.length;
 const target=gallery[selected];
 const img=$('#picture img');
 img.src=target.dataset.full||target.src;
 img.alt=target.alt;
 $('#caption').textContent=target.alt;
}
document.addEventListener('click',event=>{
 const thumb=event.target.closest('button.thumb');
 if(!thumb) return;
 const group=thumb.closest('details,.deals,.gallery');
 gallery=[...group.querySelectorAll('.thumb img')];
 selected=gallery.indexOf(thumb.querySelector('img'));
 for(const control of picture.querySelectorAll('.picture-bar button')) control.hidden=gallery.length<2;
 selectPhoto(0);
 picture.showModal();
});
$('#picture .back').onclick=()=>selectPhoto(-1);
$('#picture .forward').onclick=()=>selectPhoto(1);
picture.onkeydown=e=>{
 if(e.key==='ArrowRight')selectPhoto(1);
 if(e.key==='ArrowLeft')selectPhoto(-1);
};
swipe(picture,selectPhoto);
function makePhoto(item){
 const btn=element('button','thumb');
 btn.setAttribute('aria-label','Ingrandisci la foto di '+item.name);
 const img=element('img','');
 img.loading='lazy';
 img.alt=item.name;
 img.dataset.full=imageURL(item.photo);
 img.onerror=()=>{img.onerror=null;img.src=img.dataset.full};
 img.src=img.dataset.full.replace(/^media\//,'assets/thumbs/');
 btn.append(img);
 return btn;
}
function itemRow(item){
 const row=element('article','dish');
 if(item.photo)row.append(makePhoto(item));
 const words=element('div','words');
 words.append(element('h4','notranslate',item.name));
 if(item.tag)words.append(element('small','',item.tag));
 if(item.desc)words.append(element('p',item.desc.startsWith('§§AUTO§§')?'translation':'',item.desc.replace('§§AUTO§§','').trim()));
 row.append(words,element('span','price',item.price));
 return row;
}
const deals=all('.deal-card').map(row=>({
 name:row.querySelector('h4').textContent, desc:row.querySelector('p').textContent,
 price:row.querySelector('.deal-price').textContent, photo:row.querySelector('img').getAttribute('src')
}));
const list=$('#list');
const search=$('input[type=search]');
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
let category=1;
function render(){
 const term=normalize(search.value.trim());
 list.replaceChildren();
 all('.categories button').forEach(b=>b.setAttribute('aria-pressed',String(!term&&+b.dataset.cat===category)));
 const groups=term?[...menuData.flatMap(c=>c.groups),{title:'Aperitivo',items:deals}]:menuData[category].groups;
 let count=0;
 for(const group of groups){
  const found=group.items.filter(i=>normalize([i.name,i.desc,i.tag,group.title].join(' ')).includes(term));
  if(!found.length)continue;
  count+=found.length;
  const details=element('details','');
  details.open=!!term||!list.childElementCount;
  const title=group.title.replace(/^[^\p{L}]+/u,'');
  const summary=element('summary','',title);
  summary.append(element('span','toggle'));
  details.append(summary,...found.map(item=>itemRow(item)));
  list.append(details);
 }
 $('#results').textContent=term?count+(count===1?' risultato':' risultati'):'';
 if(!list.childElementCount){
  const clear=element('button','reset','Mostra il menù');
  clear.onclick=()=>{search.value='';render();search.focus()};
  list.append(element('p','','Nessun risultato. Prova con un altro nome o ingrediente.'),clear);
 }
}
all('[data-cat]').forEach(b=>b.addEventListener('click',()=>{
 const fromSidebar=matchMedia('(min-width:841px)').matches&&$('#menu').getBoundingClientRect().top<0;
 category=Number(b.dataset.cat);
 search.value='';
 render();
 if(fromSidebar)$('#menu').scrollIntoView();
}));
search.oninput=render;
render();

// Mantieni utilizzabili i collegamenti alle sezioni del vecchio sito.
function route(){
 const hash=location.hash;
 const aliases={'#eventi':'#private','#contatti':'#contact'};
 if(aliases[hash])$(aliases[hash]).scrollIntoView();
 const index=menuData.findIndex(entry=>'#menu-'+entry.title.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')===hash);
 if(index>=0){
  category=index;
  search.value='';
  render();
  $('#menu').scrollIntoView();
 }
}
window.addEventListener('hashchange',route);
route();

const theme=$('#theme');
theme.value=document.documentElement.dataset.theme||'auto';
function setAppearance(){
 const dark=theme.value==='dark'||(theme.value==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 document.documentElement.classList.toggle('dark',dark);
}
theme.onchange=()=>{
 document.documentElement.dataset.theme=theme.value;
 try{localStorage.setItem('theme-1719',theme.value)}catch{}
 setAppearance();
};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',setAppearance);
setAppearance();

function loadScript(url){
 const script=document.createElement('script');
 script.src=url;
 document.head.append(script);
 return script;
}
window.gtranslateSettings={
 default_language:'it',languages:['it','en','fr','es','pt','ru','ar','uk','pl','nl','de'],
 native_language_names:true,select_language_label:'Lingua / Language',wrapper_selector:'.gtranslate_wrapper'
};
function updateLanguage(){
 const lang=$('.gt_selector')?.value.split('|')[1]||'it';
 $('#options span').textContent=lang.toUpperCase();
 document.documentElement.classList.toggle('translated',lang!=='it');
}
function prepareLanguages(){
 const container=$('.gtranslate_wrapper');
 if(container.dataset.loading)return;
 container.dataset.loading='true';
 $('#language-error').hidden=true;
 const script=loadScript('https://cdn.gtranslate.net/widgets/latest/dropdown.js');
 script.onload=()=>{
  updateLanguage();
  container.onchange=updateLanguage;
 };
 script.onerror=()=>{
  delete container.dataset.loading;
  $('#language-error').hidden=false;
 };
}
$('#options').onclick=()=>{
 $('#settings').showModal();
 prepareLanguages();
};
try{if(localStorage.getItem('__GT_TRANSLATE_LANGS'))prepareLanguages()}catch{}

for(const frame of all('iframe[data-url]')){
 const section=frame.closest('details');
 section.addEventListener('toggle',()=>{
  if(!section.open||frame.hasAttribute('src'))return;
  frame.src=frame.dataset.url;
  if(section.id==='social')loadScript('https://cdn.lightwidget.com/widgets/lightwidget.js');
 });
}
