/* ===== живой голос героев: обращение к Cloud Function angel-tts ===== */
import { ref } from 'vue'
import { token } from './useAuth'

const TTS_URL = "https://functions.yandexcloud.net/d4ejf641vjfkqno0le4m"

// адрес статичных демо-файлов — замени на свой домен
const VOICES_BASE = '/voices'

const playing = ref(false)
const loading = ref(false)
const currentKey = ref(null)
const error = ref('')

const isSpeakingEnabled = ref(function(){
  try{ return localStorage.getItem('angelVoice') !== 'off' }catch(e){ return true }
}())

let audioEl = null
let audioUrl = null
let demoAudio = null

function stopPlayback(){
  if(audioEl){
    try{ audioEl.pause() }catch(e){}
    audioEl = null
  }
  if(audioUrl){
    try{ URL.revokeObjectURL(audioUrl) }catch(e){}
    audioUrl = null
  }
  playing.value = false
  currentKey.value = null
}

function stopDemo(){
  if(demoAudio){
    try{ demoAudio.pause() }catch(e){}
    demoAudio = null
  }
}

function toggle(){
  isSpeakingEnabled.value = !isSpeakingEnabled.value
  try{ localStorage.setItem('angelVoice', isSpeakingEnabled.value ? 'on' : 'off') }catch(e){}
  if(!isSpeakingEnabled.value) stopPlayback()
}

async function speak(text, heroKey, opts){
  const demo = !!(opts && opts.demo)
  const loud = !!(opts && opts.loud)

  if(!demo && !isSpeakingEnabled.value) return

  const t = (text || '').trim()
  if(!t && !demo) return
  stopPlayback()
  stopDemo()
  if(loud) error.value = ''

  loading.value = true
  try{
    const headers = { 'Content-Type': 'application/json' }
    if(token.value) headers['X-Angel-Token'] = token.value

    const resp = await fetch(TTS_URL, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        text: t.slice(0, 900),
        hero_id: heroKey || 'angel',
        demo: demo
      })
    })

    if(resp.status === 401){ if(loud) error.value = 'Голос откроется с подпиской'; return }
    if(resp.status === 429){ if(loud) error.value = 'Лимит озвучки исчерпан'; return }
    if(!resp.ok){ if(loud) error.value = 'Не получилось озвучить'; return }

    const ct = (resp.headers.get('content-type') || '').toLowerCase()
    let bytes = null

    if(ct.includes('json')){
      const payload = await resp.json()
      if(!payload || !payload.body){ if(loud) error.value = 'Пустой ответ'; return }
      const bin = atob(payload.body)
      bytes = new Uint8Array(bin.length)
      for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    }else{
      bytes = new Uint8Array(await resp.arrayBuffer())
    }

    audioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }))
    audioEl = new Audio(audioUrl)
    playing.value = true
    currentKey.value = heroKey || null
    audioEl.onended = stopPlayback
    audioEl.onerror = stopPlayback
    try{
      await audioEl.play()
    }catch(pe){
      stopPlayback()
    }
  }catch(e){
    if(loud) error.value = 'Звук не доиграл — попробуй ещё раз'
  }finally{
    loading.value = false
  }
}

/* демо-озвучка героя: сперва статичный mp3 (бесплатно), затем функция */
async function speakDemo(heroKey){
  stopPlayback()
  stopDemo()
  error.value = ''

  try{
    demoAudio = new Audio(VOICES_BASE + '/' + heroKey + '-demo.mp3')
    playing.value = true
    currentKey.value = heroKey || null
    demoAudio.onended = () => { playing.value = false; currentKey.value = null }
    demoAudio.onerror = async () => {
      // файла нет — падаем на демо-вызов функции
      stopDemo()
      await speak('', heroKey, { demo: true, loud: true })
    }
    await demoAudio.play()
    return
  }catch(e){
    stopDemo()
  }
  await speak('', heroKey, { demo: true, loud: true })
}

export function useSpeech(){
  return { speak, speakDemo, stop: stopPlayback, playing, loading, error, currentKey,
           isSpeakingEnabled, toggle }
}
