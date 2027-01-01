import {gallery} from './core/discovery.mjs';
const el=(name,text='')=>{const x=document.createElement(name);x.textContent=text;return x};
const button=(text,run)=>{const b=el('button',text);b.type='button';b.className='plain';b.onclick=run;return b};
function excerpt(text,terms){
 const at=Math.max(0,text.toLowerCase().indexOf(terms[0])-95);
 const p=el('blockquote');
 for(const token of text.slice(at,at+370).split(/([\p{L}\p{N}]+)/u))
  p.append(terms.includes(token.toLowerCase())?el('mark',token):token);
 if(at)p.prepend('… ');
 if(at+370<text.length)p.append(' …');
 return p;
}
function museum(box,link,ask){
 const galleryBox=el('div');galleryBox.className='objects';
 for(const a of gallery){
  const card=el('div'),im=el('img'),label=el('small','Loading study image…');
  im.alt=a.name;im.loading='lazy';
  im.onload=()=>{
   try{
    const c=el('canvas');c.width=c.height=64;
    const ctx=c.getContext('2d');ctx.drawImage(im,0,0,64,64);
    const px=ctx.getImageData(0,0,64,64).data;
    let sum=0,sq=0;
    for(let i=0;i<px.length;i+=4){
     const l=(.2126*px[i]+.7152*px[i+1]+.0722*px[i+2])/255;
     sum+=l;sq+=l*l;
    }
    const mean=sum/4096;
    label.textContent='Brightness '+mean.toFixed(2)+' · contrast '+Math.sqrt(Math.max(0,sq/4096-mean*mean)).toFixed(2);
   }catch{label.textContent='Image statistics unavailable'}
  };
  im.onerror=()=>{im.hidden=true;label.textContent='Image unavailable. Open the collection record.'};
  im.src=a.image;
  card.append(im,link(a.url,a.name),el('small',a.credit),label,button('Start here',()=>ask('Curiositas '+a.name)));
  galleryBox.append(card);
 }
 box.append(galleryBox,el('small','64 × 64 image samples · mean and standard deviation of brightness on a 0–1 scale. The walk uses the catalogue text.'));
}
export function showDiscovery(box,r,{link,ask,save}){
 const root=el('section');root.className='discovery';box.append(root);
 root.append(el('h3','Curiositas'));
 if(r.museum)museum(root,link,ask);
 if(r.empty){root.append(el('p','I found no indexed pair here. Try “Discover connections about moment selection”.'));return}
 const [run]=r.controls;
 root.append(el('p','Starting with '),link(r.origin.url,r.origin.title),el('p',run.count+' sources visited · '+r.cards.length+' comparisons to investigate'),
 el('small','I skipped direct URL links found in the indexed text. Connections may already be documented elsewhere. Shared words can have different meanings.'));
 for(const [i,card] of r.cards.entries()){
  const item=el('details'),summary=el('summary',(i+1)+' · '+card.terms.join(' · '));
  item.open=i===0;item.append(summary,el('p',card.question));
  if(card.via.length){
   const via=el('details');via.append(el('summary','Route from the start · '+card.via.length+' intermediate sources'));
   const ol=el('ol');
   for(const h of card.via){const li=el('li');li.append(link(h.url,h.title));ol.append(li)}
   via.append(ol);item.append(via);
  }
  for(const h of card.hits){
   item.append(link(h.url,h.title+(h.heading&&h.heading!==h.title?' · '+h.heading:'')),excerpt(h.text,card.terms));
  }
  const [a,b,c]=card.ranks;
  item.append(el('small','Source ranks · words '+a+' · encoder '+b+' · learned combination '+c+'. Lower is closer.'),
   button('Explore from the first source',()=>ask('Curiositas source '+card.first)),el('br'),button('Explore from the second source',()=>ask('Curiositas source '+card.u)));
  root.append(item);
 }
 const detail=el('details');
 detail.append(el('summary','Compare exploration methods'));
 for(const x of r.controls)detail.append(el('p',x.method+' · '+x.count+' sources · '+x.collections+' repository or site sections'));
 detail.append(el('small','Same start and candidate graph, seed 47. Breadth measures coverage, not historical validity or originality. The questions use templates. No individual publication dates are inferred.'));
 root.append(detail,button('Save research journal',()=>save('curiositas-'+r.start+'.json',JSON.stringify({...r,vector:undefined,seed:47,temperature:.22,exported:new Date().toISOString()},null,2))));
}
