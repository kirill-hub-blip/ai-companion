/* ===== кабинет, экран входа, план подписки ===== */
import { ref } from 'vue'

/* показывать ли экран входа (AuthScreen) */
export const showAuth = ref(false)
/* показывать ли личный кабинет (Account) */
export const showAccount = ref(false)

/* план пользователя. Пока оплата не подключена, план живёт в localStorage —
   когда ЮKassa заработает, бэкенд будет присылать его вместе с лимитами */
export const userPlan = ref(localStorage.getItem('angel_plan') || 'guest')

export const PLAN_NAMES = {
  guest: 'Гость',
  daypass: 'Дневной пропуск',
  plus: 'Плюс',
  ultra: 'Ультра'
}

export function setPlan(key){
  userPlan.value = key
  try{ localStorage.setItem('angel_plan', key) }catch(e){}
}

export function isSubscriber(){
  return userPlan.value !== 'guest'
}
