// src/composables/useSpeech.js
import { ref } from 'vue'

const isSpeakingEnabled = ref(false)   // включена ли озвучка
const isSpeakingNow = ref(false)      // говорит ли герой прямо сейчас
let currentVoice = null

// настройки голосов под каждого героя
const VOICE_SETTINGS = {
  angel:  { rate: 0.95, pitch: 1.25 }, // Ангел: мягкий, чуть выше
  luna:   { rate: 0.85, pitch: 0.9  }, // Луна: медленнее, ниже, загадочнее
  artist: { rate: 1.1,  pitch: 1.05 }, // Артист: живой, энергичный
  default:{ rate: 1.0,  pitch: 1.0  }
}

function pickVoice() {
  if (currentVoice) return currentVoice
  const voices = window.speechSynthesis.getVoices()
  // ищем русский женский голос — он подходит всем нашим героям как база
  currentVoice =
    voices.find(v => v.lang.startsWith('ru') && /female|Milena|Tatyana|Google/i.test(v.name)) ||
    voices.find(v => v.lang.startsWith('ru')) ||
    null
  return currentVoice
}

//Chrome подгружает голоса асинхронно — подождём
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { currentVoice = null; pickVoice() }
}

export function useSpeech() {

  function speak(text, heroId = 'default') {
    if (!isSpeakingEnabled.value || !window.speechSynthesis || !text) return

    window.speechSynthesis.cancel() // стоп предыдущую реплику, чтобы не наслаивались
    const u = new SpeechSynthesisUtterance(text)
    const s = VOICE_SETTINGS[heroId] || VOICE_SETTINGS.default

    u.lang = 'ru-RU'
    u.rate = s.rate
    u.pitch = s.pitch
    const v = pickVoice()
    if (v) u.voice = v

    u.onstart = () => { isSpeakingNow.value = true }
    u.onend = u.onerror = () => { isSpeakingNow.value = false }

    window.speechSynthesis.speak(u)
  }

  function stop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel()
    isSpeakingNow.value = false
  }

  function toggle() {
    isSpeakingEnabled.value = !isSpeakingEnabled.value
    if (!isSpeakingEnabled.value) stop()
    return isSpeakingEnabled.value
  }

  return { isSpeakingEnabled, isSpeakingNow, speak, stop, toggle }
}
