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
 blocks=null; passage.width=w; passage.height=h;
 surface=ctx.createImageData(w,h);
 angles=new Float32Array(w*h); depths=new Float32Array(w*h); radii=new Float32Array(w*h); lighting=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){
  const x=(i%w/w-.5)*Math.min(2.8,1.8*ratio+.85),y=(Math.floor(i/w)/h-.46)*1.94;
  const a=Math.atan2(y,x);
  const r=Math.hypot(x,y)*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9));
  angles[i]=(a+Math.PI)*1024/(2*Math.PI); depths[i]=1/Math.max(.13,r); radii[i]=r; lighting[i]=.19*Math.sin(a);
 }
}
// Project the joints onto a concave wall. Keep the grain shared with the rock.
let blocks;
function cutStone(w,h){
 blocks=new Float32Array(w*h*2);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x, a=(x/w-.5)*2;
  const curve=1-Math.min(.30,.22*w/h)*a*a;
  const sample=4*((y%1024)*1024+x%1024);
  const grain=material[sample+1];
  const v=(y/h-.49)*curve*7.4+4.1+(grain-81)*.00028;
  const row=Math.floor(v);
  const u=(a-.106*a*a*a)*w/h*1.48+(row%2)*.48+.08*Math.sin(row*13)+grain*.00009;
  const dx=u-Math.round(u),dy=v-Math.round(v);
  const edge=Math.abs(dx*2.5)<Math.abs(dy)?dx*2.5:dy;
  blocks[2*i]=Math.abs(edge);
  blocks[2*i+1]=(.9+.09*Math.sin(row*11+Math.floor(u)*42)+grain*.0016+material[sample]*.0011-.11)
   *(1-.42*a*a-.15*a)*(edge>0&&edge<.043?1.28:1);
 }
}
// Place beads on the same cylindrical surface as the moss. Each follows
// a fixed material coordinate as the viewpoint advances through the tunnel.
function moisture(p,advance){
 const wet=ramp(p,.29,.42)*(1-ramp(p,.53,.65));
 if(!wet)return;
 const {width:w,height:h}=surface;
 const aspect=Math.min(2.8,1.8*w/h+.85);
 ctx.save();
 for(let i=1;i<=840;i++){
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
   sheen.addColorStop(0,'#daffb5');sheen.addColorStop(.45,'#5b923a98');sheen.addColorStop(.84,'#061d12c9');sheen.addColorStop(1,'#efffff66');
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
 if(blocks?.length!==surface.width*surface.height*2)cutStone(surface.width,surface.height);
 const wet=ramp(p,.29,.41);
 const pixels=surface.data, advance=1220*Math.min(p,.6)+230*Math.max(0,p-.6), warmth=ramp(p,.54,.647), glow=1-.84*ramp(p,.4,.56);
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
  const hewn=clamp((p-.586+.048*r+.045*(mask-.5))*7.8);
  const seam=clamp((.019-blocks[2*i])*90)*hewn;
  const stone=(126+(rock*.22+leaf*.05+mask*14-29)*(1-.86*hewn))*blocks[2*i+1]*(1-.8*seam);
  const base=1-hewn;
  pixels[j]=(l*.66+s*(1+warmth*.7)+haze*255+flash)*base+stone*1.24*hewn;
  pixels[j+1]=(l+s*(1-warmth*.21)+haze*215+flash)*base+stone*.53*hewn;
  pixels[j+2]=(l*.34+s*(.93-warmth*.44)+haze*138+flash)*base+stone*.32*hewn;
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
  const idx=4*(Math.floor(384+x*factor)+768*Math.floor(256-y*factor));
  for(let c=0;c<3;c++)image.data[i*4+c]=map[idx+c]*(.48+.46*z)+95*(1-z)**3;
  image.data[i*4+3]=255;
 }
 dest.putImageData(image,0,0);
};
vista.src='courtyard.webp';
function reveal(p){
 const mark=ramp(p,.50,.59), dive=ramp(p,.68,.91), dissolve=ramp(p,.756,.836);
 const w=passage.clientWidth,h=passage.clientHeight;
 const size=Math.min(110,w*.145,h*.13);
 const radius=size/2+(Math.hypot(w*.5,h*.54)-size/2)*dive**2;
 drop.style.filter='blur('+(16-10*ramp(p,.59,.74))+'px)';
 $('signature').style.setProperty('--s',ramp(p,.603,.677));
 $('signature').style.setProperty('--unit',size+'px');
 $('signature').style.opacity=mark*(1-ramp(p,.80,.875));
 $('signature').style.transform='scale('+(radius*2/size)+')';
 $('signature').style.setProperty('--letters',ramp(p,.54,.615)*(1-ramp(p,.69,.76)));
 fork.style.opacity=dissolve;
 courtyard.style.setProperty('--titles',ramp(p,.9,.96));
 const feather=radius*(.12+.52*dive);
 const mask=dive===1?'none':'radial-gradient(circle at 50% 46%, black '+(radius-feather+feather*dive)+'px,transparent '+(radius+feather)+'px)';
 fork.style.maskImage=mask;
 fork.style.webkitMaskImage=mask;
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
