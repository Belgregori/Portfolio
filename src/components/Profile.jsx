export function Profile({ t }) {
  return (
    <section id="formacion" className="profile">
      <div>
        <h2>{t.formationTitle}</h2>
        <ul>
          {t.education.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.place}</span>
              <em>{item.note}</em>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2>{t.workTitle}</h2>
        <p className="work-title">{t.work.title}</p>
        <p>{t.work.period}</p>
        <p>{t.work.note}</p>
      </div>
    </section>
  )
}
