<script setup>
import { ref } from 'vue'

const emit = defineEmits(['close'])

/* тарифы: единый источник правды, потом же ляжет в бэкенд */
const PLANS = [
  {
    key: 'guest',
    name: 'Гость',
    price: 'Бесплатно',
    period: '',
    desc: 'Познакомиться с героями',
    perks: ['30 сообщений в день', '10 картинок в день', '5 озвученных ответов в день'],
    btn: 'Вы здесь',
    current: true,
    accent: false
  },
  {
    key: 'daypass',
    name: 'Дневной пропуск',
    price: '149 ₽',
    period: 'на 24 часа',
    desc: 'День без ограничений',
    perks: ['250 сообщений в день', '10 картинок в день', '100 озвученных ответов', 'Действует сутки с момента оплаты'],
    btn: 'Оформить',
    current: false,
    accent: false
  },
  {
    key: 'plus',
    name: 'Плюс',
    price: '599 ₽',
    period: 'в месяц',
    desc: 'Для тех, кто вернулся',
    perks: ['50 сообщений в день', '10 картинок в день', '15 озвученных ответов', '30 дней доступа'],
    btn: 'Оформить',
    current: false,
    accent: false
  },
  {
    key: 'ultra',
    name: 'Ультра',
    price: '1490 ₽',
    period: 'в месяц',
    desc: 'Всё и щедро',
    perks: ['150 сообщений в день', '20 картинок в день', '80 озвученных ответов', 'Голос героя всегда с вами', '30 дней доступа'],
    btn: 'Оформить',
    current: false,
    accent: true
  }
]

/* пока оплаты нет: кнопка показывает «скоро», позже здесь будет вызов функции оплаты */
const pending = ref(null)
function choose(plan){
  if(plan.current) return
  pending.value = plan.key
  setTimeout(function(){ pending.value = null }, 2000)
}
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
          :class="{ accent: plan.accent, current: plan.current }">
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
          <button class="sub-btn"
            :class="{ current: plan.current, accent: plan.accent }"
            :disabled="pending === plan.key"
            @click="choose(plan)">
            {{ pending === plan.key ? 'Скоро…' : plan.btn }}
          </button>
        </div>
      </div>

      <p class="sub-note">Оплата банковской картой через ЮKassa. Отменить можно в любой момент.Доступ открывается автоматически сразу после успешной оплаты. Чек придёт на вашу почту..</p>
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
.sub-btn:disabled{ opacity: 0.7; cursor: wait; }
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
