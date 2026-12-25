<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from '../composables/useI18n'
import { useTheme } from '../composables/useTheme'
import { useChat } from '../composables/useChat'
import { moodClassOf } from '../composables/useMood'
import { HEROES } from '../data/heroes'

const { t } = useI18n()
const theme = useTheme()
const { openChat } = useChat()

/* смена заголовка с анимацией swapping — как updateHeroTitle в theme.js */
const swapping = ref(false)
const displayTheme = ref(theme.value)
watch(theme, function(nt){
  swapping.value = true
  setTimeout(function(){
    displayTheme.value = nt
    swapping.value = false
  }, 450)
})
const titleHtml = computed(function(){
  return t(displayTheme.value === 'light' ? 'heroTitleLight' : 'heroTitleDark')
})

const heroKeys = Object.keys(HEROES)
</script>

<template>
  <main id="site">
    <div class="hero-wrap">
      <div class="glass hero-panel">
        <h1 class="hero-title" id="heroTitle" :class="{ swapping: swapping }" v-html="titleHtml"></h1>
        <p class="hero-sub">{{ t('heroSub') }}</p>
        <a class="btn" href="#heroes">{{ t('startChat') }}</a>
      </div>
    </div>

    <section id="about">
      <div class="glass sec-head reveal"><h2>{{ t('aboutHead') }}</h2></div>
      <div class="glass about-text reveal">{{ t('aboutText') }}</div>
      <div class="about-cards">
        <div class="glass about-card reveal">
          <h3>{{ t('card1t') }}</h3>
          <p>{{ t('card1p') }}</p>
        </div>
        <div class="glass about-card reveal">
          <h3>{{ t('card2t') }}</h3>
          <p>{{ t('card2p') }}</p>
        </div>
        <div class="glass about-card reveal">
          <h3>{{ t('card3t') }}</h3>
          <p>{{ t('card3p') }}</p>
        </div>
      </div>
    </section>

    <section id="features">
      <div class="glass sec-head reveal"><h2>{{ t('featHead') }}</h2></div>
      <ul class="glass features reveal">
        <li v-for="n in 8" :key="n">{{ t('feat' + n) }}</li>
      </ul>
    </section>

    <section id="heroes">
      <div class="glass sec-head reveal"><h2>{{ t('heroesHead') }}</h2></div>
      <div class="heroes-grid">
        <div v-for="key in heroKeys" :key="key" class="glass hero-card reveal" :data-hero="key" @click="openChat(key)">
          <span class="ava">{{ HEROES[key].ava }}</span>
          <h3>
            <span>{{ t('name_' + key) }}</span>
            <span class="mood-dot" :class="moodClassOf(key)"></span>
          </h3>
          <p>{{ t('desc_' + key) }}</p>
        </div>
      </div>
    </section>

    <section id="contacts">
      <div class="glass sec-head reveal"><h2>{{ t('contactsHead') }}</h2></div>
      <div class="glass contacts reveal">
        <div>{{ t('contact1') }}</div>
        <div>{{ t('contact2') }}</div>
        <div>{{ t('contact3') }}</div>
      </div>
    </section>

<footer>
  <div>{{ t('footer') }}</div>
  <div class="footer-links">
    <a href="#/offer">Оферта и реквизиты</a>
  </div>
</footer>

  </main>
</template>
