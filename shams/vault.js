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
   float r=length(d),a=atan(d.y,d.x);
   float open=smoothstep(5.3,7.0,t);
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
   // Perspective dolly. At rest the projection matches the room photograph.
   float eye=1.25+.72*open;
   float w=eye-z;
   vec2 centre=vec2(.5,.29/cover.y);
   vec2 xy=(uv-centre)*(1.+.12*settle*(1.-open))*mix(eye,w,open)+centre*w;
   xy.y-=.105*settle*(1.-open)*w;
   gl_Position=vec4((xy*2.-w)*vec2(1,-1),-z,w);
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
   float gleam=exp(-pow(abs(uv.x+.32*uv.y-.08-.21*t)*4.,2.));
   vec3 silk=nap*(1.+.64*gleam)*(.69+.56*diffuse)+vec3(.16,.035,.023)*shine;
   silk=mix(nap,silk,settle);
   float luma=dot(carving,vec3(.32,.55,.13));
   silk+=mask*relief*vec3(.65,.092,.045)*luma*(.5+diffuse);
   silk+=vec3(1.,.61,.23)*edge*(.08+.42*shine)*relief;
   float front=.8*min(r,1.5)+.55*q.y;
   float stone=smoothstep(5.3+.26*max(0.,front-.16),7.0,t);
   vec3 pigment=mix(silk,carving,stone);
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
   if(last)clock+=(now-last)/1000
   last=now
   draw()
   if(clock<7)requestAnimationFrame(frame)
 }
 size()
 canvas.className='vault'
 root.prepend(canvas)
 root.classList.add('spatial')
 canvas.addEventListener('webglcontextlost',()=>root.classList.remove('spatial'))
 addEventListener('resize',()=>{if(!root.hidden)size()})
 return ()=>requestAnimationFrame(frame)
}
