<template>
  <div class="app-container">
    <ClientOnly>
      <SpaceBackground />
    </ClientOnly>
    <nav class="nav-container" :class="{ scrolled: isScrolled }">
      <!-- Desktop: Logo (left) -->
      <div class="nav-logo">
        <NuxtLink :to="localePath('/')" class="logo">
          <picture>
            <source media="(max-width: 768px)" srcset="/logo-mark.png" />
            <img
              src="/logo-nav.png"
              alt="Evergreen Dev Labs"
              class="logo-image"
            />
          </picture>
        </NuxtLink>
      </div>

      <!-- Navigation Links -->
      <div class="nav-links">
        <NuxtLink :to="localePath('/')" :class="{ 'nav-active': isExactHome }">{{ $t('nav.home') }}</NuxtLink>
        <NuxtLink :to="localePath('/projects')" :class="{ 'nav-active': isProjectsSection }">{{ $t('nav.projects') }}</NuxtLink>
        <NuxtLink v-if="locale === 'ko'" :to="localePath('/insights')" :class="{ 'nav-active': isInsightsSection }">{{ $t('nav.insights') }}</NuxtLink>
        <NuxtLink :to="localePath('/about')" :class="{ 'nav-active': isAboutSection }">{{ $t('nav.about') }}</NuxtLink>
        <NuxtLink :to="localePath('/contact')" :class="{ 'nav-active': isContactSection }">{{ $t('nav.contact') }}</NuxtLink>
      </div>

      <!-- Desktop: Language switcher (right) -->
      <div class="nav-right">
        <div class="language-switcher">
          <button
            v-for="loc in availableLocales"
            :key="loc.code"
            @click="switchLanguage(loc.code)"
            :class="['lang-btn', { active: currentLocale === loc.code }]"
            :aria-label="`Switch to ${loc.name}`"
          >
            {{ loc.code.toUpperCase() }}
          </button>
        </div>
      </div>

      <!-- Mobile: Globe language toggle (inside nav, positioned by CSS) -->
      <button
        class="mobile-lang-toggle"
        @click="toggleLanguage"
        :aria-label="`Current language: ${currentLocale.toUpperCase()}. Tap to switch.`"
      >
        <Icon name="mdi:web" />
        <span class="mobile-lang-code">{{ currentLocale.toUpperCase() }}</span>
      </button>
    </nav>
    <slot />
    <!-- Home scrolls inside its own container, so pages/index.vue renders SiteFooter itself -->
    <SiteFooter v-if="!isHomePage" />
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();
const route = useRoute();
const isScrolled = ref(false);

// i18n SEO: <html lang>/dir, hreflang alternate, canonical, og:url, og:locale을
// 현재 라우트·로케일에 맞춰 모든 페이지에 동적 생성한다. (default 레이아웃 = 전역 적용)
const i18nHead = useLocaleHead({ seo: true });

// 긴 글을 읽는 프로젝트·인사이트 페이지(목록·상세, ko·en)만 스크롤바를 보인다. 나머지는 홈처럼 숨긴다.
// 스타일은 assets/styles/base/_reset.scss 의 html.scrollbar-visible
const showScrollbar = computed(() => /^\/(?:(?:en|ko)\/)?(?:projects|insights)(?:\/|$)/.test(route.path));

useHead(() => ({
  htmlAttrs: {
    lang: i18nHead.value.htmlAttrs?.lang,
    dir: i18nHead.value.htmlAttrs?.dir,
    class: showScrollbar.value ? 'scrollbar-visible' : undefined,
  },
  link: [...(i18nHead.value.link || [])],
  meta: [...(i18nHead.value.meta || [])],
}));

const containerScrollY = useState('containerScrollY', () => 0);

const currentLocale = computed(() => locale.value);
const availableLocales = computed(() => {
  return [
    { code: 'en', name: 'English' },
    { code: 'ko', name: 'Korean' }
  ];
});

const isExactHome = computed(() => {
  const path = route.path;
  return path === '/' || path === '/ko' || path === '/ko/';
});

// Home in either locale (ko is the unprefixed default, en lives under /en)
const isHomePage = computed(() => ['/', '/ko', '/ko/', '/en', '/en/'].includes(route.path));

const isProjectsSection = computed(() => {
  const path = route.path;
  return path.startsWith('/projects') || path.startsWith('/ko/projects');
});

const isInsightsSection = computed(() => {
  const path = route.path;
  return path.startsWith('/insights') || path.startsWith('/ko/insights');
});

const isAboutSection = computed(() => {
  const path = route.path;
  return path === '/about' || path === '/ko/about';
});

const isIntroSection = computed(() => {
  const path = route.path;
  return path.startsWith('/intro') || path.startsWith('/ko/intro');
});

const isContactSection = computed(() => {
  const path = route.path;
  return path === '/contact' || path === '/ko/contact';
});

// Desktop: switch to specific locale
// 한국어 전용 페이지(인사이트)처럼 대상 로케일에 대응 라우트가 없는 경우,
// setLocale 만 부르면 URL 은 그대로인데 UI 언어만 바뀌어 링크가 깨진다.
// 대응 경로가 없으면 해당 로케일 홈으로 보낸다.
const switchLanguage = async (newLocale: string) => {
  const target = switchLocalePath(newLocale as 'en' | 'ko');
  if (target) {
    await setLocale(newLocale as 'en' | 'ko');
  } else {
    await navigateTo(localePath('/', newLocale as 'en' | 'ko'));
  }
};

// Mobile: toggle between two languages
const toggleLanguage = async () => {
  const next = currentLocale.value === 'ko' ? 'en' : 'ko';
  if (!switchLocalePath(next)) {
    await navigateTo(localePath('/', next));
    return;
  }
  await setLocale(next as 'en' | 'ko');
};

const handleScroll = () => {
  const windowScrolled = window.scrollY > 50;
  const containerScrolled = containerScrollY.value > 50;
  isScrolled.value = windowScrolled || containerScrolled;
};

watch(containerScrollY, () => {
  handleScroll();
});

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>
.app-container {
  --nav-height: 94px;
  min-height: 100vh;
  background-color: transparent;
}

.nav-container {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0.5rem 2rem;
  position: fixed;
  top: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 1200px;
  background: rgba(11, 16, 33, 0.6);
  backdrop-filter: blur(12px);
  z-index: 1000;
  border-radius: 50px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

/* Gradient border — ::before + CSS mask (CLAUDE.md MUST: border-radius 요소 그라데이션 테두리 기법) */
.nav-container::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(120deg, #64ffda, #4af3ff, #a78bfa);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  opacity: 0.55;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.nav-container:hover::before {
  opacity: 0.85;
}

.nav-container.scrolled {
  box-shadow: 0 10px 30px -10px rgba(2, 12, 27, 0.7);
}

.nav-logo {
  justify-self: end;
  display: flex;
  align-items: center;
  padding-right: 2rem;
  min-width: 0;
}

.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
  gap: 0;
}

.logo picture {
  display: flex;
}

.logo-image {
  height: 44px;
  width: auto;
  object-fit: contain;
  transition: transform 0.5s ease;
}

/* Desktop: nav-links visible as flex row */
.nav-links {
  justify-self: center;
  display: flex;
  align-items: center;
}

.nav-right {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-links a {
  margin-left: 2rem;
  color: var(--text-color);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.3s ease;
  position: relative;
}

.nav-links a::after {
  content: '';
  position: absolute;
  width: 0;
  height: 2px;
  bottom: -4px;
  left: 0;
  background-color: var(--accent-color);
  transition: width 0.3s ease;
}

.nav-links a:hover::after {
  width: 100%;
}

.nav-links a:hover {
  color: var(--accent-color);
}

.nav-links a.nav-active {
  color: var(--accent-color);
}

.nav-links a.nav-active::after {
  width: 100%;
}

/* Desktop language switcher */
.language-switcher {
  display: flex;
  gap: 0.2rem;
  align-items: center;
}

.lang-btn {
  padding: 0.4rem 0.6rem;
  background: transparent;
  border: none;
  color: var(--text-color);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: inherit;
  opacity: 0.6;
}

.lang-btn:hover {
  opacity: 1;
  color: var(--accent-color);
}

.lang-btn.active {
  opacity: 1;
  color: var(--accent-color);
  font-weight: 700;
  background: rgba(100, 255, 218, 0.1);
  border-radius: 20px;
}

/* Mobile globe language toggle — hidden on desktop */
.mobile-lang-toggle {
  display: none;
}

/* ================================================
   Mobile styles (768px and below)
   ================================================ */
@media (max-width: 768px) {
  .app-container {
    --nav-height: 56px;
  }

  /* Mobile nav: single row with all items visible */
  .nav-container {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0;
    padding: 0.4rem 0.5rem;
    width: 95%;
    top: 0.5rem;
    border-radius: 30px;
  }

  /* Mobile: compact logo (symbol only via <picture>) */
  .nav-logo {
    display: flex;
    padding-right: 0;
    flex-shrink: 0;
  }

  .logo-image {
    height: 30px;
  }

  .nav-right {
    display: none;
  }

  /* Mobile nav-links: always visible, horizontal row */
  .nav-links {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0;
    flex: 1;
    justify-content: center;
  }

  .nav-links a {
    margin-left: 0;
    padding: 0.5rem 0.6rem;
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--text-color);
    text-align: center;
    white-space: nowrap;
    border-radius: 20px;
    transition: color 0.3s ease, background 0.3s ease;
  }

  .nav-links a::after {
    display: none;
  }

  .nav-links a.nav-active {
    color: var(--accent-color);
    background: rgba(100, 255, 218, 0.1);
  }

  .nav-links a:hover {
    color: var(--accent-color);
  }

  /* Mobile globe toggle — visible */
  .mobile-lang-toggle {
    display: flex;
    align-items: center;
    gap: 0.2rem;
    background: none;
    border: none;
    color: var(--text-color);
    opacity: 0.7;
    cursor: pointer;
    padding: 0.4rem 0.5rem;
    border-radius: 20px;
    font-size: 1rem;
    transition: all 0.3s ease;
    flex-shrink: 0;
    min-width: 44px;
    min-height: 44px;
    justify-content: center;
  }

  .mobile-lang-toggle:hover,
  .mobile-lang-toggle:active {
    opacity: 1;
    color: var(--accent-color);
    background: rgba(100, 255, 218, 0.1);
  }

  .mobile-lang-code {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
}

@media (max-width: 380px) {
  .logo-image {
    height: 24px;
  }

  .nav-links a {
    padding: 0.4rem 0.3rem;
    font-size: 0.7rem;
  }

  .mobile-lang-toggle {
    padding: 0.3rem 0.3rem;
    min-width: 36px;
    font-size: 0.85rem;
  }

  .mobile-lang-code {
    font-size: 0.55rem;
  }
}
</style>
