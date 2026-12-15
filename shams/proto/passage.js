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
  pixels[j]=l*.66+s*(1+warmth*.84)+haze*255+flash;
  pixels[j+1]=l+s*(1-warmth*.25)+haze*215+flash;
  pixels[j+2]=l*.34+s*(.93-warmth*.58)+haze*138+flash;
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
const frost=document.createElement('aside');
frost.id='frost';
frost.innerHTML='<p>Two roads diverged in a yellow wood,<br>And sorry I could not travel both</p><p>And be one traveler, long I stood<br>And looked down one as far as I could</p><small>Robert Frost · The Road Not Taken</small>';
if(frostOn)passage.parentNode.append(frost);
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
  path.style.opacity=frostOn&&(lead||tail)?1-ramp(p,.33,.47):fade;
 });
 if(!frostOn)return;
 const [left,right,credit]=frost.children;
 left.style.opacity=smooth(p,.255,.317)*(1-smooth(p,.39,.475));
 right.style.opacity=smooth(p,.337,.398)*(1-smooth(p,.476,.55));
 credit.style.opacity=smooth(p,.37,.417)*(1-smooth(p,.48,.545));
 left.style.clipPath='inset(0 '+(100-100*ramp(p,.25,.315))+'% 0 0)';
 right.style.clipPath='inset(0 0 0 '+(100-100*ramp(p,.333,.397))+'%)';
 frost.hidden=p<.25||p>.55;
}
const drop=$('lens'),court=fork.querySelector('.dr2'),mark=$('signature');
const smooth=(p,a,b)=>{const t=ramp(p,a,b);return t*t*(3-2*t)};
const water=drop.getContext('2d');
function texture(url,invert){
 const im=new Image(), c=document.createElement('canvas');
 c.width=c.height=512;
 const g=c.getContext('2d');
 im.onload=()=>{
  if(invert){g.translate(0,512);g.scale(1,-1);g.drawImage(im,256,0,1024,1024,0,0,512,512)}
  else g.drawImage(im,0,0,512,512);
  drawWalk();
 };
 im.src=url;
 return c;
}
const vault=texture('vault.webp',false), arches=texture('courtyard.webp',true);
function reflect(p){
 const turn=smooth(p,.785,.86), ripple=ramp(p,.72,.88);
 water.clearRect(0,0,512,512);
 // Sample horizontal bands to refract both images across the moving wave.
 for(let y=0;y<512;y+=2){
  const d=Math.abs(y-256)/256-ripple*1.25;
  const offset=10*Math.sin(d*28)*Math.exp(-d*d*12)*Math.sin(Math.PI*ripple);
  const sy=clamp(y+offset,0,510);
  water.globalAlpha=1;
  water.drawImage(vault,0,sy,512,2,0,y,512,2);
  if(turn){water.globalAlpha=turn;water.drawImage(arches,0,sy,512,2,0,y,512,2)}
 }
 water.globalAlpha=1;
}
function reveal(p){
 const w=passage.clientWidth,h=passage.clientHeight;
 const land=smooth(p,.655,.76), up=smooth(p,.824,.987);
 const W=court.offsetWidth,H=court.offsetHeight;
 // The flower is centred at (766,794) in the 1536 x 1024 courtyard.
 const target=Math.min(w*.68,h*.53);
 const sx=1+(Math.max(1.17,target/(W*.25))-1)*(1-up);
 const sy=1+(Math.max(4.05,target/(H*.096))-1)*(1-up);
 const y=h*.5+.276*H*up;
 court.style.transformOrigin='50% 77.6%';
 court.style.transform='translateY('+(-.276*H*(1-up))+'px) scale('+sx+','+sy+')';
 const stone=smooth(p,.565,.73);
 fork.style.opacity=stone;
 fork.inert=p<.96;
 court.style.setProperty('--titles',smooth(p,.944,.994));
 if(p<=.48||p>=.94){mark.style.opacity=0;return}
 const size=Math.min(108,w*.14,h*.13);
 const width=size+(W*.244*sx-size)*land,height=size+(H*.093*sy-size)*land;
 mark.style.top=(h*.46+(y-h*.46)*land)+'px';
 mark.style.setProperty('--unit',size+'px');
 mark.style.setProperty('--s',smooth(p,.568,.628));
 mark.style.setProperty('--letters',smooth(p,.515,.575)*(1-smooth(p,.651,.704)));
 mark.style.opacity=smooth(p,.48,.55)*(1-smooth(p,.872,.949));
 mark.style.transform='scale('+width/size+','+height/size+')';
 drop.style.filter='blur('+(15-14.8*smooth(p,.68,.755))+'px)';
 drop.style.opacity=.97-.14*land;
 mark.style.setProperty('--ring',ramp(p,.718,.87));
 reflect(p);
}
function drawPath(p){
 const grow=ramp(p,.09,.33);
 bendCloth(p);
 $('vloom').style.opacity=.12+.88*ramp(scrollY/innerHeight,.4,2.13);
 $('vloom').style.transform='scale('+(1+p*.65)+')';
 passage.style.opacity=grow;
 if(grow>0&&p<.73)paintTunnel(p);
 reveal(p);
}
fork.onclick=e=>{const door=e.target.closest('[data-go]');if(door)go(door.dataset.go)};
$('otherRoad').onclick=()=>go('coll');
