/* ===== звуковой движок — как sound.js: Web Audio без файлов ===== */
import { reactive } from 'vue'

const Sound = {
  ctx: null,
  master: null,
  state: reactive({
    enabled: localStorage.getItem('angelSound') !== 'off',
    volume: (function(){
      const v = parseFloat(localStorage.getItem('angelVol'))
      return (isNaN(v) || v < 0 || v > 1) ? 0.5 : v
    })()
  }),
  ensure(){
    if(!this.ctx){
      const AC = window.AudioContext || window.webkitAudioContext
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.connect(this.ctx.destination)
    }
    if(this.ctx.state === 'suspended') this.ctx.resume()
    this.master.gain.value = this.state.enabled ? this.state.volume : 0
    return this.ctx
  },
  apply(){
    if(this.master) this.master.gain.value = this.state.enabled ? this.state.volume : 0
  },
  toggle(){
    this.state.enabled = !this.state.enabled
    localStorage.setItem('angelSound', this.state.enabled ? 'on' : 'off')
    this.apply()
    if(this.state.enabled) this.tick()
  },
  setVolume(v){
    this.state.volume = Math.min(1, Math.max(0, v))
    localStorage.setItem('angelVol', String(this.state.volume))
    if(this.state.volume > 0 && !this.state.enabled){
      this.state.enabled = true
      localStorage.setItem('angelSound', 'on')
    }
    this.apply()
    if(this.state.enabled) this.tick()
  },
  tone(f1, f2, dur, type, vol){
    try{
      const ctx = this.ensure(), tm = ctx.currentTime
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(f1, tm)
      if(f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, tm + dur)
      g.gain.setValueAtTime(vol, tm)
      g.gain.exponentialRampToValueAtTime(0.0001, tm + dur)
      osc.connect(g); g.connect(this.master)
      osc.start(tm); osc.stop(tm + dur + 0.05)
    }catch(e){}
  },
  tick(){ try{ this.tone(760, 620, 0.12, 'square', 0.09) }catch(e){} },
  ding(){
    try{
      const ctx = this.ensure(), tm = ctx.currentTime
      [[523.25, 0], [659.25, 0.13]].forEach(function(nd){
        const osc = ctx.createOscillator(), g = ctx.createGain()
        osc.type = 'sine'; osc.frequency.value = nd[0]
        g.gain.setValueAtTime(0.12, tm + nd[1])
        g.gain.exponentialRampToValueAtTime(0.0001, tm + nd[1] + 0.5)
        osc.connect(g); g.connect(Sound.master)
        osc.start(tm + nd[1]); osc.stop(tm + nd[1] + 0.55)
      })
    }catch(e){}
  },
  whoosh(){
    try{
      const ctx = this.ensure(), tm = ctx.currentTime
      const len = Math.floor(ctx.sampleRate * 0.6)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for(let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
      const src = ctx.createBufferSource(); src.buffer = buf
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2
      bp.frequency.setValueAtTime(300, tm)
      bp.frequency.exponentialRampToValueAtTime(1400, tm + 0.3)
      bp.frequency.exponentialRampToValueAtTime(220, tm + 0.6)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.25, tm)
      g.gain.exponentialRampToValueAtTime(0.0001, tm + 0.6)
      src.connect(bp); bp.connect(g); g.connect(this.master)
      src.start(tm)
    }catch(e){}
  }
}

export default Sound
export function useSound(){ return Sound }
