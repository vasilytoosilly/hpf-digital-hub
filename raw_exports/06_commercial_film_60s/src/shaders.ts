export const vertex = `
  varying vec2 st;
  varying vec3 world;
  void main(){
    st=uv;
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`

const noise = `
  float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  float gauss(float v){return exp(-v*v);}`

export const display = `
  varying vec2 st;
  uniform sampler2D silk, footage;
  uniform float t, units, useClip, clipAspect, lit, split, macro, scan;
  uniform vec2 tile;
  ${noise}
  void main(){
    vec2 local=vec2(st.x,(st.y+tile.y)*.5);
    vec2 p=vec2((local.x-.5+tile.x)/units+.5,local.y);
    float aspect=units/3.;
    vec2 g=(p-.5)*vec2(min(1.,aspect*.95+.2),min(1.,1.6/aspect));
    float a=t*.75;
    vec2 q=g*.84 + vec2(.5+.085*sin(a+3.*g.y),.5+.06*cos(4.*g.x-a));
    q+=.024*sin(q.yx*10.+a)+.014*cos(q.xy*17.-a);
    vec3 c=texture2D(silk,q).rgb*1.48;
    c+=vec3(.34,.025,.008)*pow(max(c.r,.0),.5)*gauss((q.y-q.x+.2*sin(t)) *8.);
    if(useClip>.5){
      q=(p-.5)*min(vec2(1.),vec2(aspect/clipAspect,clipAspect/aspect))+.5;
      c=texture2D(footage,q).rgb*1.12;
    }
    float band=abs(local.y-.5);
    float ignite=t<23.?clamp((t-20.05)*.53,-1.,1.):1.;
    c+=vec3(1.9,1.2,.96)*gauss((band-ignite)*24.);
    c*=smoothstep(band-.08,band+.04,ignite);
    float s=local.x-scan;
    c+=vec3(1.,.8,.7)*(.95*gauss(s*230.)+.08*gauss(s*18.));
    vec2 cells=local*vec2(512.,1536.);
    vec2 f=fract(cells)-.5;
    float dots=1.-smoothstep(.28,.48,length(f));
    float res=1.-smoothstep(.24,.92,length(fwidth(cells)));
    vec3 off=vec3(.003,.004,.006)+.018*gauss((local.y-local.x*.18-.5-.3*sin(t)) *5.);
    vec3 led=mix(off,c,lit);
    led*=mix(1.,.32+dots,res);
    if(macro>.0){
      vec3 diodes=vec3(gauss(length(f-vec2(-.18,.13))*9.),gauss(length(f-vec2(.18,.13))*9.),gauss(length(f-vec2(.0,-.17))*9.));
      vec3 rgb=vec3(1.9,.54,.42)*(.28+.72*gauss((local.x+local.y-1.06-.045*sin(t*1.6))*46.));
      led=mix(led,.025+diodes*rgb*3.+vec3(.13,.008,.006)*dots,macro);
      float shock=length((local-vec2(.5,.57))*vec2(1.,3.))-(t-28.4)*.055;
      led+=vec3(1.,.8,.7)*gauss(shock*580.)*.9*gauss((t-28.7)*1.25);
    }
    gl_FragColor=vec4(led,1.);
  }`

export const floorFragment = `
  varying vec3 world;
  uniform sampler2D reflected;
  uniform vec2 resolution;
  uniform float center, extent, t, lit;
  ${noise}
  void main(){
    vec2 p=world.xz-vec2(center,-.12);
    float d=length(vec2(max(abs(p.x)-extent,.0),p.y));
    vec2 uv=gl_FragCoord.xy/resolution;
    float r=grain(floor(world.xz*vec2(190.,930.)));
    float rough=clamp(.95*d,.0,1.);
    uv+=vec2(grain(gl_FragCoord.xy)-.5,r-.5)*(.003+.026*rough);
    vec3 reflection=textureLod(reflected,uv,rough*4.5).rgb;
    float pool=gauss(d*.55);
    vec3 c=vec3(.002,.002,.0027)+vec3(.022,.025,.032)*pool;
    c+=lit*vec3(.09,.002,.004)*gauss(d*1.4);
    c+=reflection*(.38-.16*rough)*pool;
    c*=.15+.85*smoothstep(.13,.45,d);
    c*=.86+.28*r;
    gl_FragColor=vec4(c,1.);
  }`

export const background = `
  varying vec2 st;
  uniform float t,light;
  ${noise}
  void main(){
    vec2 p=st-vec2(.5,.47);
    float glow=gauss(length(p*vec2(2.5,2.2)));
    float ribbon=gauss((p.x+.23*sin(.59*t)-.2*p.y)*6.);
    vec3 c=vec3(.00045,.00055,.0009)+light*(.84+.16*ribbon)*glow*vec3(.041,.046,.056);
    c+=vec3(.018,.0002,.0005)*gauss((p.y+.18)*5.)*glow;
    gl_FragColor=vec4(c,1.);
  }`

// Wide and narrow mip levels let hot pixels bloom without evaluating a full-resolution blur chain.
export const finish = `
  varying vec2 st;
  uniform sampler2D image;
  uniform float t,flash;
  ${noise}
  void main(){
    vec3 c=texture2D(image,st).rgb;
    vec3 light=textureLod(image,st,4.).rgb+textureLod(image,st,6.).rgb;
    c+=max(light-.15,vec3(0.))*.074;
    c+=flash*vec3(.7,.63,.59)*gauss(length((st-.5)*vec2(3.,1.)));
    c*=1.-.78*dot(st-.5,st-.5);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(grain(gl_FragCoord.xy)-.5)*.012;
  }`

export const flatVertex=`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`

export const bead = `
 varying vec2 st;
 uniform sampler2D panel;
 uniform vec2 resolution;
 void main(){
   vec2 p=st*2.-1.;
   float r=length(p);
   if(r>1.)discard;
   vec3 n=vec3(p,sqrt(1.-r*r));
   vec2 uv=gl_FragCoord.xy/resolution;
   vec3 c=texture2D(panel,uv-n.xy*(.025+.035*n.z)).rgb;
   c=mix(c,vec3(.018,.021,.032),.25+.5*r);
   c+=vec3(.85,.91,1.)*(pow(max(dot(n,normalize(vec3(-.48,.68,.63))),0.),44.)*3.+.28*pow(r,8.));
   c+=vec3(1.,.65,.53)*pow(max(dot(n,normalize(vec3(.45,-.81,.3))),0.),19.);
   c+=vec3(.8,.88,1.)*.5*smoothstep(.65,.92,r)*max(.0,p.y);
   gl_FragColor=vec4(c,1.-smoothstep(.945,1.,r));
 }`
