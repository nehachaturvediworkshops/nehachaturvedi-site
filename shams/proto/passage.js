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
 const pixels=surface.data, advance=1220*p, warmth=ramp(p,.6,.95);
 for(let i=0,j=0;i<angles.length;i++,j+=4){
  const r=radii[i], z=depths[i], u=angles[i];
  const k=4*((u+1024&1023)+1024*(z*174+advance&1023));
  const leaf=material[k],rock=material[k+1],mask=material[k+2]/255;
  const moss=clamp((mask+.78-p*1.65)*4);
  const haze=clamp((.49-r+.045*mask)*3.15)**2;
  const light=(.44+.64*clamp(1.4-r)+lighting[i])*(1-haze);
  const l=leaf*moss*light,s=rock*(1-moss)*light;
  pixels[j]=l*.69+s*(1+warmth*.6)+haze*255;
  pixels[j+1]=l+s*(1-warmth*.19)+haze*215;
  pixels[j+2]=l*.33+s*(.93-warmth*.42)+haze*138;
  pixels[j+3]=255;
 }
 ctx.putImageData(surface,0,0);
}
function drawPath(p){
 const fade=ramp(p,0,.15), grow=ramp(p,.16,.39), end=ramp(p,.78,.98);
 document.querySelectorAll('.loom .cloth,.loom .warp').forEach(e=>e.style.opacity=1-fade);
 $('vloom').style.opacity=.12+.88*ramp(scrollY/innerHeight,.4,2.13);
 $('vloom').style.transform='scale('+(1+p*.65)+')';
 passage.style.opacity=grow;
 if(grow>0&&end<1)paintTunnel(p);
 fork.style.opacity=end;
 fork.style.transform='scale('+(.52+.48*end)+')';
 fork.inert=end<.85;
}
fork.onclick=e=>{const door=e.target.closest('[data-go]');if(door)go(door.dataset.go)};
$('otherRoad').onclick=()=>go('coll');
