<script setup>
import { onMounted, ref } from 'vue'
import { useChat, REACTS, needAuth } from '../composables/useChat'
import { useI18n } from '../composables/useI18n'
import { moodClassOf } from '../composables/useMood'
import { HEROES } from '../data/heroes'
import SoundControl from './SoundControl.vue'
import { useSpeech } from '../composables/useSpeech'
// 1. Импорт панели художника
import ArtistPanel from './ArtistPanel.vue'

const { t } = useI18n()
const {
  currentHeroKey, currentHero, msgs, typing, avaState,
  draft, confirmVisible, messagesEl, inputEl,
  counterText, inputEmpty,
  openChat, closeChat, send, askClear, confirmYes, confirmNo,
  onReact, clearReact, onBubbleTouch, onInputBlur
} = useChat()

/* озвучка: кнопка-тумблер рядом с «Отправить» + демо-голос героя в шапке */
const { isSpeakingEnabled, toggle: toggleSpeech, speakDemo, currentKey, playing } = useSpeech()

// 2. Переменная для управления видимостью панели
const showArtistPanel = ref(false)

/* поле и кнопка заблокированы и при подтверждении очистки, и при исчерпанном лимите */
const locked = function(){ return confirmVisible.value || needAuth.value }

/* все герои для мини-переключателя в шапке чата */
const heroKeys = Object.keys(HEROES)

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

      <!-- демо-голос текущего героя: бесплатный статичный mp3 -->
      <button class="voice-demo-btn" :class="{ active: playing && currentKey === currentHeroKey }"
        :title="'Послушать голос: ' + currentHero.name"
        @click="speakDemo(currentHeroKey)">
        🎙
      </button>

      <!-- мини-переключатель героев: текущий подсвечен, остальные зовут к себе -->
      <div class="hero-switch">
        <button v-for="key in heroKeys" :key="key"
          class="hero-switch-btn"
          :class="{ active: key === currentHeroKey }"
          :data-hero="key"
          :title="t('name_' + key)"
          @click="openChat(key)">{{ HEROES[key].ava }}</button>
      </div>

      <!-- 3. Кнопка переключения панели художника -->
      <button 
        class="back-btn artist-toggle-btn" 
        @click="showArtistPanel = !showArtistPanel"
        title="Открыть панель художника"
      >
        {{ showArtistPanel ? '🖼 Скрыть художника' : '🎨 Художник' }}
      </button>

      <SoundControl />
      <button class="back-btn chat-clear" id="clearBtn" @click="askClear">{{ t('clearChat') }}</button>
    </div>

    <!-- 4. Сама панель художника (появляется над чатом) -->
    <ArtistPanel v-if="showArtistPanel" class="artist-panel-wrapper" />

    <div id="messages" ref="messagesEl">
      <div v-for="(m, i) in msgs" :key="m.id" class="msg"
        :class="m.who" :data-hero="m.who === 'ai' ? currentHeroKey : undefined">
        <div class="bubble" @touchstart="onBubbleTouch($event, m)">
          <!-- если Художник ещё рисует -->
          <template v-if="m.isImagePending">
            <span class="btext">{{ m.text }}</span>
            <div class="painting-loader"><span></span><span></span><span></span></div>
          </template>
          <!-- если картинка готова -->
          <template v-else-if="m.image">
            <img :src="m.image" alt="Арт от Художника" class="ai-image">
            <span class="btext ai-image-caption">{{ m.text }}</span>
          </template>
          <!-- обычный текст -->
          <template v-else>
            <span class="btext">{{ m.text }}</span>
            <div class="react-panel" :class="{ below: i === 0, show: m.panelShow }">
              <button v-for="r in REACTS" :key="r" :data-r="r" @click="onReact($event, m, r)">{{ r }}</button>
            </div>
          </template>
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
        :placeholder="t('ph')" autocomplete="off" :disabled="locked()"
        :class="{ locked: needAuth }" @blur="onInputBlur" @keydown.enter="send">
      <button class="voice-toggle" :class="{ active: isSpeakingEnabled }"
        @click="toggleSpeech()" :title="isSpeakingEnabled ? 'Выключить озвучку' : 'Включить озвучку'">
        {{ isSpeakingEnabled ? '🔊' : '🔇' }}
      </button>
      <button id="sendBtn" :class="{ pulse: inputEmpty && !needAuth, locked: needAuth }"
        :disabled="locked()" @click="send">{{ t('send') }}</button>
    </div>
    <div class="chat-counter" id="chatCounter" :class="{ 'limit-hit': needAuth }">{{ counterText }}</div>
  </div>
</template>

<style>
/* мини-переключатель героев в шапке чата */
.hero-switch{
  display: flex;
  gap: 6px;
  margin-left: 4px;
}
.hero-switch-btn{
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  font-size: 19px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
  opacity: 0.65;
}
.hero-switch-btn:hover{
  transform: translateY(-2px);
  opacity: 1;
}
.hero-switch-btn.active{
  opacity: 1;
  border-color: rgba(255, 255, 255, 0.55);
  background: rgba(255, 255, 255, 0.14);
  box-shadow: 0 0 14px rgba(140, 150, 255, 0.35);
}
/* лёгкий цветовой намёк на героя через data-hero */
.hero-switch-btn[data-hero="angel"]{ background: rgba(255, 214, 150, 0.10); }
.hero-switch-btn[data-hero="luna"]{ background: rgba(180, 160, 255, 0.12); }
.hero-switch-btn[data-hero="guardian"]{ background: rgba(160, 200, 255, 0.10); }
.hero-switch-btn[data-hero="neko"]{ background: rgba(255, 170, 200, 0.10); }
.hero-switch-btn[data-hero="artist"]{ background: rgba(255, 180, 150, 0.12); }

/* картинка в пузыре сообщения */
.ai-image{
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  display: block;
  margin-bottom: 8px;
}
.ai-image-caption{
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  text-align: center;
}
/* три капли-краски, пока Художник рисует */
.painting-loader{
  display: flex;
  gap: 6px;
  margin-top: 8px;
}
.painting-loader span{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 180, 150, 0.85);
  animation: paint-bounce 1.2s infinite ease-in-out;
}
.painting-loader span:nth-child(2){ animation-delay: 0.15s; background: rgba(180, 160, 255, 0.85); }
.painting-loader span:nth-child(3){ animation-delay: 0.3s; background: rgba(255, 214, 150, 0.85); }
@keyframes paint-bounce{
  0%, 80%, 100%{ transform: translateY(0); opacity: 0.6; }
  40%{ transform: translateY(-6px); opacity: 1; }
}

/* блокировка при исчерпанном лимите — тускло и ясно */
#chatInput.locked{
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(0.7);
}
#sendBtn.locked{
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(0.7);
  box-shadow: none;
}
#sendBtn.locked:active{
  transform: none;
}
/* счётчик при исчерпанном лимите — мягкое красное свечение */
.chat-counter.limit-hit{
  color: #ff6b81;
}

/* 5. Новые стили для кнопки и панели */
.artist-toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
  margin-right: 6px;
  white-space: nowrap;
}
.artist-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.artist-panel-wrapper {
  margin: 15px 20px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.4); /* Чуть темнее, чтобы контрастировало с фоном чата */
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(4px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

/* кнопка озвучки рядом с «Отправить» */
.voice-toggle{
  height: 42px;
  min-width: 46px;
  border-radius: 21px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  font-size: 18px;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.voice-toggle:hover{
  background: rgba(255, 255, 255, 0.16);
  transform: translateY(-1px);
}
.voice-toggle.active{
  background: rgba(255, 214, 150, 0.22);
  border-color: rgba(255, 214, 150, 0.55);
  box-shadow: 0 0 14px rgba(255, 214, 150, 0.35);
}

/* кнопка прослушивания голоса героя в шапке чата */
.voice-demo-btn{
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  font-size: 17px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
  opacity: 0.65;
  flex-shrink: 0;
}
.voice-demo-btn:hover{
  transform: translateY(-2px);
  opacity: 1;
}
.voice-demo-btn.active{
  opacity: 1;
  border-color: rgba(160, 160, 255, 0.7);
  background: rgba(120, 120, 255, 0.18);
  box-shadow: 0 0 14px rgba(140, 150, 255, 0.35);
}
</style>
