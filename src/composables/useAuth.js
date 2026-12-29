/* ===== авторизация: регистрация, вход, токен, сессия ===== */
import { ref } from 'vue'

const ACCOUNT_URL = "https://functions.yandexcloud.net/d4e5h9lt18nbn9ih0lbo"

export const token = ref(localStorage.getItem('angel_token') || '')
export const userName = ref(localStorage.getItem('angel_name') || '')

function saveSession(tok, name){
  token.value = tok || ''
  userName.value = name || ''
  try{
    if(tok) localStorage.setItem('angel_token', tok)
    else localStorage.removeItem('angel_token')
    if(name) localStorage.setItem('angel_name', name)
    else localStorage.removeItem('angel_name')
  }catch(e){}
}

async function callAccount(action, email, password, name){
  const payload = { action, email, password, age_confirmed: true }
  if(name) payload.name = name
  const resp = await fetch(ACCOUNT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const data = await resp.json()
  if(resp.ok){
    saveSession(data.token, data.name || name || '')
    return { ok: true }
  }
  return { ok: false, error: data.error || 'Что-то пошло не так' }
}

export function useAuth(){
  async function register(email, password, name){
    return callAccount('register', email, password, name)
  }
  async function login(email, password){
    return callAccount('login', email, password)
  }
  function logout(){
    saveSession('', '')
  }
  return { token, userName, register, login, logout }
}
