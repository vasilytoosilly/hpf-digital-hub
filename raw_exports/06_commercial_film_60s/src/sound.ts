// Build the score once on the audio clock; seeks and speed changes restart at an exact offset.
export class Score {
  private ctx = new AudioContext()
  private source?:AudioBufferSourceNode
  private mix?:AudioBuffer
  private ready:Promise<void>
  constructor(){this.ready=this.compose()}
  private async compose(){
    const sr=24000,a=new OfflineAudioContext(1,60*sr,sr)
    const master=a.createDynamicsCompressor();master.connect(a.destination)
    const tone=(t:number,hz:number,to:number,d:number,vol:number,attack:number,type:OscillatorType='sine')=>{
      const osc=a.createOscillator(),g=a.createGain()
      osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+d)
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d)
      osc.connect(g).connect(master);osc.start(t);osc.stop(t+d)
    }
    ;[36.71,48.99,32.7,36.71,43.65,48.99,55,36.71].forEach((f,i)=>{
      const t=[0,7,15,23,31,39,46,54][i]
      tone(t,f*1.22,f,9,.38,1.6);tone(t,f*3,f*3.016,7,.083,2);tone(t,f*4,f*4,6,.07,1)
      if(t)tone(t-.73,f*2,f*8,1,.055,.7,'triangle')
    })
    for(const t of [8.65,9.25,9.96,14.5,17.17,20.05,28.44,40.6,40.94,41.28,41.62,48.6,50.95,53.97]){
      tone(t,1720,320,.077,.075,.002,'triangle');tone(t,150,40,.29,.3,.004)
    }
    for(let i=0;i<33;i++)tone(25.23+i*.104,[880,1318,1760,1175,2217][i%5],2200,.9,.031,.012)
    tone(47,73,146,7.4,.18,6.6);tone(54,130,36.71,4,.44,.025);tone(55,587,587,4.8,.083,.46)
    this.mix=await a.startRendering()
  }
  async enable(){await this.ctx.resume();await this.ready}
  sync(t:number,speed:number,run:boolean){
    this.source?.stop();this.source=undefined
    if(!run||!this.mix||t>=60)return
    const s=this.ctx.createBufferSource();s.buffer=this.mix;s.playbackRate.value=speed;s.connect(this.ctx.destination);s.start(0,t);this.source=s
  }
  dispose(){this.ctx.close()}
}
