import {Texture,VideoTexture,SRGBColorSpace} from 'three'
import {clipTime} from './film'
export async function loadMedia(file:File){
  const url=URL.createObjectURL(file)
  const video=file.type.startsWith('video/')?document.createElement('video'):null
  let texture:Texture,ratio:number
  try{
    if(video){
      video.muted=true;video.playsInline=true;video.preload='auto';video.loop=true
      await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=reject;video.src=url})
      ratio=video.videoWidth/video.videoHeight;texture=new VideoTexture(video)
    }else{
      const img=new Image();img.src=url;await img.decode();ratio=img.width/img.height;texture=new Texture(img)
    }
  }catch(err){URL.revokeObjectURL(url);throw err}
  texture.colorSpace=SRGBColorSpace;texture.needsUpdate=true
  return {texture,ratio,dispose(){texture.dispose();if(video){video.pause();video.removeAttribute('src');video.load()}URL.revokeObjectURL(url)},
    async sync(t:number,playing:boolean,speed:number){
      if(!video)return
      const offset=clipTime(t)
      if(!playing||offset<0)video.pause()
      if(offset<0)return
      const pos=offset%video.duration
      if(playing){
        video.playbackRate=speed
        if(Math.abs(video.currentTime-pos)>.12)video.currentTime=pos
        if(video.paused)void video.play().catch(()=>{})
      }else if(video.seeking||Math.abs(video.currentTime-pos)>.00001){
        await new Promise<void>(resolve=>{
          video.addEventListener('seeked',()=>resolve(),{once:true});video.currentTime=pos
        });texture.needsUpdate=true
      }
    }
  }
}
