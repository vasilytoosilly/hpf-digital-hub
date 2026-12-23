export const vertex = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;

// Both halves and all six units sample the same moving surface in screen space.
export const led = `
uniform float time, halfIndex, unit, wall, custom, mediaAspect;
uniform sampler2D source;
varying vec2 vUv;

float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*.1031);
  p3 += dot(p3,p3.yzx + 33.33);
  return fract((p3.x+p3.y)*p3.z);
}

vec3 footage(vec2 p, float aspect){
  vec2 fit = min(vec2(1.),vec2(aspect/mediaAspect, mediaAspect/aspect));
  if(custom > .5) return texture2D(source,(p-.5)*fit+.5).rgb;
  vec2 q = p*.86+.07;
  q.x += .045*sin(q.y*6.+time*1.3) + .021*cos(q.y*13.-time);
  q.y += .058*sin(q.x*5.-time*1.5)+.014*sin(q.y*9.+time*2.);
  vec3 c = texture2D(source,q).rgb;
  float crest = sin(8.*(q.y-q.x*.45)+time*2.8);
  return c*(1.1+.24*crest) + vec3(.17,.055,.044)*pow(max(crest,0.),12.)*c.r;
}

// A field of spherical caps. xy = surface normal, z = optical thickness.
vec3 drops(vec2 p, float age, float size){
  vec2 q = p*size;
  q.y += age*(.31+size*.017);
  vec2 cell = floor(q);
  float n = hash(cell);
  vec2 d = fract(q)-.5+.47*(vec2(n,hash(cell+35.))-.5);
  float r = (.08+.19*n*n)*smoothstep(0.,.38,age-n*.86);
  vec2 xy = d/max(.001,r);
  float l = dot(xy,xy);
  return vec3(xy,sqrt(max(0.,1.-l)))*(1.-smoothstep(.89,1.,l));
}

vec3 resin(vec2 uv){
  float age = time-10.;
  vec2 p = (uv-vec2(.5,.67))*vec2(10.,30.);
  vec2 delta = p-vec2(.06,-.08);
  float radius = length(delta);
  float front = radius - (age-2.6)*.68;
  float wave = sin(front*62.)*exp(-abs(front)*11.)*smoothstep(2.6,2.77,age)*(1.-smoothstep(3.,4.55,age));
  vec3 lens = drops(p,age-.18,3.8) + .75*drops(p,age-.34,11.);
  float splashTime=age-.44;
  vec2 splash=p-vec2(-.08,.04)+vec2(0.,.39*splashTime*splashTime);
  float ray=atan(splash.y,splash.x)*4.45;
  float n=hash(vec2(floor(ray),1.));
  vec2 spray=vec2(length(splash)-splashTime*(.2+n*.48), (fract(ray)-.5)*length(splash)*.25);
  vec2 bead=spray/(.002+.015*n);
  float beadSize=dot(bead,bead);
  lens+=vec3(bead,sqrt(max(0.,1.-beadSize)))*(1.-smoothstep(.78,1.,beadSize))*smoothstep(.04,.17,splashTime)*(1.-smoothstep(.63,1.18,splashTime));
  vec2 normal = lens.xy - .31*wave*normalize(delta+vec2(.0001));
  vec2 panel = p + .041*normal;
  vec2 cell = panel*31.;
  vec2 local = fract(cell)-.5;
  float l = length(local);
  vec3 bulb = vec3(length(local+vec2(.22,0.)),l,length(local-vec2(.22,0.)));
  vec3 subpixel = 1.-smoothstep(vec3(.064),vec3(.15),bulb);
  float grid = 1.-smoothstep(.33,.47,l);
  float signal = .5+.5*cos(floor(cell.y)*.14-floor(cell.x)*.082+age*1.9);
  vec3 light = mix(vec3(.23,.015,.04),vec3(1.,.05,.1),signal);
  light += vec3(.9)*pow(signal,16.);
  // Reframe uploaded media for the extreme close-up beneath the resin.
  if(custom>.5) light = footage(panel*.48+.5,1.)*1.7;
  vec3 color = vec3(.024,.025,.039)+light*(grid*.39+.08+subpixel*1.35);
  float sweep = panel.y-.55*panel.x+.66-.24*age;
  color += vec3(.32,.32,.37)*exp(-abs(sweep)*13.);
  float shine = max(0.,dot(normalize(lens+vec3(0.,0.,.0001)),normalize(vec3(-.5,.69,.48))));
  color *= 1.-.48*length(lens.xy);
  color += vec3(.92,.96,1.)*(pow(shine,16.)+pow(shine,72.)+.23*pow(min(1.,length(lens.xy)),7.)+.35*abs(wave));
  color += vec3(.45,.48,.55)*exp(-abs(front)*72.)*smoothstep(2.57,2.7,age)*(1.-smoothstep(3.,4.,age));
  return color;
}

void main(){
  vec2 uv = vec2(vUv.x,(vUv.y+halfIndex)*.5);
  if(time>=10. && time<15.){
    gl_FragColor = vec4(resin(uv),1.);
    return;
  }
  vec3 c = footage(uv,1./3.);
  float pitch = 1.25;
  if(time<5.){
    // Magnified ignition wave traverses the pixels along the top rail.
    vec2 closeUp = vec2(uv.x*.98,1.-(1.-uv.y)*2.);
    if(custom<.5)c = footage(closeUp,.66);
    float wave = uv.y-.49-.29*(time-.54) + .054*sin(uv.x*7.+time);
    c = mix(vec3(.018,.016,.023),c,1.-smoothstep(-.06,.04,wave));
    c += exp(-abs(wave)*31.)*vec3(1.4,.48,.45);
  }
  if(time>20.){
    vec2 panorama = vec2((unit+uv.x)/6.,uv.y);
    c = mix(c,footage(panorama,2.),wall);
    float beam = panorama.x-.19*uv.y-(time-23.15)*.75;
    c += vec3(1.,.66,.6)*exp(-abs(beam)*13.)*wall;
  }
  // Integrate the diode mask into the emission below the pixel footprint.
  vec2 dots = uv*vec2(640.,1920.)/pitch;
  float mask = 1.-smoothstep(.15,.54,length(fract(dots)-.5));
  float weight = 1.-smoothstep(.22,.51,max(fwidth(dots.x),fwidth(dots.y)));
  c *= mix(1.,.45+mask*.91,weight);
  gl_FragColor = vec4(c,1.);
}`;
