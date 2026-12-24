// Génère le PDF téléchargeable à partir de src/data/cv.ts, avec Chrome.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { cv, CV_PDF } from '../src/data/cv.ts'

const chrome = process.env.CHROME ?? 'google-chrome'
const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const dotted = (parts) => parts.filter(Boolean).map(esc).join(' · ')
const list = (items) =>
  items.length === 0 ? '' : `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`

const experience = (x) => `
  <article>
    <header><h3>${esc(x.role)}</h3><span>${dotted([x.company, x.period, x.kind])}</span></header>
    ${x.subject ? `<p class="subject">${esc(x.subject)}</p>` : ''}
    ${x.context ? `<p>${esc(x.context)}</p>` : ''}
    ${x.stack.length > 0 ? `<p class="stack">${dotted(x.stack)}</p>` : ''}
    ${list(x.tasks)}
  </article>`

const html = `<!doctype html>
<html lang="fr"><meta charset="utf-8"><title>CV – ${esc(cv.name)}</title>
<style>
  @page { size: A4; margin: 16mm 18mm; }
  body { font: 10pt/1.45 'IBM Plex Sans', 'Noto Sans', Arial, sans-serif; color: #1c2a2e; margin: 0; }
  h1 { font-size: 24pt; margin: 0; line-height: 1.1; }
  h2 { font-size: 12.5pt; color: #0e6a78; margin: 16pt 0 6pt; padding-bottom: 2pt; border-bottom: 1px solid #0e6a78; break-after: avoid; }
  h3 { font-size: 11pt; margin: 0; }
  p { margin: 2pt 0; }
  ul { margin: 3pt 0 0; padding-left: 14pt; }
  li { break-inside: avoid; }
  .title { font-size: 13pt; color: #b4481f; margin: 2pt 0 8pt; }
  .contact { margin-bottom: 8pt; }
  a { color: #0e6a78; }
  article { margin-bottom: 10pt; }
  header { display: flex; justify-content: space-between; break-after: avoid; }
  .subject { font-weight: 600; break-after: avoid; }
  .stack { color: #b4481f; break-after: avoid; }
</style>
<h1>${esc(cv.name)}</h1>
<p class="title">${esc(cv.title)} · ${esc(cv.seniority)}</p>
<p class="contact"><a href="mailto:${cv.contact.email}">${esc(cv.contact.email)}</a> · <a href="tel:${cv.contact.phone}">${esc(cv.contact.phoneLabel)}</a></p>
<p>${esc(cv.summary)}</p>
<p><b>Langues :</b> ${cv.languages.map(esc).join(', ')}</p>
<h2>Expertises</h2>
${list(cv.skills)}
${cv.technologies.map((t) => `<p><b>${esc(t.label)} :</b> ${t.items.map(esc).join(', ')}</p>`).join('')}
<h2>Expériences</h2>
${cv.experiences.map(experience).join('')}
<h2>Formation</h2>
${cv.education.map((e) => `<p><b>${esc(e.school)}</b> — ${esc(e.detail)}</p>`).join('')}
<h2>Certifications</h2>
${cv.certifications.map((c) => `<article><p><b>${esc(c.issuer)}</b> — ${esc(c.title)}${c.year ? `, ${c.year}` : ''}</p>${list(c.topics)}</article>`).join('')}
</html>`

const dir = mkdtempSync(join(tmpdir(), 'cv-'))
try {
  const page = join(dir, 'cv.html')
  writeFileSync(page, html)
  const output = join(import.meta.dirname, '../public', CV_PDF)
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--no-first-run',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${output}`,
      pathToFileURL(page).href,
    ],
    { stdio: 'ignore', timeout: 60_000 },
  )
  console.log(`PDF écrit : public${CV_PDF}`)
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
