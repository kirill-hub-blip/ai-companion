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
      <button class="subs-btn" @click="showSubs = true">Подписка ✨</button>
      <LoginButton />
      <SoundControl />
      <button id="themeBtn" :title="t('themeHint')" @click="onThemeClick">
        {{ theme === 'light' ? '🌙' : '🌇' }}
      </button>
      <!-- Кнопка благотворительности -->
      <button class="charity-btn" @click="gotoCharity" aria-label="Благотворительность">
        ♥
      </button>
    </div>
  </header>
</template>

<script setup>
import { useI18n } from '../composables/useI18n'
import { useTheme, setTheme } from '../composables/useTheme'
import Sound from '../composables/useSound'
import { showWink } from '../composables/useSky'
import SoundControl from './SoundControl.vue'
import LoginButton from './LoginButton.vue'
import { showSubs } from '../composables/useSubs'

const { t } = useI18n()
const theme = useTheme()

function onThemeClick() {
  Sound.whoosh()
  setTheme(theme.value === 'light' ? 'dark' : 'light')
  if (Math.random() < 0.25) showWink()
}

function gotoCharity() {
  Sound.whoosh()
  // Пока просто алерт, чтобы не ломать роутер, если он ещё не настроен
  alert('Скоро здесь будет страница благотворительности!')
  
  // Когда настроишь роутер, раскомментируй эту строку и удали alert:
  // router.push('/charity')
}
</script>

<style scoped>
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.subs-btn {
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid rgba(255, 214, 150, 0.45);
  background: linear-gradient(90deg, rgba(255, 210, 150, 0.2), rgba(255, 178, 138, 0.2));
  color: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
}

.subs-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 16px rgba(255, 214, 150, 0.35);
  background: linear-gradient(90deg, rgba(255, 210, 150, 0.32), rgba(255, 178, 138, 0.32));
}

.charity-btn {
  padding: 8px 12px;
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  font-size: 20px; /* сердечко крупнее */
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
  line-height: 1;
}

.charity-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

/* Стили для LoginButton и SoundControl берутся из их собственных компонентов,
   но если нужно переопределить здесь — можно добавить ниже */
</style>
