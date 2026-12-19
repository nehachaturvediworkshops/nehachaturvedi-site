import * as T from './three.js';

// The two leaves use the same crop and perspective as the resting deck.
// Bend the boards across the grain and let the arch pull free from the top.
export function hingedDoor(renderer,court){
 const scene=new T.Scene(),cam=new T.Camera();
 const u={stone:{value:court},pose:{value:new T.Matrix4()},screenSize:{value:new T.Vector2()},
  centre:{value:new T.Vector2()},extent:{value:new T.Vector2()},phase:{value:0}};
 for(const side of [-1,1]){
  const board=new T.Mesh(new T.BoxGeometry(1,1,1,36,52,2),new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{...u,sideSign:{value:side}},
   vertexShader:`
    uniform float sideSign,phase;
    uniform mat4 pose;
    uniform vec2 screenSize,centre,extent;
    varying vec2 sampleAt;
    varying float face,wood,fold;
    void main(){
     float x=position.x+.5;
     float a=sideSign>0.?x:1.-x;
     float top=.34*(1.-sqrt(max(0.,1.-pow(a,1.55))));
     float v=mix(top,1.,position.y+.5);
     sampleAt=vec2(.387+sideSign*.065*a,.66-.3*v);
     float peel=smoothstep(.12,.245,phase-.062*v)*(1.-smoothstep(.313,.49,phase));
     float hinge=peel*(.42+.07*sideSign);
     float thickness=.052*extent.x;
     float d=1.-a;
     vec3 p=vec3(sideSign*.5*extent.x*(1.-d*cos(hinge)),(v-.5)*extent.y,
       extent.x*(.5*d*sin(hinge)+.055*sin(a*3.14159)*peel)+(position.z-.5)*thickness);
     p.y-=extent.y*.038*peel*d*(1.-v);
     vec4 q=pose*vec4(p,1.);
     vec2 pixel=centre+q.xy/q.w;
     gl_Position=vec4((pixel/screenSize*2.-1.)*vec2(1.,-1.)*q.w,-q.z/1400.,q.w);
     face=normal.z;
     wood=position.z;
     fold=sideSign*peel*(.55+.45*cos(a*3.14159));
    }`,
   fragmentShader:`
    varying vec2 sampleAt;
    varying float face,wood,fold;
    uniform float phase;
    uniform sampler2D stone;
    void main(){
     vec3 c=texture2D(stone,sampleAt).rgb;
     float sweep=exp(-pow(abs((sampleAt.y+sampleAt.x*.52)-(1.04-phase*1.13))*24.,2.));
     float brass=smoothstep(.075,.36,c.r)*smoothstep(.0,.19,c.r-c.b);
     c*=1.+fold*.42;
     c+=vec3(1.,.66,.22)*brass*sweep*.82;
     if(face<.9)c=mix(vec3(.038,.011,.003),vec3(.29,.105,.025),smoothstep(-.4,.54,wood))*(.76+.24*sin(wood*39.));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`
  }));
  board.frustumCulled=false;scene.add(board);
 }
 return (p,b,door)=>{
  if(p>.537)return;
  u.phase.value=p;
  u.pose.value.fromArray(new DOMMatrix(getComputedStyle(door).transform).toFloat32Array());
  u.centre.value.set(b.left+b.width*.387,b.top+b.height*.49);
  u.extent.value.set(b.width*.13,b.height*.30);
  u.screenSize.value.set(innerWidth,innerHeight);
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true;
 };
}
