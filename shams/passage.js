// Give the embroidery the network first. Prepare the walk during the gate animation.
let passageReady=false;
const pendingWalk=[];
function wakePassage(){
 if(passageReady)return;
 passageReady=true;
 document.documentElement.classList.add('awake');
 pendingWalk.splice(0).forEach(run=>run());
}
let cardsReady=false;
function loadCards(){
 if(cardsReady)return;
 cardsReady=true;
 document.querySelectorAll('img[data-later]').forEach(im=>{
  im.src=im.dataset.later;
  delete im.dataset.later;
 });
}
$('knob').addEventListener('click',wakePassage,{once:true});
const walkOptions=new URLSearchParams(location.search);
const dream=['orbit','stone'].includes(walkOptions.get('dream'))?walkOptions.get('dream'):'orbit'; // ponytail: orbit is the live default
if(dream){
 for(const key of 'hybrid stitch soft petals mist inlay ripple vault turn fold quiet living current fall gravity'.split(' '))walkOptions.set(key,'');
 document.documentElement.classList.add('dream');
}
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
pendingWalk.push(()=>{field.src='lichen.webp'});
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
 const wet=smooth(p,.21,.38)*(dream?ctx.globalAlpha:1-ramp(p,.645,.742));
 if(!wet)return;
 const {width:w,height:h}=surface;
 const aspect=Math.min(2.8,1.8*w/h+.85);
 ctx.save();
 for(let i=1;i<=2400;i++){
  const theta=i*2.399963, u=Math.floor((theta/(2*Math.PI)%1)*1024);
  const v=(i*373)%1024, z=((v-advance+1024)%1024)/174;
  if(z<.6||z>3.4||material[4*(1024*v+u)+2]<110)continue;
  const a=theta-Math.PI;
  const r=1/(z*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9)));
  const x=w*(.5+r*Math.cos(a)/aspect),y=h*(.46+r*Math.sin(a)/1.94);
  if(x<0||x>w||y<0||y>h)continue;
  const size=(.65+6*(i%11/10)**4)*r*h/750*(.1+.9*smooth(p,.21+.015*(i%9),.48));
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

 const wet=smooth(p,.244,.411);
 const pixels=surface.data, advance=travel(p), warmth=smooth(p,.38,.72), glow=1-.84*ramp(p,.4,.56);
 const {width:w,height:h}=surface;
 const crisp=reading(),contrast=crisp?1:.36;
 const first=contrast*smooth(p,.242,.307)*(1-smooth(p,.449,.493));
 const turn=smooth(p,.355,.385), turnRight=smooth(p,.378,.407);
 const second=contrast*smooth(p,.259,.329)*(1-smooth(p,.46,.502));
 const verse=frostOn&&(first||second);
 if(verse&&!inscriptions)engrave(w,h);
 const near=(advance-travel(.298+.125*turn))/120,far=(advance-travel(.321+.118*turnRight))/120;
 for(let i=0,j=0;i<angles.length;i++,j+=4){
  const r=radii[i], z=depths[i], u=angles[i];
  const k=4*((u+1024&1023)+1024*(z*174+advance&1023));
  const leaf=material[k],rock=material[k+1],mask=material[k+2]/255;
  const rail=clamp((Math.abs(i%w/w-.5)-.375)*10+mask*.42)*(1-smooth(p,.19,.44));
  const moss=(1-rail)*clamp((mask+.78-p*1.65)*4)*(1-smooth(p,.423,.685));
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
   const depth=z-(left?near:far);
   const start=2/Math.min(2.8,1.8*w/h+.85)+.126, span=w<h?1.8:1.48;
   const along=(1-start/Math.max(.1,depth))*(start+span)/span;
   const x=Math.floor(1536*(left?along:1-along));
   const y=Math.floor((left?256:768)+angle*(w<h?2.22:2.86));
   if(visible&&x>2&&x<1535&&Math.abs(angle*(w<h?2.22:2.86))<252){
    const a=(1536*y+x)*4+3;
    const t=left?turn:turnRight;
    const strokes=inscriptions[t<.5?0:1];
    const ink=crisp?strokes[a]/255:(2*strokes[a]+strokes[a-16]+strokes[a+16]+strokes[a-6144*3]+strokes[a+6144*3])/1530;
    const lip=strokes[a-4*1536*3-8]/255;
    const knot=((x>>5)*13+(y>>4)*7)%19/19;
    const weave=crisp||still.matches?1:clamp((Math.abs(2*t-1)-knot*.59)*2.6)*clamp((p-.243-knot*.047)*34);
    const relief=visible*weave*clamp((r-.29)*6)*(1-haze*.68);
    const gleam=ink*relief*(.73+.22*mask+.07*rock/100);
    const base=(1-gleam)*(1-.84*lip*relief);
    pixels[j]=pixels[j]*base+gleam*249;
    pixels[j+1]=pixels[j+1]*base+gleam*222;
    pixels[j+2]=pixels[j+2]*base+gleam*152;
   }
  }
  pixels[j+3]=255*clamp((p-.07+.077*(mask-.5)+.032*rail)*5.4);
 }
 ctx.putImageData(surface,0,0);
 moisture(p,advance);
 condense(p,w,h);
}
function condense(p,w,h){
 // Let small beads meet at the throat of the tunnel before the lens fills.
 if(p>.36&&p<(dream?.712:.596)&&!still.matches){
  ctx.save();
  for(let i=0;i<123;i++){
   const seed=Math.abs(Math.sin(71*i+19)*43758.54)%1;
   const a=i*2.39996+.8*Math.sin(i*8.1),size=.28+.72*Math.sin(i*15.1)**4;
   const t=dream&&i%3===0?smooth(p,.446+seed*.13,.695+seed*.016):smooth(p,.365+seed*.11,.55+seed*.044);
   const r=Math.min(w,h)*(.15+.39*seed)*(1-t);
   if(!t||t===1)continue;
   const x=.5*w+r*Math.cos(a),y=(dream?.46-.167*smooth(p,.48,.574):.46)*h+r*Math.sin(a),d=size*(.9+5*t)*h/720;
   ctx.globalAlpha=Math.sin(Math.PI*t)*.9;
   const gloss=ctx.createRadialGradient(x-d*.32,y-d*.4,0,x,y,d);
   gloss.addColorStop(0,'#fffff5');gloss.addColorStop(.24,'#fcfff698');
   gloss.addColorStop(.55,'#14342755');gloss.addColorStop(.84,'#14231966');gloss.addColorStop(1,'#e9ffdaad');
   ctx.fillStyle=gloss;ctx.beginPath();ctx.arc(x,y,d,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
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
const frostOn=walkOptions.get('frost')!=='off';
// The lettering lives in the tunnel material. Bake the strokes at a reference
// viewpoint, then recover that point for each ray using the moss's depth.
const stanzas=[
 ['Two roads diverged in a yellow wood,','And sorry I could not travel both','And be one traveler, long I stood','And looked down one as far as I could','To where it bent in the undergrowth;'],
 ['Then took the other, as just as fair,','And having perhaps the better claim,','Because it was grassy and wanted wear;','Though as for that the passing there','Had worn them really about the same,']
];
const poet=document.createElement('button');
let pinned=false,hover=false;
const reading=()=>pinned||hover;
function setReading(on){
 pinned=on;
 poet.setAttribute('aria-pressed',String(on));
 drawWalk();
}
if(frostOn){
 poet.id='poet';
 poet.setAttribute('aria-pressed','false');
 poet.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;drawWalk()}});
 poet.addEventListener('pointerleave',()=>{hover=false;drawWalk()});
 poet.onclick=()=>setReading(!pinned);
 poet.onkeydown=e=>{if(e.key==='Escape'){hover=false;setReading(false)}};
 poet.innerHTML='<em>The Road Not Taken</em> · Robert Frost';
 passage.parentNode.append(poet);
 passage.setAttribute('role','img');
 passage.setAttribute('aria-label',stanzas.flat().join(' '));
}
let inscriptions;
function travel(p){
 return 1220*Math.min(p,.235)+175*clamp(p-.235,0,.285)+
  1050*clamp(p-.52,0,.095)+235*Math.max(0,p-.615);
}
function engrave(w,h){
 inscriptions=stanzas.map(stanza=>{
  const sheet=document.createElement('canvas');
  sheet.width=1536;sheet.height=1024;
  const pen=sheet.getContext('2d');
  pen.fillStyle='white';pen.textAlign='center';
  const narrow=w<h;
  const split=line=>{
   const words=line.split(' '), n=narrow?3:2;
   if(line==='And be one traveler, long I stood')return narrow?['And be one','traveler, long','I stood']:['And be one traveler,','long I stood'];
   const cuts=[];
   for(let i=1;i<n;i++){
    const target=line.length*i/n;
    let k=1;
    while(k<words.length-1&&words.slice(0,k).join(' ').length<target-2)k++;
    cuts.push(k);
   }
   return [...cuts,words.length].map((k,j)=>words.slice(j?cuts[j-1]:0,k).join(' ')).filter(Boolean);
  };
  [stanza.slice(0,2),stanza.slice(2)].forEach((part,side)=>{
   const rows=part.flatMap(split),gap=Math.min(75,460/rows.length);
   rows.forEach((line,j)=>{
    pen.font='italic '+gap*.84+'px Cardo,Georgia,serif';
    pen.save();
    pen.translate(768,side*512+256+gap*(.31+j-(rows.length-1)*.5));
    pen.scale(Math.min(4,1270/pen.measureText(line).width),1);
    pen.fillText(line,0,0);
    pen.restore();
   });
  });
  return pen.getImageData(0,0,1536,1024).data;
 });
}
document.fonts.ready.then(()=>{inscriptions=null;if(typeof drawWalk==='function')drawWalk()});
const strands=wrows.map(row=>({
 row,text:row.querySelector('.txt'),thread:row.querySelector('.weft'),
 path:svgNode(bend,'path',{fill:'none',stroke:'#edc26e','stroke-opacity':'.55'})
}));
// Sample complete shaped lines, keeping Devanagari ligatures together until
// the ink breaks up. Each fibre retraces the same route on reverse scroll.
const fibres=document.createElement('canvas');
fibres.className='fibres';
fibres.setAttribute('aria-hidden','true');
passage.after(fibres);
let threads;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const stitched=walkOptions.has('stitch')&&!still.matches;
const soft=stitched&&walkOptions.has('soft');
const petals=soft&&walkOptions.has('petals');
if(soft)document.body.classList.add('soft');
if(stitched){
 document.body.classList.add('stitched');
 const trace=svgNode($('gate'),'svg',{viewBox:'0 0 420 516',class:'tracing','aria-hidden':'true'});
 // Two pencil lines work up from the jambs. The vine branches follow the pen.
 for(const side of [0,1]){
  const half=svgNode(trace,'g',{transform:side?'translate(420 0) scale(-1 1)':''});
  const pen=(d,start,duration,weight=1.05)=>svgNode(half,'path',{d,pathLength:1,'stroke-width':weight,style:'--start:'+((start+.105*side)*(soft?1.64:1))+'s;--duration:'+(duration*(soft?1.64:1))+'s'});
  pen('M78 515 Q77 383 78 245 C78 148 133 88 210 55',0,1.47,1.55);
  if(!soft)pen('M82 515 L82 243 Q82 118 210 59',.16,1.51,.65);
  const stem=pen('M40 515 C44 445 38 350 41 252 C42 146 80 50 210 12',.17,1.76,1.55);
  const length=stem.getTotalLength();
  for(let j=0;j<19;j++){
   if(soft&&j%3!==1)continue;
   const t=.034+j*.051,pt=stem.getPointAtLength(length*t),next=stem.getPointAtLength(length*t+1);
   const angle=Math.atan2(next.y-pt.y,next.x-pt.x)*180/Math.PI+(j%2?42:-42);
   const start=.24+1.69*(.5-Math.asin(1-2*t)/Math.PI);
   const leaf=pen('M0 0 Q10 -11 27 0 Q14 10 0 0 M1 0 L19 -.6',start,.33,.86);
   leaf.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+angle+')');
  }
 }
}
function weaveTargets(W,H){
 const ends=[[],[]];
 if(!frostOn)return ends;
 if(!inscriptions)engrave(W,H);
 const aspect=Math.min(2.8,1.8*W/H+.85),start=2/aspect+.126,span=W<H?1.8:1.48;
 // Reverse the cylindrical projection used by paintTunnel.
 for(let side=0;side<2;side++){
  for(let y=4;y<509;y+=3)for(let x=3;x<1536;x+=5){
   if(inscriptions[0][((side*512+y)*1536+x)*4+3]<80)continue;
   const u=(y-256)/(W<H?2.22:2.86);
   const a=side?u*Math.PI/512:Math.PI-u*Math.PI/512;
   const q=side?1-x/1536:x/1536;
   const z=start/(1-q*span/(start+span));
   const r=1/(z*(1+.044*Math.sin(a*5)+.028*Math.cos(a*9)));
   ends[side].push([.5+r*Math.cos(a)/aspect,.46+r*Math.sin(a)/1.94]);
  }
 }
 return ends;
}
function unravel(W,H){
 const d=Math.min(devicePixelRatio,2);
 fibres.width=W*d;fibres.height=H*d;
 fibres.getContext('2d').scale(d,d);
 const ends=weaveTargets(W,H);
 const tile=document.createElement('canvas'),ink=tile.getContext('2d',{willReadFrequently:true});
 const dots=[];
 strands.forEach(({row,text},i)=>{
  for(const el of text.children){
   const style=getComputedStyle(el),w=el.offsetWidth+6,h=el.offsetHeight+6;
   tile.width=w;tile.height=h;
   ink.font=style.fontStyle+' '+style.fontSize+' '+style.fontFamily;
   ink.textBaseline='middle';ink.textAlign='center';
   ink.fillText(el.textContent,w/2,h/2);
   const rgba=ink.getImageData(0,0,w,h).data;
   for(let j=0;j<w*h;j+=2){
    if(rgba[4*j+3]<64)continue;
    const x=j%w-w/2,side=x>0?1:0,seed=(j*.618034+i*.371)%1;
    const dest=ends[side][Math.floor(seed*ends[side].length)]||[side,.15+seed*.7];
    const y=row.offsetTop+$('cloth').offsetTop+text.offsetTop+el.offsetTop+Math.floor(j/w)-3;
    dots.push({x,y,seed,dest,i,side});
   }
  }
 });
 return dots;
}
// Let the upper couplet loosen as the shuttle reaches the last rows.
function threadTime(p){
 return soft&&p===0?Math.min(0,(scrollY/innerHeight-1.85)*.23):p;
}
function releaseAt(i){
 return soft&&i<3?[-.126,-.072,-.018][i]:.052+i*.011;
}
function disperse(p,W,H,t){
 p=threadTime(p);
 const active=!still.matches&&p>releaseAt(0)&&p<.37;
 fibres.hidden=!active;
 if(!active)return;
 if(!threads)threads=unravel(W,H);
 const g=fibres.getContext('2d');
 g.clearRect(0,0,W,H);g.fillStyle='#ffdf94';
 // Split both axes of the loom where they were woven, then curl towards the walls.
 if(p<.32){
  g.strokeStyle='#ffda83';
  const n=Math.max(9,Math.round(W/34));
  function fray(x,y,dx,dy,k,vertical){
   const seed=Math.abs(Math.sin(k*78.233)*43758.5453)%1,side=x<W/2?-1:1;
   const q=smooth(p,.054+.076*seed,.232+.079*seed);
   const arc=Math.sin(q*Math.PI);
   g.globalAlpha=(vertical?.27:.56)*smooth(p,.052,.095)*(1-q);
   const edge=petals?.012+.19*seed: .14;
   const X=x+q*((side<0?edge:1-edge)*W-x)+arc*(seed-.5)*W*.13;
   const Y=y+q*((petals?.09+.82*seed:.31+.31*seed)*H-y);
   const u=(dx*(1-q)+side*dy*arc*.65)*(1-q);
   const v=(dy*(1-q)+dx*arc*(seed-.5))*(1-q);
   g.beginPath();g.moveTo(X-u,Y-v);g.quadraticCurveTo(X+arc*6,Y+arc*(seed-.5)*28,X+u,Y+v);g.stroke();
  }
  for(let i=0;i<n;i++)for(let j=0;j<16;j++)fray((i+.5)*W/n,(j+.5)*H/16,0,H/32,i*41+j,true);
  strands.forEach(({row},i)=>{
   const y=row.offsetTop+$('cloth').offsetTop+row.offsetHeight/2;
   for(let j=0;j<32;j++)fray((j+.5)*W/32,y,W/64,0,i*53+j,false);
  });
 }
 const intensity=river?smooth(p,-.115,.165):1;
 for(const {x,y,seed,dest,i,side} of threads){
  const begin=releaseAt(i);

  if(petals&&(seed*41.17)%1>.05+.33*intensity)continue;
  let q=smooth(p,begin+seed*(river?.075:.036),.282+side*.024+i*.003);
  if(soft&&i<3)q*=.24+.76*smooth(p,.015,.225);
  const alpha=smooth(p,begin,begin+.04)*(1-smooth(p,.285+side*.022,.34+side*.026));
  if(!alpha)continue;
  const wave=Math.sin(Math.PI*q);
  const a=W*.5+x*(1-.26*t),b=y+(.46*H-y)*.38*t;
  const spread=petals?smooth(p,begin,.20):0;
  const drift=(seed*17.73+i*.23)%1;
  const edge=.016+.14*drift;
  const px=a+(W*dest[0]-a)*q+spread*(W*(side?1-edge:edge)-W*dest[0])*(.52+.48*wave);
  const py=b+(H*dest[1]-b)*q+wave*H*((petals?drift:seed)-.48)*(petals?.25:.105)+spread*(y-H*.46)*.29;
  g.globalAlpha=alpha*(.4+.6*intensity)*(.24+.28*seed)*(petals?.68+.45*smooth(p,.01,.155):1);
  // The fragments lengthen and curl like the weft, then close into letter strokes.
  const loosen=soft&&i<3?Math.sin(Math.PI*smooth(p,begin,.155)):0;
  if(loosen&&(petals?seed>.98:seed>.977)){
   const sign=side?1:-1;
   g.globalAlpha*=.81;
   g.beginPath();g.moveTo(px,py);
   g.bezierCurveTo(px+sign*13*loosen,py-7*loosen,px+sign*17*loosen,py+14*loosen,px+sign*32*loosen,py+Math.sin(seed*730)*8*loosen);
   g.stroke();continue;
  }
  const tail=wave*(1+seed*6+loosen*8);
  g.strokeStyle=q<.65?'#ffdf94':'#f6e9c7';
  g.beginPath();g.moveTo(px,py);
  g.quadraticCurveTo(px+tail*.5,py+wave*(seed-.5)*6,px+(side?1:-1)*(.9+tail),py+tail*(seed-.5));g.stroke();
 }
}
addEventListener('resize',()=>threads=null);
document.fonts.ready.then(()=>threads=null);
const drifting=petals&&walkOptions.has('mist');
const inlay=drifting&&walkOptions.has('inlay');
const river=inlay&&walkOptions.has('ripple');
const vault=river&&walkOptions.has('vault');
const turning=vault&&walkOptions.has('turn');
const mist=document.createElement('canvas');
mist.className='vapour';mist.width=300;mist.height=180;
mist.setAttribute('aria-hidden','true');passage.after(mist);
// Two banks at different speeds continue moving when the visitor pauses.
const banks=[mist,mist.cloneNode()];
mist.after(banks[1]);
let seeded=false;
function fog(p){
 const dense=smooth(p,.135,.239)*(1-smooth(p,.237,.385));
 const trail=smooth(p,.175,.29)*(1-smooth(p,.386,.595));
 const veil=gravity?.26*smooth(p,.59,.645)*(1-smooth(waterPhase,.65,.765)):falling?.29*smooth(p,.59,.643)*(1-smooth(p,.652,.704)):0;
 const amount=veil+(spatialRender?dense*(drifting?.61:.39)+trail*(drifting?.33:.25)+.23*smooth(p,.48,.565)*(1-smooth(p,.608,.71)):dense*.94+trail*.32)*(pinned?.62:reading()?.18:1);
 if(!seeded&&material){
  banks.forEach((canvas,n)=>{
   const air=canvas.getContext('2d'), img=air.createImageData(300,180);
   for(let y=0;y<180;y++)for(let x=0;x<300;x++){
    const i=(y*300+x)*4;
    const a=material[4*((y*4+n*201)*1024+x*3)+2];
    const b=material[4*((y*2+300)*1024+x+411)+2];
    img.data[i]=238;img.data[i+1]=232;img.data[i+2]=211;
    img.data[i+3]=drifting?Math.min(248,Math.max(0,1.12*a+.53*b-67)):Math.min(244,55+.56*a+.28*b);
   }
   air.putImageData(img,0,0);
  });
  seeded=true;
 }
 banks.forEach((canvas,n)=>{
  if(gravity)canvas.style.maskImage=p>.56?'radial-gradient(ellipse at 50% 30%,#0002,black 53%)':'';
  canvas.style.opacity=Math.min(.96,amount*(n?.84:1));
  canvas.style.translate='0 '+(38-55*smooth(p,.115,.37))+'%';
  canvas.style.visibility=amount?'visible':'hidden';
  canvas.style.animationPlayState=amount?'running':'paused';
 });
}
let clothFinished=false;
function bendCloth(p){
 // Avoid measuring and reshaping invisible verses on every tunnel frame.
 if(p>.4&&clothFinished)return;
 clothFinished=p>.4;
 const blend=ramp(p,.024,.082);
 $('warp').style.opacity=1-smooth(p,.052,.095);
 bend.style.opacity=blend;
 const W=bend.clientWidth,H=bend.clientHeight;
 const t=ramp(p,.04,.29), reach=frostOn?ramp(p,.20,.34):0;
 strands.forEach(({row,path,text,thread},i)=>{
  const y=row.offsetTop+$('cloth').offsetTop+row.offsetHeight/2;
  const edge=(y-H*.46)*t*.91;
  const mid=y+(H*.46-y)*t*.38;
  const fade=1-ramp(p,.106+i*.019,.193+i*.019);
  thread.style.opacity=1-blend;
  text.style.opacity=still.matches?fade:1-smooth(threadTime(p),releaseAt(i),releaseAt(i)+(river?.133-i*.01:soft&&i<3?.084:.046));
  text.style.transform='translateY('+(mid-y)+'px) scale('+(1-.26*t)+')';
  const lead=i===1,tail=i===4;
  const left=mid+edge+reach*((lead?.41:.46)*H-mid-edge);
  const right=mid+edge+reach*((tail?.64:.46)*H-mid-edge);
  path.setAttribute('d','M0 '+left+' Q'+W/2+' '+(mid-edge)+' '+W+' '+right);
  path.style.opacity=still.matches?fade:1-smooth(p,.052,.095);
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
  g.translate(0,512);g.scale(1,-1);if(inlay)g.drawImage(im,455,306,222,204,0,0,512,512);
  else g.drawImage(im,467,297,340,258,0,0,512,512);
  if(typeof drawWalk==='function')drawWalk();
 };
 pendingWalk.push(()=>{im.src=url});
 return c;
}
const arches=texture('courtyard.webp');
function reflect(p){
 const ripple=soft?ramp(p,.79,.87):stitched?ramp(p,.78,.902):ramp(p,.72,.88);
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
// Sample the actual lettering so drops start on the strokes and return to the O.
// A stroke is written, held, then consumed in the same order by water.
if(soft){
 // Two tails share the circumference. A single tapered loop forms the petal.
 const outline=mark.querySelector('.outline');
 const upper=outline.lastElementChild;
 upper.setAttribute('d','M48 0 A48 48 0 1 0 -48 0');
 svgNode(outline,'path',{pathLength:1,d:'M42 23 A48 48 0 0 1 -48 0'});
 mark.querySelector('.silk path').setAttribute('d','M2 52 C12 24 42 -2 78 19 C67 34 44 39 24 32 C25 5 61 7 78 19 M24 32 C25 52 79 43 76 72 C73 99 32 102 15 83 Q3 68 -4 75');
 if(petals){
  outline.firstElementChild.setAttribute('d','M-60 4 Q-50 3 -50 0 A50 50 0 0 1 50 0');
  upper.setAttribute('d','M50 0 A50 50 0 0 1 44.3 23');
  outline.lastElementChild.setAttribute('d','M44.3 23 A50 50 0 0 1 -50 0');
 }
 if(inlay){
  // Follow the loop straight through its crossing, with no pen lift.
  mark.querySelector('.silk path').setAttribute('d','M4 52 C10 38 17 32 26 34 C45 39 66 35 78 19 C50 3 19 13 26 34 C32 50 78 43 76 72 C74 99 32 102 15 83 Q5 70 -1.7 75');
 }
 mark.querySelector('.silk').style.overflow='visible';
}
const strokes=[...mark.querySelectorAll('svg path')].map((path,k)=>{
 const length=path.getTotalLength(), samples=[];
 const count=(soft?[62,48,24,22,52]:[62,48,48,42])[k];
 for(let i=0;i<count;i++){
  const t=i/count,pt=path.getPointAtLength(length*t);
  const dot=document.createElement('i');
  dot.className='seed';
  dot.style.width=(.018+.029*((i*17)%13)/12)+'em';
  mark.append(dot);
  const x=k===0?-2.21+pt.x*1.63/220:k<(soft?4:3)?pt.x/100:.46+pt.x/100;
  const y=k===0?-.26+pt.y*1.63/220:k<(soft?4:3)?pt.y/100:-.52+pt.y/100;
  samples.push({x,y,dot,t});
 }
 return {path,samples};
});
// Each nib follows one continuous line from the lettering into the rim.
function makeThreads(){
 const hand=strokes[0].path,silk=strokes[4].path;
 const [script,cross]=hand.getAttribute('d').split(' M35');
 const accents=hand.cloneNode(false);
 accents.setAttribute('d','M35'+cross);
 hand.parentNode.append(accents);
 hand.parentNode.style.overflow='visible';
 mark.querySelector('.outline').style.display='none';
 hand.setAttribute('d',script);
 const pens=[hand,silk].map((path,i)=>{
  const length=path.getTotalLength();
  // Both arcs are expressed in the local coordinates of their own SVG.
  const arc=i?' C-9 80 -23 102 -46 102 A50 50 0 0 1 -46 2 A50 50 0 0 1 4 52 Q4 83 -30 84':' C231 34 228 -32.4 298.28 -32.4 A67.48 67.48 0 0 1 298.28 102.56 A67.48 67.48 0 0 1 230.8 35.08 Q231 -9 283 -9';
  path.setAttribute('d',path.getAttribute('d')+(living?(i?'':' Q225 39 231 35'):arc));
  return {path,split:length/path.getTotalLength()};
 });
 return p=>{
  accents.style.strokeDashoffset=1-smooth(p,.59,.612);
  accents.style.opacity=1-smooth(p,.621,.64);
  pens.forEach(({path,split},i)=>{
   const t=p-i*.003;
   const head=split*ramp(t,.552,.612)+(1-split)*ramp(t,.612,.705);
   const tail=smooth(t,.618,living?.687:.731);
   path.style.strokeDasharray=Math.max(0,head-tail)+' 2';
   path.style.strokeDashoffset=-tail;
   path.style.opacity=smooth(t,.552,.558)*(1-smooth(t,.682,.731));
  });
 };
}
let followThread;
function melt(p){
 if(transfer&&spatialRender){
  followThread??=makeThreads();
  followThread(p);return;
 }
 const orbit=k=>k===1||k===2||(soft&&k===3);
 strokes.forEach(({path,samples},k)=>{
  const drawn=inlay&&orbit(k)?smooth(p,[0,.606,.576,.611][k],[0,.654,.61,.654][k]):petals&&orbit(k)?smooth(p,[0,.605,.586,.609][k],[0,.655,.609,.655][k]):soft?smooth(p,[.571,.606,.579,.61,.571][k],[.607,.664,.643,.657,.611][k]):orbit(k)?smooth(p,.609,.664):smooth(p,.571,.611);
  if(river&&spatialRender){
   const release=smooth(p,orbit(k)?.655:.619,orbit(k)?.725:.696);
   // Pull each word along its own arc without lifting the pen from the S.
   path.style.strokeDashoffset=drawn<1?1-drawn:0;
   path.style.opacity=drawn?(orbit(k)?.76*(1-release):1-release*.55):0;
   if(!orbit(k)){
    const edge=release*146-23;
    path.ownerSVGElement.style.maskImage='linear-gradient('+(k===0?'to right':'to left')+', transparent '+(edge-21)+'%, black '+(edge+21)+'%)';
   }
   if(k===4)path.style.strokeWidth='2.05';
   if(!release||release===1){
    for(const {dot} of samples)dot.style.opacity=0;
    return;
   }
   for(const {x,y,dot,t} of samples){
    const order=k===0?(x+2.21)/1.63:1-(x-.46);
    const u=smooth(release,order*.57,.57+.42*order);
    const angle=(k===0?Math.PI:0)+u*Math.PI;
    const dx=.47*Math.cos(angle),dy=.47*Math.sin(angle);
    dot.style.opacity=orbit(k)?0:.72*Math.sin(Math.PI*u);
    dot.style.transform='translate('+(x+(dx-x)*u)+'em,'+(y+(dy-y)*u)+'em)';
   }
   return;
  }
  if(inlay){
   const fade=smooth(p,orbit(k)?.743:.712,orbit(k)?.805:.813);
   path.style.strokeDashoffset=1-drawn;
   path.style.opacity=drawn?(1-fade)*(orbit(k)?.7:1):0;
   if(k===4)path.style.strokeWidth='2.05';
   for(const {x,y,dot,t} of samples){
    const q=smooth(p,.72+.038*t,.811+.012*t);
    dot.style.opacity=.46*Math.sin(q*Math.PI)*(orbit(k)?.45:1);
    const r=Math.hypot(x,y),distance=1+(.39/r-1)*q*q;
    dot.style.transform='translate('+x*distance+'em,'+(y*distance+.06*Math.sin(q*Math.PI))+'em)';
   }
   return;
  }
  const lost=orbit(k)?smooth(p,.681,.726):smooth(p,.664,.701);
  path.style.strokeDashoffset=drawn<1?1-drawn:-lost;
  path.style.opacity=drawn>0&&lost<1?(soft&&orbit(k)?.74:1):0;
  if(soft&&k===4)path.style.strokeWidth='2.05';
  if(!lost||p>=.755){for(const {dot} of samples)dot.style.opacity=0;return}
  for(const {x,y,dot,t} of samples){
   const q=smooth(lost,t,1+t*.01)*.32+.68*smooth(p,orbit(k)?.726:.701,.755);
   dot.style.opacity=still.matches?0:smooth(lost,t,t+.04)*(1-smooth(q,.55,.99))*(petals&&!orbit(k)?.18:1);
   const theta=Math.atan2(y,x),r=Math.hypot(x,y);
   const radius=r+(.39-r)*q;
   dot.style.transform='translate('+radius*Math.cos(theta)+'em,'+(radius*Math.sin(theta)+.09*Math.sin(Math.PI*q))+'em)';
  }
 });
}
let spatialRender,tracked,recoil,landed=false;
const spatialCanvas=document.createElement('canvas');
if(walkOptions.has('hybrid')&&!still.matches){
 spatialCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0';
 passage.before(spatialCanvas);
 walk.style.height="1020svh";
 pendingWalk.push(()=>import('./spatial/scene.js').then(m=>m.build(spatialCanvas,true,stitched,soft,petals,drifting,inlay,river,vault,living?drop:null,liquid,falling,hinged,gravity)).then(render=>{
  spatialRender=render;
  spatialCanvas.addEventListener('webglcontextlost',()=>{spatialRender=null;spatialCanvas.style.opacity=0;drawWalk()});
  drawWalk();
 }).catch(err=>console.warn('Using the original passage',err)));
}
// Each filament spirals in from its own half of the lens. The paving
// and the miniature both sample the same carved rosette.
if(turning)mark.classList.add('turning');
const carving=new Image();
if(river)pendingWalk.push(()=>{carving.src='courtyard.webp'});
// Positions traced on the 540-square rectification of the paving crop
// (575,740,384,108). Keep the slight foreshortening of the upper petals.
const petalPaths=[
 'M268 115 Q254 135 244 152 Q234 180 267 206 Q308 176 287 145 Z',
 'M338 125 C323 157 276 151 285 210 C340 210 348 169 338 125Z',
 'M397 159 C388 197 327 178 315 226 C373 238 396 204 397 159Z',
 'M457 261 C423 249 389 209 347 255 C385 300 425 271 457 261Z',
 'M441 350 C400 337 402 280 343 278 C350 333 390 352 441 350Z',
 'M393 388 C361 374 359 309 311 303 C310 366 356 391 393 388Z',
 'M268 437 C260 407 207 369 266 316 C328 368 278 401 268 437Z',
 'M181 421 C190 393 248 394 251 314 C194 314 161 371 181 421Z',
 'M118 356 C149 342 203 363 223 303 C161 282 129 328 118 356Z',
 'M65 259 C109 252 121 210 184 248 C156 301 98 296 65 259Z',
 'M101 159 C120 201 127 225 192 226 C197 174 139 184 101 159Z',
 'M189 127 C207 155 251 144 245 211 C186 210 177 174 189 127Z',
 'M268 205 C178 195 141 295 258 317 C364 335 381 217 268 205Z',
 'M265 225 C207 221 202 278 253 282 C306 290 334 230 265 225Z'
];
const inlayContours=petalPaths.map(d=>new Path2D(d));
// Sample once in the same coordinates as the courtyard carving. Each pen
// leaves gold only along its petal loops. Its connecting wake fades away.
function lightRoute(side,order){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 const samples=[];
 const append=(d,embroider)=>{
  path.setAttribute('d',d);
  const len=path.getTotalLength(),steps=Math.ceil(len/3);
  for(let i=0;i<=steps;i++){
   const point=path.getPointAtLength(len*i/steps);
   samples.push({x:point.x,y:point.y,gold:embroider});
  }
 };
 const entry=side?'M507 379 C394 372 462 184 336 142 C203 97 86 175 65 259':
                  'M-5 257 C74 237 91 135 202 146 C244 150 215 217 154 185 Q123 167 101 159';
 append(entry,false);
 const first=samples.length;
 for(const index of order){
  const d=petalPaths[index];
  const tip=samples[samples.length-1];
  const [,x,y]=d.match(/^M(\d+) (\d+)/);
  if(Math.hypot(x-tip.x,y-tip.y)>1)
   append('M'+tip.x+' '+tip.y+' Q'+(.31*268+.345*(+x+tip.x))+' '+(.31*257+.345*(+y+tip.y))+' '+x+' '+y,false);
  append(d,true);
 }
 return {samples,first};
}
let currents;
function drawCurrents(p){
 if(p<.606||p>.812)return;
 currents??=[lightRoute(0,[10,11,0,1,2,3,12]),lightRoute(1,[9,8,7,6,5,4,13])];
 water.scale(.91,.91);water.translate(-268,-257);
 water.lineCap=water.lineJoin='round';
 currents.forEach(({samples,first},side)=>{
  const t=p-side*.003;
  const count=Math.floor(first*ramp(t,.608,.631)+(samples.length-first-1)*ramp(t,.631,.707));
  if(!count)return;
  const fade=1-smooth(p,.704,.735);
  water.beginPath();
  for(let i=0;i<=count;i++){
   const pt=samples[i];
   if(pt.gold)water.lineTo(pt.x,pt.y);
   else water.moveTo(pt.x,pt.y);
  }
  water.strokeStyle='#ffdf94';water.lineWidth=5.2;
  water.shadowColor='#ffb141';water.shadowBlur=6;
  water.globalAlpha=.78;water.stroke();
  // A narrow core with a softer, deeper wake. No geometry crosses the skin.
  for(const [length,width,alpha] of [[108,12,.26],[56,6,.74],[16,4,.98]]){
   water.beginPath();
   for(let i=Math.max(0,count-length);i<=count;i++){
    const pt=samples[i];water.lineTo(pt.x,pt.y);
   }
   water.strokeStyle='#fff5c9';water.globalAlpha=fade*alpha;
   water.shadowBlur=width*1.4;water.lineWidth=width;water.stroke();
  }
 });
}
function traceCarving(p){
 const growth=smooth(p,.627,.726),dissolve=1-smooth(p,.764,.799);
 water.save();
 water.scale(.91,.91);
 water.translate(-268,-257);
 if(carving.naturalWidth){
  water.globalAlpha=growth*.84;
  water.drawImage(carving,575,740,384,108,0,0,540,540);
 }
 water.lineJoin='round';water.lineCap='round';
 water.shadowColor='#fabe65';water.shadowBlur=5;
 water.strokeStyle='#ffedb5';
 for(let j=0;j<inlayContours.length;j++){
  const start=.618+(j%6)*.008+(j>=12?.05:0);
  const t=smooth(p,start,start+.047);
  if(!t)continue;
  water.globalAlpha=t*(.8-.34*growth)*dissolve;
  water.lineWidth=living?6:j<12?4.2:3.4;
  water.setLineDash([420*t,480]);
  water.stroke(inlayContours[j]);
 }
 water.restore();
}
// The caustic turns independently of the lettering. At contact the axes
// return to the orientation of the carved flower in the paving.
function turnWater(p){
 const motion=smooth(p,.538,.61)*(1-smooth(p,.728,.78));
 mark.style.setProperty('--turn-light',motion);
 mark.style.setProperty('--turn-angle',(-106*(1-smooth(p,.568,.78)))+'deg');
}
// Let the camera reach the inlay while the words are still unspooling.
// Keep the camera in the mist while the last stitches enter the suspended drop.
// Scroll triggers the release, but a clock carries it through to the first ripple.
let releaseAtMs=null,fallFrame=0,waterPhase=0;
function gravityTime(p){
 cancelAnimationFrame(fallFrame);
 const trigger=.711;
 if(p<trigger||cur!=='room'){
  releaseAtMs=null;
  return p<=.55?p:.55+.021*ramp(p,.55,trigger);
 }
 if(releaseAtMs===null&&p>=.87)return p;
 const now=performance.now();
 releaseAtMs??=now;
 const elapsed=now-releaseAtMs;
 const contact=dream?2075:1075;
 const fall=ramp(elapsed,255,contact);
 const landing=smooth(elapsed,contact,contact+465);
 if(elapsed<contact+1085)fallFrame=requestAnimationFrame(drawWalk);
 const target=trigger+(p-trigger)*smooth(elapsed,contact+465,contact+1085);
 const resume=target>.869?target:.814+.055*ramp(target,trigger,.869);
 return .571+.209*fall+landing*(resume-.78);
}
function floorTime(p){
 if(gravity&&p>.55&&p<.869)return waterPhase;
 if(transfer&&p>.55&&p<.869){
  if(p<.615)return .55+(p-.55)*.46;
  if(p<.705)return .5799+(p-.615)*.2001/.09;
  if(p<.775)return .78+(p-.705)*.034/.07;
  return .814+(p-.775)*.055/.094;
 }
 if(!pauseFlower||p<=.55||p>=.869)return p;
 if(p<.67)return p+.11*smooth(p,.55,.67);
 if(p<.755)return .78+(p-.67)*.034/.085;
 return .814+(p-.755)*.055/.114;
}
function weaveDew(p,size,h){
 const lettering=p;
 p=floorTime(p);
 if(living){
  mark.querySelector('.orb').style.visibility='hidden';
  const fall=smooth(p,.647,.78);
  mark.style.top=h*(gravity?.293:.409+.086*fall*fall)+'px';
  mark.style.transform='scale('+(1-.1*fall)+')';
  mark.style.opacity=1-smooth(p,.77,.78);
  return;
 }
 if(turning)turnWater(p);
 const contact=.78,fall=smooth(p,turning?.686:.724,contact),spread=smooth(p,contact,.811);
 const target=tracked||{width:size,height:size,y:h*.5};
 const settle=smooth(p,turning?.746:.757,contact);
 const y=transfer?h*(.409+.086*fall*fall):turning?h*(.46+.035*fall*fall):h*.46-size*.44*Math.sin(fall*Math.PI);
 mark.style.top=(y+(target.y-y)*settle)+'px';
 const widen=1-.1*fall-.075*Math.sin(fall*Math.PI);
 const length=1-.1*fall+.15*Math.sin(fall*Math.PI);
 mark.style.transform='scale('+(widen+(target.width/size-widen)*spread)+','+(length+(target.height/size-length)*spread)+')';
 mark.style.opacity=smooth(p,.518,.563)*(1-smooth(p,.788,.811));
 mark.style.setProperty('--ring',spread);
 mark.style.setProperty('--wash',smooth(p,.72,.80));
 mark.style.setProperty('--contact',smooth(p,.764,.78)*(1-spread));
 drop.style.opacity=1;
 drop.style.filter='none';
 water.clearRect(0,0,512,512);
 if(p<.614||p>.81)return;
 water.save();water.translate(256,256);
 const form=smooth(p,.644,.738);
 if(turning)traceCarving(lettering);
 else water.rotate(.34*(1-form));
 if(!turning&&carving.naturalWidth&&form){
  water.globalAlpha=.52*form;
  water.drawImage(carving,576,741,380,106,-220,-220,440,440);
 }
 water.lineCap='round';water.lineJoin='round';
 water.shadowColor='#fff5c2';water.shadowBlur=4;
 if(!transfer)for(let half=0;half<2;half++){
  const q=smooth(lettering,.614,.738);
  const head=Math.PI*half;
  const r=236-157*q;
  water.strokeStyle='#fff4c6';water.lineWidth=4;
  water.globalAlpha=.86*Math.sin(Math.PI*q);
  water.beginPath();
  for(let j=0;j<=90;j++){
   const u=j/90,angle=head+Math.PI*q*(1+u);
   const radius=238+(r-238)*u;
   water.lineTo(radius*Math.cos(angle),radius*Math.sin(angle));
  }
  water.stroke();
  if(turning)continue;
  for(let petal=0;petal<6;petal++){
   const t=smooth(p,.63+petal*.012,.675+petal*.013);
   if(!t)continue;
   const angle=head+(petal+.5)*Math.PI/6;
   water.beginPath();
   for(let j=0;j<=56;j++){
    const v=t*j/56;
    const a=angle+.198*Math.sin(v*2*Math.PI);
    const radius=57+115*Math.sin(v*Math.PI)**1.52;
    water.lineTo(radius*Math.cos(a),radius*Math.sin(a));
   }
   water.globalAlpha=(.68+.18*Math.cos(angle))*(1-.47*form);
   water.stroke();
  }
 }
 water.restore();
}
function reveal(p){
 if(soft&&p<.773){landed=false;recoil?.cancel()}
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
 const stone=spatialRender?smooth(p,.968,1):smooth(p,.588,.771);
 fork.style.opacity=stone;
 fork.inert=p<.96;
 court.style.setProperty('--titles',smooth(p,.944,.994));
 if(p<=.518||p>=.986){mark.style.opacity=0;return}
 const size=Math.min(108,w*.14,h*.13);
 const width=size+(W*.244*sx-size)*land,height=size+(H*.093*sy-size)*land;
 mark.style.top=(h*.46+(y-h*.46)*land)+'px';
 mark.style.setProperty('--unit',size+'px');
 melt(p);
 mark.querySelector('.orb').style.transform='scale('+(.08+.92*smooth(p,.518,.582))+')';
 mark.style.opacity=smooth(p,.518,.563)*(1-smooth(p,.908,.986));
 mark.style.transform='scale('+width/size+','+height/size+')';
 if(spatialRender){
  const join=stitched?smooth(p,.78,.832):smooth(p,.746,.805);
  const target=tracked||{width:size,height:size,y:h*.5};
  mark.style.top=h*.46+(target.y-h*.46)*(stitched?smooth(p,.765,.79):join)+'px';
  mark.style.transform='scale('+(1+(target.width/size-1)*join)+','+(1+(target.height/size-1)*join)+')';
  mark.style.opacity=smooth(p,.518,.563)*(1-smooth(p,.83,.922));
 }
 drop.style.filter='blur('+(12-11.7*smooth(p,.702,.759))+'px)';
 drop.style.opacity=.97-.09*land-.35*smooth(p,.81,.915);
 mark.style.setProperty('--ring',land);
 mark.style.setProperty('--wash',smooth(p,.761,.86));
 if(river&&spatialRender){weaveDew(p,size,h);return}
 if(soft&&spatialRender){
  // A pinned contact point, a short compression, then damped capillary recoil.
  const contact=inlay?.78:.79,fall=smooth(p,inlay?.722:.736,contact);
  if(!landed&&p>=contact){
   landed=true;
   if(p<.854&&!still.matches){
    recoil=mark.querySelector('.orb').animate([
     {transform:'scale(.96,1.06)'},{transform:'scale(1.18,.76)',offset:.15},
     {transform:'scale(.94,1.08)',offset:.37},{transform:'scale(1.045,.95)',offset:.59},
     {transform:'scale(.99,1.015)',offset:.8},{transform:'scale(1)'}
    ],{duration:590,easing:'ease-out'});
   }
  }
  const settle=smooth(p,contact,.829),tilt=smooth(p,inlay?.873:.844,.929);
  const sizeFactor=inlay?1-.12*fall-.04*settle:1-.21*fall-.11*settle;
  const stretch=Math.sin(fall*Math.PI)*.105;
  const sx=sizeFactor*(1-stretch*.52+.085*settle);
  const sy=sizeFactor*(1+stretch-.13*settle)*(1-.58*tilt);
  const y=tracked?tracked.y:h*.5;
  const floatY=h*.46-Math.sin(Math.PI*fall)*size*.43;
  mark.style.top=(floatY+(y-floatY)*fall*fall+size*(sizeFactor-sy)*.38)+'px';
  mark.style.transform='scale('+sx+','+sy+')';
  mark.style.opacity=smooth(p,.518,.563)*(1-smooth(p,.868,.948));
  mark.style.setProperty('--contact',smooth(p,.775,.792)*(1-tilt));
 }
 if(stitched){
  const echo=inlay?smooth(p,.823,.852):smooth(p,.743,.796);
  drop.style.opacity=inlay?echo*.84:soft?echo*(.73-.45*smooth(p,.792,.833)):echo*(.91-.55*smooth(p,.799,.844));
  drop.style.filter='blur('+(4-3.75*echo)+'px)';
  mark.style.setProperty('--ring',soft?.26*land:smooth(p,.78,.838));
 }
 reflect(p);
}
// Unpick the two words in short lengths. Each length bends into one petal
// and follows the projected stone as the camera settles overhead.
function embroider(p,w,h){
 if(p<=.664||p>=.813)return;
 const unit=Math.min(108,w*.14,h*.13);
 const pin=tracked?smooth(p,.754,.783):0;
 const centre=.46*h-.43*unit*Math.sin(Math.PI*smooth(p,.736,.79));
 const cy=centre+pin*((tracked?.y??centre)-centre);
 const rx=unit*1.18+pin*((tracked?.width??0)*.50-unit*1.18);
 const ry=unit*1.18+pin*((tracked?.height??0)*.50-unit*1.18);
 ctx.save();ctx.scale(passage.width/w,passage.height/h);
 ctx.strokeStyle='#ffe3a6';ctx.lineWidth=1.25;ctx.lineCap='round';
 ctx.shadowColor='#6e310f';ctx.shadowBlur=2;
 for(const k of [0,4]){
  const pts=strokes[k].samples;
  for(let j=0;j<8;j++){
   const start=.664+.037*(j+.5)/8;
   const q=smooth(p,start,.749+.018*(j/8));
   if(!q)continue;
   const a=(k===0?1:0)*Math.PI+(j-3.5)*Math.PI/8*(k===0?-1:1);
   const bend=Math.sin(q*Math.PI);
   ctx.globalAlpha=(.78-.18*bend)*smooth(p,start,start+.008)*(1-smooth(p,.766,.813));
   ctx.beginPath();
   for(let m=0;m<=32;m++){
    const t=m/32,idx=(j+t)/8*(pts.length-1),n=Math.floor(idx);
    const u=pts[n],v=pts[Math.min(n+1,pts.length-1)];
    const x=(u.x+(v.x-u.x)*(idx-n))*unit,y=(u.y+(v.y-u.y)*(idx-n))*unit;
    const angle=a+.145*Math.sin(2*Math.PI*t);
    const radius=.26+.74*Math.sin(Math.PI*t)**1.5;
    const X=w*.5+x*(1-q)+q*rx*radius*Math.cos(angle);
    const Y=.46*h+(1-q)*y+q*(cy-.46*h+ry*radius*Math.sin(angle))+bend*unit*.37*Math.sin(a+t*.8);
    ctx.lineTo(X,Y);
   }
   ctx.stroke();
  }
 }
 ctx.restore();
}
function drawPath(raw){
 // Reserve extra scroll travel for the pause and signature only.
 const d=spatialRender?(raw<5.16/7.35?raw*7.35:5.16+(raw*7.35-5.16)*.88/2.19):raw*6.04;
 let p=d<.65?d/3.25:d<2.56?.2+(d-.65)*.28/1.91:d<5.16?.48+(d-2.56)*.25/2.6:.73+(d-5.16)*.27/.88;
 // Move contact forward by about one third of a screen, then let
 // the water settle into the unchanged camera lift.
 if(turning&&spatialRender)p+=.036*smooth(p,.628,.744)*(1-smooth(p,.747,.868));
 if(gravity&&spatialRender){
  waterPhase=gravityTime(p);
  if(releaseAtMs!==null){
   // Ease into the queued scroll distance after contact instead of skipping the courtyard lift.
   const elapsed=performance.now()-releaseAtMs,end=dream?2540:1540;
   p=.711+(p-.711)*smooth(elapsed,end,end+620);
  }
 }
 const grow=smooth(p,.035,.14);
 if(frostOn){
  const opacity=(petals?smooth(p,.36,.398):smooth(p,.269,.325))*(1-smooth(p,.455,.502));
  poet.style.opacity=opacity;
  poet.hidden=opacity===0;
  if(!opacity){hover=pinned=false;poet.setAttribute('aria-pressed','false')}
 }
 bendCloth(p);
 disperse(p,bend.clientWidth,bend.clientHeight,ramp(p,.04,.29));
 fog(p);
 $('vloom').style.opacity=.12+.88*ramp(scrollY/innerHeight,.4,2.13);
 $('vloom').style.setProperty('--rail',.82*smooth(scrollY/innerHeight,.08,1.2));
 $('vloom').style.transform='scale('+(1+p*.25)+')';
 passage.style.opacity=grow;
 if(spatialRender){
  passage.style.opacity=1;
  spatialCanvas.style.opacity=smooth(p,.075,.231);
  if(living&&p>.518&&p<.823){
   water.clearRect(0,0,512,512);
   water.save();water.translate(256,256);if(liquid)drawCurrents(p);else traceCarving(p);water.restore();
  }
  if(p>.075&&p<1)tracked=spatialRender(floorTime(p),court.offsetWidth,court.offsetHeight,reading(),frostOn&&!(living&&pinned),p);
  if(p>=1)spatialCanvas.style.opacity=0;
  if(falling&&(p<=.075||p>=1))spatialRender.stopWater?.();
  if(p>.35&&(p<.602||(dream&&p<=.711&&waterPhase<.66))){
   project();ctx.clearRect(0,0,surface.width,surface.height);
   if(dream&&p>.55)ctx.globalAlpha=1-smooth(waterPhase,.571,.65);
   if(material)moisture(p,travel(p));
   condense(p,surface.width,surface.height);ctx.globalAlpha=1;
  }else ctx.clearRect(0,0,passage.width,passage.height);
  if(petals&&!inlay)embroider(p,passage.clientWidth,passage.clientHeight);
 }else if(grow>0&&p<.771)paintTunnel(p);
 reveal(p);
}
// Carry the lifted inlay from the projected floor ellipse to the ceiling boss.
function liftFlower(veil,bounds){
 const flower=document.createElement('div');
 flower.className='medallion';
 veil.insertBefore(flower,veil.lastElementChild);
 const W=innerWidth,H=innerHeight;
 const x=bounds.left+bounds.width*.499,y=bounds.top+bounds.height*.776;
 const flat=bounds.width*.25;
 const tall=H*(W<=H?.52:.68);
 const ceilingWidth=W<=H?Math.max(W,tall*1.5):W;
 const top=tall*.29;
 const start='translate('+x+'px,'+y+'px) scale('+flat/400+','+bounds.height*.098/400+')';
 const end='translate('+W/2+'px,'+top+'px) scale('+ceilingWidth*.79/400+','+tall*.53/400+')';
 const disk=svgNode(flower,'svg',{viewBox:'-200 -200 400 400'});
 for(const r of [44,155,180,191])svgNode(disk,'circle',{r});
 for(let j=0;j<16;j++){
  const petal=svgNode(disk,'path',{d:'M0 -18 Q-12 -64 -23 -96 Q-29 -126 0 -168 Q29 -126 23 -96 Q12 -64 0 -18Z',transform:'rotate('+j*22.5+')',pathLength:1});
  petal.animate([{strokeDashoffset:'1',opacity:0},{strokeDashoffset:'0',opacity:1}],{fill:'both',delay:150+j*26,duration:460});
 }
 flower.animate([
  {transform:start,opacity:0},{transform:start,opacity:1,offset:.18,easing:'ease-in-out'},
  {transform:'translate('+W/2+'px,'+H*.45+'px) scale('+Math.min(W,H)*.0013+')',offset:.49,easing:'ease-in-out'},
  {transform:end,offset:.8,opacity:.85},{transform:end,opacity:0}
 ],{duration:2540,fill:'both'});
 const light=document.createElement('div');
 light.className='inlay';
 Object.assign(light.style,{left:x+'px',top:y+'px',width:flat+'px',height:bounds.height*.098+'px'});
 veil.insertBefore(light,flower);
 light.animate([{opacity:0},{opacity:1,offset:.55},{opacity:0}],{duration:1170,fill:'both'});
}
// Keep the clicked door in sight. The carving fills the field of view
// before the vault recedes and the other cards collect behind the door.
const folding=turning&&walkOptions.has('fold');
const quiet=folding&&walkOptions.has('quiet');
const living=quiet&&walkOptions.has("living");
const pauseFlower=!living&&quiet&&walkOptions.has('bloom');
const liquid=living&&walkOptions.has("current");
const falling=liquid&&walkOptions.has("fall");
const gravity=falling&&walkOptions.has("gravity");
const hinged=!gravity&&falling&&walkOptions.has("hinge");
const transfer=living||pauseFlower&&walkOptions.has('flow');
function lowerDeck(veil,door,end,fade){
 const w=innerWidth,h=innerHeight;
 const r=door.getBoundingClientRect();
 const dx=w*.5-r.left-r.width*.5,dy=h*(transfer?.724:.758)-r.top-r.height*.5;
 const size=Math.min(1.42,w*.51/r.width,h*.39/r.height);
 const pose=(x,y,angle,roll,k)=>'perspective(940px) translate('+x+'px,'+y+'px) rotateZ('+roll+'deg) rotateX('+angle+'deg) scale('+k+')';
 const rest=pose(dx,dy,62,-7,size);
 const shade=document.createElement('div');
 shade.className='deck-shadow';
 if(transfer)shade.style.top='77.6%';
 if(hinged)fade(shade,[{transform:'translate(-50%,-50%) scale(.4)',filter:'blur(18px)'},
  {transform:'translate(-50%,-50%) scale(.62)',offset:.35,filter:'blur(14px)'},
  {transform:'translate(-50%,-50%) rotate(-7deg)',offset:.535,filter:'blur(4px)'},
  {transform:'translate(-50%,-50%) rotate(-7deg)',filter:'blur(4px)'}]);
 Object.assign(shade.style,{width:r.width*size*1.52+'px',height:r.height*size*.52+'px'});
 veil.insertBefore(shade,door);
 fade(shade,dream?[{opacity:0},{opacity:0,offset:.51},{opacity:.92,offset:.705},{opacity:.92}]:gravity?[{opacity:0},{opacity:0,offset:.53},{opacity:.95,offset:.613},{opacity:.95}]:quiet?[{opacity:0},{opacity:0,offset:.26},{opacity:.9,offset:.50},{opacity:.9}]:[{opacity:0},{opacity:0,offset:.26},{opacity:1,offset:.5},{opacity:.9,offset:.58},{opacity:0,offset:.80},{opacity:0}]);
 if(dream){
  const fly=dream==='orbit';
  const keys=Array.from({length:101},(_,i)=>{
   // One bow to the left, with no crossing and return.
   const p=i/100,t=smooth(p,.214,.684),settle=smooth(p,.428,.684);
   const arc=Math.sin(Math.PI*t),span=arc*arc;
   const x=dx*t-(w*.18-dx*.5)*arc;
   const y=dy*t-h*.052*arc;
   const flight=Math.min(w*.268/r.width,h*.32/r.height);
   const k=1+(size-1)*t+(flight-(1+size)*.5)*span*.35;
   const sink=smooth(p,.27,.706);
   return {offset:p,transform:fly?
    pose(x,y,62*settle+span*10,-7*settle+span*7,k):
    pose(dx*sink,dy*sink,62*sink,-7*sink,1+(size-1)*sink)};
  });
  fade(door,keys);
 }else if(gravity){
  door.style.transform=rest;
 }else if(liquid){
  // The top leans out while the sill stays planted. Compensate the loss
  // of projected height, then let the base follow on a single easing curve.
  const lean=14*Math.PI/180;
  const sill=r.height*.5*(1-Math.cos(lean));
  fade(door,[
   {transform:pose(0,0,0,0,1)},
   {transform:pose(0,0,0,0,1),offset:.155,easing:'ease-in-out'},
   {transform:pose(0,sill,-14,0,1),offset:.242,easing:'cubic-bezier(.35,0,.33,1)'},
   {transform:rest,offset:.535},{transform:rest}
  ]);
 }else fade(door,(pauseFlower||living)?[{transform:pose(0,0,0,0,1),easing:transfer?"cubic-bezier(.42,0,.42,1)":"cubic-bezier(.32,0,.23,1)"},
  {transform:rest,offset:.50},{transform:rest}]:[
  {transform:pose(0,0,0,0,1),offset:0},{transform:pose(0,0,0,0,1),offset:.06,easing:'ease-in'},
  {transform:pose(-w*.04,dy*.53,31,-9,.93),offset:.285,easing:'cubic-bezier(.32,.72,.68,1)'},
  {transform:rest,offset:.50},{transform:rest,offset:.585,easing:'cubic-bezier(.4,0,.15,1)'},
  {transform:quiet?rest:end,offset:.805},{transform:quiet?rest:end}]);
 for(let j=0;j<=9;j++){
  const leaf=j?door.firstElementChild.cloneNode(false):door.firstElementChild;
  if(j){
   door.append(leaf);
   leaf.style.zIndex=9-j;
   fade(leaf,[{transform:'none'},{transform:'none',offset:dream?.505:hinged?.404+j*.008:liquid?.242:.075},
    {transform:'translate3d('+j*.75+'px,'+j*1.1+'px,'+(-j*2.65)+'px)',offset:dream?.602:hinged?.541+j*.007:.39},
    {transform:'translate3d('+j*.75+'px,'+j*1.1+'px,'+(-j*2.65)+'px)',offset:.61},
    {transform:quiet?'translate3d('+j*.75+'px,'+j*1.1+'px,'+(-j*2.65)+'px)':'translate('+j*1.5+'px,'+j*2+'px)',offset:.80}]);
  }else leaf.style.zIndex=10;
  const tint=j?' brightness('+(j%2?.73:1.08)+')':'';
  fade(leaf,[{filter:'grayscale(0)'+tint},{filter:'grayscale(0)'+tint,offset:dream?.668:gravity?.616:liquid?.535:.50},
   {filter:'grayscale(1) sepia(.26)'+tint,offset:dream?.762:gravity?.739:liquid?.665:living?.63:transfer?.69:.62},{filter:'grayscale(1) sepia(.26)'+tint}]);
 }
}
function unfoldVault(veil,plane,door,bounds,end){
 spatialRender.stopWater?.();
 if(!spatialCanvas.style.opacity||spatialCanvas.width===300)spatialRender(1,bounds.width,bounds.height,false,false);
 const duration=living?7900:transfer?6600:pauseFlower?5100:quiet?7900:folding?6400:5650,timing={duration,fill:'both'};
 document.body.classList.add('unfolding');
 veil.classList.add('unfold');
 if(pauseFlower)veil.classList.add('flower-pause');
 veil.insertBefore(spatialCanvas,door);
 const fade=(el,keys)=>el.animate(keys,timing);
 if(folding)veil.classList.add('fold');
 const ceiling=fade(spatialCanvas,pauseFlower?[{opacity:1},{opacity:1}]:folding?[{opacity:1},{opacity:1,offset:.626},{opacity:0,offset:.788},{opacity:0}]:[{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.57},{opacity:0,offset:.738},{opacity:0}]);
 if(folding){
  plane.style.opacity=0;
  lowerDeck(veil,door,end,fade);
  if(dream==='stone'){
   spatialCanvas.style.zIndex='12';
   fade(door,[{opacity:0},{opacity:0,offset:.36},{opacity:1,offset:.49},{opacity:1}]);
  }else if(gravity&&!dream){
   // The painted door and the rosette are both in the foreground canvas.
   // The stack is already resting beneath it when the carving lifts away.
   spatialCanvas.style.zIndex='12';
   fade(door,[{opacity:0},{opacity:0,offset:.488},{opacity:1,offset:.548},{opacity:1}]);
  }
  if(hinged){
   // Match the solid model to the stack at contact.
   fade(door,[{opacity:0},{opacity:0,offset:.465},{opacity:1,offset:.533},{opacity:1}]);
  }
 }else{
 fade(plane,[{opacity:1},{opacity:1,offset:.16},{opacity:0,offset:.46},{opacity:0}]);
 const drift='translate('+(-innerWidth*.059)+'px,'+(innerHeight*.19)+'px) rotate(-5deg) scale(.86)';
 fade(door,[{transform:'none',offset:0},{transform:'none',offset:.19,easing:'ease-in-out'},
  {transform:drift,offset:.51,easing:'cubic-bezier(.42,0,.21,1)'},{transform:end,offset:.8},{transform:end}]);
 fade(door.firstChild,[{filter:'none'},{filter:'grayscale(0)',offset:.54},{filter:'grayscale(1) sepia(.26)',offset:.786},{filter:'grayscale(1) sepia(.26)'}]);
 }
 if(quiet){
  document.body.classList.add('resting-deck');
  grid.inert=true;
 }
 const done=fade(hinged||gravity?plane:door,hinged||gravity?[{opacity:0},{opacity:0}]:quiet?[{opacity:1},{opacity:1}]:[{opacity:1},{opacity:1,offset:.812},{opacity:0,offset:.90},{opacity:0}]);
 for(const [i,card] of [...grid.children].entries()){
  if(quiet)break;
  const delay=folding?(i?4860+i*26:5080):i?4050+i*38:4490;
  card.animate([{opacity:0,translate:'0 0'},{opacity:1,translate:'0 0'}],{delay,duration:390,fill:'backwards',easing:'ease-out'});
 }
 for(const label of document.querySelectorAll('.coll-h,.tapdeck,.foot'))
  label.animate([{opacity:0},{opacity:1}],{delay:duration-610,duration:610,fill:'backwards'});
 let frame,closed=false,lifting=false,roofFade;
 // A tap once the deck has visibly landed is kept and acted on when the landing finishes (no second tap needed).
 const t0=performance.now();let early=false;
 if(quiet)veil.addEventListener('click',()=>{if(performance.now()-t0>duration*.75)early=true});
 const watch=new MutationObserver(()=>{if(cur!=='coll')clear()});
 if(quiet)watch.observe($('s4'),{attributes:true,attributeFilter:['class']});
 function tap(){
  if(closed||lifting||cur!=='coll')return;
  lifting=true;
  door.style.pointerEvents='none';
  if(dream){
   const w=door.offsetWidth,h=door.offsetHeight;
   const size=Math.min(1.42,innerWidth*.51/w,innerHeight*.39/h);
   clear();
   deal({width:w*size,height:h*size});
   return;
  }
  if(pauseFlower){
   veil.classList.add('blooming');
   roofFade=spatialCanvas.animate([{opacity:1},{opacity:1,offset:.59},{opacity:0,offset:.94},{opacity:0}],{duration:2350,fill:'both'});
   function bloom(){
    if(closed)return;
    const t=Math.min(1,(roofFade.currentTime||0)/2350);
    spatialRender.vault(.64,bounds,true,true,t,transfer);
    if(t<1)frame=requestAnimationFrame(bloom);
   }
   bloom();
  }
  const up={duration:pauseFlower?2350:920,easing:'cubic-bezier(.38,0,.2,1)',fill:'forwards'};
  const rise=door.animate([{transform:getComputedStyle(door).transform},{transform:end}],up);
  veil.querySelector('.deck-shadow').animate([{opacity:.9},{opacity:0}],up);
  for(const [i,leaf] of [...door.children].entries()){
   if(i)leaf.animate([{transform:getComputedStyle(leaf).transform},{transform:'translate('+i*1.5+'px,'+i*2+'px)'}],up);
  }
  rise.finished.then(()=>{
   if(closed||cur!=='coll')return;
   clear();deal();
  },clear);
 }
 function waitForTap(){
  if(closed)return;
  veil.classList.add('await-tap');
  if(pauseFlower)spatialRender.vault(.64,bounds,true,true,0,transfer);
  else{spatialCanvas.style.zIndex='';spatialCanvas.style.opacity=0;passage.before(spatialCanvas);ceiling.cancel()}
  plane.remove();
  door.setAttribute('role','button');door.setAttribute('aria-label','Open the collection deck');
  door.tabIndex=0;door.onclick=tap;
  door.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}};
  $('tapdeck').addEventListener('click',tap);
  if(early)tap();
 }

 function clear(){
  if(closed)return;
  closed=true;cancelAnimationFrame(frame);
  watch.disconnect();
  if(quiet){
   $('tapdeck').removeEventListener('click',tap);
   document.body.classList.remove('resting-deck');grid.inert=false;
  }
  spatialCanvas.style.zIndex='';spatialCanvas.style.opacity=0;passage.before(spatialCanvas);
  roofFade?.cancel();
  ceiling.cancel();veil.remove();document.body.classList.remove('unfolding');
  removeEventListener('popstate',clear);
 }
 function tick(){
  if(cur!=='coll'||!spatialRender){clear();return}
  const p=(ceiling.currentTime||0)/duration;
  if(pauseFlower){
   spatialRender.vault(transfer?Math.min(.64,p*.79):.64*p,bounds,true,true,0,transfer);
   if(p<1)frame=requestAnimationFrame(tick);
   return;
  }
  if(p<=(folding?.79:.74))spatialRender.vault(p,bounds,folding,quiet,null,false,living,liquid,dream);
  if(hinged)spatialRender.door(p,bounds,door);
  if(p<(folding?.79:.74))frame=requestAnimationFrame(tick);
 }
 addEventListener('popstate',clear);
 done.finished.then(quiet?waitForTap:clear,clear);tick();
}
// The background dissolves around a cutout of the exact door clicked.
// The moving cutout ends at the first card's measured size and rotation.
function enterCollection(fromCourt=false){
 loadCards();
 if(!fromCourt||still.matches||dealt){go('coll');return}
 const bounds=court.getBoundingClientRect();
 const veil=document.createElement('div');
 veil.className='threshold';
 veil.innerHTML='<div class="facade"></div><div class="traveller"><div class="portal"></div></div>';
 const [plane,door]=veil.children;
 Object.assign(plane.style,{left:bounds.left+'px',top:bounds.top+'px',width:bounds.width+'px',height:bounds.height+'px'});
 document.body.append(veil);
 go('coll');
 stack(); // Measure after layout, before the mutation observer runs.
 const front=grid.firstElementChild, face=front.querySelector('.frame');
 const dest=face.getBoundingClientRect();
 const scale=new DOMMatrix(getComputedStyle(front).transform);
 const k=Math.hypot(scale.a,scale.b),rotation=Math.atan2(scale.b,scale.a);
 const w=bounds.width*.13,h=bounds.height*.3;
 const x=bounds.left+bounds.width*.387,y=bounds.top+bounds.height*.49;
 Object.assign(door.style,{width:w+'px',height:h+'px',left:x-w/2+'px',top:y-h/2+'px'});
 const end='translate('+(dest.left+dest.width/2-x)+'px,'+(dest.top+dest.height/2-y)+'px) rotate('+rotation+'rad) scale('+face.offsetWidth*k/w+','+face.offsetHeight*k/h+')';
 if(vault&&spatialRender?.vault)return unfoldVault(veil,plane,door,bounds,end);
 liftFlower(veil,bounds);
 document.body.classList.add('rising');
 const timing={duration:3480,fill:'both'};
 const approach='scale(1.67)';
 plane.animate([{opacity:1,'--clear':'130%'},{opacity:1,'--clear':'121%',offset:.2},{opacity:.15,'--clear':'18%',offset:.53},{opacity:0,'--clear':'0%',offset:.61},{opacity:0,'--clear':'0%'}],timing);
 door.animate([{transform:'none',offset:0},{transform:'none',offset:.35,easing:'ease-in-out'},
  {transform:approach,offset:.59,easing:'cubic-bezier(.45,0,.18,1)'},{transform:end,offset:.84},{transform:end}],timing);
 door.firstChild.animate([{filter:'grayscale(0)'},{filter:'grayscale(1) sepia(.26)'}],{delay:1550,duration:1170,fill:'both'});
 for(const [i,card] of [...grid.children].entries()){
  const delay=i?2140+(21-i)*38:2750;
  card.animate([{opacity:0,translate:i?'0 30px':'0 0'},{opacity:1,translate:'0 0'}],{delay,duration:470,fill:'backwards',easing:'ease-out'});
 }
 for(const label of document.querySelectorAll('.coll-h,.tapdeck')){
  label.animate([{opacity:0},{opacity:1}],{delay:2900,duration:580,fill:'backwards'});
 }
 const done=door.animate([{opacity:1,offset:0},{opacity:1,offset:.83},{opacity:0}],timing);
 const clear=()=>{veil.remove();document.body.classList.remove('rising')};
 done.finished.then(clear,clear);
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

// The tunnel carries excerpts. Bring the complete poem into reading distance.
if(transfer&&frostOn){
 const verse=[...stanzas,
  ['And both that morning equally lay','In leaves no step had trodden black.','Oh, I kept the first for another day!','Yet knowing how way leads on to way,','I doubted if I should ever come back.'],
  ['I shall be telling this with a sigh','Somewhere ages and ages hence:','Two roads diverged in a wood, and I—','I took the one less traveled by,','And that has made all the difference.']];
 const reader=document.createElement('dialog');
 reader.id='read-frost';
 if(living){
  reader.classList.add('within');
  poet.classList.add('within-title');
 }
 reader.setAttribute('aria-labelledby','frost-heading');
 reader.innerHTML='<article><h2 id="frost-heading">The Road Not Taken</h2><small>Robert Frost</small>'+
  verse.map(lines=>'<p>'+(liquid?lines.map(line=>'<span>'+line+'</span>').join(' '):lines.join('<br>'))+'</p>').join('')+
  '<button type="button">Return to the tunnel</button></article>';
 if(living){
  reader.querySelector('button').innerHTML='<em>The Road Not Taken</em> · Robert Frost';
  reader.querySelector('button').setAttribute('aria-label','Return the poem to the walls');
 }
 document.body.append(reader);
 poet.setAttribute('aria-haspopup','dialog');
 poet.setAttribute('aria-controls',reader.id);
 const motion=()=>{
  const duration=still.matches?0:living?940:550;
  const animations=[reader.animate([{opacity:0},{opacity:1}],{duration,endDelay:liquid&&!still.matches?988:0})];
  if(liquid){
   reader.querySelectorAll('p span').forEach((line,i)=>{
    const side=i%2?1:-1;
    const start='perspective(900px) translate3d('+side*53+'vw,'+(9.5-i)*.75+'em,-225px) rotateY('+(-side*73)+'deg)';
    animations.push(line.animate([
     {transform:start,opacity:0},
     {transform:'perspective(900px) translate3d('+side*22+'vw,'+(9.5-i)*.23+'em,-85px) rotateY('+(-side*34)+'deg)',opacity:.67,offset:.48},
     {transform:'perspective(900px) translate3d(0,0,0) rotateY(0deg)',opacity:1}
    ],{duration,delay:still.matches?0:i*52,endDelay:still.matches?0:(19-i)*52,fill:'both',easing:'cubic-bezier(.35,0,.22,1)'}));
   });
   return animations;
  }
  reader.querySelectorAll('p').forEach((node,i)=>{
   const side=i%2?1:-1;
   if(living){
    animations.push(node.animate([
     {transform:'perspective(950px) translate3d('+side*49+'vw,'+(1.5-i)*5+'em,-260px) rotateY('+(-side*74)+'deg)',opacity:0},
     {transform:'perspective(950px) translate3d(0,0,0) rotateY(0deg)',opacity:1}
    ],{duration:duration*(.81+.06*i),easing:'cubic-bezier(.28,0,.19,1)'}));
    return;
   }
   animations.push(node.animate([
    {transform:'perspective(800px) translateX('+side*38+'vw) rotateY('+(-side*65)+'deg) scale(.67)',opacity:0},
    {transform:'none',opacity:1}
   ],{duration,easing:'cubic-bezier(.3,0,.2,1)'}));
  });
  return animations;
 };
 let closing=false,flight;
 poet.onclick=()=>{
  hover=false;
  setReading(true);
  reader.showModal();
  reader.scrollTop=0;
  flight=motion();
 };
 function dismiss(){
  if(closing||!reader.open)return;
  closing=true;
  const returning=flight.map(a=>{
   if(liquid&&a.currentTime<20){a.cancel();return}
   a.effect.updateTiming({fill:'both'});
   a.playbackRate=liquid?-1.45:-1;
   a.play();
   return a.finished;
  });
  Promise.allSettled(returning).then(()=>{
   reader.close();flight.forEach(a=>a.cancel());
   closing=false;hover=false;setReading(false);
  });
 }
 reader.onclick=dismiss;
 reader.oncancel=e=>{e.preventDefault();dismiss()};
 addEventListener('popstate',dismiss);
}
