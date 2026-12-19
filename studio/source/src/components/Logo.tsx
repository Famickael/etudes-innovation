import type { MouseEvent } from 'react'

/**
 * Marque Studio (ex EI Studio), parente de celle de Sismo : un symbole jaune suivi du mot en minuscules.
 * Le symbole est un double losange (ouvrir, resserrer, deux fois) : le premier au trait, la projection ;
 * le second plein, le réel.
 */
export function Symbole({ className = 'marque-symbole' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 42 22" aria-hidden="true" focusable="false">
      <path d="M2.5 11l9-8.5 9 8.5-9 8.5z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M21.5 11l9-8.5 9 8.5-9 8.5z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

export default function Logo() {
  return (
    <div className="marque">
      <Symbole />
      <h1><span className="lecteur">Studio, Démarche Innovation</span><span aria-hidden="true">studio</span></h1>
      <span className="marque-mot mot-portail" aria-hidden="true">portail innovation</span>
    </div>
  )
}

/**
 * Logo du portail innovation, à gauche du bandeau comme dans tous les modules : il ramène à la page
 * Modules du portail. Au clic, le bloc marine se redécale et reprend le nom du portail avant de
 * changer de page (même geste que assets/arrivee.js du portail).
 */
export function RetourPortail() {
  const retour = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const lien = e.currentTarget
    const bloc = lien.nextElementSibling as HTMLElement | null
    const mot = bloc?.querySelector<HTMLElement>('.mot-portail')
    if (!bloc || !mot) return
    e.preventDefault()
    const style = getComputedStyle(bloc)
    const cible = mot.offsetLeft + mot.offsetWidth + (parseFloat(style.columnGap) || 0) + parseFloat(style.paddingRight)
    bloc.style.width = bloc.getBoundingClientRect().width + 'px'
    void bloc.offsetWidth
    document.documentElement.classList.add('retour')
    lien.classList.add('allume')
    bloc.style.width = cible + 'px'
    const href = lien.href
    window.setTimeout(() => { location.href = href }, 780)
    window.addEventListener('pageshow', () => { document.documentElement.classList.remove('retour'); lien.classList.remove('allume'); bloc.style.width = '' }, { once: true })
  }
  return (
    <a className="retour-portail" href="../modules/" onClick={retour} aria-label="Portail innovation, retour à la page Modules du portail" data-tip-title="Retour au portail" data-tip="Revenir à la page Modules du portail innovation, là où se trouvent tous les modules.">
      <svg className="ampoule" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path className="amp-verre" d="M12 2.4a6.6 6.6 0 0 0-4 11.85c.8.6 1.25 1.45 1.25 2.35h5.5c0-.9.45-1.75 1.25-2.35A6.6 6.6 0 0 0 12 2.4z" />
          <path d="M9.5 19.4h5M10.6 22h2.8" />
          <path className="amp-rayons" d="M12-.6V-3.2M18.8 2.2l1.85-1.85M5.2 2.2L3.35.35M21.6 9h2.6M2.4 9H-.2" />
        </g>
      </svg>
    </a>
  )
}
