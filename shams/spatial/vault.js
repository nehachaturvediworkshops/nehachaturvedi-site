import * as T from './three.js';

// Build a shallow circular vault, using the same centre and rim as hall.webp.
// At the two endpoints the projected surface matches the corresponding artwork.
export function prepareVault(renderer,stone,loader,hinged=false,gravity=false){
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
  reveal:{value:1},flight:{value:0},bowl:{value:0},recess:{value:0},radii:{value:new T.Vector2()},phase:{value:0},curve:{value:0}};
 const dome=new T.Mesh(shape,new T.ShaderMaterial({
  uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 disc;
   uniform vec2 centre,radii;
   uniform float curve,bowl,recess;
   void main(){
    disc=position.xy;
    vec3 relief=vec3(disc,position.z*curve);
    vec2 screen=centre+radii*(relief.xy+vec2(0.,.23*relief.z))/(1.+.16*relief.z);
    // Recess the hub while the rim sweeps out towards the viewer.
    screen+=radii*vec2((.11-.07*recess)*disc.x*disc.y,(.33-.21*recess)*disc.x*disc.x-.37*position.z)*bowl;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(screen,-relief.z,1.);
   }`,
  fragmentShader:`
   uniform sampler2D stone,ceiling;
   uniform float phase,curve,bowl,recess,flight,reveal;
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
    float band=sin(r*5.+phase*4.);
    colour*=1.+bowl*(vec3(-.045,.035,.12)*band+.21*(r-.55));
    colour+=bowl*.016*vec3(.28,.75,1.)*(.5+.5*cos(a*12.+r*4.));
    // Light falls across the inner wall while the centre stays in shade.
    colour*=1.+recess*bowl*(.48*smoothstep(.46,.86,r)-.34-.29*disc.y);
    float edge=1.-smoothstep(.71+.13*phase,1.,r);
    edge=mix(edge,1.-smoothstep(.90,.99,r),flight);
    colour=mix(colour,vec3(dot(colour,vec3(.299,.587,.114))),.54*flight*(1.-phase));
    colour*=1.+flight*.15;
    colour+=vec3(.48,.29,.08)*exp(-abs(r-.875)*90.)*flight;
    gl_FragColor=vec4(colour,edge*reveal);
    #include <colorspace_fragment>
   }`
 }));
 dome.frustumCulled=false;
 scene.add(dome);
 const smooth=(p,a,b)=>T.MathUtils.smoothstep(p,a,b);
 // A second, opt-in choreography. The central paving is pulled upwards
 // while the joints in the side walls sag into the vacated space.
 const flow={under:{value:gravity?1:0},stretch:{value:hinged?1:0},peel:{value:0},stone:{value:stone},tint:{value:0},progress:{value:0},crop:{value:new T.Vector4()}};
 const surround=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:flow,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,.5,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform vec4 crop;
   uniform sampler2D stone;
   uniform float progress,tint,peel,stretch,under;
   void main(){
    vec2 p=st*crop.xy+crop.zw;
    float t=progress,x=p.x-.5;
    float lift=smoothstep(.09,.50,t);
    float sag=smoothstep(.065,.59,t);
    float centre=exp(-x*x*29.);
    float billow=sin(28.*x+2.*p.y+4.*t)+.32*sin(55.*x-4.*p.y);
    float seam=smoothstep(.04,.52,p.y);
    vec2 q=p;
    q.y+=sag*(.22+.075*billow)*seam;
    q.y-=lift*centre*(.33+.08*seam);
    q.x+=sag*.036*sin(8.*p.y+billow);
    // Hold the opening in the deforming wall until the lintel releases.
    float frame=1.-smoothstep(.068,.17,abs(p.x-.387));
    frame*=smoothstep(.22,.36,p.y)*(1.-smoothstep(.66,.84,p.y));
    q=mix(q,p,peel*frame*(1.-smoothstep(.24,.37,t)));
    float tug=stretch*frame*smoothstep(.095,.25,t)*(1.-smoothstep(.255,.4,t));
    q-=tug*(p-vec2(.387,.36))*vec2(.15,.115);
    if(under>.5){
     // Advect the wood with its surrounding courses. Warp the whole surface
     // continuously so no rigid copy remains in the original doorway.
     float sink=smoothstep(.085,.485,t);
     float pull=smoothstep(.17,.475,t);
     vec2 melt=p;
     melt.x-=pull*.113;
     float dx=melt.x-.387;
     float channel=exp(-dx*dx*44.);
     melt.y+=sink*(.274+.035*sin(25.*dx+4.*p.y))*channel;
     melt.x+=.018*sink*sin(12.*p.y+3.*sink)*channel;
     melt.y+=.085*sink*(melt.y-.51)*channel;
     float join=1.-smoothstep(.087,.23,abs(dx));
     q=mix(q,melt,join);
    }
    vec3 c=texture2D(stone,q).rgb;
    // Shade the opening as the green leaves come away from the jamb.
    float arch=1.-smoothstep(.054,.069,abs(q.x-.387));
    arch*=smoothstep(.341,.365,q.y)*(1.-smoothstep(.63,.67,q.y+abs(q.x-.387)*1.25));
    c*=1.-(1.-under)*.92*arch*mix(smoothstep(.035,.16,t),smoothstep(.156,.26,t+.05*(p.y-.5)),peel);
    c*=1.+sag*(.37*billow+.22*cos(x*53.));
    c+=tint*.018*vec3(.16,.65,1.)*sag*(1.+sin(billow+q.y*8.));
    float vanish=smoothstep(.27,.64,t+.044*billow+.08*centre);
    if(under>.5){
      float hidden=smoothstep(.40,.53,t);
      vanish=mix(vanish,hidden,arch);
    }
    gl_FragColor=vec4(c,1.-vanish);
    #include <colorspace_fragment>
   }`
 }));
 surround.renderOrder=-1;surround.frustumCulled=false;scene.add(surround);
 return function project(p,b,fold=false,quiet=false,bloom=null,transfer=false,living=false,liquid=false,dream=null){
  const w=innerWidth,h=innerHeight;
  const W=w<=h?Math.max(w,h*.52*1.5):w,H=h*(w<=h?.52:.68);
  u.reveal.value=dream==="orbit"?smooth(p,.16,.225):1;
  const open=smooth(p,.035,.445),rise=smooth(p,.245,.71);
  const arch=Math.sin(Math.PI*rise);
  const x=b.left+.499*b.width,y=b.top+.776*b.height;
  const cx=T.MathUtils.lerp(x,w*.5,rise),cy=T.MathUtils.lerp(y,H*.296,rise);
  const mid=Math.max(w*.76,h*.79);
  const rad=(start,finish)=>T.MathUtils.lerp(T.MathUtils.lerp(start,mid,open),finish,smooth(p,.45,.71));
  u.centre.value.set(cx*2/w-1,1-cy*2/h);
  u.radii.value.set(2*rad(.125*b.width,.392*W)/w,2*rad(.053*b.height,.265*H)/h);
  u.phase.value=smooth(p,.085,.612);u.curve.value=arch;
  u.bowl.value=quiet?Math.sin(Math.PI*smooth(p,.075,.615)):0;
  u.recess.value=bloom===null?0:1;
  flow.tint.value=quiet?1:0;
  surround.visible=fold;
  if(fold){
   flow.under.value=gravity&&dream!=='orbit'?1:0;
   flow.peel.value=liquid?1:0;
   flow.progress.value=liquid?p+.048*Math.sin(Math.PI*smooth(p,0,.46)):p;
   flow.crop.value.set(w/b.width,h/b.height,-b.left/b.width,1-(b.top+h)/b.height);
   const waiting=bloom!==null;
   const lift=smooth(p,.09,.5),roll=waiting?smooth(bloom,0,.75):smooth(p,.425,.745);
   if(waiting)u.bowl.value=smooth(p,.055,.45)*(1-roll);
   const width=transfer?Math.min(w*.49,h*.45):waiting?Math.min(w*.475,h*.385):Math.min(w*.36,h*.42);
   const reach=Math.sin(Math.PI*roll);
   if(transfer){
    // Hold the coloured rosette just behind the deck before it tips overhead.
    u.bowl.value=Math.sin(Math.PI*smooth(p,.075,.615))*(1-roll)+.28*smooth(p,.42,.64)*(1-roll);
   }
   const Y=T.MathUtils.lerp(T.MathUtils.lerp(y,h*(transfer?.425+.065*(1-smooth(w/h,.42,.88)):waiting?.354:.475),lift),H*.296,roll);
   const rx=T.MathUtils.lerp(T.MathUtils.lerp(.125*b.width,width,lift),.392*W,roll);
   const ry=T.MathUtils.lerp(T.MathUtils.lerp(.053*b.height,width*.82,lift),.265*H,roll);
   u.centre.value.set(0,1-2*Y/h);
   u.radii.value.set(2*rx/w*(1+.23*reach),2*ry/h*(1+.14*reach));
   if(gravity&&!dream){
    // The lower petals cover the whole resting deck before the room opens.
    const cover=smooth(p,.14,.43)*(1-smooth(p,.49,.679));
    u.centre.value.y-=.105*cover;
    u.radii.value.x*=1+.32*cover;
    // Allow the rim to pass beyond the sides of a narrow screen.
    u.radii.value.x=Math.max(u.radii.value.x,1.08*h/w*cover);
    u.radii.value.y=T.MathUtils.lerp(u.radii.value.y,1.24,cover);
   }
   u.phase.value=gravity?smooth(p,.536,.72):liquid?smooth(p,.495,.685):living?smooth(p,.414,.665):transfer?smooth(p,.371,.562):waiting?smooth(bloom,.04,.695):smooth(p,.226,.668);
   u.curve.value=.56*reach+.64*u.bowl.value;
   if(dream){
    const lerp=T.MathUtils.lerp;
    const t=smooth(p,.042,.738),arc=Math.sin(Math.PI*t);
    const roofX=.392*W,roofY=.265*H;
    const startX=.125*b.width,startY=.053*b.height;
    if(dream==='orbit'){
     const free=smooth(p,.211,.355),settle=smooth(p,.405,.755);
     const theta=Math.PI*smooth(p,.22,.61);
     const radius=Math.min(w*.171,h*.155);
     const yFly=h*(.47+.185*Math.sin(theta));
     u.centre.value.set(.36*Math.cos(theta)*free*(1-settle),
       1-2*lerp(lerp(y,yFly,free),H*.296,settle)/h);
     u.radii.value.set(2*lerp(lerp(startX,radius,free),roofX,settle)/w,
       2*lerp(lerp(startY,radius*(.86+.12*Math.cos(theta)),free),roofY,settle)/h);
     u.flight.value=free*(1-settle);
     u.bowl.value=.58*Math.sin(Math.PI*settle);
     u.curve.value=.44*Math.sin(Math.PI*settle);
     u.phase.value=smooth(p,.51,.743);
    }else{
     // One lift from paving to vault. No intermediate stop facing the viewer.
     u.centre.value.set(0,1-2*lerp(y,H*.296,t)/h);
     u.radii.value.set(2*lerp(startX,roofX,t)/w,
      2*(lerp(startY,roofY,t)+.114*h*arc)/h);
     u.bowl.value=.74*arc;
     u.curve.value=.94*arc;
     u.recess.value=1;
     u.phase.value=smooth(p,.318,.731);
    }
   }
  }
  renderer.render(scene,cam);
 };
}
