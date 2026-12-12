<script setup>
import { onMounted } from 'vue'
import { useChat, REACTS } from '../composables/useChat'
import { useI18n } from '../composables/useI18n'
import { moodClassOf } from '../composables/useMood'
import SoundControl from './SoundControl.vue'

const { t } = useI18n()
const {
  currentHeroKey, currentHero, msgs, typing, avaState,
  draft, confirmVisible, messagesEl, inputEl,
  counterText, inputEmpty,
  closeChat, send, askClear, confirmYes, confirmNo,
  onReact, clearReact, onBubbleTouch, onInputBlur
} = useChat()

/* как chatInput.focus() в openChat */
onMounted(function(){
  if(inputEl.value) inputEl.value.focus()
})
</script>

<template>
  <div id="chatScreen" class="open" :data-hero="currentHeroKey">
    <div class="chat-top">
      <button class="back-btn" id="backBtn" @click="closeChat">{{ t('back') }}</button>
      <div class="chat-who">
        <span class="ava" id="chatAva" :class="avaState">{{ currentHero.ava }}</span>
        <span id="chatName">{{ currentHero.name }}</span>
        <span class="mood-dot" id="chatMood" :class="moodClassOf(currentHeroKey)"></span>
      </div>
      <SoundControl />
      <button class="back-btn chat-clear" id="clearBtn" @click="askClear">{{ t('clearChat') }}</button>
    </div>

    <div id="messages" ref="messagesEl">
      <div v-for="(m, i) in msgs" :key="m.id" class="msg"
        :class="m.who" :data-hero="m.who === 'ai' ? currentHeroKey : undefined">
        <div class="bubble" @touchstart="onBubbleTouch($event, m)">
          <span class="btext">{{ m.text }}</span>
          <div class="react-panel" :class="{ below: i === 0, show: m.panelShow }">
            <button v-for="r in REACTS" :key="r" :data-r="r" @click="onReact($event, m, r)">{{ r }}</button>
          </div>
        </div>
        <button v-if="m.react" class="react-chip" :title="t('removeReact')" @click="clearReact(m)">{{ m.react }}</button>
      </div>
      <div v-if="typing" class="msg ai typing" :data-hero="currentHeroKey">
        <div class="bubble">
          <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        </div>
      </div>
    </div>

    <div class="clear-confirm" id="clearConfirm" v-show="confirmVisible">
      <span class="cc-text">{{ currentHero.ask }}</span>
      <div class="cc-btns">
        <button class="cc-yes" @click="confirmYes">{{ t('ccYes') }}</button>
        <button class="cc-no" @click="confirmNo">{{ t('ccNo') }}</button>
      </div>
    </div>

    <div class="chat-input-bar">
      <input id="chatInput" ref="inputEl" type="text" v-model="draft"
        :placeholder="t('ph')" autocomplete="off" :disabled="confirmVisible" @blur="onInputBlur" @keydown.enter="send">
      <button id="sendBtn" :class="{ pulse: inputEmpty }" @click="send">{{ t('send') }}</button>
    </div>
    <div class="chat-counter" id="chatCounter">{{ counterText }}</div>
  </div>
</template>
