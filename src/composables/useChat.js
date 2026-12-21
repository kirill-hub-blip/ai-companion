/* ===== чат: сообщения, реакции, отправка, счётчик — как chat.js ===== */
import { ref, computed, watch, nextTick } from 'vue'
import { HEROES } from '../data/heroes'
import { I18N, LANG } from './useI18n'
import Sound from './useSound'
import { moodDelta, bumpMood, loadHistory, saveHistory } from './useMood'
import { token } from './useAuth'
import { useSpeech } from './useSpeech'

export const REACTS = ['❤️', '😊', '✨', '😮', '😢']

const ANGEL_URL = "https://functions.yandexcloud.net/d4ejh7i9dbkrs945p6hf"

/* стабильный id гостя: переживает перезагрузку, лимит считается по нему */
export function getGuestId(){
  try{
    let id = localStorage.getItem('angel_guest_id')
    if(!id){
      id = 'guest-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
      localStorage.setItem('angel_guest_id', id)
    }
    return id
  }catch(e){
    return 'guest-' + Date.now().toString(36)
  }
}

/* имя вошедшего пользователя — из localStorage (заполняет LoginButton) */
export function getUserName(){
  try{
    const raw = localStorage.getItem('angel_name')
    if(raw && raw.trim()) return raw.trim()
  }catch(e){}
  return ''
}

const chatOpen = ref(false)
const currentHeroKey = ref(null)
const msgs = ref([])
const typing = ref(false)
const avaState = ref('')          /* '' | listen | think | glow */
const draft = ref('')
const confirmVisible = ref(false)
const messagesEl = ref(null)
const inputEl = ref(null)

/* озвучка: реплики героев звучат вслух, когда режим включён */
const { speak, stop } = useSpeech()

/* счётчик с сервера: used/limit приходят в каждом ответе Ангела */
export const msgUsed = ref(null)
export const msgLimit = ref(null)

/* гость исчерпал свои 5 сообщений — показываем приглашение войти */
export const needAuth = ref(false)

let msgId = 0

function timeOfDay(){
  const h = new Date().getHours()
  if(h >= 5 && h < 12) return 'morning'
  if(h < 18) return 'day'
  if(h < 23) return 'evening'
  return 'night'
}
function plural(n, one, few, many){
  const m10 = n % 10, m100 = n % 100
  if(m10 === 1 && m100 !== 11) return one
  if(m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few
  return many
}
function daysText(d){
  return d === 1 ? 'целый день' : d + ' ' + plural(d, 'день', 'дня', 'дней')
}

const currentHero = computed(function(){
  return currentHeroKey.value ? HEROES[currentHeroKey.value] : null
})

/* «печатает…» в заголовке вкладки — как setTypingTitle */
watch([typing, currentHeroKey], function(){
  if(typing.value && currentHero.value){
    document.title = '✍ ' + currentHero.value.name + ' печатает…'
  }else{
    document.title = I18N[LANG.value].docTitle
  }
})

function saveHistoryNow(){
  if(currentHeroKey.value){
    saveHistory(currentHeroKey.value, msgs.value.map(function(m){
      const item = { who: m.who, text: m.text }
      if(m.image) item.image = m.image
      return item
    }))
  }
}

function scrollChat(){
  const el = messagesEl.value
  if(el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
}
/* плавный скролл после каждого нового сообщения */
watch(function(){ return msgs.value.length + (typing.value ? 1 : 0) }, function(){
  nextTick(scrollChat)
})

function pushMsg(who, text){
  msgs.value.push({ id: ++msgId, who: who, text: text, react: null, replied: false, panelShow: false, image: null })
  saveHistoryNow()
  /* озвучка: если режим включён, реплика героя звучит вслух */
  if(who === 'ai') speak(text, currentHeroKey.value)
}

/* заготовленная реплика с паузой «думает» — для приветствий и реакций */
function addAi(text){
  avaState.value = 'think'
  typing.value = true
  scrollChat()
  setTimeout(function(){
    typing.value = false
    pushMsg('ai', text)
    Sound.ding()
    avaState.value = 'glow'
    setTimeout(function(){
      if(avaState.value === 'glow') avaState.value = ''
    }, 1300)
  }, 1200 + Math.random() * 600)
}

/* живой ответ: идём в облако, при исчерпанном лимите — отказ, при сбое — заготовка героя */
async function askAi(text){
  const hero = currentHero.value
  avaState.value = 'think'
  typing.value = true
  scrollChat()

  const history = msgs.value.slice(-7, -1).map(function(m){
    return { who: m.who, text: m.text }
  })

  /* вошедший — шлём токен в заголовке; гость — только id */
  const headers = { 'Content-Type': 'application/json' }
  if(token.value) headers['X-Angel-Token'] = token.value

  let reply = null
  let limitHit = null
  let networkLost = false
  try{
    const resp = await fetch(ANGEL_URL, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        message: text,
        hero_id: currentHeroKey.value,
        history: history,
        user: { id: getGuestId(), name: getUserName() }
      })
    })
    if(resp.status === 429){
      const data = await resp.json()
      limitHit = data.message || 'На сегодня лимит общения исчерпан ✨'
      needAuth.value = data.needAuth === true
      if(data.used !== undefined && data.limit !== undefined){
        msgUsed.value = data.used
        msgLimit.value = data.limit
      }
    }else if(resp.ok){
      const data = await resp.json()
      reply = data.reply || null
      if(data.used !== undefined && data.limit !== undefined){
        msgUsed.value = data.used
        msgLimit.value = data.limit
      }
    }
  }catch(e){
    /* сеть подводит: запоминаем и всё равно отвечаем заготовкой героя */
    networkLost = true
  }

  typing.value = false

  /* лимит: герой мягко прощается до завтра, модель не вызывается */
  if(limitHit){
    pushMsg('ai', limitHit)
    Sound.ding()
    avaState.value = 'glow'
    setTimeout(function(){
      if(avaState.value === 'glow') avaState.value = ''
    }, 1300)
    return
  }

  if(!reply){
    const lines = hero.lines
    reply = lines[Math.floor(Math.random() * lines.length)]
    /* связь пропала — герой не молчит, а говорит «сквозь тишину» */
    if(networkLost){
      reply = 'Связь с миром людей дрогнула… но я всё ещё здесь. ' + reply
    }
  }

  pushMsg('ai', reply)
  Sound.ding()
  avaState.value = 'glow'
  setTimeout(function(){
    if(avaState.value === 'glow') avaState.value = ''
  }, 1300)
}

/* ===== ГЕНЕРАЦИЯ КАРТИНКИ — только у героев с hasImageGen ===== */
async function generateImage(prompt){
  const artFunctionUrl = "https://functions.yandexcloud.net/d4eo0p10hapbjti5sncs"

  const imgMsgId = 'img-' + Date.now().toString()
  msgs.value.push({
    id: imgMsgId,
    who: 'ai',
    text: 'Смешиваю краски... 🎨',
    isImagePending: true,
    image: null,
    react: null,
    replied: false,
    panelShow: false
  })
  saveHistoryNow()
  scrollChat()

  /* те же правила, что у чата: вошедший — токен в заголовке, гость — свой id */
  const headers = { 'Content-Type': 'application/json' }
  if(token.value) headers['X-Angel-Token'] = token.value

  try{
    const resp = await fetch(artFunctionUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        prompt: prompt,
        user: { id: getGuestId(), name: getUserName() }
      })
    })
    const data = await resp.json()

    const msgIndex = msgs.value.findIndex(m => m.id === imgMsgId)
    if(msgIndex === -1) return

    if(data.error === 'limit'){
      /* исчерпан дневной лимит генераций: говорим словами бэкенда и добавляем
         подсказку про чат. ВАЖНО: needAuth здесь НЕ трогаем — лимит картинок
         не должен блокировать общение с героями */
      const left = (msgLimit.value !== null && msgUsed.value !== null)
        ? Math.max(0, msgLimit.value - msgUsed.value)
        : null
      let msg = data.message || 'Лимит генераций на сегодня исчерпан 🎨'
      if(left !== null && left > 0){
        msg += ' Но ты можешь болтать с героями — осталось ' + left + ' сообщений ✨'
      }
      msgs.value[msgIndex].text = msg
    }else if(data.image_url){
      msgs.value[msgIndex].text = 'Вот твой арт ✨'
      msgs.value[msgIndex].image = data.image_url
    }else{
      msgs.value[msgIndex].text = 'Ой, краски пролились… Попробуй ещё раз? 🖌️'
    }
    msgs.value[msgIndex].isImagePending = false
    saveHistoryNow()
    Sound.ding()
  }catch(e){
    console.error('Ошибка генерации:', e)
    const msgIndex = msgs.value.findIndex(m => m.id === imgMsgId)
    if(msgIndex !== -1){
      msgs.value[msgIndex].text = 'Ой, краски пролились… Попробуй ещё раз? 🖌️'
      msgs.value[msgIndex].isImagePending = false
      saveHistoryNow()
    }
  }
}

/* основная логика открытия чата — вызывается и напрямую, и после паузы */
function openHeroNow(key, hero, now){
  currentHeroKey.value = key
  msgs.value = loadHistory(key).map(function(h){
    return { id: ++msgId, who: h.who, text: h.text, react: null, replied: false, panelShow: false, image: h.image || null }
  })
  localStorage.setItem('angelLastHero', key)
  confirmVisible.value = false
  chatOpen.value = true
  /* узнаёт возвращение: прошло больше суток */
  if(msgs.value.length === 0){
    addAi(hero.greet[timeOfDay()])
  }else{
    const last = parseInt(localStorage.getItem('angelVisit_' + key) || '0', 10)
    const days = Math.floor((now - last) / 86400000)
    if(last && days >= 1){
      addAi(hero.back.replace('{d}', daysText(days)))
    }
  }
  localStorage.setItem('angelVisit_' + key, String(now))
}

/* плавное переключение: если чат уже открыт с другим героем —
   сначала мягко закрываем, чуть ждём, открываем нового */
function openChat(key){
  const hero = HEROES[key]
  const now = Date.now()
  if(chatOpen.value && currentHeroKey.value !== key){
    chatOpen.value = false
    typing.value = false
    confirmVisible.value = false
    setTimeout(function(){
      openHeroNow(key, hero, now)
    }, 300)
  }else{
    openHeroNow(key, hero, now)
  }
}

function closeChat(){
  chatOpen.value = false
  typing.value = false
  confirmVisible.value = false
  stop()
}

/* очистка с мягким подтверждением */
function askClear(){
  if(!currentHero.value || msgs.value.length === 0) return
  confirmVisible.value = true
  if(inputEl.value) inputEl.value.blur()
}
function confirmYes(){
  msgs.value = []
  saveHistoryNow()
  confirmVisible.value = false
  addAi(currentHero.value.bye)
}
function confirmNo(){
  confirmVisible.value = false
  addAi(currentHero.value.stay)
}

/* ===== СЧЁТЧИК: сервер честнее localStorage — нельзя обнулить очисткой браузера ===== */
const counterText = computed(function(){
  if(msgLimit.value !== null && msgUsed.value !== null){
    const left = Math.max(0, msgLimit.value - msgUsed.value)
    if(left === 0) return 'Лимит на сегодня исчерпан 🌙'
    return 'осталось ' + left + ' из ' + msgLimit.value + ' ✨'
  }
  return ''
})

/* ===== РЕАКЦИИ: клик — эмодзи взлетает, герой откликается ===== */
function flyEmoji(btn, r){
  const rect = btn.getBoundingClientRect()
  const f = document.createElement('div')
  f.className = 'fly-emoji'
  f.textContent = r
  f.style.left = (rect.left + rect.width / 2) + 'px'
  f.style.top = rect.top + 'px'
  document.body.appendChild(f)
  requestAnimationFrame(function(){ f.classList.add('up') })
  setTimeout(function(){ f.remove() }, 1100)
}
function onReact(e, m, r){
  const btn = e.currentTarget
  if(m.react === r){
    m.react = null
  }else{
    m.react = r
    /* герой откликается на реакцию — один раз на сообщение */
    if(!m.replied && currentHero.value){
      m.replied = true
      const rr = currentHero.value.reactReply[r]
      setTimeout(function(){
        if(rr && chatOpen.value) addAi(rr)
      }, 900)
    }
  }
  flyEmoji(btn, r)
}
function clearReact(m){ m.react = null }
/* мобильные: касание по пузырю открывает панель и держит её */
function onBubbleTouch(e, m){
  msgs.value.forEach(function(x){ if(x !== m) x.panelShow = false })
  m.panelShow = !m.panelShow
}

/* ===== СОСТОЯНИЕ АВАТАРА ПО ПОЛЮ ВВОДА ===== */
function updateInputState(){
  const empty = draft.value.trim() === ''
  const busy = avaState.value === 'think' || avaState.value === 'glow'
  if(empty){ if(!busy) avaState.value = '' }
  else if(!busy){ avaState.value = 'listen' }
}
watch(draft, updateInputState)
const inputEmpty = computed(function(){ return draft.value.trim() === '' })
function onInputBlur(){
  if(draft.value.trim() === '' && avaState.value !== 'think' && avaState.value !== 'glow'){
    avaState.value = ''
  }
}

/* ===== ОТПРАВКА: сначала лимит, затем проверка на «нарисуй», потом облако ===== */
function send(){
  if(needAuth.value) return
  const text = draft.value.trim()
  if(!text || !currentHero.value) return
  pushMsg('user', text)
  scrollChat()
  Sound.tick()
  bumpMood(moodDelta(text), currentHeroKey.value)
  draft.value = ''

  /* если мы с Художником и просим нарисовать — запускаем генерацию */
  const triggerWords = ['нарисуй', 'нарисуйте', 'создай картинку', 'изобрази', 'хочу арт', 'сделай рисунок', 'начерти']
  const lower = text.toLowerCase()
  const isImageRequest = triggerWords.some(function(word){ return lower.includes(word) })

  if(currentHero.value.hasImageGen && isImageRequest){
    let prompt = text
    triggerWords.forEach(function(word){
      prompt = prompt.replace(new RegExp(word, 'i'), '').trim()
    })
    /* убираем висячие знаки препинания после вырезания слова */
    prompt = prompt.replace(/^[,.\s!?]+|[,.\s!?]+$/g, '')
    if(!prompt) prompt = 'что-нибудь красивое в стиле акварели'

    generateImage(prompt)
    return
  }

  askAi(text)
}

export function useChat(){
  return {
    chatOpen, currentHeroKey, currentHero, msgs, typing, avaState,
    draft, confirmVisible, messagesEl, inputEl,
    counterText, inputEmpty, needAuth,
    openChat, closeChat, send, askClear, confirmYes, confirmNo,
    onReact, clearReact, onBubbleTouch, onInputBlur
  }
}
