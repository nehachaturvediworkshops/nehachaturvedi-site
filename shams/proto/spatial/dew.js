import * as T from './three.js';

// Refract the frame just drawn, so the droplet samples the moving tunnel
// and then the paving without exposing the doors ahead of the ripple.
export function makeDew(renderer,cam,inlayCanvas,liquid=false,falling=false,gravity=false){
 const scene=new T.Scene(), group=new T.Group();
 scene.add(group);
 const u={view:{value:null},flower:{value:new T.CanvasTexture(inlayCanvas)},size:{value:new T.Vector2()},
  motion:{value:0},time:{value:0},petal:{value:0},alpha:{value:0},impact:{value:0}};
 const body=new T.Mesh(new T.SphereGeometry(1,80,48),new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:true,
  vertexShader:`
   varying vec3 n,eye,local;
   uniform float time,impact,motion;
   void main(){
    vec3 p=position;
    float ripple=.022*sin(p.x*5.+time)*sin(p.y*4.-time*.75);
    p*=1.+ripple*(1.-motion*.68);
    float pulse=.017*sin(time*1.65)*motion;
    p*=vec3(1.+pulse,1.-2.*pulse,1.+pulse);
    p.xz*=1.-.055*p.y*(1.-motion);
    p.z=max(p.z,-1.+impact*.62);
    local=position;
    vec4 v=modelViewMatrix*vec4(p,1.);
    eye=normalize(-v.xyz);
    n=normalize(normalMatrix*(normal+.028*sin(p.yzx*5.+time)));
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   uniform sampler2D view,flower;
   uniform vec2 size;
   uniform float time,petal,alpha,impact;
   varying vec3 n,eye,local;
   void main(){
    vec3 N=normalize(n),E=normalize(eye);
    vec2 uv=gl_FragCoord.xy/size;
    float edge=1.-clamp(dot(N,E),0.,1.);
    vec3 ray=refract(-E,N,1./1.333);
    vec2 bend=(ray.xy+E.xy)*vec2(size.y/size.x,1.)*(.58-.3*impact);
    vec3 water=texture2D(view,clamp(uv+bend,.002,.998)).rgb;
    vec3 sky=texture2D(view,clamp(uv+reflect(-E,N).xy*.23,.002,.998)).rgb;
    water=mix(water,sky,.08+.65*pow(edge,2.));
    vec2 q=local.xy*(.91+.28*edge)+.055*sin(local.yx*4.+time);
    vec4 engraving=texture2D(flower,.5+.5*q);
    water=mix(water,engraving.rgb,engraving.a*petal*(1.-smoothstep(.52,.93,length(q))));
    vec3 L=normalize(vec3(-.38+.18*sin(time),.53,.8));
    float glint=pow(max(0.,dot(N,L)),110.);
    float caustic=pow(max(0.,dot(N,normalize(vec3(.35,-.8,.52)))),18.);
    water+=vec3(1.,.97,.81)*(glint*.94+caustic*.33+.42*pow(edge,3.));
    water*=1.-.23*sin(edge*3.14);
    gl_FragColor=vec4(water,alpha);
   }`
 }));
 group.add(body);
 const threads=liquid?[]:[0,1].map(i=>{
  const points=[];
  for(let k=0;k<=120;k++){
   const f=k/120,a=(i?-.48:Math.PI)+f*Math.PI*2*(i?-1:1);
   const z=.42*Math.sin(2*a)+.28,r=Math.sqrt(1-z*z)*1.025;
   points.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),z));
  }
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),120,.023,6,false);
  const strand=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffefbd,transparent:true}));
  strand.renderOrder=2;group.add(strand);return strand;
 });
 const s=T.MathUtils.smoothstep,origin=new T.Vector2();
 // Restore the cached view on idle frames so only the water is redrawn.
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 st;uniform sampler2D view;void main(){gl_FragColor=texture2D(view,st);}'
 }));
 plate.frustumCulled=false;plate.renderOrder=-2;
 if(falling)scene.add(plate);
 let frame=0,previous=0;
 function stop(){cancelAnimationFrame(frame);frame=0}
 function draw(p,t,floor,z){
  stop();
  if(!(p>.518&&p<.815))return;
  const size=renderer.getDrawingBufferSize(u.size.value);
  const texture=u.view.value;
  if(!texture||texture.image.width!==size.x||texture.image.height!==size.y){
   texture?.dispose();u.view.value=new T.FramebufferTexture(size.x,size.y);
  }
  renderer.copyFramebufferToTexture(origin,u.view.value);
  const elapsed=T.MathUtils.clamp((p-.571)/.209,0,1);
  const fall=gravity?elapsed*elapsed:s(p,.647,.78);
  const spread=s(p,.78,.814),arrival=gravity?s(p,.755,.78):s(p,.739,.78);
  const unit=Math.min(108,innerWidth*.14,innerHeight*.13);
  const depth=T.MathUtils.lerp(1.55,cam.position.y-floor,fall);
  const span=2*depth*Math.tan(cam.fov*Math.PI/360);
  const radius=span*unit*.5/innerHeight*(.08+.92*s(p,.518,gravity?.557:.582))*(1-.1*fall);
  const y=gravity?.207-.202*fall:.091-.086*fall*fall;
  const pos=new T.Vector3(0,y*span,-depth).applyMatrix4(cam.matrixWorld);
  const rise=radius*(1-spread);
  pos.lerp(new T.Vector3(0,floor+rise,z),arrival);
  group.position.copy(pos);group.quaternion.copy(cam.quaternion);
  const stretch=gravity?.16*Math.sin(elapsed*Math.PI): (falling?.065:.12)*Math.sin(fall*Math.PI);
  group.scale.set(radius*(1-.6*stretch+spread*1.7),radius*(1+stretch+spread*1.7),Math.max(.001,rise));
  const suspended=gravity?1-s(p,.571,.742):falling?1-s(p,.714,.78):0;
  u.motion.value=suspended;
  const phase=(t-.518)*32;
  function animate(now){
   if(!renderer.domElement.closest('.stage')||!renderer.domElement.getClientRects().length||renderer.getContext().isContextLost())return;
   if(now-previous>=32){
    previous=now;
    u.time.value=phase+suspended*(1.55*Math.sin(now*.0012)+.48*Math.sin(now*.00215));
    renderer.render(scene,cam);
   }
   frame=requestAnimationFrame(animate);
  }
  u.time.value=phase;
  u.alpha.value=s(p,.518,.562)*(1-s(p,.782,.811));
  u.flower.value.needsUpdate=true;
  u.petal.value=liquid?1:s(t,.619,.682);
  u.impact.value=spread;
  threads.forEach((strand,i)=>{
   const start=s(t,.645,.715),end=s(t,.607+i*.004,.685);
   strand.geometry.setDrawRange(Math.floor(120*start)*36,Math.max(0,Math.floor(120*end)-Math.floor(120*start))*36);
   strand.material.opacity=.87*(1-s(t,.67,.71));
  });
  if(suspended>0){
   previous=-Infinity;
   animate(performance.now());
   return;
  }
  renderer.autoClear=false;
  renderer.render(scene,cam);
  renderer.autoClear=true;
 }
 draw.stop=stop;
 return draw;
}
