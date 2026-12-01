export function Header({ locale, onLocale, t }) {
  return (
    <header className="mast">
      <a className="brand" href="#proyectos">
        {t.role}
      </a>
      <p className="who">Romina Gregori · {t.place}</p>
      <nav className="nav">
        {t.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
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
