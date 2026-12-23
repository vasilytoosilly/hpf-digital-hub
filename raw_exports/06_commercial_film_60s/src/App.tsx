import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {flushSync} from 'react-dom'
import {Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat2, Upload, ChevronDown,EyeOff,Maximize,Minimize, Check, X,Film} from 'lucide-react'
import {acts, names, sizes, createFilm, prepareFilm, type Ratio} from './film'
import {overlay} from './titles'
import {Score} from './sound'
import {loadMedia} from './media'

declare global {
  interface Window {__setFilmTime?:(seconds:number)=>Promise<void>;__pauseFilm?:()=>void}
}
const pad=(n:number)=>String(n).padStart(2,'0')
const clock=(t:number)=>`${pad(Math.floor(t/60))}:${pad(Math.floor(t%60))}`
const chapter=(t:number)=>acts.filter(start=>start<=t).length-1
const formats=['Portrait','Cinema','Reels']
const initial={time:0,playing:false,sound:false,loop:false,speed:1,ratio:'3:4' as Ratio,cover:true,hidden:false}

function useDirector(){
  const screen=useRef<HTMLCanvasElement>(null),titles=useRef<HTMLCanvasElement>(null)
  const [state,update]=useState(initial),[message,notify]=useState(''),[file,setFile]=useState('')
  const [expanded,setExpanded]=useState(false),[menu,toggleMenu]=useState(false)
  const controls=useRef<ReturnType<typeof setup>|null>(null)
  function setup(){
    const s={...initial}
    let engine:ReturnType<typeof createFilm>|undefined,audio:Score|undefined,media:Awaited<ReturnType<typeof loadMedia>>|undefined
    let dead=false,raf=0,last=0,sequence=0,loading=0,wasPlaying=false,unavailable=false
    const art=new Image(),logo=new Image();art.src='/presence.webp';logo.src='/hpf.png'
    const ready=Promise.all([prepareFilm(),art.decode(),logo.decode(),document.fonts.load('590 100px Inter')]).then(([assets])=>{
      if(dead)return
      engine=createFilm(screen.current!,assets)
    }).catch(()=>{if(!dead)unavailable=true})
    function publish(){update({...s})}
    function paint(fixed=false){
      if(!engine||s.cover)return
      const top=titles.current!,video=screen.current!,[width,height]=sizes[s.ratio]
      if(top.width!==width||top.height!==height){top.width=width;top.height=height}
      const scale=fixed||!s.playing?1:Math.min(1,Math.max(.5,(video.clientWidth*window.devicePixelRatio)/width))
      engine.resize(Math.round(width*scale),Math.round(height*scale))
      if(s.time>=5.5&&s.time<55.55)engine.draw(s.time)
      overlay(top,s.time,art,logo,engine.project)
    }
    function syncAudio(){audio?.sync(s.time,s.speed,s.playing&&s.sound)}
    function step(now:number){
      if(!s.playing||dead)return
      s.time+=Math.max(0,now-last)*.001*s.speed;last=now
      if(s.time>=60){s.time=s.loop?s.time%60:60;s.playing=s.loop;syncAudio()}
      void media?.sync(s.time,s.playing,s.speed);paint();publish()
      if(s.playing)raf=requestAnimationFrame(step)
    }
    async function seek(t:number,play=false,fixed=false){
      const request=++sequence
      cancelAnimationFrame(raf);s.playing=false;syncAudio()
      s.time=Math.max(0,Math.min(60,Number.isFinite(t)?t:0))
      if(!engine){publish();await ready}
      if(dead||request!==sequence)return
      if(unavailable){notify('Could not start the film. Check WebGL 2 support and reload.');return}
      if(media)await media.sync(s.time,play,s.speed)
      if(dead||request!==sequence)return
      s.cover=false;s.playing=play
      if(fixed)flushSync(publish);else publish()
      paint(fixed);syncAudio();last=performance.now();if(play)raf=requestAnimationFrame(step)
    }
    function pause(){void seek(s.time)}
    function toggle(){void seek(s.time===60?0:s.time,!s.playing)}
    function jump(by:number){const index=chapter(s.time);void seek(acts[index+by]??(by>0?60:0),s.playing)}
    function hide(){s.hidden=!s.hidden;toggleMenu(false);publish()}
    async function sound(){
      s.sound=!s.sound;publish()
      if(s.sound){audio??=new Score();await audio.enable()}
      if(!dead)syncAudio()
    }
    function speed(){s.speed=s.speed===1?.5:1;publish();syncAudio()}
    function loop(){s.loop=!s.loop;publish()}
    function ratio(r:Ratio){s.ratio=r;toggleMenu(false);publish();if(!s.cover)paint()}
    function full(){
      const failed=()=>setExpanded(v=>!v)
      if(document.fullscreenElement)void document.exitFullscreen()
      else if(document.fullscreenEnabled)void document.documentElement.requestFullscreen().catch(failed)
      else failed()
    }
    async function upload(f:File|null){
      const ticket=++loading
      try{
        const next=f?await loadMedia(f):undefined
        await ready
        if(dead||ticket!==loading){next?.dispose();return}
        media?.dispose();media=next;engine?.clip(media?.texture??null,media?.ratio??1);setFile(f?.name??'');notify('')
        if(f)void seek(33,false);else if(!s.cover)paint()
      }catch{if(!dead)notify('Unable to read footage. Choose a playable MP4 or a PNG image.')}
    }
    function key(e:KeyboardEvent){
      if(e.altKey||e.metaKey||e.ctrlKey)return
      switch(e.code){
        case 'Space':e.preventDefault();if(!e.repeat)toggle();break
        case 'KeyH':hide();break
        case 'KeyM':void sound();break
        case 'ArrowLeft':case 'ArrowRight':e.preventDefault();void seek(s.time+(e.code==='ArrowLeft'?-1:1),s.playing);break
        case 'Escape':toggleMenu(false);setExpanded(false);if(s.hidden)hide();break
      }
    }
    function fullscreen(){setExpanded(!!document.fullscreenElement)}
    document.addEventListener('fullscreenchange',fullscreen);window.addEventListener('keydown',key)
    window.__setFilmTime=t=>seek(t,false,true);window.__pauseFilm=pause
    return {toggle,jump,seek:(t:number)=>seek(t,s.playing),hide,speed,loop,sound,ratio,full,upload,
      scrubStart(){wasPlaying=s.playing;pause()},scrubEnd(){if(wasPlaying)void seek(s.time,true);wasPlaying=false},
      dispose(){dead=true;cancelAnimationFrame(raf);delete window.__setFilmTime;delete window.__pauseFilm;window.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',fullscreen);engine?.dispose();media?.dispose();audio?.dispose()}}
  }
  useEffect(()=>{const director=setup();controls.current=director;return director.dispose},[])
  return {state,controls,screen,titles,message,notify,file,expanded,menu,toggleMenu}
}

export default function App(){
  const {state:s,controls:d,screen,titles,message,notify,file,expanded,menu,toggleMenu}=useDirector()
  const input=useRef<HTMLInputElement>(null)
  const act=chapter(s.time),[w,h]=sizes[s.ratio]
  return <main className={`player ${s.hidden?'clean':''} ${expanded?'expanded':''}`} onClick={()=>{if(menu)toggleMenu(false)}}>
    <div className="stage" onClick={()=>{if(menu)return;if(s.hidden)d.current?.hide();else d.current?.toggle()}}>
      <div id="film" style={{aspectRatio:`${w}/${h}`,'--ratio':w/h} as CSSProperties}>
        <canvas ref={screen} /><canvas ref={titles}/>
      </div>
      {s.cover&&<div className="cover">
        <div className="photograph"/>
        <div className="headline">
          <div className="eyebrow">Foldable GOB LED Poster</div>
          <h1>ENGINEERED<br/>FOR PRESENCE<span>.</span></h1>
        </div>
      </div>}
    </div>
    {!s.hidden&&<>
      <header className="flex items-center justify-between pointer-events-none">
        <img className="brand" src="/hpf.png" alt="HPF®"/>
        <div className="chapter"><i/>Act {pad(act+1)}<b/>{names[act]}</div>
      </header>
      <footer>
        <div className="timeline">
          {acts.map((start,i)=> <button key={i} className={'marker '+(i===act?'current':'')} style={{left:`${start/60*100}%`}} title={`${clock(start)} · ${names[i]}`} aria-label={`Act ${i+1}: ${names[i]}`} onClick={()=>d.current?.seek(start)}>{pad(i+1)}</button>)}
          <div className="track">
            {acts.map((start,i)=><div className="segment" key={i} style={{flex:((acts[i+1]??60)-start)}}><i style={{width:`${Math.min(100,Math.max(0,(s.time-start)/((acts[i+1]??60)-start)*100))}%`}}/></div>)}
            <b style={{left:`${s.time/60*100}%`}}/>
            <input type="range" min="0" max="60" step="0.001" value={s.time} aria-label="Film timeline" aria-valuetext={clock(s.time)} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);d.current?.scrubStart()}} onChange={e=>d.current?.seek(Number(e.target.value))} onLostPointerCapture={()=>d.current?.scrubEnd()}/>
          </div>
        </div>
        <div className="toolbar flex items-center justify-between">
          <div className="transport cluster">
            <button className="play" aria-label={s.playing?'Pause':'Play'} title={s.playing?'Pause (Space)':'Play (Space)'} onClick={()=>d.current?.toggle()}>{s.playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
            <button className="skip" title="Previous act" aria-label="Previous act" onClick={()=>d.current?.jump(-1)}><SkipBack fill="currentColor"/></button>
            <button className="skip" title="Next act" aria-label="Next act" onClick={()=>d.current?.jump(1)}><SkipForward fill="currentColor"/></button>
            <div className="time">{clock(s.time)}<span>/</span><em>01:00</em></div>
          </div>
          <div className="settings cluster">
            <button title={s.sound?'Mute (M)':'Enable sound (M)'} aria-label="Sound" aria-pressed={s.sound} onClick={()=>d.current?.sound()}>{s.sound?<Volume2/>:<VolumeX/>}</button>
            <button className="speed" title="Playback speed" aria-label="Playback speed" onClick={()=>d.current?.speed()}>{s.speed}×</button>
            <button className={s.loop?'enabled':''} title="Loop" aria-label="Loop" aria-pressed={s.loop} onClick={()=>d.current?.loop()}><Repeat2/></button>
            <div className="divider"/>
            <div className="ratio relative" onClick={e=>e.stopPropagation()}>
              <button title="Aspect ratio" aria-label={`Aspect ratio ${s.ratio}`} aria-expanded={menu} onClick={()=>toggleMenu(!menu)}><i style={{aspectRatio:`${w}/${h}`}}/>{s.ratio}<ChevronDown/></button>
              {menu&&<div className="formats">
                {(Object.keys(sizes) as Ratio[]).map((r,i)=><button key={r} onClick={()=>d.current?.ratio(r)}><strong>{r}</strong>{formats[i]}<small>{sizes[r].join('×')}</small>{s.ratio===r&&<Check/>}</button>)}
              </div>}
            </div>
            <input ref={input} type="file" hidden accept="video/mp4,image/png" onChange={e=>{if(e.target.files?.[0])void d.current?.upload(e.target.files[0]);e.target.value=''}}/>
            <button className="upload" title={file?`Replace ${file}`:'Upload screen footage (MP4 / PNG)'} aria-label="Upload screen footage" onClick={()=>input.current?.click()}>{file?<Film/>:<Upload/>}<span>{file||'Screen footage'}</span></button>
            {file&&<button className="remove" title="Remove footage" aria-label="Remove footage" onClick={()=>d.current?.upload(null)}><X/></button>}
            <div className="divider"/>
            <button aria-label="Hide UI" title="Hide UI (H)" onClick={()=>d.current?.hide()}><EyeOff/></button>
            <button title={expanded?'Exit fullscreen':'Fullscreen'} aria-label={expanded?'Exit fullscreen':'Fullscreen'} onClick={()=>d.current?.full()}>{expanded?<Minimize/>:<Maximize/>}</button>
          </div>
        </div>
      </footer>
    </>}
    {message&&<button className="message" onClick={()=>notify('')} role="alert">{message}<X size={16}/></button>}
  </main>
}
