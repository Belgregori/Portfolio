import { profile } from '../data/content'

export function Header({ locale, onLocale, t }) {
  return (
    <header className="mast">
      <a className="brand" href="#inicio">
        Romina Gregori
      </a>
      <nav className="nav">
        {t.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
        <a href={profile.cv} download>CV</a>
        <span className="lang" role="group" aria-label={t.lang}>
          <button type="button" aria-pressed={locale === 'es'} onClick={() => onLocale('es')}>
            ES
          </button>
          <button type="button" aria-pressed={locale === 'en'} onClick={() => onLocale('en')}>
            EN
          </button>
        </span>
      </nav>
    </header>
  )
}
