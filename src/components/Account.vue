<script setup>
import { computed } from 'vue'
import { userName, useAuth } from '../composables/useAuth'
import { showAccount, userPlan, PLAN_NAMES, isSubscriber } from '../composables/useAccount'
import { msgUsed, msgLimit } from '../composables/useChat'
import { showSubs } from '../composables/useSubs'

const { logout } = useAuth()

const name = computed(function(){ return userName.value || 'Путник' })
const initial = computed(function(){ return name.value.charAt(0).toUpperCase() })

const planName = computed(function(){ return PLAN_NAMES[userPlan.value] || 'Гость' })
const sub = computed(function(){ return isSubscriber() })

/* счётчик приходит с сервера в каждом ответе чата */
const left = computed(function(){
  if(msgLimit.value !== null && msgUsed.value !== null){
    return Math.max(0, msgLimit.value - msgUsed.value)
  }
  return null
})
const total = computed(function(){ return msgLimit.value })

function doLogout(){
  logout()
  showAccount.value = false
}
function close(){ showAccount.value = false }
function openSubs(){
  showAccount.value = false
  showSubs.value = true
}
</script>

<template>
  <div class="acc-overlay" @click.self="close">
    <div class="acc-card">
      <button class="acc-x" @click="close">✕</button>
      <h2 class="acc-title">Личный кабинет</h2>

      <div class="acc-profile">
        <div class="acc-ava">{{ initial }}</div>
        <div class="acc-who">
          <div class="acc-name">{{ name }}</div>
          <div class="acc-plan" :class="{ subscribed: sub }">{{ planName }}</div>
        </div>
      </div>

      <div class="acc-block">
        <div class="acc-row">
          <span>Сообщений осталось</span>
          <strong v-if="left !== null">{{ left }} из {{ total }}</strong>
          <strong v-else>—</strong>
        </div>
        <div class="acc-hint" v-if="left === null">Счётчик появится после первого сообщения герою ✨</div>
      </div>

      <!-- докупка видна только подписчикам: гости сначала оформляют тариф -->
      <div v-if="sub" class="acc-block">
        <div class="acc-row">
          <span>Докупка лимитов</span>
          <span class="acc-soon">скоро</span>
        </div>
        <div class="acc-hint">Пакет сообщений появится сразу после подключения оплаты.</div>
      </div>

      <div v-else class="acc-block acc-block-cta">
        <p class="acc-cta-text">Тарифы открывают голоса героев, картинки и большие лимиты.</p>
        <button class="acc-cta" @click="openSubs">Открыть героев полностью ✨</button>
      </div>

      <button class="acc-logout" @click="doLogout">Выйти из аккаунта</button>
    </div>
  </div>
</template>

<style scoped>
.acc-overlay {
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 24, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  padding: 16px;
  overflow-y: auto;
}
.acc-card {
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
  gap: 16px;
}
.acc-x {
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
.acc-x:hover { background: rgba(255, 255, 255, 0.16); }
.acc-title {
  color: white;
  font-size: 22px;
  margin: 0;
  text-align: center;
}
.acc-profile {
  display: flex;
  align-items: center;
  gap: 14px;
}
.acc-ava {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #8e7bff, #c47bff);
  box-shadow: 0 6px 20px rgba(142, 123, 255, 0.35);
  flex-shrink: 0;
}
.acc-who {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.acc-name {
  color: white;
  font-size: 18px;
  font-weight: 700;
}
.acc-plan {
  align-self: flex-start;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.75);
}
.acc-plan.subscribed {
  background: rgba(140, 255, 190, 0.14);
  color: #b8ffe0;
}
.acc-block {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 14px 16px;
}
.acc-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.75);
  font-size: 14px;
}
.acc-row strong {
  color: white;
}
.acc-hint {
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}
.acc-soon {
  font-size: 12px;
  font-weight: 700;
  color: rgba(255, 214, 150, 0.9);
}
.acc-block-cta {
  text-align: center;
}
.acc-cta-text {
  margin: 0 0 12px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 13px;
}
.acc-cta {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(90deg, #ffd296, #ffb28a);
  color: #2a1c08;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.acc-cta:hover { transform: translateY(-1px); }
.acc-logout {
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 143, 143, 0.35);
  background: rgba(255, 143, 143, 0.08);
  color: #ffb0b0;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.acc-logout:hover {
  background: rgba(255, 143, 143, 0.16);
}
</style>
