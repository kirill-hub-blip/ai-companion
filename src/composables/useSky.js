/* ===== звёзды, метеоры, параллакс, reveal, пасхалка — как sky.js ===== */
import { ref, reactive } from 'vue'

/* пасхалка — Луна подмигивает */
const WINKS = [
  'Ты тоже видишь сны, которые не рассказываешь? 🌙',
  'Луна видела твой взгляд сегодня. Он был тёплым.',
  'Тсс… между нами: звёзды болтают о тебе по ночам.'
]

const wink = reactive({ mounted: false, shown: false, text: '' })
export function showWink(){
  if(wink.mounted) return
  wink.mounted = true
  wink.shown = false
  wink.text = WINKS[Math.floor(Math.random() * WINKS.length)]
  requestAnimationFrame(function(){ wink.shown = true })
  setTimeout(function(){ wink.shown = false }, 3400)
  setTimeout(function(){ wink.mounted = false }, 4100)
}

export function useSky(skyEl){
  const stars = ref([])
  const meteors = ref([])
  let meteorTimer = null
  let meteorId = 0
  let parallaxQueued = false
  let io = null
  let mo = null

  /* звёзды */
  for(let i = 0; i < 120; i++){
    stars.value.push({
      key: i,
      size: Math.random() * 2.2 + 1,
      left: Math.random() * 100,
      top: Math.random() * 70,
      delay: Math.random() * 4,
      dur: 3 + Math.random() * 4
    })
  }

  /* падающие звёзды — и метеор зажигает героя */
  function spawnMeteor(){
    meteorId++
    const id = meteorId
    meteors.value.push({
      id: id,
      left: Math.random() * 70,
      top: Math.random() * 40,
      ang: -(20 + Math.random() * 25) + 'deg',
      dx: (140 + Math.random() * 160) + 'px',
      dy: (90 + Math.random() * 110) + 'px'
    })
    setTimeout(function(){
      meteors.value = meteors.value.filter(function(m){ return m.id !== id })
    }, 1500)
    if(Math.random() < 0.45){
      const cards = Array.from(document.querySelectorAll('.hero-card')).filter(function(c){
        const r = c.getBoundingClientRect()
        return r.bottom > 60 && r.top < window.innerHeight && r.left < window.innerWidth
      })
      if(cards.length){
        const card = cards[Math.floor(Math.random() * cards.length)]
        const ava = card.querySelector('.ava')
        ava.classList.remove('meteorGlow')
        void ava.offsetWidth
        ava.classList.add('meteorGlow')
        setTimeout(function(){ ava.classList.remove('meteorGlow') }, 1700)
      }
    }
    meteorTimer = setTimeout(spawnMeteor, 2500 + Math.random() * 4500)
  }

  /* параллакс неба: звёзды движутся медленнее контента */
  function onScroll(){
    if(parallaxQueued) return
    parallaxQueued = true
    requestAnimationFrame(function(){
      if(skyEl.value) skyEl.value.style.transform = 'translateY(' + (window.scrollY * 0.35) + 'px)'
      parallaxQueued = false
    })
  }

  /* появление секций */
  function mount(){
    io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('visible')
          io.unobserve(e.target)
        }
      })
    }, { threshold: .15 })
    document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el) })

    /* сторож за новыми .reveal: когда Vue перерисовывает главную после
       возврата из чата, карточки появляются заново без класса visible —
       наблюдатель берёт их под присмотр автоматически */
    mo = new MutationObserver(function(muts){
      muts.forEach(function(m){
        m.addedNodes.forEach(function(node){
          if(node.nodeType !== 1) return
          if(node.classList && node.classList.contains('reveal') && !node.classList.contains('visible')){
            io.observe(node)
          }
          if(node.querySelectorAll){
            node.querySelectorAll('.reveal').forEach(function(el){
              if(!el.classList.contains('visible')) io.observe(el)
            })
          }
        })
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })

    window.addEventListener('scroll', onScroll, { passive: true })
    meteorTimer = setTimeout(spawnMeteor, 1200)
  }

  function unmount(){
    if(meteorTimer) clearTimeout(meteorTimer)
    window.removeEventListener('scroll', onScroll)
    if(io) io.disconnect()
    if(mo) mo.disconnect()
  }

  return { stars, meteors, mount, unmount }
}

export { wink }
