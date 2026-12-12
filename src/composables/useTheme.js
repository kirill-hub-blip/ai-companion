/* ===== темы — как theme.js ===== */
import { ref } from 'vue'

const theme = ref(localStorage.getItem('angelTheme') || 'light')
let initialized = false

/* классы на body — стили завязаны именно на body.light / body.dark */
function applyToBody(tn){
  document.body.classList.toggle('dark', tn === 'dark')
  document.body.classList.toggle('light', tn === 'light')
}

export function setTheme(tn){
  theme.value = tn
  localStorage.setItem('angelTheme', tn)
  applyToBody(tn)
  /* иконка и смена заголовка — в SiteHeader и Landing */
}

export function useTheme(){
  if(!initialized){ initialized = true; applyToBody(theme.value) }
  return theme
}
