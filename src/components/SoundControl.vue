<script setup>
/* кнопка звука и микшер — клик: вкл/выкл, долгое касание — микшер */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Sound from '../composables/useSound'
import { useI18n } from '../composables/useI18n'

const { t } = useI18n()
const wrap = ref(null)
const mixerOpen = ref(false)
let holdTimer = null
let holdFired = false

const volPct = computed(function(){ return Math.round(Sound.state.volume * 100) })
const isOn = computed(function(){ return !!Sound.state.enabled })

function onBtnClick(e){
  e.stopPropagation()
  if(holdFired){ holdFired = false; return }
  mixerOpen.value = true /* клик всегда открывает микшер — менять громкость удобнее, чем гадать */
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
  <div class="sc-wrap" ref="wrap">
    <button class="sc-btn" :title="t('soundHint')" aria-label="Настройки звука"
      @click="onBtnClick" @pointerdown="onDown" @pointerup="clearHold"
      @pointercancel="clearHold" @pointerleave="clearHold">

      <svg class="sc-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M4 9.5v5h3.2L12 19V5L7.2 9.5H4z" fill="currentColor"/>
        <path class="sc-wave" d="M15.5 9.2c.9.7 1.4 1.7 1.4 2.8s-.5 2.1-1.4 2.8"
              fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
              :class="{ hidden: !isOn }"/>
        <path class="sc-wave" d="M17.8 7c1.5 1.2 2.4 3 2.4 5s-.9 3.8-2.4 5"
              fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
              :class="{ hidden: !isOn }"/>
        <g v-if="!isOn">
          <line x1="15" y1="9" x2="21" y2="15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="21" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </svg>
    </button>

    <div class="sc-mixer" :class="{ show: mixerOpen }" @click.stop>
      <div class="sc-title">{{ t('volume') }}</div>
      <input type="range" class="sc-slider" min="0" max="100" step="1"
        aria-label="Уровень громкости" :value="volPct" @input="onVol">
      <div class="sc-value">{{ volPct }}%</div>
    </div>
  </div>
</template>

<style scoped>
.sc-wrap{
  position: relative;
  display: inline-flex;
}

.sc-btn{
  display: inline-flex; align-items: center; justify-content: center;
  width: 38px; height: 38px;
  border-radius: 50%;
  border: 1px solid var(--glass-border);
  background: var(--glass);
  cursor: pointer;
  transition: background .25s, transform .25s;
}
.sc-btn:hover{
  background: var(--glass-strong);
  transform: translateY(-2px);
}

/* иконка: в светлой теме тёмная, в тёмной — просто белая */
.sc-ico{ color: #4a3f5c; transition: color .3s ease; }
:global(body.dark) .sc-ico{ color: #ffffff; }

.sc-wave{ transition: opacity .25s ease; }
.sc-wave.hidden{ opacity: 0; }

/* ===== МИКШЕР ===== */
.sc-mixer{
  position: absolute;
  top: calc(100% + 10px);      /* выпадает ПОД кнопкой, вниз */
  right: -8px;                 /* выровнен по правому краю кнопки — не уезжает за экран в шапке */
  min-width: 200px;
  padding: 14px 18px;
  border-radius: 16px;
  background: var(--glass-strong);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  box-shadow: 0 10px 30px rgba(0,0,0,.3);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-6px);
  transition: opacity .22s ease, transform .22s ease, visibility 0s .22s;
  z-index: 500;
  text-align: center;
}
.sc-mixer.show{
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  transition: opacity .18s ease, transform .18s ease, visibility 0s;
}
/* панель открыта — курсор внутри ничего не закрывает, живёт пока не кликнешь мимо */

.sc-title{
  font-size: .8rem;
  opacity: .7;
  margin-bottom: 9px;
  letter-spacing: .4px;
}

.sc-slider{
  width: 100%;
  height: 5px;
  appearance: none;
  -webkit-appearance: none;
  border-radius: 3px;
  background: linear-gradient(90deg, var(--accent), var(--accent2));
  outline: none;
  cursor: pointer;
}
.sc-slider::-webkit-slider-thumb{
  appearance: none;
  -webkit-appearance: none;
  width: 16px; height: 16px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--accent);
  box-shadow: 0 2px 8px rgba(0,0,0,.25);
  cursor: grab;
  transition: transform .15s;
}
.sc-slider::-webkit-slider-thumb:hover{ transform: scale(1.15); }
.sc-slider::-moz-range-thumb{
  width: 16px; height: 16px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--accent);
  box-shadow: 0 2px 8px rgba(0,0,0,.25);
  cursor: grab;
}

.sc-value{
  margin-top: 8px;
  font-size: .82rem;
  font-weight: 600;
  opacity: .85;
}
</style>
