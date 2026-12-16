<script setup>
import { ref } from 'vue'

const CLIENT_ID = '6db870bd40bd4b9abe0d995c8829c990'
const AUTH_FUNC = 'https://functions.yandexcloud.net/d4ef818fkgne7qfmo1ov'

const user = ref(null)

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
  const token = params.get('auth')
  if (token && token.includes('.')) {
    try {
      const payload = JSON.parse(b64uDecode(token.split('.')[0]))
      localStorage.setItem('angel_token', token)
      localStorage.setItem('angel_name', pickName(payload))
      user.value = payload
      window.history.replaceState({}, '', window.location.pathname)
    } catch (e) {}
  } else {
    const name = localStorage.getItem('angel_name')
    const savedToken = localStorage.getItem('angel_token')
    if (name && savedToken) user.value = { name }
  }
}
init()

function login() {
  const url = 'https://oauth.yandex.ru/authorize'
    + '?response_type=code'
    + '&client_id=' + encodeURIComponent(CLIENT_ID)
    + '&redirect_uri=' + encodeURIComponent(AUTH_FUNC)
  window.location.href = url
}

function logout() {
  localStorage.removeItem('angel_token')
  localStorage.removeItem('angel_name')
  user.value = null
}
</script>
<template>
  <button v-if="!user" class="login-btn" @click="login">Войти с Яндекс ID</button>
  <div v-else class="login-btn user-chip" title="Нажми, чтобы выйти" @click="logout">
    👤 {{ user.name }}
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
.user-chip {
  white-space: nowrap;
}
</style>

