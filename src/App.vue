<script setup>
import { onMounted } from 'vue'
import SkyBackground from './components/SkyBackground.vue'
import SiteHeader from './components/SiteHeader.vue'
import Landing from './components/Landing.vue'
import ChatScreen from './components/ChatScreen.vue'
import Welcome from './components/Welcome.vue'
import TermsPage from './components/TermsPage.vue'
import { useTheme } from './composables/useTheme'
import { useChat } from './composables/useChat'
import { useI18n } from './composables/useI18n'
import { useTerms, closeTerms } from './composables/useTerms'
import SubscriptionModal from './components/SubscriptionModal.vue'
import { showSubs } from './composables/useSubs'

/* применяет сохранённую тему к body (как setTheme(theme) в theme.js) */
useTheme()

const { chatOpen } = useChat()
const { t } = useI18n()
const { showTerms } = useTerms()

onMounted(function(){
  /* как applyLang(LANG) в chat.js: стартовый заголовок вкладки */
  document.title = t('docTitle')
})
</script>

<template>
  <SkyBackground />
  <SiteHeader />
  <!-- v-show вместо v-if: как style.display в оригинале — DOM и скролл не сбрасываются -->
  <Landing v-show="!chatOpen && !showTerms" />
  <!-- v-if: чат монтируется заново — анимация chatIn, как класс .open в оригинале -->
  <ChatScreen v-if="chatOpen" />
  <TermsPage v-if="showTerms" @close="closeTerms" />
  <Welcome />
  <SubscriptionModal v-if="showSubs" @close="showSubs = false" />
</template>
