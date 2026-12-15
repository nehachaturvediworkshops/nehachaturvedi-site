// Cylindrical projection. The three channels store moss, stone and coverage.
const passage=$('passage'), ctx=passage.getContext('2d'), fork=$('fork');
const field=new Image();
let material, surface, angles, depths, radii, lighting;
field.onload=()=>{
 const c=document.createElement('canvas'); c.width=c.height=1024;
 const t=c.getContext('2d');t.drawImage(field,0,0);
 material=t.getImageData(0,0,1024,1024).data;
 if(typeof drawWalk==="function")drawWalk();
};
field.src='lichen.webp';
function project(){
 const ratio=passage.clientWidth/passage.clientHeight;
 const w=Math.round(Math.min(1050,850*ratio)),h=Math.round(w/ratio);
 if(surface&&w===surface.width&&h===surface.height)return;
 inscriptions=null;passage.width=w; passage.height=h;
 surface=ctx.createImageData(w,h);
 angles=new Float32Array(w*h); depths=new Float32Array(w*h); radii=new Float32Array(w*h); lighting=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){
  const x=(i%w/w-.5)*Math.min(2.8,1.8*ratio+.85),y=(Math.floor(i/w)/h-.46)*1.94;
  const a=Math.atan2(y,x);
  const r=Math.hypot(x,y)*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9));
  angles[i]=(a+Math.PI)*1024/(2*Math.PI); depths[i]=1/Math.max(.13,r); radii[i]=r; lighting[i]=.19*Math.sin(a);
 }
}
// Place beads on the same cylindrical surface as the moss. Each follows
// a fixed material coordinate as the viewpoint advances through the tunnel.
function moisture(p,advance){
 const wet=ramp(p,.29,.42)*(1-ramp(p,.645,.742));
 if(!wet)return;
 const {width:w,height:h}=surface;
 const aspect=Math.min(2.8,1.8*w/h+.85);
 ctx.save();
 for(let i=1;i<=1360;i++){
  const theta=i*2.399963, u=Math.floor((theta/(2*Math.PI)%1)*1024);
  const v=(i*373)%1024, z=((v-advance+1024)%1024)/174;
  if(z<.6||z>3.4||material[4*(1024*v+u)+2]<110)continue;
  const a=theta-Math.PI;
  const r=1/(z*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9)));
  const x=w*(.5+r*Math.cos(a)/aspect),y=h*(.46+r*Math.sin(a)/1.94);
  if(x<0||x>w||y<0||y>h)continue;
  const size=(.65+4.7*(i%11/10)**4)*r*h/750;
  const run=ramp(p,.35+(i%7)*.02,.56);
  ctx.save();
  ctx.translate(x,y+(i%9===0?run*run*size*4:0));
  ctx.rotate(.45*Math.sin(i));ctx.scale(size,size*(1.06+.26*Math.cos(i)));
  ctx.globalAlpha=wet*ramp(r,.3,.52)*(.52+.42*Math.sin(i+z*5)**2);
  if(size>1.6){
   const sheen=ctx.createRadialGradient(.15,.48,.03,0,0,1.1);
   sheen.addColorStop(0,p>.55?'#ffdda5':'#daffb5');sheen.addColorStop(.45,'#ffffff48');sheen.addColorStop(.84,'#061d12c9');sheen.addColorStop(1,'#efffff66');
   ctx.fillStyle=sheen;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#fcffef';ctx.beginPath();ctx.arc(-.31,-.5,size>1.6?.24:.55,0,Math.PI*2);ctx.fill();
  ctx.restore();
 }
 ctx.restore();
}
function paintTunnel(p){
 if(!material)return;
 project();

 const wet=ramp(p,.29,.41);
 const pixels=surface.data, advance=travel(p), warmth=ramp(p,.54,.647), glow=1-.84*ramp(p,.4,.56);
 const {width:w,height:h}=surface;
 const first=smooth(p,.242,.313)*(1-smooth(p,.412,.486));
 const second=smooth(p,.31,.375)*(1-smooth(p,.488,.544));
 const verse=frostOn&&(first||second);
 if(verse&&!inscriptions)engrave(w,h);
 const near=(advance-travel(.345))/174,far=(advance-travel(.425))/174;
 for(let i=0,j=0;i<angles.length;i++,j+=4){
  const r=radii[i], z=depths[i], u=angles[i];
  const k=4*((u+1024&1023)+1024*(z*174+advance&1023));
  const leaf=material[k],rock=material[k+1],mask=material[k+2]/255;
  const moss=clamp((mask+.78-p*1.65)*4)*(1-ramp(p,.49,.64));
  const haze=clamp((.49-r+.045*mask)*3.15)**2*glow;
  const light=(.44+.64*clamp(1.4-r)+lighting[i])*(1-haze);
  const water=wet*moss*clamp(mask*1.4);
  const flash=water*clamp((leaf-135)/63)**3*90;
  const l=leaf*moss*light*(1-.33*water),s=rock*(1-moss)*light;
  pixels[j]=l*.66+s*(1+warmth*.84)+haze*255+flash;
  pixels[j+1]=l+s*(1-warmth*.25)+haze*215+flash;
  pixels[j+2]=l*.34+s*(.93-warmth*.58)+haze*138+flash;
  if(verse&&r>.29){
   const left=u<256||u>768,visible=left?first:second;
   const angle=left?(u>768?1024-u:-u):u-512;
   const depth=z+(left?near:far);
   const start=2/Math.min(2.8,1.8*w/h+.85)+.126, span=w<h?1.8:1.48;
   const along=(1-start/Math.max(.1,depth))*(start+span)/span;
   const x=Math.floor(1536*(left?along:1-along));
   const y=Math.floor((left?256:768)+angle*(w<h?2.22:2.86));
   if(visible&&x>2&&x<1535&&Math.abs(angle*(w<h?2.22:2.86))<253){
    const a=(1536*y+x)*4+3;
    const ink=inscriptions[a]/255;
    const lip=inscriptions[a-4*1536*3-8]/255;
    const relief=visible*clamp((r-.29)*6)*(1-haze*.68);
    const gleam=ink*relief*(.73+.22*mask+.07*rock/100);
    const base=(1-gleam)*(1-.84*lip*relief);
    pixels[j]=pixels[j]*base+gleam*249;
    pixels[j+1]=pixels[j+1]*base+gleam*222;
    pixels[j+2]=pixels[j+2]*base+gleam*152;
   }
  }
  pixels[j+3]=255;
 }
 ctx.putImageData(surface,0,0);
 moisture(p,advance);
}
// Keep each Devanagari line intact so the browser can shape conjuncts.
const ns='http://www.w3.org/2000/svg';
function svgNode(parent,name,attrs){
 const el=document.createElementNS(ns,name);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 parent.append(el);
 return el;
}
const bend=svgNode(passage.parentNode,'svg',{id:'verseBend','aria-hidden':'true'});
const frostOn=new URLSearchParams(location.search).get('frost')!=='off';
// The lettering lives in the tunnel material. Bake the strokes at a reference
// viewpoint, then recover that point for each ray using the moss's depth.
const lines=['Two roads diverged in a yellow wood,','And sorry I could not travel both','And be one traveler, long I stood','And looked down one as far as I could'];
if(frostOn){
 passage.setAttribute('role','img');
 passage.setAttribute('aria-label',lines.join(' ')+'. Robert Frost, The Road Not Taken');
}
let inscriptions;
function travel(p){
 return 1220*Math.min(p,.235)+175*clamp(p-.235,0,.285)+
  1050*clamp(p-.52,0,.095)+235*Math.max(0,p-.615);
}
// Each row wraps around a small angular band of the cylinder. The horizontal
// coordinate is distance down the passage, shared with the lichen texture.
function engrave(w,h){
 const sheet=document.createElement('canvas');
 sheet.width=1536;sheet.height=1024;
 const pen=sheet.getContext('2d');
 pen.fillStyle='white';pen.textAlign='center';
 const narrow=w<h;
 const phrases=narrow?
 [['Two roads','diverged in a','yellow wood,','And sorry I','could not','travel both'],
 ['And be one','traveler, long','I stood','And looked','down one as','far as I could']]:
 [['Two roads diverged','in a yellow wood,','And sorry I could','not travel both'],
 ['And be one traveler,','long I stood','And looked down one','as far as I could']];
 phrases.forEach((wall,side)=>{
  const gap=narrow?61:70;
  wall.forEach((line,j)=>{
   pen.font='italic '+(narrow?55:61)+'px Cardo,Georgia,serif';
   pen.save();
   pen.translate(768,side*512+268+(j-(wall.length-1)*.5)*gap);
   pen.scale((line.length<10?965:1250)/pen.measureText(line).width,1);
   pen.fillText(line,0,0);
   pen.restore();
  });
 });
 pen.font='italic 34px Georgia,serif';
 pen.save();pen.translate(768,996);pen.scale(3,1);pen.fillText('Robert Frost',0,0);pen.restore();
 inscriptions=pen.getImageData(0,0,1536,1024).data;
}
document.fonts.ready.then(()=>{inscriptions=null;if(typeof drawWalk==='function')drawWalk()});
const strands=wrows.map(row=>({
 row,text:row.querySelector('.txt'),thread:row.querySelector('.weft'),
 path:svgNode(bend,'path',{fill:'none',stroke:'#edc26e','stroke-opacity':'.55'})
}));
function bendCloth(p){
 const blend=ramp(p,.024,.082);
 $('warp').style.opacity=1-ramp(p,.03,.24);
 bend.style.opacity=blend;
 const W=bend.clientWidth,H=bend.clientHeight;
 const t=ramp(p,.04,.29), reach=frostOn?ramp(p,.20,.34):0;
 strands.forEach(({row,path,text,thread},i)=>{
  const y=row.offsetTop+$('cloth').offsetTop+row.offsetHeight/2;
  const edge=(y-H*.46)*t*.91;
  const mid=y+(H*.46-y)*t*.38;
  const fade=1-ramp(p,.106+i*.019,.193+i*.019);
  thread.style.opacity=1-blend;
  text.style.opacity=fade;
  text.style.transform='translateY('+(mid-y)+'px) scale('+(1-.26*t)+')';
  const lead=i===1,tail=i===4;
  const left=mid+edge+reach*((lead?.41:.46)*H-mid-edge);
  const right=mid+edge+reach*((tail?.64:.46)*H-mid-edge);
  path.setAttribute('d','M0 '+left+' Q'+W/2+' '+(mid-edge)+' '+W+' '+right);
  path.style.opacity=frostOn&&(lead||tail)?1-ramp(p,.19,.32):fade;
 });

}
const drop=$('lens'),court=fork.querySelector('.dr2'),mark=$('signature');
const smooth=(p,a,b)=>{const t=ramp(p,a,b);return t*t*(3-2*t)};
const water=drop.getContext('2d');
function texture(url){
 const im=new Image(), c=document.createElement('canvas');
 c.width=c.height=512;
 const g=c.getContext('2d');
 im.onload=()=>{
  g.translate(0,512);g.scale(1,-1);g.drawImage(im,467,297,340,258,0,0,512,512);
  if(typeof drawWalk==='function')drawWalk();
 };
 im.src=url;
 return c;
}
const arches=texture('courtyard.webp');
function reflect(p){
 const ripple=ramp(p,.72,.88);
 water.clearRect(0,0,512,512);
 // Sample horizontal bands to refract the arches across the moving wave.
 for(let y=0;y<512;y+=2){
  const d=Math.abs(y-256)/256-ripple*1.25;
  const offset=22*Math.sin(d*28)*Math.exp(-d*d*12)*Math.sin(Math.PI*ripple);
  const sy=clamp(y+offset,0,510);
  const wave=9*Math.sin(y*.045+p*62)+3*Math.cos(y*.107-p*50);
  water.globalAlpha=.82+.17*Math.sin(y*.034+p*37);
  water.drawImage(arches,36+wave,sy,440,2,0,y,512,2);
 }
 // Broken specular arcs travel outward over the submerged petals.
 water.save();
 water.lineCap='round';
 for(let k=0;k<3;k++){
  const q=ripple*1.55-k*.26;
  if(q<=0||q>=1)continue;
  water.globalAlpha=.86*Math.sin(Math.PI*q);
  water.lineWidth=2.8;
  for(const angle of [3.35,5.6,1.16]){
   water.beginPath();
   water.ellipse(256,245,28+205*q,21+155*q,.07,angle+q*.25,angle+.83+q*.36);
   water.strokeStyle='#fff1c3';
   water.stroke();
  }
 }
 water.restore();
 water.globalAlpha=1;
}
function reveal(p){
 const w=passage.clientWidth,h=passage.clientHeight;
 const land=smooth(p,.725,.805), up=smooth(p,.824,.987);
 const W=court.offsetWidth,H=court.offsetHeight;
 // The flower is centred at (766,794) in the 1536 x 1024 courtyard.
 const target=Math.min(w*.68,h*.53);
 const sx=1+(Math.max(1.17,target/(W*.25))-1)*(1-up);
 const sy=1+(Math.max(4.05,target/(H*.096))-1)*(1-up);
 const y=h*.5+.276*H*up;
 court.style.transformOrigin='50% 77.6%';
 court.style.transform='translateY('+(-.276*H*(1-up))+'px) scale('+sx+','+sy+')';
 const stone=smooth(p,.624,.765);
 fork.style.opacity=stone;
 fork.inert=p<.96;
 court.style.setProperty('--titles',smooth(p,.944,.994));
 if(p<=.48||p>=.94){mark.style.opacity=0;return}
 const size=Math.min(108,w*.14,h*.13);
 const width=size+(W*.244*sx-size)*land,height=size+(H*.093*sy-size)*land;
 mark.style.top=(h*.46+(y-h*.46)*land)+'px';
 mark.style.setProperty('--unit',size+'px');
 const release=smooth(p,.661,.728);
 mark.style.setProperty('--release',release);
 mark.style.setProperty('--script',1-smooth(p,.585,.63));
 mark.style.setProperty('--drift',release*Math.min(w*.35,330)+'px');
 mark.style.setProperty('--draw',1-smooth(p,.537,.598));
 mark.style.setProperty('--letters',1-release);
 mark.style.opacity=smooth(p,.52,.56)*(1-smooth(p,.872,.949));
 mark.style.transform='scale('+width/size+','+height/size+')';
 drop.style.filter='blur('+(12-11.7*smooth(p,.727,.788))+'px)';
 drop.style.opacity=.95-.51*land+.36*smooth(p,.739,.791);
 mark.style.setProperty('--ring',land);
 mark.style.setProperty('--wash',smooth(p,.697,.79));
 reflect(p);
}
function drawPath(raw){
 // Reserve extra scroll travel for the pause and signature only.
 const d=raw*4.34;
 const p=d<1.56?d/3.25:d<3.46?.48+(d-1.56)*.25/1.90:.73+(d-3.46)*.27/.88;
 const grow=ramp(p,.09,.33);
 bendCloth(p);
 $('vloom').style.opacity=.12+.88*ramp(scrollY/innerHeight,.4,2.13);
 $('vloom').style.transform='scale('+(1+p*.65)+')';
 passage.style.opacity=grow;
 if(grow>0&&p<.765)paintTunnel(p);
 reveal(p);
}
// Keep the clicked door registered to the courtyard until the hall fills the view.
function enterCollection(fromCourt=false){
 if(!fromCourt||matchMedia('(prefers-reduced-motion: reduce)').matches){
  go('coll');return;
 }
 const rect=court.getBoundingClientRect(), x=rect.left+rect.width*.387,y=rect.top+rect.height*.492;
 const veil=document.createElement('div');
 veil.className='threshold';
 const plane=document.createElement('div');
 plane.style.cssText='position:absolute;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px;transform-origin:38.7% 49.2%;background:url(courtyard.webp) center/100% 100%';
 plane.innerHTML='<div class="archway"><div class="beyond"></div><i></i><i></i></div>';
 veil.append(plane);document.body.append(veil);
 const leaves=plane.querySelectorAll('i');
 for(const [i,leaf] of leaves.entries()){
  leaf.style.backgroundSize=rect.width+'px '+rect.height+'px';
  leaf.style.backgroundPosition=(-rect.width*(.322+i*.065))+'px '+(-rect.height*.34)+'px';
  leaf.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(i?95:-95)+'deg)'}],
    {duration:1040,delay:250,fill:'both',easing:'ease-in-out'});
 }
 const dx=innerWidth/2-x,dy=innerHeight/2-y;
 const zoom=Math.max(innerWidth/(rect.width*.124),innerHeight/(rect.height*.23));
 plane.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(2.15)',offset:.56},
  {transform:'translate('+dx+'px,'+dy+'px) scale('+zoom+')'}],
  {duration:1570,easing:'cubic-bezier(.34,0,.56,1)',fill:'forwards'});
 go('coll');
 const finished=veil.animate([{opacity:1},{opacity:0}],{delay:1080,duration:760,easing:'ease-in-out',fill:'forwards'});
 const clear=()=>veil.remove();
 finished.finished.then(clear,clear);
}
function liftCeiling(){
 if(document.body.classList.contains('coll')){
  $('wall').style.setProperty('--lift',-Math.min(scrollY*.66,innerHeight*.55)+'px');
 }
}
addEventListener('scroll',liftCeiling,{passive:true});
fork.onclick=e=>{
 const door=e.target.closest('[data-go]');
 if(door?.dataset.go==='coll')enterCollection(true);
 else if(door)go(door.dataset.go);
};
$('otherRoad').onclick=()=>enterCollection();
