function caption(image, locale) {
  if (typeof image.alt === 'string') return image.alt
  return image.alt[locale] || image.alt.es
}

export function ProjectList({ t, locale }) {
  return (
    <section id="proyectos" className="work">
      <h1>{t.projectsTitle}</h1>
      <ol>
        {t.projects.map((project) => (
          <li key={project.id} className={`piece piece-${project.id}`}>
            <a href={`#${project.id}`}>
              <img src={project.images[0].src} alt={caption(project.images[0], locale)} />
              <span className="index">{project.index}</span>
              <span>
                <strong>{project.name}</strong>
                <em>{project.stack}</em>
                <span>{project.line}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
