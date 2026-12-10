<template>
  <footer class="site-footer">
    <nav class="site-footer-social" aria-label="Social">
      <a
        v-for="link in socialLinks"
        :key="link.name"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="link.name"
        :title="link.name"
        class="site-footer-link"
      >
        <img
          :src="link.logo"
          alt=""
          :width="link.width"
          :height="link.height"
          class="site-footer-logo"
          loading="lazy"
          decoding="async"
        />
      </a>
    </nav>
  </footer>
</template>

<script setup lang="ts">
// Shared footer: rendered by layouts/default.vue on every page except home,
// and inside the home page scroll container (pages/index.vue scrolls its own container).
const { socialLinks } = useContactInfo()
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  padding: 2rem 1rem 2.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.site-footer-social {
  display: flex;
  gap: 1rem;
}

.site-footer-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  opacity: 0.85;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.site-footer-link:hover,
.site-footer-link:focus-visible {
  opacity: 1;
  transform: translateY(-2px);
}

/* Official X / LinkedIn marks: keep aspect ratio, no recolouring, clear space comes from the 40px tile */
.site-footer-logo {
  display: block;
  height: 18px;
  width: auto;
}
</style>
