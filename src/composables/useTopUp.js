/* ===== окно докупки лимитов: открывается мягко, когда герой прощается ===== */
import { ref } from 'vue'

export const showTopUp = ref(false)

export function openTopUp(delay){
  setTimeout(function(){ showTopUp.value = true }, delay || 0)
}

export function closeTopUp(){
  showTopUp.value = false
}

export function useTopUp(){
  return { showTopUp, openTopUp, closeTopUp }
}
