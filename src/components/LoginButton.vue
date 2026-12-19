<script setup>
import { ref, computed } from 'vue'
import { token, userName, useAuth } from '../composables/useAuth'
import { needAuth } from '../composables/useChat'

const CLIENT_ID = '6db870bd40bd4b9abe0d995c8829c990'
const AUTH_FUNC = 'https://functions.yandexcloud.net/d4ef818fkgne7qfmo1ov'

const { register, login: loginEmail, logout: logoutAll } = useAuth()

/* форма email-входа */
const showForm = ref(false)
const mode = ref('login')          /* login | register */
const email = ref('')
const password = ref('')
const name = ref('')
const error = ref('')
const busy = ref(false)

/* кто вошёл — берём из useAuth, чтобы оба входа писали в одно место */
const user = computed(() => userName.value ? { name: userName.value } : null)
const showNudge = computed(() => needAuth.value && !token.value)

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

function loginYandex() {
  const url = 'https://oauth.yandex.ru/authorize'
    + '?response_type=code'
    + '&client_id=' + encodeURIComponent(CLIENT_ID)
    + '&redirect_uri=' + encodeURIComponent(AUTH_FUNC)
  window.location.href = url
}

function openForm(m) {
  mode.value = m
  error.value = ''
  showForm.value = true
}

async function submitForm() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  const r = mode.value === 'register'
    ? await register(email.value, password.value, name.value)
    : await loginEmail(email.value, password.value)
  busy.value = false
  if (r.ok) {
    showForm.value = false
  } else {
    error.value = r.error
  }
}

function closeNudge() {
  needAuth.value = false
}

function logout() {
  logoutAll()
  showForm.value = false
  needAuth.value = false
}
</script>

<template>
  <div class="auth-wrap">
    <button v-if="!user" class="login-btn" @click="loginYandex">Войти с Яндекс ID</button>
    <button v-if="!user" class="login-btn login-btn--soft" @click="openForm('login')">По email</button>

    <div v-if="user" class="login-btn user-chip" title="Нажми, чтобы выйти" @click="logout">
      👤 {{ user.name }}
    </div>

    <!-- гость потратил 5 сообщений — приглашение войти -->
    <div v-if="showNudge" class="auth-nudge">
      <span>Хочешь больше общения? Войди — и получи 30 сообщений в день ✨</span>
      <button class="nudge-btn" @click="openForm('login')">Войти</button>
      <button class="nudge-close" @click="closeNudge">✕</button>
    </div>

    <!-- форма email-входа / регистрации -->
    <div v-if="showForm" class="auth-form">
      <div class="auth-tabs">
        <button :class="{ active: mode === 'login' }" @click="mode = 'login'">Вход</button>
        <button :class="{ active: mode === 'register' }" @click="mode = 'register'">Регистрация</button>
      </div>
      <input v-if="mode === 'register'" v-model="name" placeholder="Как тебя звать?" maxlength="50" />
      <input v-model="email" type="email" placeholder="email" />
      <input v-model="password" type="password" placeholder="пароль (от 6 символов)" @keyup.enter="submitForm" />
      <div v-if="error" class="auth-error">{{ error }}</div>
      <button class="auth-submit" :disabled="busy" @click="submitForm">
        {{ busy ? 'Секунду…' : (mode === 'register' ? 'Создать аккаунт' : 'Войти') }}
      </button>
      <button class="auth-close" @click="showForm = false">✕</button>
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
.auth-form {
  position: fixed;
  top: 70px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(30, 30, 50, 0.95);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
  z-index: 70;
  width: 260px;
}
.auth-tabs {
  display: flex;
  gap: 6px;
}
.auth-tabs button {
  flex: 1;
  padding: 6px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  cursor: pointer;
}
.auth-tabs button.active {
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  color: #fff;
}
.auth-form input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font-size: 14px;
}
.auth-error {
  color: #ff8f8f;
  font-size: 13px;
}
.auth-submit {
  padding: 8px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  color: #fff;
  cursor: pointer;
}
.auth-submit:disabled {
  opacity: 0.6;
}
.auth-close {
  position: absolute;
  top: 6px;
  right: 10px;
  border: none;
  background: none;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
}
</style>
