import { profile } from '../data/content'

export function Cover({ t }) {
  return (
    <section className="cover" id="inicio">
      <p className="status">
        <span className="dot" aria-hidden="true" />
        {t.available}
      </p>
      <h1>
        <span>{t.headline}</span>
        <span>{t.headlineStack}</span>
      </h1>
      <p className="lede">{t.lede}</p>
      <div className="cover-actions">
        <a className="btn btn-solid" href="#proyectos">{t.seeProjects}</a>
        <a className="btn" href={profile.cv} download>{t.cv}</a>
        <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
      </div>
      <ul className="chips">
        {t.chips.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="keywords">{t.keywords}</p>
    </section>
  )
}
