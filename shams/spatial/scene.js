import * as T from './three.js';
export async function build(canvas,hybrid=false,stitched=false,soft=false,petals=false,drifting=false,inlay=false,river=false,vault=false,inlayCanvas=null,liquid=false,falling=false,hinged=false,gravity=false){
 const renderer=new T.WebGLRenderer({canvas,alpha:vault,antialias:true,preserveDrawingBuffer:true});
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
 const software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
 const limited=software&&!location.search.includes('capture');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.04,80);
 const loader=new T.TextureLoader();
 const [pile,field,court]=await Promise.all(['pile','lichen','courtyard'].map(n=>loader.loadAsync(new URL('../'+n+'.webp',import.meta.url).href)));
 pile.wrapS=pile.wrapT=field.wrapS=field.wrapT=T.RepeatWrapping;
 court.wrapS=court.wrapT=T.MirroredRepeatWrapping;court.colorSpace=T.SRGBColorSpace;
 const tau=2*Math.PI,s=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
 function mesh(geo,mat){const o=new T.Mesh(geo,mat);scene.add(o);return o}
 const fog=new T.FogExp2(0xe4d8aa,.16);scene.fog=fog;scene.background=fog.color;
 // Each ring has a different cross section. The open end widens into the court.
 function wall(a,d){
 const r=(2.45+.17*Math.sin(5*a+d*.93)+.13*Math.cos(9*a-d*.72)+.07*Math.sin(a*17+d*3)+.035*Math.sin(a*39-d*7))*(1+.35*s(17,21,d));
 return [r*Math.cos(a)+.24*Math.sin(d*.51),Math.max(-1.69-2*(1-s(14,20,d)),r*Math.sin(a)),-d]
 }
 function surface(m,n,fn){
 const g=new T.PlaneGeometry(1,1,m,n),pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn(uv.getX(i),uv.getY(i)));
 g.computeVertexNormals();return g;
 }
 const uniforms={pile:{value:pile},field:{value:field},clock:{value:0},fogK:{value:0},mist:{value:fog.color}};
 const tunnel=mesh(surface(limited?92:160,limited?112:238,(u,v)=>wall(tau*u,25*v-4)),new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,
 vertexShader:`varying vec2 st; varying vec3 pt,n;
 void main(){st=uv;pt=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D field,pile;uniform float clock,fogK;uniform vec3 mist;
 varying vec2 st;varying vec3 pt,n;
 void main(){
 vec2 uv=st*vec2(2.,3.8);vec3 f=texture2D(field,uv).rgb;
 float d=-pt.z;float t=d+clock*4.+(f.b-.5)*3.;
 float wet=smoothstep(2.,8.,t);float stone=smoothstep(15.,22.,t);
 vec3 green=vec3(.56,.87,.29)*f.r;
 vec3 rock=mix(vec3(.71,.63,.49),vec3(1.65,.67,.32),smoothstep(16.,22.,t))*f.g;
 vec3 c=mix(texture2D(pile,uv).rgb,mix(rock,green,smoothstep(.15,.54,f.b)*(1.-stone)),wet);
 vec3 eye=cameraPosition-pt;float dist=length(eye);
 float light=.68+.44*abs(dot(normalize(n),normalize(vec3(-.6,.9,.45))))+.21*sin(d*1.7+pt.y);
 c=pow(c*light,vec3(2.2));
 float cloud=texture2D(field,pt.xy*.13+vec2(clock*.8,d*.03)).r;
 float air=1.-exp(-pow(dist*fogK*(.79+.53*cloud),2.));
 gl_FragColor=vec4(mix(c,mist,air),1.);
 #include <colorspace_fragment>
 }`}));
 // Fold the paving at the foot of the concave facade.
 const hall=surface(80,100,(u,v)=>{
 const x=(u-.5)*40,z=-32+.035*x*x;
 return [x,Math.max(-1.65,(v*2-.95)*12-1.65+Math.max(0,v-.8)*75)-3*(1-s(.25,.31,v)),Math.min(-14,z+Math.max(0,.95-v*2)*43)]
 });
 const map=hall.attributes.uv;
 for(let i=0;i<map.count;i++)map.setXY(i,.5+(map.getX(i)-.5)*40/18,Math.max(-.25,Math.min(1.17,map.getY(i)*2-.6)));
 const facade=mesh(hall,new T.MeshBasicMaterial({map:court,side:T.DoubleSide}));
 // Project neighbouring paving across the flower until the drop meets it.
 const bloom={value:0},waveTime={value:0};
 if(stitched){
  facade.material.onBeforeCompile=shader=>{
   shader.uniforms.bloom=bloom;shader.uniforms.waveTime=waveTime;
   shader.fragmentShader='uniform float bloom,waveTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 offset=(vMapUv-vec2(.499,.224))/vec2(.125,.059);
    float radius=length(offset);
    vec4 carved=texture2D(map,vMapUv);
    ${inlay?`
      // Expand the real carving from the contact point, preserving the outer paving.
      float scale=.24+.76*smoothstep(-.12,1.34,bloom);
      if(radius<scale*1.22){
       vec2 source=vec2(.499,.224)+offset*vec2(.125,.059)/scale;
       carved=mix(carved,texture2D(map,source),1.-smoothstep(.94,1.22,radius/scale));
      }
    `:''}
    vec4 paving=texture2D(map,vMapUv+vec2(.254,0.));
    float hide=(1.-smoothstep(.99,1.23,radius))*smoothstep(bloom-.15,bloom+.1,radius);
    diffuseColor*=mix(carved,paving,hide);
    ${river?`
    // A travelling wave on the paving. Only the wake behind it reflects the doors.
    if(waveTime>.783 && waveTime<.946 && radius<2.55){
      float travel=(waveTime-.783)*23.;
      float front=radius-travel;
      float wake=(1.-smoothstep(-.1,.08,front))*(1.-smoothstep(1.64,2.55,radius));
      float rings=sin(18.*front)*exp(-abs(front)*1.9);
      float glint=pow(max(0.,cos(18.*front)),9.)*exp(-abs(front)*1.9);
      float clear=1.-smoothstep(.876,.946,waveTime);
      float reflection=smoothstep(.814,.858,waveTime)*clear*wake;
      if(reflection>0.){
       vec2 uv=vec2(.50,.50)+offset*vec2(.114,-.144);
       uv+=vec2(.011,.023)*sin(offset.y*26.+travel*5.)+.036*rings*offset;
       vec3 doors=texture2D(map,uv).rgb;
       diffuseColor.rgb=mix(diffuseColor.rgb,doors,reflection*(.59+.12*sin(42.*offset.y+travel)));
      }
      diffuseColor.rgb+=clear*wake*(.19*glint+.035*rings)*vec3(1.,.82,.52);
    }
    `:''}
   `);
  };
 }
 // Project the artwork back onto the curved wall and paving from the last
 // camera position. At the handoff its pixels coincide with the clickable court.
 const floor=-1.65, finish=-22, flowerZ=finish-9*.15/.276;
 function fitCourt(width,height){
  const ratio=width/height;
  const g=surface(128,160,(u,v)=>{
   const x=(u-.5)*2,y=(v-.5)*2;
   const back=9-.8*Math.min(1,x*x)*s(-.15,.24,y);
   const depth=y<-.15?Math.max(2.7,9*.15/-y):back;
   const extra=Math.max(0,-y-.5);
   return [x*ratio*depth*1.65/1.35+Math.sign(x)*Math.max(0,Math.abs(x)-.5)*24,
     extra?floor-2.25*s(.133,.29,extra):y*depth*1.65/1.35,finish-depth+extra*24];
  });
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2-.5,uv.getY(i)<.25?.15*Math.abs(((.25-uv.getY(i))*32+1)%2-1):uv.getY(i)*2-.5);
  facade.geometry.dispose();facade.geometry=g;
 }
 const dew=inlayCanvas?(await import('./dew.js')).makeDew(renderer,cam,inlayCanvas,liquid,falling,gravity):null;
 let fitted='';
 function journey(p,w,h,focus,verse,letterTime){
  if(fitted!==w+','+h){fitCourt(w,h);fitted=w+','+h}
  waveTime.value=p;
  bloom.value=river?-.12+1.57*s(.78,.814,p):inlay?-.12+1.57*s(.777,.827,p):-.12+1.57*s(petals?.752:soft?.781:.779,petals?.793:soft?.811:.836,p);
  const lift=s(inlay?.869:stitched?.847:.817,.987,p),down=falling?s(.578,.743,p):s(.566,.729,p),land=s(.713,.79,p);
  const arrive=s(.517,falling?.677:inlay?.779:.791,p),travel=-2.5+18*s(.04,.633,p)-3.3*(1-s(.46,1,aspect))*s(.18,.365,p)*(1-s(.44,.64,p));
  const depth=travel+(-flowerZ-.05-travel)*arrive;
  const fov=2*Math.atan(innerHeight/h*1.65/2.7);
  const tunnelFov=aspect<1?1.56:1.1;
  const fallFov=aspect<1?1.22:1.04;
  const angle=T.MathUtils.lerp(T.MathUtils.lerp(tunnelFov,fallFov,down),fov,lift);
  cam.fov=angle*180/Math.PI;cam.updateProjectionMatrix();
  cam.position.set(.19*Math.sin(depth*.51)*(1-arrive),2.55*s(falling?.584:.66,falling?.685:.78,p)*(1-lift),T.MathUtils.lerp(-depth,finish,lift));
  cam.rotation.set(-1.559*down*(1-lift),0,0);
  cam.updateMatrixWorld();
  fog.density=.093+.12*s(.155,.26,p)*(1-s(.265,.39,p))+.112*s(.44,.575,p);
  fog.density*=1-s(.637,.779,p);
  // Finish travel in the mist. The remaining movement is the downward tilt.
  if(falling)fog.density+=.33*s(.54,.618,p)*(1-s(.626,.772,p));
  fog.color.set(0x365039).lerp(new T.Color(drifting?0x9eaa91:0xe2debc),s(.065,.235,p)).lerp(new T.Color(0xb88558),s(.49,.704,p));
  uniforms.fogK.value=fog.density;uniforms.clock.value=p;
  screen.visible=cloth.visible=loom.visible=lens.visible=logo.visible=beads.visible=false;
  tunnel.visible=p<.767;
  poems.forEach(o=>{o.visible=verse&&p>.263&&p<.502;o.material.opacity=(focus?1:aspect<.8?.96:.65)*s(.263,.353,p)*(1-s(.434,.502,p));o.material.fog=false});
  renderer.render(scene,cam);
  dew?.(p,letterTime,floor,flowerZ);
  if(p<.72)return null;
  // Track three points on the inlay as the camera tilts up.
  const project=(x,z)=>new T.Vector3(x,floor,z).project(cam);
  const c=project(0,flowerZ),right=project(.732*w/h,flowerZ),top=project(0,flowerZ-.87);
  return {y:(1-c.y)*.5*innerHeight,width:(right.x-c.x)*innerWidth,height:Math.abs(top.y-c.y)*innerHeight};
 }

 const ink=(w,h,lines,font)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 g.fillStyle='#ffe8af';g.textAlign='center';g.font=font;
 lines.forEach((l,i)=>g.fillText(l,w*.5,h*(i+.67)/lines.length,w*.96));return new T.CanvasTexture(c)
 };
 const verses=[['Two roads diverged','in a yellow wood,','And sorry I could','not travel both'],['And be one traveler,','long I stood','And looked down one','as far as I could']];
 const poems=verses.map((lines,i)=>mesh(surface(64,24,(u,v)=>{
 const a=(i?0:Math.PI)+(i?1:-1)*(v-.5)*.76;
 const p=wall(a,(hybrid?12:9)+(i?1-u:u)*5.2);return [p[0]*.96,p[1]*.96,p[2]]
 }),new T.MeshBasicMaterial({map:ink(1024,512,lines,'italic 86px Georgia'),side:T.DoubleSide,transparent:true,depthWrite:false})));
 const screen=mesh(new T.PlaneGeometry(14,8),new T.MeshBasicMaterial({map:pile,transparent:true,depthWrite:false,color:0x42684c,fog:false}));screen.material.depthTest=false;screen.position.z=-1.25;screen.renderOrder=-2;
 const cloth=mesh(new T.PlaneGeometry(3.8,1.8),new T.MeshBasicMaterial({map:ink(1024,512,['So fine, so finely woven,','this cloth.','— Kabir'],'italic 72px Georgia'),transparent:true,depthWrite:false}));
 cloth.position.z=-.82;
 const yarn=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(72*32*6),3);
 yarn.setAttribute('position',points);
 const loom=new T.LineSegments(yarn,new T.LineBasicMaterial({color:0xffd780,transparent:true}));
 loom.material.depthTest=false;loom.renderOrder=-1;scene.add(loom);loom.frustumCulled=false;
 const beadMat=new T.MeshPhongMaterial({color:0xa9cfc2,transparent:true,shininess:95,specular:0xffffff});
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,10,8),beadMat,240),dummy=new T.Object3D();scene.add(beads);beads.frustumCulled=false;
 const light=new T.PointLight(0xfff4d4,17);scene.add(light);scene.add(new T.AmbientLight(0xffdfb9,.45));
 const lens=mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({transparent:true,uniforms:{image:{value:court},strength:{value:0}},vertexShader:`varying vec3 norm;void main(){norm=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D image;uniform float strength;varying vec3 norm;void main(){
 vec3 n=normalize(norm);float edge=pow(1.-max(n.z,0.),2.);
 vec3 col=texture2D(image,vec2(.394,.51)+n.xy*vec2(.085,-.1)).rgb;
 col+=edge*vec3(.9,.7,.45)+pow(max(dot(n,normalize(vec3(-.4,.6,.65))),0.),95.);
 gl_FragColor=vec4(col,strength*(.48+.5*edge));
 #include <colorspace_fragment>
 }`}));
 const script=ink(1024,300,[],'italic 152px Georgia'),pen=script.image.getContext('2d');
 pen.shadowColor='#301808';pen.shadowBlur=16;pen.fillText('studio',207,199);pen.fillText('S',816,199);
 const logo=mesh(new T.PlaneGeometry(2.45,.74),new T.MeshBasicMaterial({map:script,transparent:true,depthWrite:false,fog:false}));
 let aspect;
 function render(t,...args){
 if(aspect!==innerWidth/innerHeight){aspect=innerWidth/innerHeight;const width=Math.min(innerWidth*devicePixelRatio,limited?620:1440,(limited?640:1100)*aspect);renderer.setSize(width,width/aspect,false);cam.aspect=aspect;cam.fov=aspect<1?Math.min(95,63+52*(1-aspect)):63;cam.updateProjectionMatrix()}
 if(hybrid)return journey(t,...args);
 const move=s(.105,1,t),depth=-2.5+26.5*move;
 cam.position.set(.24*Math.sin(depth*.51)*(1-s(.7,.95,t)),.12*Math.sin(t*tau),-depth);
 cam.lookAt(cam.position.x*.46,.06+.66*s(.75,1,t),-depth-5);
 cam.updateMatrixWorld();
 fog.density=.095+.122*s(.15,.26,t)*(1-s(.27,.415,t))-.093*s(.55,.88,t);
 uniforms.fogK.value=fog.density;uniforms.clock.value=t;
 fog.color.set(0x365039).lerp(new T.Color(0xe2debc),s(.08,.26,t)).lerp(new T.Color(0xffbf76),s(.53,.8,t));
 screen.material.opacity=.92*(1-s(.07,.21,t));screen.visible=t<.21;cloth.scale.setScalar(Math.min(1,aspect*1.68));cloth.material.opacity=1-s(.04,.16,t);
 loom.visible=t<.32;loom.material.opacity=.51*(1-s(.15,.31,t));
 if(loom.visible)for(let i=0;i<72;i++)for(let j=0;j<64;j++){
 const k=(j>>1)+(j%2),x=i<48?(i/47-.5)*11:(k/32-.5)*11,y=i<48?(k/32-.5)*5:(i/23-2.58)*5;
 const a=Math.atan2(y,x),q=s(.04+.046*Math.sin(i*5)**2,.28,t),d=2+5*Math.sin(i*13)**2+(j>>1)*.1;
 const end=wall(a,d);
 points.setXYZ(i*64+j,x*(1-q)+end[0]*q,y*(1-q)+end[1]*q+.17*Math.sin(q*Math.PI)*Math.sin(i+j*.4),-1.1+(1.1-d)*q);
 }
 points.needsUpdate=true;
 poems.forEach(o=>o.material.opacity=.82*s(.245,.35,t)*(1-s(.45,.55,t)));
 light.position.set(-1,1.8,1-depth);
 beadMat.opacity=.8*s(.41,.55,t)*(1-s(.59,.65,t));
 const gather=s(.49,.635,t),scale=Math.min(aspect*1.6,1);
 for(let i=0;i<240;i++){
 const a=i*2.4,r=(.5+1.9*Math.sin(53*i)**2)*(1-gather)+.23*scale;
 dummy.position.set(cam.position.x+r*Math.cos(a),r*Math.sin(a),-depth-2.5-(1-gather)*6*Math.sin(23*i)**2);
 dummy.scale.setScalar(.008+.027*Math.cos(i*31)**6);dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix)
 }
 beads.instanceMatrix.needsUpdate=true;beads.visible=t>.41&&t<.65;
 const size=scale*.27*s(.545,.635,t)*(1-s(.735,.815,t));
 lens.visible=size>.001;lens.position.set(cam.position.x*.73,.05,-depth-2.5);lens.scale.setScalar(size);lens.material.uniforms.strength.value=s(.54,.62,t);
 logo.position.copy(lens.position);logo.position.x-=.17*scale;logo.scale.setScalar(scale);logo.material.opacity=s(.595,.665,t)*(1-s(.685,.75,t));
 renderer.render(scene,cam)
 }
 if(vault){
  const {prepareVault}=await import('./vault.js');
  render.vault=prepareVault(renderer,court,loader,hinged,gravity);
  if(hinged)render.door=(await import("./door.js")).hingedDoor(renderer,court);
 }
 if(dew)render.stopWater=dew.stop;
 return render
}
