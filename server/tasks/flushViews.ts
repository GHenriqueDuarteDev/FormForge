import { addViewsToLandingPage } from '../services/landing-pages/landing-page.service'
import {
  listViewsLandingPageKeys,
  parseViewsLandingPageKey,
} from '../services/cache/cache.service'

export default defineTask({
  meta: {
    name: 'flush-views',
    description: 'Persists buffered landing page view counters to MySQL',
  },
  async run() {
    const storage = useStorage('cache')
    const keys = await listViewsLandingPageKeys()

    for (const key of keys) {
      const delta = await storage.getItem<number>(key)
      if (!delta || delta <= 0) continue

      const landingPageId = parseViewsLandingPageKey(key)
      if (!landingPageId) continue

      await addViewsToLandingPage(landingPageId, delta)
      await storage.removeItem(key)
    }

    return { result: 'ok' }
  },
})
