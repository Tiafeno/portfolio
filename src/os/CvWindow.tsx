import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Credits, Education, Experiences, Profile, Skills } from '../cv/sections.tsx'
import { cv } from '../data/cv.ts'

const TABS: { id: string; label: string; content: ReactNode }[] = [
  { id: 'profil', label: 'Profil', content: <Profile /> },
  { id: 'expertises', label: 'Expertises', content: <Skills /> },
  { id: 'experiences', label: 'Expériences', content: <Experiences /> },
  {
    id: 'formation',
    label: 'Formation',
    content: (
      <>
        <Education />
        <Credits />
      </>
    ),
  },
]

export function CvWindow() {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const tab = TABS[active]

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (active + step + TABS.length) % TABS.length
    setActive(next)
    buttons.current[next]?.focus({ preventScroll: true })
  }

  return (
    <section className="window cv-window" aria-label={`CV de ${cv.name}`}>
      <div className="titlebar">
        <span>Curriculum vitæ</span>
      </div>
      <div className="tabs" role="tablist" onKeyDown={handleKeyDown}>
        {TABS.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(element) => {
              buttons.current[index] = element
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={index === active}
            aria-controls="cv-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* La clé remet le défilement en haut à chaque changement d'onglet */}
      <div
        key={tab.id}
        className="cv-panel cv-doc"
        role="tabpanel"
        id="cv-panel"
        aria-labelledby={`tab-${tab.id}`}
        tabIndex={0}
      >
        {tab.content}
      </div>
    </section>
  )
}
