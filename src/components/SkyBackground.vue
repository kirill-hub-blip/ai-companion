<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useSky, wink } from '../composables/useSky'

const skyEl = ref(null)
const { stars, meteors, mount, unmount } = useSky(skyEl)

onMounted(mount)
onBeforeUnmount(unmount)
</script>

<template>
  <!-- фон -->
  <div class="bg-sunset"></div>
  <div class="bg-aurora">
    <div class="ribbon r1"></div>
    <div class="ribbon r2"></div>
    <div class="ribbon r3"></div>
  </div>

  <!-- небо: звёзды и метеоры -->
  <div id="sky" ref="skyEl">
    <div v-for="s in stars" :key="s.key" class="star"
      :style="{ width: s.size + 'px', height: s.size + 'px', left: s.left + '%', top: s.top + '%', animationDelay: s.delay + 's', animationDuration: s.dur + 's' }"></div>
    <div v-for="m in meteors" :key="m.id" class="meteor fly"
      :style="{ left: m.left + '%', top: m.top + '%', '--ang': m.ang, '--dx': m.dx, '--dy': m.dy }"></div>
  </div>

  <!-- пасхалка — тост -->
  <div v-if="wink.mounted" class="wink-toast" :class="{ show: wink.shown }">{{ wink.text }}</div>
</template>
