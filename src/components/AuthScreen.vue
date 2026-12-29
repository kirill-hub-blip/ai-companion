<script setup>
import { ref, computed } from 'vue'
import { userName, useAuth } from '../composables/useAuth'
import { showAuth } from '../composables/useAccount'
import { needAuth } from '../composables/useChat'
import { useTerms } from '../composables/useTerms'

const CLIENT_ID = '6db870bd40bd4b9abe0d995c8829c990'
const AUTH_FUNC = 'https://functions.yandexcloud.net/d4ef818fkgne7qfmo1ov'

const { register, login: loginEmail } = useAuth()
const { showTerms } = useTerms()

/* форма email-входа */
const mode = ref('login')          /* login | register */
const email = ref('')
const password = ref('')
const name = ref('')
const ageOk = ref(false)           /* галочка 18+ для регистрации */
const docsOk = ref(false)          /* согласие на документы для регистрации */
const error = ref('')
const busy = ref(false)

const user = computed(() => userName.value ? { name: userName.value } : null)

function loginYandex() {
  const url = 'https://oauth.yandex.ru/authorize'
    + '?response_type=code'
    + '&client_id=' + encodeURIComponent(CLIENT_ID)
    + '&redirect_uri=' + encodeURIComponent(AUTH_FUNC)
  window.location.href = url
}

function openMode(m) {
  mode.value = m
  error.value = ''
}

function openDocs() {
  showTerms.value = true
}

async function submitForm() {
  if (busy.value) return
  /* 18+ и согласие проверяем на фронте для удобства, строгая проверка — на бэкенде */
  if (mode.value === 'register' && !ageOk.value) {
    error.value = 'Нужно подтвердить, что тебе есть 18 лет'
    return
  }
  if (mode.value === 'register' && !docsOk.value) {
    error.value = 'Нужно принять оферту и согласие на обработку данных'
    return
  }
  busy.value = true
  error.value = ''
  const r = mode.value === 'register'
    ? await register(email.value, password.value, name.value)
    : await loginEmail(email.value, password.value)
  busy.value = false
  if (r.ok) {
    showAuth.value = false
    needAuth.value = false
  } else {
    error.value = r.error
  }
}

function close() {
  showAuth.value = false
}
</script>

<template>
  <div class="auth-overlay" @click.self="close">
    <div class="auth-card">
      <button class="auth-x" @click="close">✕</button>

      <template v-if="!user">
        <div class="auth-ava">🌙</div>
        <h2 class="auth-title">Добро пожаловать в Angel AI</h2>
        <p class="auth-sub">Войди — и герои запомнят тебя. Гостю достаётся 15 сообщений, аккаунту — весь тариф и голоса героев.</p>

        <button class="auth-yandex" @click="loginYandex">
          <span class="y-logo">Я</span>
          Войти через Яндекс ID
        </button>

        <div class="auth-or"><span>или по почте</span></div>

        <div class="auth-tabs">
          <button :class="{ active: mode === 'login' }" @click="openMode('login')">Вход</button>
          <button :class="{ active: mode === 'register' }" @click="openMode('register')">Регистрация</button>
        </div>

        <input v-if="mode === 'register'" v-model="name" placeholder="Как тебя звать?" maxlength="50" />
        <input v-model="email" type="email" placeholder="email" />
        <input v-model="password" type="password" placeholder="пароль (от 6 символов)" @keyup.enter="submitForm" />
        <label v-if="mode === 'register'" class="age-check">
          <input type="checkbox" v-model="ageOk" />
          Мне есть 18 лет
        </label>
        <label v-if="mode === 'register'" class="age-check">
          <input type="checkbox" v-model="docsOk" />
          <span>Принимаю <a class="doc-link" @click.prevent="openDocs">оферту</a> и
          <a class="doc-link" @click.prevent="openDocs">согласие на обработку данных</a></span>
        </label>
        <div v-if="error" class="auth-error">{{ error }}</div>
        <button class="auth-submit" :disabled="busy" @click="submitForm">
          {{ busy ? 'Секунду…' : (mode === 'register' ? 'Создать аккаунт' : 'Войти') }}
        </button>
      </template>

      <template v-else>
        <div class="auth-ava">✨</div>
        <h2 class="auth-title">Ты уже с нами, {{ user.name }}</h2>
        <p class="auth-sub">Можно закрывать это окно и возвращаться к героям.</p>
        <button class="auth-submit" @click="close">Вернуться к героям</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.auth-overlay {
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 24, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
  padding: 16px;
  overflow-y: auto;
}
.auth-card {
  position: relative;
  background: linear-gradient(160deg, rgba(30, 34, 70, 0.95), rgba(16, 18, 44, 0.97));
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 30px 26px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;
}
.auth-x {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  cursor: pointer;
  font-size: 15px;
}
.auth-x:hover { background: rgba(255, 255, 255, 0.16); }
.auth-ava {
  font-size: 42px;
  line-height: 1;
}
.auth-title {
  color: white;
  font-size: 22px;
  margin: 0;
}
.auth-sub {
  color: rgba(255, 255, 255, 0.65);
  font-size: 14px;
  margin: 0 0 4px;
}
.auth-yandex {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 13px 16px;
  border: none;
  border-radius: 12px;
  background: #ffcc00;
  color: #1c1c1c;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.auth-yandex:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(255, 204, 0, 0.25);
}
.y-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: #1c1c1c;
  color: #ffcc00;
  font-weight: 800;
  font-size: 14px;
}
.auth-or {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 13px;
}
.auth-or::before,
.auth-or::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.14);
}
.auth-tabs {
  display: flex;
  gap: 6px;
}
.auth-tabs button {
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  cursor: pointer;
  font-size: 14px;
}
.auth-tabs button.active {
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  color: #fff;
}
.auth-card input {
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font-size: 14px;
  outline: none;
}
.auth-card input:focus {
  border-color: rgba(142, 123, 255, 0.6);
}
.age-check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  opacity: 0.85;
  cursor: pointer;
  text-align: left;
}
.age-check input {
  width: auto;
  cursor: pointer;
}
.doc-link {
  color: #b9a6ff;
  cursor: pointer;
  text-decoration: underline;
}
.auth-error {
  color: #ff8f8f;
  font-size: 13px;
}
.auth-submit {
  padding: 12px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.auth-submit:hover { transform: translateY(-1px); }
.auth-submit:disabled { opacity: 0.6; cursor: wait; }
</style>
