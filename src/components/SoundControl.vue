<script setup>
/* кнопка звука и микшер — как в sound.js: клик toggle, долгое касание — микшер */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Sound from '../composables/useSound'
import { useI18n } from '../composables/useI18n'

const { t } = useI18n()
const wrap = ref(null)
const mixerOpen = ref(false)
let holdTimer = null
let holdFired = false

const volPct = computed(function(){ return Math.round(Sound.state.volume * 100) })

function onBtnClick(e){
  e.stopPropagation()
  if(holdFired){ holdFired = false; return }
  Sound.toggle()
}
function onDown(e){
  if(e.pointerType !== 'touch') return
  holdFired = false
  holdTimer = setTimeout(function(){ holdFired = true; mixerOpen.value = true }, 400)
}
function clearHold(){
  if(holdTimer){ clearTimeout(holdTimer); holdTimer = null }
}
function onVol(e){
  Sound.setVolume(e.target.value / 100)
}
function onDocClick(e){
  if(wrap.value && !wrap.value.contains(e.target)) mixerOpen.value = false
}
onMounted(function(){ document.addEventListener('click', onDocClick) })
onBeforeUnmount(function(){ document.removeEventListener('click', onDocClick) })
</script>

<template>
  <div class="sound-wrap" ref="wrap">
    <button class="sound-btn" :title="t('soundHint')" aria-label="Настройки звука"
      @click="onBtnClick" @pointerdown="onDown" @pointerup="clearHold" @pointercancel="clearHold" @pointerleave="clearHold">
      {{ Sound.state.enabled ? '🔊' : '🔇' }}
    </button>
    <div class="mixer" :class="{ show: mixerOpen }" @click.stop>
      <div class="mixer-title">{{ t('volume') }}</div>
      <input type="range" class="vol-slider" min="0" max="100" step="1"
        aria-label="Уровень громкости" :value="volPct" @input="onVol" @click.stop>
      <div class="vol-value">{{ volPct }}%</div>
    </div>
  </div>
</template>
