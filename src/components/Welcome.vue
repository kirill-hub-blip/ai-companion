<script setup>
import { ref } from 'vue'
import { useI18n } from '../composables/useI18n'
import Sound from '../composables/useSound'

const { t } = useI18n()
const visible = ref(localStorage.getItem('angelWelcomed') !== 'yes')

function enter(){
  localStorage.setItem('angelWelcomed', 'yes')
  visible.value = false
  Sound.tick()
}
</script>

<template>
  <div id="welcome" :class="{ show: visible }">
    <div class="glass welcome-panel">
      <h2>{{ t('welcomeTitle') }}</h2>
      <p>{{ t('welcomeText') }}</p>
      <button class="btn" @click="enter">{{ t('welcomeBtn') }}</button>
    </div>
  </div>
</template>
