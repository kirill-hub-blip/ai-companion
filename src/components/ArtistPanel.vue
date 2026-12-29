<script setup>
import { ref, onMounted } from 'vue'
import { token } from '../composables/useAuth'
import { needAuth, getGuestId, getUserName, msgUsed, msgLimit } from '../composables/useChat'

const FUNCTION_URL = 'https://functions.yandexcloud.net/d4eo0p10hapbjti5sncs'

const SIZES = [
  { value: '1024x1024', label: 'Квадрат 1024×1024' },
  { value: '1344x768',  label: 'Широкий 1344×768' },
  { value: '768x1344',  label: 'Вертикальный 768×1344' }
]

const prompt = ref('')
const size = ref('1344x768')
const imageUrl = ref('')
const isLoading = ref(false)
const errorMsg = ref('')
const limitLeft = ref(null)
const limitMax = ref(null)
const history = ref([])

function authHeaders(){
  const headers = { 'Content-Type': 'application/json' }
  if(token.value) headers['X-Angel-Token'] = token.value
  return headers
}

/* дружелюбное сообщение об исчерпанном лимите генераций:
   добавляем подсказку, сколько сообщений чата ещё осталось */
function limitMessage(serverText){
  const left = (msgLimit.value !== null && msgUsed.value !== null)
    ? Math.max(0, msgLimit.value - msgUsed.value)
    : null
  let msg = serverText || 'Лимит генераций на сегодня исчерпан 🎨'
  if(left !== null && left > 0){
    msg += ' Но ты можешь болтать с героями — осталось ' + left + ' сообщений ✨'
  }
  return msg
}

async function loadHistory(){
  try{
    const resp = await fetch(FUNCTION_URL, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        action: 'history_list',
        user: { id: getGuestId(), name: getUserName() }
      })
    })
    /* анонима бэкенд встречает 401 — просто не показываем историю, без ошибок */
    if(resp.status === 401) return
    const data = await resp.json()
    if(data.items){
      history.value = data.items.map(function(item){
        return { created_at: item.created_at, prompt: item.prompt, size: item.size, image_url: '', loading: false }
      })
    }
  }catch(e){
    console.error('История не загрузилась:', e)
  }
}

async function generate(){
  const text = prompt.value.trim()
  if(!text || isLoading.value) return
  if(limitLeft.value !== null && limitLeft.value <= 0){
    errorMsg.value = limitMessage()
    return
  }

  isLoading.value = true
  errorMsg.value = ''
  imageUrl.value = ''

  try{
    const resp = await fetch(FUNCTION_URL, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        prompt: text,
        size: size.value,
        user: { id: getGuestId(), name: getUserName() }
      })
    })
    const data = await resp.json().catch(function(){ return {} })

    /* бэкенд просит войти: мягкое приглашение вместо сырого кода */
    if(resp.status === 401 || data.error === 'auth_required'){
      needAuth.value = true
      errorMsg.value = data.message || 'Чтобы Художник нарисовал твой арт, войди или создай аккаунт ✨'
      return
    }

    if(data.error === 'limit'){
      errorMsg.value = limitMessage(data.message)
      /* у гостя лимит 0 — кнопка гаснет, чтобы не дёргать функцию зря */
      if(data.limit === 0){
        limitLeft.value = 0
        limitMax.value = 0
      }
    }else if(data.image_url){
      imageUrl.value = data.image_url
      if(data.limit !== undefined && data.used !== undefined){
        limitLeft.value = Math.max(0, data.limit - data.used)
        limitMax.value = data.limit
      }
      history.value.unshift({
        created_at: data.created_at,
        prompt: text,
        size: data.size,
        image_url: data.image_url,
        loading: false
      })
    }else{
      errorMsg.value = data.error || 'Не удалось получить картинку'
    }
  }catch(e){
    errorMsg.value = 'Ошибка соединения: ' + e.message
  }finally{
    isLoading.value = false
  }
}

async function loadImageForCard(item){
  if(item.image_url || item.loading) return
  item.loading = true
  try{
    const resp = await fetch(FUNCTION_URL, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        action: 'history_get',
        created_at: item.created_at,
        user: { id: getGuestId(), name: getUserName() }
      })
    })
    if(resp.status === 401){ needAuth.value = true; return }
    const data = await resp.json()
    if(data.image_url) item.image_url = data.image_url
  }catch(e){
    console.error('Картинка из истории не загрузилась:', e)
  }finally{
    item.loading = false
  }
}

function downloadImage(item){
  const src = item ? item.image_url : imageUrl.value
  if(!src) return
  const a = document.createElement('a')
  a.href = src
  const name = (item ? item.prompt : prompt.value) || 'art'
  a.download = name.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-').slice(0, 40) + '.jpg'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function timeLabel(iso){
  if(!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + ' ' +
         d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

onMounted(loadHistory)
</script>

<template>
  <div class="artist-panel">
    <div class="ap-head">
      <span class="ap-title">🎨 Художник</span>
      <span v-if="limitLeft !== null" class="ap-limit">
        генераций осталось: {{ limitLeft }} из {{ limitMax }}
      </span>
    </div>

    <div class="ap-controls">
      <input
        v-model="prompt"
        class="ap-input"
        type="text"
        placeholder="Опиши, что нарисовать…"
        :disabled="isLoading"
        @keydown.enter="generate"
      />
      <select v-model="size" class="ap-select" :disabled="isLoading">
        <option v-for="s in SIZES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <button
        class="ap-btn"
        :disabled="isLoading || (limitLeft !== null && limitLeft <= 0)"
        @click="generate"
      >
        {{ isLoading ? 'Рисую…' : 'Нарисовать' }}
      </button>
    </div>

    <p v-if="errorMsg" class="ap-error">{{ errorMsg }}</p>
    <p v-if="isLoading" class="ap-status">Смешиваю краски… это займёт несколько секунд 🎨</p>

    <div v-if="imageUrl" class="ap-result">
      <img :src="imageUrl" alt="Арт" />
      <button class="ap-btn ap-btn-dl" @click="downloadImage(null)">💾 Скачать</button>
    </div>

    <div v-if="history.length" class="ap-history">
      <div class="ap-history-title">История генераций</div>
      <div class="ap-grid">
        <div v-for="item in history" :key="item.created_at" class="ap-card">
          <img v-if="item.image_url" :src="item.image_url" alt="Арт" />
          <button
            v-else
            class="ap-btn ap-btn-load"
            :disabled="item.loading"
            @click="loadImageForCard(item)"
          >
            {{ item.loading ? 'Загружаю…' : 'Показать' }}
          </button>
          <div class="ap-card-info">
            <span class="ap-card-prompt">{{ item.prompt }}</span>
            <span class="ap-card-meta">{{ item.size }} · {{ timeLabel(item.created_at) }}</span>
          </div>
          <button v-if="item.image_url" class="ap-btn ap-btn-mini" @click="downloadImage(item)">💾</button>
        </div>
      </div>
    </div>
    <p v-else-if="!isLoading" class="ap-empty">Пока пусто. Нарисуй что-нибудь — и это появится здесь.</p>
  </div>
</template>

<style scoped>
.artist-panel{
  background: rgba(10, 12, 24, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 16px;
  color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
}
.ap-head{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.ap-title{ font-weight: 600; font-size: 16px; }
.ap-limit{ font-size: 12px; color: rgba(255, 255, 255, 0.6); }
.ap-controls{ display: flex; gap: 8px; flex-wrap: wrap; }
.ap-input{
  flex: 1; min-width: 200px; padding: 10px 12px;
  border-radius: 10px; border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.06); color: #fff; outline: none;
}
.ap-input:focus{ border-color: rgba(255, 180, 150, 0.55); }
.ap-input::placeholder{ color: rgba(255,255,255,0.4); }
.ap-select{
  padding: 10px; border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(20,22,40,0.9); color: #fff;
}
.ap-btn{
  padding: 10px 16px; border-radius: 10px;
  border: 1px solid rgba(255, 180, 150, 0.4);
  background: rgba(255, 180, 150, 0.14);
  color: #fff; cursor: pointer; transition: background 0.2s;
}
.ap-btn:hover:not(:disabled){ background: rgba(255, 180, 150, 0.28); }
.ap-btn:disabled{ opacity: 0.45; cursor: not-allowed; }
.ap-btn-dl{ margin-top: 10px; }
.ap-btn-mini{ padding: 4px 8px; font-size: 13px; }
.ap-error{ color: #ff6b81; font-size: 13px; margin: 8px 0 0; }
.ap-status{ color: rgba(255, 180, 150, 0.9); font-size: 13px; margin: 8px 0 0; }
.ap-result{ text-align: center; margin-top: 14px; }
.ap-result img{ max-width: 100%; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.4); }
.ap-history{ margin-top: 18px; }
.ap-history-title{ font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 8px; }
.ap-grid{ display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
.ap-card{
  position: relative; border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px; background: rgba(255,255,255,0.04);
  overflow: hidden; display: flex; flex-direction: column;
}
.ap-card img{ width: 100%; height: 140px; object-fit: cover; display: block; }
.ap-card-info{ padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; }
.ap-card-prompt{ font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ap-card-meta{ font-size: 11px; color: rgba(255,255,255,0.45); }
.ap-card .ap-btn-mini{ position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.5); border-color: transparent; }
.ap-btn-load{ margin: 55px auto; font-size: 12px; padding: 6px 12px; }
.ap-empty{ font-size: 13px; color: rgba(255,255,255,0.45); margin-top: 14px; }
</style>
