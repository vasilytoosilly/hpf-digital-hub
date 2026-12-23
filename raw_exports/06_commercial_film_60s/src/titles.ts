import {clamp,ease} from './film'

export type Project=(x:number,y:number,z:number)=>number[]
const red='#ed1835',silver='#b6b9c3'
export function overlay(canvas:HTMLCanvasElement,t:number,art:HTMLImageElement,mark:HTMLImageElement,project:Project){
  const c=canvas.getContext('2d')!, w=canvas.width,h=canvas.height,b=Math.min(w,h),wide=w>h
  c.clearRect(0,0,w,h)
  const e=(a:number,d:number)=>ease(a,d,t)
  const cue=(a:number,d:number)=>e(a,a+.65)*(1-e(d-.55,d))
  function fill(color:string,alpha=1){c.globalAlpha=clamp(alpha);c.fillStyle=color;c.fillRect(0,0,w,h);c.globalAlpha=1}
  function text(str:string,x:number,y:number,size:number,align:CanvasTextAlign='center',color='white',mono=false,spacing=mono?.075:-.055){
    c.textAlign=align;c.fillStyle=color;c.font=`${mono?500:590} ${size*b}px ${mono?'monospace':'Inter, sans-serif'}`
    c.letterSpacing=`${spacing*size*b}px`;c.fillText(str,x*w,y*h)
  }
  function title(lines:string[],sub:string,y:number,size=.076){
    lines.forEach((s,i)=>text(s,.5,y+i*b/h*size,size))
    if(sub)text(sub,.5,y+((lines.length-1)*size+.055)*b/h,wide?.022:.024,'center',silver,true)
  }
  function shade(from:number,to:number,opacity=.85){
    const g=c.createLinearGradient(0,h*from,0,h*to);g.addColorStop(0,`rgba(0,0,0,${opacity})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  function label(name:string,point:number[],x:number,y:number,alpha:number,side:CanvasTextAlign='left'){
    const [px,py]=point;if(!alpha)return
    c.save();c.globalAlpha=alpha;c.strokeStyle='#c6c9d2';c.lineWidth=1.25
    c.beginPath();c.moveTo(px*w,py*h);c.lineTo((x+(side==='left'?.055:-.055))*w,y*h);c.lineTo(x*w,y*h);c.stroke()
    c.fillStyle=red;c.beginPath();c.arc(px*w,py*h,.005*b,0,Math.PI*2);c.fill()
    c.shadowColor='#000';c.shadowBlur=8;text(name,x,y-.014,wide?.021:.024,side,'white',true);c.restore()
  }
  c.save()
  if(t<6.9){
    // Match the photographed corner to the angle of the first orbit.
    c.globalAlpha=1-e(5.5,6.9)
    c.fillStyle='black';c.fillRect(0,0,w,h)
    const scale=1.14-.042*t+.22*e(4.7,6.9),imgW=Math.max(w,h*1.78)*scale,imgH=imgW*9/16
    const left=(wide?.59:.45)*w-.477*imgW-.012*t*w,top=h*((wide?.24:.405)-.014*t)-.237*imgH
    c.save();c.translate(left,top);c.scale(imgW,imgH)
    c.drawImage(art,0,0,1,1)
    const line=(y:number)=>.501-.055*(y-.24)
    c.beginPath();c.moveTo(.501,.237);c.lineTo(1,.093);c.lineTo(1,1);c.lineTo(line(1),1);c.closePath()
    c.fillStyle=`rgba(0,0,0,${.975-.53*e(2,5)+.52*e(5,6.6)})`;c.fill()
    const sweep=.19+.125*t
    c.globalCompositeOperation='screen';c.shadowColor='#ff0026';c.shadowBlur=24
    c.lineWidth=.0013;c.strokeStyle=`rgba(246,0,32,${.22+.78*Math.sin(t*.76)**2})`;c.beginPath();c.moveTo(line(.238),.238);c.lineTo(line(1),1);c.stroke()
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'white');g.addColorStop(.19,'#b5bfcd99');g.addColorStop(1,'#9296a100')
    c.translate(line(sweep)-.022,sweep);c.transform(.009,0,-.011,.2,0,0);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    if(!wide)shade(.21,.53,.99)
    c.globalAlpha=cue(.55,5.66)
    const y=(wide?.464:.223)+.018*(1-e(.55,1.55)),sz=wide?.104:.102
    text('ENGINEERED',.074,y,sz,'left');text('FOR PRESENCE.',.074,y+sz*b/h,sz,'left')
    if(t<.6)fill('#000',1-e(0,.6))
  } else if(t<15){
    label('AIRCRAFT ALUMINUM',project(-.29,1.67,0),wide?.21:.053,.172,cue(8.62,13.2))
    label('24 GOB MODULES',project(.21,1.37,.42),wide?.79:.946,.298,cue(9.25,13.45),'right')
    label('39MM PROFILE',project(-.321,.48,-.019),wide?.22:.05,.722,cue(9.96,13.18))
    c.globalAlpha=cue(10.4,13.15);text('2 × 12   /   320 × 160 MM',.5,.92,.021,'center',silver,true)
  } else if(t<23){
    c.globalAlpha=cue(15.55,18.2);text('360° MOBILITY',.5,.137,.052);text('4 SWIVEL CASTERS    /    43 KG',.5,.187,.021,'center',silver,true)
    c.globalAlpha=cue(18.25,22.95);title(['180° FOLDABLE'],'',.104,.058)
    label('640 × 1920 MM',project(.318,1.83,0),wide?.82:.96,.206,cue(20.35,22.9),'right')
  }else if(t<31){
    c.globalAlpha=cue(23.8,30.85);shade(.07,.45,.93);shade(.93,.58,.96)
    title(wide?['PROTECTED TO THE PIXEL.']:['PROTECTED','TO THE PIXEL.'],'GOB ENCAPSULATION',wide?.19:.16,.079)
    text('WATERPROOF   /   DROP & SCRATCH RESISTANT',.5,.824,.023,'center','white',true)
    c.globalAlpha=cue(25,29.75);text('1R1G1B',.5,.88,.021,'center',silver,true)
  }else if(t<39){
    const i=t<33.9?0:t<36.3?1:2,start=[31.28,33.9,36.3][i]
    c.globalAlpha=cue(start,[33.9,36.3,38.8][i]);if(!wide)shade(.09,.35)
    const x=wide?.08:.5,y=(wide?.478:.147)+.014*(1-e(start,start+.61)),align=wide?'left':'center'
    text(['>3840Hz','750cd','160°'][i],x,y,wide?.113:.12,align)
    text(['FLICKER-FREE REFRESH','PEAK BRIGHTNESS  /  P1.25','WIDE VIEWING ANGLE'][i],x,y+.058*b/h,.024,align,silver,true)
  }else if(t<46){
    c.globalAlpha=cue(39.66,45.78);shade(0,.38);title(wide?['PLUG. STREAM. SYNC ANYWHERE.']:['PLUG. STREAM.','SYNC ANYWHERE.'],'SYNCHRONOUS & ASYNCHRONOUS CONTROL',wide?.17:.144,.066)
    const [x,y]=project(.138,.15,-.298)
    for(let i=0;i<3;i++){
      const u=(((t-40)/2+i/3)%1+1)%1;c.globalAlpha=cue(41.26,45.25)*(1-u)*.66;c.lineWidth=1.5;c.strokeStyle='#ec1c36';c.beginPath();c.arc(x*w,y*h,u*b*.155,0,Math.PI*2);c.stroke()
    }
    c.globalAlpha=cue(40.48,45.5);text('WiFi     /     USB     /     LAN     /     HDMI',.5,.793,wide?.028:.026,'center','white',true,0)
    text('AC 110–240V   ·   50/60Hz',.5,.851,.02,'center',silver,true)
  }else if(t<54){
    c.globalAlpha=cue(47.35,53.94);shade(.02,.34);title(wide?['ONE POSTER. OR AN ENTIRE WALL.']:['ONE POSTER.','OR AN ENTIRE WALL.'],'SEAMLESS MULTI-UNIT SPLICING',wide?.116:.17,.065)
    c.globalAlpha=cue(50.8,53.94);text('3 UNITS  /  P1.25     —     13 UNITS  /  P2.5',.5,.837,.02,'center',silver,true)
  }else{
    fill('#020203',e(54,55.54));c.globalAlpha=e(54.32,55.87)
    c.save(); c.translate(w*.5,h*.703);c.scale(w*.69,h*.245)
    const halo=c.createRadialGradient(0,0,0,0,0,1);halo.addColorStop(0,'#9d0a20');halo.addColorStop(.55,'#47000c70');halo.addColorStop(1,'#14000700');c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
    shade(.795,.701,1);c.globalAlpha=e(55,55.81);const mw=b*.329
    c.drawImage(mark,(w-mw)/2,h*.465-mw*.43,mw,mw*.43)
    c.globalAlpha=e(55.5,56.24);text('FOLDABLE GOB LED POSTER',.5,.465+.09*b/h,.038)
    c.globalAlpha=e(55.73,56.55);text('BRIGHTER TOGETHER',.5,.465+.148*b/h,.022,'center',silver,true,.18)
    c.globalAlpha=e(55.9,56.8);text('www.hpf.co.id',.5,.803,.024,'center','#fff',false,.035)
    fill('black',e(59,60))
  }
  c.restore()
}
