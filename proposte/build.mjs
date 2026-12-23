// node proposte/build.mjs [output directory] [--portable]
import {readFileSync as read, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const root = fileURLToPath(new URL('../',import.meta.url));
const dir = resolve(root,'proposte');
const out = resolve(process.argv.slice(2).find(a=>a!=='--portable') || join(root,'tmp','proposte'));
const portable=process.argv.includes('--portable');
const cache=join(root,'tmp','foto-proposte');
for(const folder of [out,cache]) mkdirSync(folder,{recursive:true});
const src=name=>read(join(dir,name),'utf8');
const inline=(mime,file)=>'data:'+mime+';base64,'+read(file).toString('base64');
const home=read(join(root,'index.html'),'utf8');
const menu=home.match(/const menuData = (\[[\s\S]+?\n    \]);/)[1];
const deals=[...home.matchAll(/<article class="card deal-card">([\s\S]*?)<\/article>/g)].map(([,html])=>{
  const field=key=>html.match(new RegExp('class="deal-'+key+'">([\\s\\S]*?)</'))[1];
  return {name:field('title'),price:field('price').replace('&nbsp;',' '),
    desc:html.match(/class="deal-desc">([\s\S]*?)<\/p>/)[1].replace(/<\/?strong>/g,'').trim().replace(/\s+/g,' '),
    photo:html.match(/src="\/?media\/([^"]+)"/)[1]};
});
if(deals.length!==6) throw Error('Controllare le formule aperitivo');
const faces=[
 ['DM','dm-sans-latin-wght-normal','100 1000','normal'],
 ['Sera','cormorant-garamond-latin-500-normal','500','normal'],
 ['Sera','cormorant-garamond-latin-500-italic','500','italic'],
 ['Giorno','anton-latin-400-normal','400','normal']
];

function photo(name,size) {
  const full=join(root,'media',name);
  if(!existsSync(full)) throw Error('Foto mancante: '+name);
  if(!portable) return 'https://1719urbanbistrot.it/media/'+encodeURIComponent(name);
  if(size>=1400) return inline('image/webp',full);
  const key=createHash('sha256').update(read(full)).update(String(size)).digest('hex');
  const output=join(cache,key+'.webp');
  if(!existsSync(output)) execFileSync('ffmpeg',['-loglevel','error','-i',full,'-vf',
      'scale='+size+':'+size+':force_original_aspect_ratio=decrease','-quality','80','-c:v','libwebp',output],{windowsHide:true});
  return inline('image/webp',output);
}

for(const variant of ['Sera','Giorno']){
 const sera=variant==='Sera';
 const chosen=faces.filter(([f])=>f===variant||f==='DM');
 const fonts=chosen.map(([f,file,w,s])=>'@font-face{font-family:'+f+';font-weight:'+w+';font-style:'+s+';font-display:swap;src:url('+inline('font/woff2',join(dir,'font',file+'.woff2'))+') format("woff2")}').join('\n');
 const licenses=['dm-sans',sera?'cormorant-garamond':'anton'].map(f=>src('font/'+f+'-LICENSE.txt')).join('\n');
 const slides=sera?[
  ['aperitivo-frittini.webp','Spritz, chips e fritti da condividere'],
  ['carosello1.webp','Il bancone del bistrot di sera'],
  ['ravioliamatriciana.webp','Ravioli all’amatriciana'],
  ['colazione francese.webp','Colazione con caffè, pane e confetture']
 ]:[
  ['colazione francese.webp','Caffè e pane tostato con burro e confetture'],
  ['ravioliamatriciana.webp','Ravioli all’amatriciana'],
  ['aperitivo-frittini.webp','Spritz, chips e fritti da condividere'],
  ['carosello2.webp','Una sala del bistrot']
 ];
 const sizes=new Map([...menu.matchAll(/photo\s*:\s*["']\/media\/([^"']+)["']/g)].map(([,f])=>[decodeURIComponent(f),680]));
 for(const d of deals) sizes.set(decodeURIComponent(d.photo),850);
 for(const [f] of slides) sizes.set(f,1600);
 sizes.set('carosello4.webp',1500);
 const photos=Object.fromEntries([...sizes].map(([f,size])=>[f,photo(f,size)]));
 const files={fonts,licenses,variant,styles:src('stile.css'),actions:src('azioni.js'),menu,
   photos:JSON.stringify(photos),deals:JSON.stringify(deals),slides:JSON.stringify(slides),
   logo:inline('image/svg+xml',join(dir,'1719.svg')),seal:sera?'':src('sigillo.svg'),
   subtitle:sera?'Cucina contemporanea e cocktail a Roma, dalla colazione al dopocena.':'A Roma, dalla prima tazzina di caffè all’ultimo cocktail della sera.',
   heading:sera?'Il nostro <i>menù</i>':'Il menù',version:sera?'1.1.0-sera.1':'1.1.0-giorno.1'};
 const html=src('pagina.html').replace(/@@(\w+)@@/g,(_,key)=>{
  if(!(key in files)) throw Error(key);
  return files[key];
 });
 writeFileSync(join(out,'1719-'+variant+'.html'),html);
 console.log(variant,Math.round(html.length/1024)+' KiB',sizes.size+' foto');
}
