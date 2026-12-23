<template>
  <div class="charity-page">
    <h1>Благотворительность</h1>

    <p class="charity-idea">
      Часть дохода проекта каждый месяц мы передаём фонду, который выбираем.
      Сборы через сайт не ведём — помогать можно напрямую на сайте фонда.
    </p>

    <div class="charity-month">
      <h2>Декабрь 2026</h2>
      <p>Мы поддержали фонд «Название фонда» — сумма: 150 ₽</p>
      <!-- Завтра сюда встанет скрин перевода -->
      <img
        v-if="receiptUrl"
        :src="receiptUrl"
        alt="Чек о переводе в фонд"
        class="charity-receipt"
      />
      <a
        :href="fundUrl"
        target="_blank"
        rel="noopener"
        class="charity-link"
      >Помочь напрямую → сайт фонда</a>
    </div>

    <div class="charity-archive">
      <h2>История переводов</h2>
      <ul>
        <li>Декабрь 2026 — 150 ₽ — фонд «Название фонда»</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CharityPage',
  data() {
    return {
      receiptUrl: '',   // завтра сюда путь к скрину, например '/img/charity-dec2026.jpg'
      fundUrl: ''       // официальный сайт фонда
    };
  }
};
</script>

<style scoped>
.charity-page { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
.charity-idea { color: #666; }
.charity-month { border: 1px solid #eee; border-radius: 12px; padding: 16px; margin: 16px 0; }
.charity-receipt { max-width: 100%; border-radius: 8px; margin-top: 8px; }
.charity-link { display: inline-block; margin-top: 8px; }
.charity-archive ul { padding-left: 20px; color: #666; }
</style>
