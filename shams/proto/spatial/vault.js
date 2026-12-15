import * as T from './three.js';

// Build a shallow circular vault, using the same centre and rim as hall.webp.
// At the two endpoints the projected surface matches the corresponding artwork.
export function prepareVault(renderer,stone,loader){
 const ceiling=loader.load(new URL('../hall.webp',import.meta.url).href);
 ceiling.colorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,10);
 cam.position.z=3;
 const shape=new T.PlaneGeometry(1,1,192,48);
 const uv=shape.attributes.uv,pos=shape.attributes.position;
 for(let i=0;i<pos.count;i++){
  const theta=uv.getX(i)*2*Math.PI,r=uv.getY(i);
  pos.setXYZ(i,r*Math.cos(theta),r*Math.sin(theta),1-r*r);
 }
 const u={stone:{value:stone},ceiling:{value:ceiling},centre:{value:new T.Vector2()},
  radii:{value:new T.Vector2()},phase:{value:0},curve:{value:0}};
 const dome=new T.Mesh(shape,new T.ShaderMaterial({
  uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 disc;
   uniform vec2 centre,radii;
   uniform float curve;
   void main(){
    disc=position.xy;
    vec3 relief=vec3(disc,position.z*curve);
    vec2 screen=centre+radii*(relief.xy+vec2(0.,.23*relief.z))/(1.+.16*relief.z);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(screen,-relief.z,1.);
   }`,
  fragmentShader:`
   uniform sampler2D stone,ceiling;
   uniform float phase,curve;
   varying vec2 disc;
   void main(){
    float r=length(disc);
    float a=atan(disc.y,disc.x);
    float petal=pow(abs(cos(a*6.)),.6);
    float front=phase*1.55-.21-r+.12*petal;
    vec3 floorColour=texture2D(stone,vec2(.499,.224)+disc*vec2(.125,.053)).rgb;
    vec3 roof=texture2D(ceiling,vec2(.5,.704)+disc*vec2(.392,.265)).rgb;
    float light=exp(-abs(front)*31.)*curve;
    vec3 colour=mix(floorColour,roof,smoothstep(-.125,.115,front));
    colour*=1.+curve*(.26*disc.y+.08*cos(a*12.));
    colour+=vec3(.46,.22,.05)*light;
    float edge=1.-smoothstep(.71+.13*phase,1.,r);
    gl_FragColor=vec4(colour,edge);
    #include <colorspace_fragment>
   }`
 }));
 dome.frustumCulled=false;
 scene.add(dome);
 const smooth=(p,a,b)=>T.MathUtils.smoothstep(p,a,b);
 return function project(p,b){
  const w=innerWidth,h=innerHeight;
  const W=w<=h?Math.max(w,h*.52*1.5):w,H=h*(w<=h?.52:.68);
  const open=smooth(p,.035,.445),rise=smooth(p,.245,.71);
  const arch=Math.sin(Math.PI*rise);
  const x=b.left+.499*b.width,y=b.top+.776*b.height;
  const cx=T.MathUtils.lerp(x,w*.5,rise),cy=T.MathUtils.lerp(y,H*.296,rise);
  const mid=Math.max(w*.76,h*.79);
  const rad=(start,finish)=>T.MathUtils.lerp(T.MathUtils.lerp(start,mid,open),finish,smooth(p,.45,.71));
  u.centre.value.set(cx*2/w-1,1-cy*2/h);
  u.radii.value.set(2*rad(.125*b.width,.392*W)/w,2*rad(.053*b.height,.265*H)/h);
  u.phase.value=smooth(p,.085,.612);u.curve.value=arch;
  renderer.render(scene,cam);
 };
}
