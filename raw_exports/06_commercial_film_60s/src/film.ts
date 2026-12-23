import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as glsl from './shaders'

export const clamp = (v:number) => Math.min(1,Math.max(0,v))
export function ease(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export const acts=[0,7,15,23,31,39,46,54]
export const names=['Form in the Dark','Inside Out','The 180° Unfold','GOB Armor','Optical Mastery','Effortless Control','Seamless Splicing','Brighter Together']
export const sizes={'3:4':[1080,1440],'16:9':[1920,1080],'9:16':[1080,1920]}
export type Ratio=keyof typeof sizes
export const clipTime=(t:number)=> t>=46 && t<54?t-46:t>=31&&t<39?t-31:-1
const plane = () => new T.PlaneGeometry(2,2)
const rad=T.MathUtils.degToRad
const {sin,cos,PI}=Math
const swatches:Record<string,number>={Aluminum:0x1e2026,Wave:0x292b31,Chrome:0xa3acba,Gunmetal:0x414349,Caster:0x101116,Port:0x040405,Gold:0xe1a844,USB3:0x14539a,PowerCON:0x0a3660,Red:0xc8102e}

async function loadRig(){
  const r=await fetch('/poster.glb.gz'); if(!r.ok)throw Error('Unable to load model')
  const bytes=new Uint8Array(await r.arrayBuffer())
  const data=bytes[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes.buffer
  return (await new GLTFLoader().parseAsync(data,'')).scene
}

function softboxes(renderer:T.WebGLRenderer){
  const room=new T.Scene()
  const card = (x:number,y:number,z:number,w:number,h:number,brightness:number)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(brightness,brightness,brightness)}))
    mesh.position.set(x,y,z);mesh.lookAt(0,0,0);room.add(mesh)
  }
  card(-3,1,-2,1.1,7,12);card(3,0,1,.26,7,18);card(0,3,0,6,2,10);card(0,1,-3,3,.35,5);card(1,1,3,2,3,1.8)
  const pmrem=new T.PMREMGenerator(renderer)
  const result=pmrem.fromScene(room,.018); pmrem.dispose()
  room.children.forEach(o=>{const m=o as T.Mesh<T.BufferGeometry,T.Material>;m.geometry.dispose();m.material.dispose()})
  return result
}

function target(mips=true){
  return new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter})
}
export async function prepareFilm(){
  const [rig,silk]=await Promise.all([loadRig(),new T.TextureLoader().loadAsync('/silk.webp')]);silk.colorSpace=T.SRGBColorSpace
  return {rig,silk}
}
export function createFilm(canvas:HTMLCanvasElement,{rig,silk}:Awaited<ReturnType<typeof prepareFilm>>){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
  const frame=target(),mirror=target(),panel=target(false)
  frame.samples=2
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,.75,.001,100)
  const env=softboxes(renderer);scene.environment=env.texture
  const time={value:0},lit={value:0},resolution={value:new T.Vector2()},flash={value:0},light={value:1}
  const shared={t:time,lit,resolution,flash,light}
  function quad(fragmentShader:string, uniforms:Record<string,T.IUniform>){
    const mesh=new T.Mesh(plane(),new T.ShaderMaterial({uniforms,vertexShader:glsl.flatVertex,fragmentShader,depthTest:false,depthWrite:false}))
    mesh.frustumCulled=false;return mesh
  }
  const post=quad(glsl.finish,{...shared,image:{value:frame.texture}})
  const background=quad(glsl.background,shared);background.renderOrder=-100;scene.add(background)
  const key=new T.DirectionalLight(0xfffafa,3.5),rim=new T.DirectionalLight(0xe3edff,5),red=new T.PointLight(0xee1023,1,4)
  scene.add(key,rim,red,new T.HemisphereLight(0xd8deef,0x454449,1))
  const stage=new T.Group(),unit=new T.Group(),hinge=new T.Group(),top=new T.Group()
  stage.add(unit);scene.add(stage);unit.add(hinge);hinge.add(top)
  hinge.position.set(0,1.087,-.115*.39);top.position.copy(hinge.position).negate()
  const floorU={...shared,reflected:{value:mirror.texture},center:{value:0},extent:{value:.32}}
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShaderMaterial({uniforms:floorU,vertexShader:glsl.vertex,fragmentShader:glsl.floorFragment}))
  floor.rotation.x=-PI/2; scene.add(floor)
  const castors=new Map<string,T.Group>(),locks:T.Mesh[]=[],backs:T.Mesh[]=[]
  for(const obj of [...rig.children]){
    const m=obj as T.Mesh;const [part,kind]=m.name.split('_')
    m.material=new T.MeshStandardMaterial({color:swatches[kind]??0x25272d,metalness:kind==='Caster'?.14:.74,roughness:kind==='Chrome'?.23:.36})
    if(part.startsWith('Caster')){
      let group=castors.get(part)
      if(!group){group=new T.Group();castors.set(part,group);unit.add(group);group.position.set(part.endsWith('L')?-.2772:.2772,.02,part[6]==='F'?.052:-.32)}
      group.add(m);m.position.copy(group.position).negate()
    }else (part==='Upper'?top:unit).add(m)
    if(part==='Lock')locks.push(m)
    if(kind==='Wave'||part==='IO')backs.push(m)
  }
  const leds={...shared, silk:{value:silk},footage:{value:silk as T.Texture},useClip:{value:0},clipAspect:{value:1},units:{value:1},macro:{value:0},scan:{value:-1},split:{value:0}}
  function display(parent:T.Group,half:number){
    const tile={value:new T.Vector2(0,half)}
    const m=new T.Mesh(new T.PlaneGeometry(.64,.96),new T.ShaderMaterial({uniforms:{...leds,tile},vertexShader:glsl.vertex,fragmentShader:glsl.display}))
    m.position.set(0,.607+.96*half,.0001); parent.add(m);return m
  }
  const faces=[display(unit,0),display(top,1)]
  const glass=new T.MeshPhysicalMaterial({color:0xb2bdcf,metalness:.24,roughness:.13,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
  const resin=new T.Mesh(new T.BoxGeometry(.64,1.92,.003),glass);unit.add(resin);resin.position.y=1.087
  const moduleMat=new T.MeshStandardMaterial({color:0x23262c,roughness:.42,metalness:.65})
  const modules=Array.from({length:24},(_,i)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(.32,.16,.0039),moduleMat)
    ;(i<12?unit:top).add(mesh);return mesh
  })
  // Distant units share geometry; only the main unit needs a fully articulated chassis.
  const wall=Array.from({length:13},(_,i)=>i-6).filter(i=>i!==0).map(index=>{
    const group=new T.Group();stage.add(group)
    const shell=new T.Mesh(new T.BoxGeometry(.639,1.98,.039),moduleMat);shell.position.set(0,1.057,-.02);group.add(shell)
    for(const part of unit.children)if(part.name==='Base_Steel'||part.name.includes('vent')||part.name.startsWith('Base_Chrome'))group.add(part.clone())
    for(const c of castors.values()) group.add(c.clone())
    return {group,index,screens:[display(group,0),display(group,1)]}
  })
  const nodes=[.138,.018,-.206,-.02].map(x=>{
    const m=new T.Mesh(new T.SphereGeometry(.002,12,8),new T.MeshBasicMaterial({color:new T.Color(5,.012,.02)}));m.position.set(x,.112,-.301);unit.add(m);return m
  })
  const drops=new T.Scene(),water=new T.ShaderMaterial({uniforms:{panel:{value:panel.texture},resolution},vertexShader:glsl.vertex,fragmentShader:glsl.bead,transparent:true,depthTest:false,depthWrite:false})
  const beads=Array.from({length:29},()=>{const b=new T.Mesh(plane(),water);drops.add(b);return b})
  let aspect=.75
  function resize(w:number,h:number){
    if(w===resolution.value.x&&h===resolution.value.y)return
    aspect=w/h;camera.aspect=aspect;resolution.value.set(w,h);renderer.setSize(w,h,false)
    frame.setSize(w,h);mirror.setSize(Math.ceil(w/3),Math.ceil(h/3));panel.setSize(w,h);renderer.initRenderTarget(panel)
  }
  function view(x:number,y:number,z:number,d:number,angle:number,el:number,roll=0){
    const a=rad(angle),b=rad(el)
    // Keep sub-millimetre glass and LED offsets resolvable even at the end of the dolly.
    camera.near=Math.min(.4,d*.15)
    camera.position.set(x+sin(a)*d*cos(b),Math.max(.025,y+d*sin(b)),z+cos(a)*d*cos(b))
    camera.lookAt(x,y,z);camera.rotateZ(rad(roll));camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  function project(x:number,y:number,z:number){const p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)/2,(1-p.y)/2]}
  function draw(t:number){
    const e=(a:number,b:number)=>ease(a,b,t),wide=aspect>1,slim=aspect<.65
    const explode=e(7.3,9.9)-e(12.7,14.55),fold=1-e(17.25,20.05),zoom=e(23,24.85)-e(29.7,31.4)
    const open=t>=15&&t<23?fold:0
    const three=e(46.8,48.6),six=e(49,50.95),thirteen=e(51.5,53.97),out=e(54,56.4)
    const width=1+2*three+3*six+7*thirteen, shift=(six-thirteen)*.5
    const io=t>=39&&t<46,macro=t>=23&&t<31.4
    time.value=t;light.value=.7+.25*cos(t*.61);leds.units.value=width
    flash.value=Math.exp(-(((t-14.56)*10)**2))*.58+Math.exp(-(((t-20.08)*9)**2))*.3
    lit.value=e(19.98,20.17)*(1-out);leds.macro.value=e(24,25)*(1-e(29.6,30.95));leds.scan.value=t>31&&t<39?-1+3*e(32,37.5):-1
    leds.useClip.value=leds.footage.value!==silk&&clipTime(t)>=0?1:0
    key.position.set(3*sin(t*.65),3,io?-2:2);rim.position.set(-2,1.5+sin(t*.77),io?3:-2)
    scene.environmentRotation.y=.54*sin(.72*t);red.position.set(.55*cos(t),.82+.65*sin(t),io?-.54:.38);red.intensity=io?.18:.12+lit.value*.7
    hinge.rotation.x=-PI*open;locks.forEach(m=>m.visible=open===0);backs.forEach(m=>m.visible=t>=15&&t<21||io||t>38&&t<47)
    unit.position.x=t>=15&&t<17.1?-2.05*(1-e(14.8,17.1)):0
    castors.forEach(c=>c.rotation.y=-PI*.5*(1-e(16.55,17.4))*(t>=15?1:0))
    modules.forEach((m,i)=>{
      m.position.set((i%2-.5)*(.32+.013*explode),1.087+(Math.floor(i/2)-5.5)*(.16+.009*explode),-.00195+.42*explode)
      m.visible=t<23
    })
    resin.visible=explode>0;resin.position.z=.002+.84*explode
    const wrap=e(46.45,47.2)
    faces.forEach(m=>{m.visible=!resin.visible;m.material.uniforms.tile.value.x=-shift;m.scale.x=1+.011*wrap;m.position.z=.0001+.001*wrap})
    nodes.forEach((m,i)=>{m.visible=io;m.scale.setScalar(e(40.6+i*.34,40.95+i*.34)*(.92+.16*sin(t*5)))})
    wall.forEach(({group,index,screens})=>{
      const step=Math.abs(index)<=1?three:index>=-2&&index<=3?six:thirteen
      group.visible=step>0
      group.position.x=index*.646+Math.sign(index)*(1-step)*4
      screens.forEach(m=>{m.material.uniforms.tile.value.x=group.position.x/.646-shift;m.scale.x=1.011;m.position.z=.0011})
    })
    floorU.center.value=unit.position.x+shift*.646;floorU.extent.value=.32*width
    camera.fov=32
    if(t<15){
      const move=e(5.75,8.7)
      view(-.31*(1-move),1.055+.95*(1-move),.42*explode,.6+move*((slim?6.15:5.13)-.6)+.2*sin(t*.7),-72+28*move+6*sin(t*.65),4+5*cos(t*.74),-6*(1-move))
    }else if(t<23){
      const u=e(15,22.9)
      view(0,.72+.39*(1-fold),-.13*fold,(3.55+1.67*(1-fold))*(slim?1.09:1),-52+71*u,9-15*u)
    }else if(t<39){
      const pull=e(29.7,32),track=e(31,39),orbit=e(38.1,40.9)
      const dist=(5.22+pull*(.58-1.03*track))*Math.pow(.0105,zoom)
      view((wide?-.56:-.08)*pull*(1-orbit),1.11+.111*zoom+.0016*sin(2*t),.0001,dist,19+zoom*(10+10*sin(t*.85))+pull*(17-63*track)-140*orbit,-6+zoom*(3+sin(t)),-zoom*16)
    }else if(t<46){
      const close=e(39,41.45),away=e(44.6,46.65),u=e(39,46.65)
      const f=close-away
      view(.028*sin(t)*f,1.11-.98*f,-.291*f,4.75*Math.pow((wide?.125:slim?.39:.28),f),-27-140*e(38.1,40.9)-24*u-155*away,-6+14*f)
    }else{
      const away=e(44.6,46.65),f=1-away
      view(shift*.646,1.11-.98*f,-.291*f,(4.75+Math.max(0,width*.646/aspect*2.15-4.75)+out*14)*Math.pow(wide?.125:slim?.39:.28,f),-191-155*away-14*e(46.6,53.7),-6+14*f+6*three)
    }
    floor.visible=false;background.visible=false
    renderer.setRenderTarget(mirror)
    if(!macro||zoom<.85){stage.scale.y=-1;renderer.render(scene,camera);stage.scale.y=1}
    else renderer.clear()
    floor.visible=true;background.visible=true
    renderer.setRenderTarget(frame);renderer.render(scene,camera)
    if(t>=24.9&&t<30.4){
      renderer.copyTextureToTexture(frame.texture,panel.texture)
      beads.forEach((m,i)=>{
        const hit=25.65+(i*7%17)*.125,fall=clamp((t-hit+.72)/.72),slide=e(hit+.2,hit+3.1)
        const x=i===0?0:sin(i*87)*.012,y=i===0?0:cos(i*47)*.009
        m.position.set(x-.008*(1-fall),1.221+y+.012*(1-fall)-slide*.027,.0003+.018*(1-fall)**2)
        const r=(i===0?.00265:.00031+.00088*(.5+.5*sin(i*53)))*fall*(1-e(29.55,30.4))
        m.quaternion.copy(camera.quaternion);m.scale.set(r,r*(1+.4*slide),1)
      })
      renderer.autoClear=false;renderer.render(drops,camera);renderer.autoClear=true
    }
    renderer.setRenderTarget(null);renderer.render(post,camera)
  }
  function clip(texture:T.Texture|null,ratio:number){leds.footage.value=texture??silk;leds.clipAspect.value=ratio}
  return {resize,draw,clip,project,dispose(){
    for(const root of [scene,drops,post])root.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();m.material.dispose()}})
    for(const rt of [env,frame,mirror,panel])rt.dispose();silk.dispose();renderer.dispose()
  }}
}
