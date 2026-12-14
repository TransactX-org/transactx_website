import AOS from 'aos'
import 'aos/dist/aos.css'

export default defineNuxtPlugin({
  name: 'aos',
  parallel: true,
  setup(nuxtApp) {
    if (import.meta.client) {
      // Initialize AOS only after hydration has finished. `app:mounted` fires
      // while async pages/layouts are still hydrating inside <Suspense>, so AOS
      // would add `aos-init`/`aos-animate` classes to SSR markup Vue hasn't
      // checked yet, causing hydration class mismatches.
      // `app:suspense:resolve` also fires on later navigations; AOS's own
      // MutationObserver picks up new [data-aos] nodes, so init once.
      let initialized = false
      nuxtApp.hook('app:suspense:resolve', () => {
        if (initialized)
          return
        initialized = true
        AOS.init({
          once: false,
          duration: 1000,
          easing: 'ease-in-out',
          offset: 120,
          delay: 0,
        })
      })
    }
  },
})
