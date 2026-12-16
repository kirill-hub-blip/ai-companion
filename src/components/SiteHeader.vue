<script setup>
import { useI18n } from '../composables/useI18n'
import { useTheme, setTheme } from '../composables/useTheme'
import Sound from '../composables/useSound'
import { showWink } from '../composables/useSky'
import SoundControl from './SoundControl.vue'
import LoginButton from './LoginButton.vue'

const { t } = useI18n()
const theme = useTheme()

function onThemeClick(){
  Sound.whoosh()
  setTheme(theme.value === 'light' ? 'dark' : 'light')
  if(Math.random() < 0.25) showWink()
}
</script>

<template>
  <header>
    <div class="logo">Angel <span>AI</span></div>
    <nav>
      <a href="#about">{{ t('navAbout') }}</a>
      <a href="#features">{{ t('navFeatures') }}</a>
      <a href="#heroes">{{ t('navHeroes') }}</a>
      <a href="#contacts">{{ t('navContacts') }}</a>
    </nav>
    <div class="header-right">
      <LoginButton />
      <SoundControl />
      <button id="themeBtn" :title="t('themeHint')" @click="onThemeClick">{{ theme === 'light' ? '🌙' : '🌇' }}</button>
    </div>
  </header>
</template>

<style scoped>
.login-btn {
  padding: 8px 16px;
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.login-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
