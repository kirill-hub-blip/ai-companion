import { ref } from 'vue'

/* открыта ли страница оферты */
export const showTerms = ref(false)

/* синхронизация с адресом: если в строке браузера #/offer — оферта открыта.
   Так прямая ссылка site/#/offer всегда открывает документы */
function syncFromHash() {
  showTerms.value = window.location.hash === '#/offer'
}

syncFromHash()
window.addEventListener('hashchange', syncFromHash)

/* закрытие: убираем хеш — срабатывает hashchange и страница закрывается */
export function closeTerms() {
  if (window.location.hash === '#/offer') {
    history.replaceState(null, '', window.location.pathname)
    showTerms.value = false
  } else {
    showTerms.value = false
  }
}

export function useTerms() {
  return { showTerms, closeTerms }
}
