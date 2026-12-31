// A single triangulated field, from loose velvet to a fluted vault.
export async function vault(root,hall,velvet){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
 if(!gl)return false
 const program=gl.createProgram()
 function shader(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,'#version 300 es\nprecision highp float;\nuniform float t,aspect;\n'+source)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 out vec3 world;
 out vec2 uv;
 out vec3 flower;
 void main(){
   vec2 base=vec2(gl_VertexID%241,gl_VertexID/241)/240.;
   uv=(base-.5)*1.32+.5;
   vec2 cover=min(vec2(aspect/1.5,1.5/aspect),vec2(1));
   vec2 p=(uv-vec2(.5,0))*cover+vec2(.5,0);
   vec2 d=(p-vec2(.5,.29))/vec2(.46,.274);
   float r=length(d)*(1.+.11*(1.-smoothstep(3.35,11.557,t))),a=atan(d.y,d.x);
   float open=smoothstep(5.3,11.557,t);
   float petal=.5+.5*cos(16.*a);
   float rim=1.-smoothstep(.78,1.,r);
   float bud=smoothstep(.04,.19,r);
   float flutes=(pow(petal,4.)*.042+.024*petal)*rim*bud;
   float crest=.048*exp(-r*r*64.)+.017*exp(-pow(abs(r-.16)*65.,2.));
   float weave=sin(uv.x*13.+uv.y*4.+t*.56)+.54*sin(23.*uv.x-7.*uv.y-t*.42);
   float settle=smoothstep(0.,1.65,t);
   float z=settle*.043*weave*(1.-open)+smoothstep(3.5,5.3,t)*(crest+flutes)-.29*open*rim*(1.-r*r);
   world=vec3((uv-.5)*vec2(aspect,-1.),z);
   flower=vec3(r,petal,p.y);
   // Keep the optical axis fixed. Relief affects light, never camera distance.
   gl_Position=vec4((uv*2.-1.)*vec2(1,-1),-z,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec3 world;
 in vec2 uv;
 in vec3 flower;
 uniform sampler2D fabric,room;
 out vec4 color;
 void main(){
   vec2 cover=min(vec2(aspect/1.5,1.5/aspect),vec2(1));
   vec2 q=(uv-vec2(.5,0))*cover+vec2(.5,0);
   vec3 carving=texture(room,q).rgb;
   float settle=smoothstep(0.,1.65,t);
   vec3 nap=texture(fabric,vec2(uv.x,mix(1.-(1.-uv.y)/2.75,.642+uv.y*.345,settle))).rgb;
   vec3 n=normalize(cross(dFdx(world),dFdy(world)));
   vec3 light=normalize(vec3(-.85+.19*t,.48,.62));
   float diffuse=max(dot(n,light),0.);
   float shine=pow(max(dot(n,normalize(light+vec3(0,0,1))),0.),18.);
   float r=flower.x;
   float mask=1.-smoothstep(.72,1.06,r);
   float edge=pow(flower.y,16.)*smoothstep(.06,.17,r)*mask;
   float relief=smoothstep(3.5,5.3,t);
   float gleam=smoothstep(1.1,2.9,t)*exp(-pow(abs(uv.x+.32*uv.y-.08-.21*t)*4.,2.));
   vec3 silk=nap*(1.+.64*gleam)*(.69+.56*diffuse)+vec3(.16,.035,.023)*shine;
   silk=mix(nap,silk,settle);
   float luma=dot(carving,vec3(.32,.55,.13));
   silk+=mask*relief*vec3(.65,.092,.045)*luma*(.5+diffuse);
   silk+=vec3(1.,.61,.23)*edge*(.08+.42*shine)*relief;
   float front=.8*min(r,1.5)+.55*q.y;
   float stone=smoothstep(5.3+1.65*max(0.,front-.16),11.557,t);
   vec3 pigment=mix(silk,carving,stone);
   // The lower arc of jaalis sits just above the arches in room texture space.
   vec4 veil=mix(vec4(.149,.016,.016,0.),vec4(.141,.016,.008,.79),min(1.,uv.y/.48));
   veil=mix(veil,vec4(.125,.051,.035,.90),max(0.,(uv.y-.48)/.52));
   pigment=mix(pigment,veil.rgb,veil.a*smoothstep(1.05,3.75,t));
   float dusk=t-8.54;
   if(dusk>0.){
     vec2 panes[5]=vec2[5](vec2(0.,.627),vec2(.124,.608),vec2(.247,.557),vec2(.358,.47),vec2(.431,.318));
     float glass=0.,air=0.,distanceToLight=2.;
     for(int i=0;i<5;i++){
       vec2 d=vec2(abs(q.x-.5),q.y)-panes[i];
       distanceToLight=min(distanceToLight,length(d*vec2(1.48,1.))+.024*float(i));
       float a=float(i)*.24;
       vec2 local=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
       float opening=length(local/vec2(.039,.037));
       float power=smoothstep(0.,1.28,dusk-.085*float(i));
       glass+=power*(1.-smoothstep(.59,1.18,opening))*smoothstep(.36,.86,luma);
       vec2 haze=d/vec2(.072,.111);
       air+=exp(-dot(haze,haze))*smoothstep(.24,1.86,dusk-.16*float(i));
     }
     float settleLight=1.-.85*smoothstep(1.94,4.25,dusk);
     float reach=dusk-distanceToLight*1.95;
     float flood=smoothstep(.38,1.51,reach)*(1.-smoothstep(1.97,3.85,dusk));
     float falloff=1.-smoothstep(.21,.76,distanceToLight);
     vec3 sunlight=mix(vec3(1.,.63,.22),vec3(1.,.953,.79),smoothstep(.1,1.,flood));
     pigment=mix(pigment,sunlight,flood*falloff*(.79+.18*luma));
     vec2 pos=gl_FragCoord.xy/32.+vec2(.04,-.095)*dusk;
     vec2 cell=floor(pos);
     vec2 seed=fract(sin(vec2(dot(cell,vec2(83.4,27.1)),dot(cell,vec2(16.2,63.7))))*1538.);
     float dust=exp(-1300.*dot(fract(pos)-seed,fract(pos)-seed))*smoothstep(.58,.91,seed.x);
     pigment+=vec3(1.,.71,.33)*settleLight*(1.12*glass+.29*air+.68*dust*air);
   }
   color=vec4(pigment,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const indices=[]
 for(let y=0;y<240;y++)for(let x=0;x<240;x++){
   const i=y*241+x
   indices.push(i,i+241,i+1,i+1,i+241,i+242)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 await Promise.all([velvet.decode(),hall.decode()])
 for(const [i,img] of [velvet,hall].entries()){
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.uniform1i(gl.getUniformLocation(program,i?'room':'fabric'),i)
 }
 gl.enable(gl.DEPTH_TEST)
 const time=gl.getUniformLocation(program,'t')
 let clock=0,last=0
 function size(){
   const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(1200000/(innerWidth*innerHeight)))
   canvas.width=innerWidth*ratio
   canvas.height=innerHeight*ratio
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.uniform1f(gl.getUniformLocation(program,'aspect'),innerWidth/innerHeight)
   draw()
 }
 function draw(){
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform1f(time,clock)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
 function frame(now){
   if(root.hidden||gl.isContextLost())return
   if(last)clock+=Math.max(0,now-last)/1000
   if(!root.classList.contains("signed") && !root.classList.contains("dissolving"))clock=Math.min(clock,8.54)
   if(clock>=8.54){
     const t=clock-8.54
     const fade=(a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
     root.style.setProperty('--litEdge',(-32+165*fade(1.04,2.08))+'%')
     root.style.setProperty('--gild',fade(2.56,3.54))
   }
   last=now
   draw()
   if(clock<12.8)requestAnimationFrame(frame)
 }
 size()
 canvas.className='vault'
 root.prepend(canvas)
 root.classList.add('spatial')
 canvas.addEventListener('webglcontextlost',()=>root.classList.remove('spatial'))
 addEventListener('resize',()=>{if(!root.hidden)size()})
 return ()=>{last=performance.now();requestAnimationFrame(frame)}
}
