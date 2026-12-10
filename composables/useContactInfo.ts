export const useContactInfo = () => {
  const config = useRuntimeConfig()
  const { t } = useI18n()

  const contacts = reactive({
    email: 'hello@evegdev.com',
    x: 'https://x.com/benkim_eveg',
    linkedin: 'https://www.linkedin.com/in/benkim-eveg',
    github: 'https://github.com/evegdev',
    location: computed(() => t('contact.location')),
    calendlyUrl: config.public.calendlyUrl || 'https://calendly.com/evergreen-dev/30min'
  })

  // Official brand marks only (do not swap for icon-set glyphs, do not recolour beyond brand rules).
  // X: path data from the logo SVG embedded in https://x.com/ (brand toolkit page returned 403), fill white.
  // LinkedIn: InBug-White.png from https://brand.linkedin.com/downloads (in-logo.zip), unmodified.
  const socialLinks = [
    { name: 'X', logo: '/brand/x-logo-white.svg', width: 24, height: 24, url: contacts.x },
    { name: 'LinkedIn', logo: '/brand/linkedin-inbug-white.png', width: 840, height: 779, url: contacts.linkedin }
  ]

  return {
    contacts,
    socialLinks
  }
}
