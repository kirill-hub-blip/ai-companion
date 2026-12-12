import { createApp } from 'vue'
import App from './App.vue'

/* порядок как в оригинале: base → site → chat */
import './assets/css/base.css'
import './assets/css/site.css'
import './assets/css/chat.css'

/* как applyLang в i18n.js */
document.documentElement.lang = 'ru'

createApp(App).mount('#app')
