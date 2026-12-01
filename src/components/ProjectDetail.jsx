export function ProjectDetail({ project, t, locale }) {
  const alt = (image) => (typeof image.alt === 'string' ? image.alt : image.alt[locale] || image.alt.es)

  return (
    <article className="case" id={project.id}>
      <a className="back" href="#proyectos">
        {t.back}
      </a>
      <p className="index">{project.index}</p>
      <h1>{project.name}</h1>
      <p className="stack">{project.stack}</p>
      <img className="cover" src={project.images[0].src} alt={alt(project.images[0])} />
      <h2>{t.labels.problem}</h2>
      <p>{project.problem}</p>
      <h2>{t.labels.build}</h2>
      <p>{project.build}</p>
      <h2>{t.labels.features}</h2>
      <ul>
        {project.features.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h2>{t.labels.security}</h2>
      <ul>
        {project.security.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h2>{t.labels.data}</h2>
      <p>{project.data}</p>
      <h2>{t.labels.tests}</h2>
      <p>{project.tests}</p>
      <div className="shots">
        {project.images.slice(1).map((image) => (
          <img key={image.src} src={image.src} alt={alt(image)} />
        ))}
      </div>
      {project.video ? (
        <figure>
          <video controls preload="metadata" playsInline>
            <source src={project.video} type="video/mp4" />
          </video>
          <figcaption>{t.video}</figcaption>
        </figure>
      ) : null}
      <p className="links">
        <a href={project.repo} target="_blank" rel="noreferrer">
          {t.repo}
        </a>
      </p>
    </article>
  )
}
