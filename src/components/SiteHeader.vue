<script setup>
import { useI18n } from '../composables/useI18n'
import { useTheme, setTheme } from '../composables/useTheme'
import Sound from '../composables/useSound'
import { showWink } from '../composables/useSky'
import SoundControl from './SoundControl.vue'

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
      <SoundControl />
      <button id="themeBtn" :title="t('themeHint')" @click="onThemeClick">{{ theme === 'light' ? '🌙' : '🌇' }}</button>
    </div>
  </header>
</template>
