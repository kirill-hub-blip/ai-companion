<script setup>
import { showTopUp, closeTopUp } from '../composables/useTopUp'

const emit = defineEmits(['go-tariffs'])

function goTariffs(){
  closeTopUp()
  emit('go-tariffs')
}
</script>

<template>
  <div v-if="showTopUp" class="topup-overlay" @click.self="closeTopUp">
    <div class="topup-modal">
      <button class="topup-close" @click="closeTopUp">✕</button>
      <div class="topup-ava">🌙</div>
      <h2 class="topup-title">Сообщения закончились</h2>
      <p class="topup-sub">Героям не хватает сил на этот период. Продли тариф —
      и разговор продолжится с того места, где остановились.</p>

      <button class="topup-btn" @click="goTariffs">
        Продлить или выбрать тариф ✨
      </button>
      <button class="topup-later" @click="closeTopUp">Потом</button>

      <p class="topup-note">Оплата активирует тариф на 30 дней (пропуск — на 24 часа) с момента оплаты.
Не продлевается автоматически. Вернём деньги, если не потратил ни одного
сообщения — напиши на angelai.help@yandex.ru</p>
    </div>
  </div>
</template>

<style scoped>
.topup-overlay{
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 24, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1010;
  padding: 16px;
}
.topup-modal{
  position: relative;
  background: linear-gradient(160deg, rgba(30, 34, 70, 0.95), rgba(16, 18, 44, 0.97));
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 30px 26px;
  width: 100%;
  max-width: 380px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;
}
.topup-close{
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
.topup-close:hover{ background: rgba(255, 255, 255, 0.16); }
.topup-ava{ font-size: 40px; line-height: 1; }
.topup-title{ color: white; font-size: 21px; margin: 0; }
.topup-sub{
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin: 0;
  line-height: 1.55;
}
.topup-btn{
  padding: 13px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(90deg, #ffd296, #ffb28a);
  color: #2a1c08;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.topup-btn:hover{
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(255, 178, 138, 0.3);
}
.topup-later{
  padding: 10px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: rgba(255, 255, 255, 0.55);
  font-size: 14px;
  cursor: pointer;
}
.topup-later:hover{ color: rgba(255, 255, 255, 0.85); }
.topup-note{
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  margin: 4px 0 0;
  line-height: 1.5;
}
</style>
