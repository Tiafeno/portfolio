import react from '@vitejs/plugin-react'
import { loadEnv, runnerImport, type HtmlTagDescriptor, type Plugin } from 'vite'
import { CV_PATH, cv, SOCIAL } from './src/data/cv.ts'
import { PHOTO_IMAGE } from './src/data/files.ts'

/** Ce que lisent les moteurs de recherche et les réseaux sociaux, page par page. */
const PAGES = {
  '/index.html': {
    path: '/',
    title: `${cv.name} – ${cv.title} Laravel, Python et React`,
    description: `Portfolio 3D de ${cv.name}, développeur full stack à ${cv.location.country}, ${cv.seniority} : microservices, API, IA et DevOps avec Laravel, Python et React.`,
    shareDescription: 'Allumez l’ordinateur, trouvez le mot de passe et découvrez mon CV.',
  },
  '/cv.html': {
    path: CV_PATH,
    title: `CV de ${cv.name} – ${cv.title} à ${cv.location.country}`,
    description: `CV de ${cv.name}, développeur full stack et responsable technique : expériences, projets et compétences en Laravel, Symfony, Python, React, Docker et Azure.`,
    shareDescription: cv.tagline,
  },
}
type PageFile = keyof typeof PAGES

const SHARE_IMAGE = {
  path: '/og.jpg',
  width: 1200,
  height: 630,
  alt: 'Un Macintosh rétro allumé sur un bureau en bois, entre une lampe, une tasse de café et un cactus.',
}

const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs })

/** Fiche de la personne au format schema.org. */
function structuredData(site: string, file: PageFile) {
  const person = {
    '@type': 'Person',
    '@id': `${site}/#person`,
    name: cv.name,
    url: `${site}/`,
    image: site + PHOTO_IMAGE,
    jobTitle: cv.title,
    description: cv.summary,
    address: {
      '@type': 'PostalAddress',
      addressLocality: cv.location.city,
      addressCountry: cv.location.countryCode,
    },
    worksFor: { '@type': 'Organization', name: cv.experiences[0].company },
    knowsLanguage: cv.languages,
    knowsAbout: cv.technologies.slice(0, 4).flatMap((group) => group.items),
    sameAs: Object.values(SOCIAL),
  }
  const { path, title } = PAGES[file]
  const page =
    file === '/cv.html'
      ? { '@type': 'ProfilePage', mainEntity: person }
      : { '@type': 'WebSite', author: person }
  return {
    '@context': 'https://schema.org',
    ...page,
    name: title,
    url: site + path,
    inLanguage: 'fr',
  }
}

function headTags(site: string, file: PageFile): HtmlTagDescriptor[] {
  const { path, title, description, shareDescription } = PAGES[file]
  const tags: HtmlTagDescriptor[] = [
    { tag: 'title', children: title },
    meta({ name: 'description', content: description }),
    meta({ name: 'author', content: cv.name }),
    meta({ property: 'og:type', content: 'profile' }),
    meta({ property: 'og:site_name', content: cv.name }),
    meta({ property: 'og:locale', content: 'fr_FR' }),
    meta({ property: 'og:title', content: title }),
    meta({ property: 'og:description', content: shareDescription }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
  ]
  // Sans adresse publique, une adresse incomplète serait pire que rien.
  if (!site) return tags
  return [
    ...tags,
    { tag: 'link', attrs: { rel: 'canonical', href: site + path } },
    meta({ property: 'og:url', content: site + path }),
    meta({ property: 'og:image', content: site + SHARE_IMAGE.path }),
    meta({ property: 'og:image:width', content: String(SHARE_IMAGE.width) }),
    meta({ property: 'og:image:height', content: String(SHARE_IMAGE.height) }),
    meta({ property: 'og:image:alt', content: SHARE_IMAGE.alt }),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: JSON.stringify(structuredData(site, file)).replaceAll('<', '\\u003c'),
    },
  ]
}

const sitemap = (site: string) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${site}/</loc>
    <image:image><image:loc>${site}${SHARE_IMAGE.path}</image:loc></image:image>
  </url>
  <url>
    <loc>${site}${CV_PATH}</loc>
    <image:image><image:loc>${site}${PHOTO_IMAGE}</image:loc></image:image>
  </url>
</urlset>
`

/**
 * Référencement : écrit le CV en HTML dans la page `/cv`, les métadonnées des deux pages,
 * `robots.txt` et `sitemap.xml`. Tout vient de `src/data/cv.ts`.
 */
export function seo(): Plugin {
  let site = ''

  return {
    name: 'seo',
    configResolved(config) {
      site = loadEnv(config.mode, config.root).VITE_SITE_URL?.replace(/\/+$/, '') ?? ''
      if (!site && config.command === 'build')
        config.logger.warn('VITE_SITE_URL est vide : ni adresse canonique, ni sitemap.')
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { path }) {
        // En développement, l'adresse demandée peut être /cv, sans extension.
        const file: PageFile = path.startsWith(CV_PATH) ? '/cv.html' : '/index.html'
        if (file === '/cv.html') {
          const { module } = await runnerImport<{ renderCv: () => string }>(
            './src/cv/prerender.tsx',
            { configFile: false, logLevel: 'error', plugins: [react()] },
          )
          html = html.replace('<!-- CV -->', module.renderCv)
        }
        // À la fin : l'encodage doit rester dans les 1024 premiers octets.
        const tags = headTags(site, file).map((tag) => ({ ...tag, injectTo: 'head' as const }))
        return { html, tags }
      },
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /']
      if (site) {
        robots.push('', `Sitemap: ${site}/sitemap.xml`)
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(site) })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
    },
  }
}
