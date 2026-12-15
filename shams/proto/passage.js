// Cylindrical projection. The three channels store moss, stone and coverage.
const passage=$('passage'), ctx=passage.getContext('2d'), fork=$('fork');
const field=new Image();
let material, surface, angles, depths, radii, lighting;
field.onload=()=>{
 const c=document.createElement('canvas'); c.width=c.height=1024;
 const t=c.getContext('2d');t.drawImage(field,0,0);
 material=t.getImageData(0,0,1024,1024).data;
 drawWalk();
};
field.src='lichen.webp';
function project(){
 const ratio=passage.clientWidth/passage.clientHeight;
 const w=Math.round(Math.min(1050,850*ratio)),h=Math.round(w/ratio);
 if(surface&&w===surface.width&&h===surface.height)return;
 passage.width=w; passage.height=h;
 surface=ctx.createImageData(w,h);
 angles=new Float32Array(w*h); depths=new Float32Array(w*h); radii=new Float32Array(w*h); lighting=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){
  const x=(i%w/w-.5)*Math.min(2.8,1.8*ratio+.85),y=(Math.floor(i/w)/h-.46)*1.94;
  const a=Math.atan2(y,x);
  const r=Math.hypot(x,y)*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9));
  angles[i]=(a+Math.PI)*1024/(2*Math.PI); depths[i]=1/Math.max(.13,r); radii[i]=r; lighting[i]=.19*Math.sin(a);
 }
}
function paintTunnel(p){
 if(!material)return;
 project();
 const pixels=surface.data, advance=1220*p, warmth=ramp(p,.58,.82), glow=1-.84*ramp(p,.4,.56);
 for(let i=0,j=0;i<angles.length;i++,j+=4){
  const r=radii[i], z=depths[i], u=angles[i];
  const k=4*((u+1024&1023)+1024*(z*174+advance&1023));
  const leaf=material[k],rock=material[k+1],mask=material[k+2]/255;
  const moss=clamp((mask+.78-p*1.65)*4);
  const haze=clamp((.49-r+.045*mask)*3.15)**2*glow;
  const light=(.44+.64*clamp(1.4-r)+lighting[i])*(1-haze);
  const l=leaf*moss*light,s=rock*(1-moss)*light;
  pixels[j]=l*.69+s*(1+warmth*.6)+haze*255;
  pixels[j+1]=l+s*(1-warmth*.19)+haze*215;
  pixels[j+2]=l*.33+s*(.93-warmth*.42)+haze*138;
  pixels[j+3]=255;
 }
 ctx.putImageData(surface,0,0);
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
const strands=wrows.map((row,i)=>{
 const group=svgNode(bend,'g',{});
 const path=svgNode(group,'path',{id:'line'+i,fill:'none',stroke:'#edc26e','stroke-opacity':'.45'});
 const words=[...row.querySelectorAll('.hi,.en')].map((source,j)=>{
  const text=svgNode(group,'text',{'text-anchor':'middle',fill:j?'#f2d597':'#fff4d3'});
  const run=svgNode(text,'textPath',{href:'#line'+i,startOffset:'50%'});
  run.textContent=source.textContent;
  return {source,text};
 });
 return {row,path,group,words};
});
function bendCloth(p){
 const blend=ramp(p,.024,.082);
 if(p>.31)bend.style.visibility="hidden";else bend.style.visibility="visible";
 $('cloth').style.opacity=1-blend;
 $('warp').style.opacity=1-ramp(p,.03,.24);
 bend.style.opacity=blend;
 if(!blend||p>.31)return;
 const W=bend.clientWidth,H=bend.clientHeight;
 const t=ramp(p,.04,.29);
 strands.forEach(({row,path,group,words},i)=>{
  const y=row.offsetTop+$('cloth').offsetTop+row.offsetHeight/2;
  const edge=(y-H*.46)*t*.91;
  const mid=y+(H*.46-y)*t*.38;
  path.setAttribute('d','M0 '+(mid+edge)+' Q'+W/2+' '+(mid-edge)+' '+W+' '+(mid+edge));
  group.style.opacity=1-ramp(p,.106+i*.019,.193+i*.019);
  words.forEach(({source,text},j)=>{
   const font=getComputedStyle(source);
   text.style.fontFamily=font.fontFamily;
   text.style.fontStyle=font.fontStyle;
   text.style.fontSize=parseFloat(font.fontSize)*(1-.32*t)+'px';
   text.setAttribute('dy',j?'1.15em':'-.15em');
  });
 });
}
// A spherical lens samples the courtyard upside down, compressing its edges.
const drop=$('lens'), vista=new Image(), courtyard=fork.querySelector('.dr2');
vista.onload=()=>{
 const n=512, buffer=document.createElement('canvas');
 buffer.width=768;buffer.height=n;
 const src=buffer.getContext('2d'), dest=drop.getContext('2d');
 src.drawImage(vista,0,0,768,n);
 const map=src.getImageData(0,0,768,n).data, image=dest.createImageData(n,n);
 for(let i=0;i<n*n;i++){
  const x=(i%n-256)/256,y=((i>>9)-256)/256,r=x*x+y*y;
  if(r>=1) continue;
  const z=Math.sqrt(1-r), factor=255/(.58+.87*z);
  const idx=4*(Math.floor(384-x*factor)+768*Math.floor(256-y*factor));
  for(let c=0;c<3;c++)image.data[i*4+c]=map[idx+c]*(.48+.46*z)+95*(1-z)**3;
  image.data[i*4+3]=255;
 }
 dest.putImageData(image,0,0);
};
vista.src='courtyard.webp';
Array.from({length:28},(_,i)=>{
 const bead=document.createElement('i'), a=i*2.4, radius=24+i%6*5;
 bead.style.cssText='left:'+(50+Math.cos(a)*radius)+'%;top:'+(46+Math.sin(a)*radius)+'%;width:'+(3+i*7%13)+'px';
 $('mist').append(bead);
 return bead;
});
function reveal(p){
 const mark=ramp(p,.48,.57), dive=ramp(p,.68,.91), dissolve=ramp(p,.745,.86);
 const w=passage.clientWidth,h=passage.clientHeight;
 const size=Math.min(110,w*.145,h*.13);
 const radius=size/2+(Math.hypot(w*.5,h*.54)-size/2)*dive**2;
 $('mist').style.opacity=ramp(p,.39,.53)*(1-ramp(p,.64,.81));
 $('mist').style.transform='scale('+(1+.32*ramp(p,.39,.81))+')';
 $('signature').style.setProperty('--unit',size+'px');
 $('signature').style.opacity=mark*(1-ramp(p,.86,.88));
 $('signature').style.transform='scale('+(radius*2/size)+')';
 $('signature').style.setProperty('--letters',1-ramp(p,.685,.75));
 fork.style.opacity=dissolve;
 courtyard.style.setProperty('--titles',ramp(p,.9,.96));
 fork.style.clipPath=dive===1?'none':'circle('+radius+'px at 50% 46%)';
 courtyard.style.transform='scale('+(1+.1*ramp(p,.91,1))+')';
 fork.inert=dive<.98;
}
function drawPath(p){
 const grow=ramp(p,.09,.33);
 bendCloth(p);
 $('vloom').style.opacity=.12+.88*ramp(scrollY/innerHeight,.4,2.13);
 $('vloom').style.transform='scale('+(1+p*.65)+')';
 passage.style.opacity=grow;
 if(grow>0&&p<.91)paintTunnel(p);
 reveal(p);
}
fork.onclick=e=>{const door=e.target.closest('[data-go]');if(door)go(door.dataset.go)};
$('otherRoad').onclick=()=>go('coll');
