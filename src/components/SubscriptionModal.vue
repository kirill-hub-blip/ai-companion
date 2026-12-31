<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['close'])

/* адрес функции оплаты (angel-payment) */
const PAY_URL = 'https://functions.yandexcloud.net/d4ehmlntq6tpnnj79ava'

/* соответствие планов на фронте и тарифов в бэкенде */
const TARIFF_MAP = {
  daypass: 'day_pass',
  plus: 'plus_month',
  ultra: 'ultra_month',
}

/* какой plan возвращает бэкенд для каждого ключа */
const PLAN_OF_KEY = {
  daypass: 'day',
  plus: 'plus',
  ultra: 'ultra',
}

/* порядок тарифов: младше = ниже */
const PLAN_RANK = { day: 1, plus: 2, ultra: 3 }

const PLANS = [
  {
    key: 'guest',
    name: 'Гость',
    price: 'Бесплатно',
    period: '',
    desc: 'Познакомиться с героями',
    perks: ['15 сообщений'],
    btn: 'Вы здесь',
    accent: false
  },
  {
    key: 'daypass',
    name: 'Дневной пропуск',
    price: '149 ₽',
    period: 'на 24 часа',
    desc: 'День без ограничений',
    perks: ['150 сообщений', '3 картинки в день', '30 озвученных ответов', 'Действует сутки с момента оплаты'],
    btn: 'Оформить',
    accent: false
  },
  {
    key: 'plus',
    name: 'Плюс',
    price: '599 ₽',
    period: 'в месяц',
    desc: 'Для тех, кто вернулся',
    perks: ['1500 сообщений в месяц', '25 картинок в месяц', '250 озвученных ответов в месяц', '30 дней доступа'],
    btn: 'Оформить',
    accent: false
  },
  {
    key: 'ultra',
    name: 'Ультра',
    price: '1490 ₽',
    period: 'в месяц',
    desc: 'Всё и щедро',
    perks: ['4000 сообщений в месяц', '40 картинок в месяц', '600 озвученных ответов в месяц', '30 дней доступа'],
    btn: 'Оформить',
    accent: true
  }
]

const pending = ref(null)
const errorMsg = ref('')
const myPlan = ref('')
const myPlanUntil = ref('')

function getToken() {
  return localStorage.getItem('angel_token')
}

/* активен ли у пользователя именно этот тариф */
function isOwned(key) {
  if (!myPlan.value || !myPlanUntil.value) return false
  if (new Date(myPlanUntil.value) < new Date()) return false
  return myPlan.value === PLAN_OF_KEY[key]
}

/* тариф не выше текущего активного — покупать нельзя */
function isBlocked(key) {
  if (key === 'guest') return false
  if (!myPlan.value || !myPlanUntil.value) return false
  if (new Date(myPlanUntil.value) < new Date()) return false
  const cur = PLAN_RANK[myPlan.value] || 0
  const target = PLAN_RANK[PLAN_OF_KEY[key]] || 0
  return target <= cur
}

/* подсветка «вы здесь»: гость без тарифа либо активный тариф */
function isHere(key) {
  if (key === 'guest') return !myPlan.value
  return isOwned(key)
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

function showError(text) {
  errorMsg.value = text
  setTimeout(function () { errorMsg.value = '' }, 4000)
}

/* спрашиваем у бэкенда текущий тариф пользователя */
async function loadMyPlan() {
  const token = getToken()
  if (!token) return
  try {
    const res = await fetch(PAY_URL + '?action=me&token=' + encodeURIComponent(token))
    const data = await res.json()
    if (data.plan && data.plan_until) {
      myPlan.value = data.plan
      myPlanUntil.value = data.plan_until
    }
  } catch (e) {
    /* если не получилось — просто покажем кнопки как раньше */
  }
}

async function choose(plan) {
  if (plan.key === 'guest' || isOwned(plan.key) || isBlocked(plan.key)) return
  const token = getToken()
  if (!token) {
    showError('Сначала войдите в аккаунт')
    return
  }
  pending.value = plan.key
  errorMsg.value = ''
  try {
    const res = await fetch(PAY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tariff: TARIFF_MAP[plan.key],
        token: token,
        return_url: window.location.origin + window.location.pathname + '?payment=return',
      }),
    })
    const data = await res.json()
    if (data.error === 'already_active') {
      myPlan.value = data.plan
      myPlanUntil.value = data.plan_until
      showError('У вас уже активна подписка ✨')
      pending.value = null
      return
    }
    if (data.confirmation_url) {
      localStorage.setItem('pending_payment', data.payment_id)
      window.location.href = data.confirmation_url
      return
    }
    if (data.error === 'bad_token' || data.error === 'no_token') {
      showError('Сессия устарела, войдите заново')
    } else {
      showError('Не удалось создать платёж, попробуйте позже')
    }
  } catch (e) {
    showError('Не удалось связаться с оплатой, попробуйте позже')
  }
  pending.value = null
}

/* проверка платежа после возвращения с оплаты */
function checkReturn() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('payment') !== 'return') return
  const paymentId = localStorage.getItem('pending_payment')
  if (!paymentId) return
  localStorage.removeItem('pending_payment')
  window.history.replaceState({}, '', window.location.pathname)

  fetch(PAY_URL + '?action=status&payment_id=' + encodeURIComponent(paymentId))
    .then(function (r) { return r.json() })
    .then(function (data) {
      if (data.status === 'paid') {
        alert('Оплата прошла! Тариф активирован ✨')
        loadMyPlan()
      } else {
        alert('Платёж пока не подтверждён. Статус: ' + (data.status || 'неизвестен') + '. Если оплатили — проверьте через минуту.')
      }
    })
    .catch(function () {})
}

onMounted(function () {
  checkReturn()
  loadMyPlan()
})
</script>

<template>
  <div class="sub-overlay" @click.self="emit('close')">
    <div class="sub-modal">
      <button class="sub-close" @click="emit('close')">✕</button>
      <h2 class="sub-title">Открой героев полностью ✨</h2>
      <p class="sub-subtitle">Больше сообщений, голос героев и генерации картинок</p>

      <div class="sub-grid">
        <div v-for="plan in PLANS" :key="plan.key"
          class="sub-card"
          :class="{ accent: plan.accent, current: isHere(plan.key), owned: isOwned(plan.key) }">
          <div v-if="plan.accent" class="sub-badge">Выбор пользователей</div>
          <div class="sub-card-name">{{ plan.name }}</div>
          <div class="sub-card-price">
            <span class="sub-price">{{ plan.price }}</span>
            <span v-if="plan.period" class="sub-period">{{ plan.period }}</span>
          </div>
          <div class="sub-card-desc">{{ plan.desc }}</div>
          <ul class="sub-perks">
            <li v-for="perk in plan.perks" :key="perk">{{ perk }}</li>
          </ul>

          <button v-if="plan.key !== 'guest' && isOwned(plan.key)"
            class="sub-btn owned" disabled>
            Активен до {{ formatDate(myPlanUntil) }}
          </button>

          <button v-else-if="plan.key !== 'guest' && isBlocked(plan.key)"
            class="sub-btn owned" disabled>
            Уже включено
          </button>

          <button v-else class="sub-btn"
            :class="{ current: isHere(plan.key), accent: plan.accent }"
            :disabled="pending === plan.key"
            @click="choose(plan)">
            {{ pending === plan.key ? 'Скоро…' : plan.btn }}
          </button>
        </div>
      </div>

      <p v-if="errorMsg" class="sub-error">{{ errorMsg }}</p>

      <p class="sub-note">Оплата активирует тариф на 30 дней (пропуск — на 24 часа) с момента оплаты.
Не продлевается автоматически. Вернём деньги, если не потратил ни одного
сообщения — напиши на angelai.help@yandex.ru</p>
    </div>
  </div>
</template>

<style>
.sub-overlay{
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 24, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
  overflow-y: auto;
}
.sub-modal{
  position: relative;
  background: linear-gradient(160deg, rgba(30, 34, 70, 0.95), rgba(16, 18, 44, 0.97));
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 28px 24px;
  max-width: 960px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
}
.sub-close{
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
.sub-close:hover{ background: rgba(255, 255, 255, 0.16); }
.sub-title{
  color: white;
  font-size: 24px;
  margin: 0 0 6px;
  text-align: center;
}
.sub-subtitle{
  color: rgba(255, 255, 255, 0.65);
  font-size: 14px;
  margin: 0 0 22px;
  text-align: center;
}
.sub-grid{
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}
.sub-card{
  position: relative;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.sub-card:hover{
  transform: translateY(-3px);
  border-color: rgba(255, 255, 255, 0.28);
}
.sub-card.accent{
  border-color: rgba(255, 214, 150, 0.5);
  box-shadow: 0 0 24px rgba(255, 214, 150, 0.18);
}
.sub-card.current{
  border-color: rgba(140, 255, 190, 0.35);
}
.sub-card.owned{
  border-color: rgba(255, 214, 150, 0.5);
}
.sub-badge{
  position: absolute;
  top: -10px;
  right: 12px;
  background: linear-gradient(90deg, #ffd296, #ffb28a);
  color: #2a1c08;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 10px;
}
.sub-card-name{
  color: white;
  font-size: 17px;
  font-weight: 700;
}
.sub-card-price{
  margin: 8px 0 2px;
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.sub-price{
  color: white;
  font-size: 26px;
  font-weight: 800;
}
.sub-period{
  color: rgba(255, 255, 255, 0.55);
  font-size: 13px;
}
.sub-card-desc{
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  margin-bottom: 12px;
}
.sub-perks{
  list-style: none;
  margin: 0 0 16px;
  padding: 0;
  flex: 1;
}
.sub-perks li{
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  padding: 4px 0 4px 20px;
  position: relative;
}
.sub-perks li::before{
  content: '✦';
  position: absolute;
  left: 0;
  color: rgba(255, 214, 150, 0.8);
}
.sub-btn{
  border-radius: 12px;
  padding: 11px 12px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.08);
  color: white;
  transition: transform 0.2s ease, background 0.2s ease;
}
.sub-btn:hover:not(:disabled){
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.16);
}
.sub-btn.accent{
  background: linear-gradient(90deg, #ffd296, #ffb28a);
  border-color: transparent;
  color: #2a1c08;
}
.sub-btn.current{
  cursor: default;
  background: rgba(140, 255, 190, 0.12);
  border-color: rgba(140, 255, 190, 0.4);
  color: #b8ffe0;
}
.sub-btn.owned{
  cursor: default;
  background: rgba(255, 214, 150, 0.10);
  border-color: rgba(255, 214, 150, 0.4);
  color: #ffd9a0;
}
.sub-btn:disabled{ opacity: 0.7; cursor: wait; }
.sub-error{
  color: #ffb28a;
  font-size: 13px;
  margin: 12px 0 0;
  text-align: center;
}
.sub-note{
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  margin: 18px 0 0;
  text-align: center;
}
@media (max-width: 640px){
  .sub-grid{ grid-template-columns: 1fr 1fr; }
  .sub-title{ font-size: 20px; }
}
@media (max-width: 460px){
  .sub-grid{ grid-template-columns: 1fr; }
}
</style>
