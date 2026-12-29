<script setup>
import { computed, watch } from 'vue'
import { token, userName } from '../composables/useAuth'
import { needAuth } from '../composables/useChat'
import { showAuth, showAccount } from '../composables/useAccount'

/* кто вошёл — берём из useAuth, чтобы оба входа писали в одно место */
const user = computed(() => userName.value ? { name: userName.value } : null)
const showNudge = computed(() => needAuth.value && !token.value)

/* бэкенд просит войти — сразу открываем экран регистрации поверх чата */
watch(needAuth, function(v){
  if(v && !token.value) showAuth.value = true
})

function b64uDecode(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/')
  while (s.length % 4) s += '='
  const bytes = Uint8Array.from(atob(s), c => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function pickName(p) {
  return p.name || p.display_name || p.real_name || p.login || 'Пользователь'
}

function init() {
  const params = new URLSearchParams(window.location.search)
  const tok = params.get('auth')
  if (tok && tok !== 'error') {
    if (tok.includes('.')) {
      /* старый JWT-формат (запасной путь) */
      try {
        const payload = JSON.parse(b64uDecode(tok.split('.')[0]))
        localStorage.setItem('angel_token', tok)
        localStorage.setItem('angel_name', pickName(payload))
        token.value = tok
        userName.value = pickName(payload)
        window.history.replaceState({}, '', window.location.pathname)
      } catch (e) {}
    } else {
      /* наш сессионный токен — как после регистрации по email */
      const nm = params.get('name') || ''
      localStorage.setItem('angel_token', tok)
      if (nm) localStorage.setItem('angel_name', nm)
      token.value = tok
      userName.value = nm
      window.history.replaceState({}, '', window.location.pathname)
    }
  }
}
init()

/* обе кнопки входа открывают полноэкранный экран входа */
function openAuth() {
  showAuth.value = true
}

/* клик по имени открывает личный кабинет, а не разлогинивает */
function openAccount() {
  showAccount.value = true
}

function closeNudge() {
  needAuth.value = false
}
</script>

<template>
  <div class="auth-wrap">
    <button v-if="!user" class="login-btn" @click="openAuth">Войти с Яндекс ID</button>
    <button v-if="!user" class="login-btn login-btn--soft" @click="openAuth">По email</button>

    <div v-if="user" class="login-btn user-chip" title="Личный кабинет" @click="openAccount">
      👤 {{ user.name }}
    </div>

    <!-- аноним израсходовал попытки или бэкенд просит войти — приглашение -->
    <div v-if="showNudge" class="auth-nudge">
      <span>Хочешь поговорить с героями? Создай аккаунт — и получи 15 сообщений ✨</span>
      <button class="nudge-btn" @click="openAuth">Создать аккаунт</button>
      <button class="nudge-close" @click="closeNudge">✕</button>
    </div>
  </div>
</template>

<style scoped>
.login-btn {
  padding: 8px 16px;
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.login-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}
.login-btn--soft {
  margin-left: 8px;
}
.user-chip {
  white-space: nowrap;
  cursor: pointer;
}
.auth-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.auth-nudge {
  position: fixed;
  bottom: 96px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(30, 30, 50, 0.92);
  color: #fff;
  font-size: 14px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.35);
  z-index: 60;
  max-width: 92vw;
}
.nudge-btn {
  border: none;
  border-radius: 10px;
  padding: 6px 14px;
  cursor: pointer;
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  color: #fff;
  white-space: nowrap;
}
.nudge-close {
  border: none;
  background: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  font-size: 14px;
}
</style>
