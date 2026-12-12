/* ===== настроение героев и личная история — как mood.js ===== */
import { reactive } from 'vue'

function loadMoodRaw(id){
  const v = parseInt(localStorage.getItem('angelMood_' + id) || '50', 10)
  return isNaN(v) ? 50 : Math.min(100, Math.max(0, v))
}

/* реактивные значения настроения — читаются точками в карточках и чате */
const moods = reactive({})
function ensureMood(id){
  if(!(id in moods)) moods[id] = loadMoodRaw(id)
}

export function moodClassOf(id){
  ensureMood(id)
  return moods[id] >= 65 ? 'warm' : (moods[id] <= 35 ? 'cold' : 'mid')
}

const WARM_WORDS = ['спасибо','спасибки','класс','люблю','супер','обожаю','молодец','прелесть','огонь','мур','рада','рад','thanks','thank','love','great','cool','awesome','nice','good','wonderful']
const RUDE_WORDS = ['дурак','тупой','ненавижу','заткнись','идиот','бесишь','глупый','stupid','idiot','hate','dumb','shut up','useless']

export function moodDelta(text){
  const s = text.toLowerCase()
  let warm = false, rude = false
  WARM_WORDS.forEach(function(w){ if(s.indexOf(w) >= 0) warm = true })
  RUDE_WORDS.forEach(function(w){ if(s.indexOf(w) >= 0) rude = true })
  if(warm && !rude) return 7
  if(rude && !warm) return -9
  return 0
}

export function bumpMood(delta, id){
  if(!id) return
  ensureMood(id)
  let m = moods[id]
  m = m + delta + (50 - m) * 0.04
  m = Math.min(100, Math.max(0, m))
  moods[id] = m
  localStorage.setItem('angelMood_' + id, String(Math.round(m)))
}

/* личная история каждого героя */
export function loadHistory(key){
  try{ return JSON.parse(localStorage.getItem('angelChat_' + key) || '[]') }
  catch(e){ return [] }
}
export function saveHistory(key, history){
  localStorage.setItem('angelChat_' + key, JSON.stringify(history))
}
