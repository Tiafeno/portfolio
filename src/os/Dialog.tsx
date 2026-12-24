import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

type DialogProps = {
  title: string
  className?: string
  onClose: () => void
  onKeyDown?: (event: KeyboardEvent) => void
  children: ReactNode
}

/**
 * Fenêtre ouverte par-dessus le CV, avec sa case de fermeture à gauche. Pas de `<dialog>`
 * modal : le navigateur le sortirait de la dalle en 3D.
 */
export function Dialog({ title, className = '', onClose, onKeyDown, children }: DialogProps) {
  const panel = useRef<HTMLElement>(null)
  useEffect(() => panel.current?.focus({ preventScroll: true }), [])

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose()
    else onKeyDown?.(event)
  }

  return (
    <div className="dialog-layer" onKeyDown={handleKeyDown}>
      <section
        ref={panel}
        className={`window dialog ${className}`}
        role="dialog"
        aria-labelledby="dialog-title"
        tabIndex={-1}
      >
        <div className="titlebar">
          <button type="button" className="close-box" aria-label="Fermer" onClick={onClose} />
          <span id="dialog-title">{title}</span>
        </div>
        {children}
      </section>
    </div>
  )
}
