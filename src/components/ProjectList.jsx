import { useEffect, useState } from 'react'

function caption(image, locale) {
  if (typeof image.alt === 'string') return image.alt
  return image.alt[locale] || image.alt.es
}

function useMotion() {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setOn(!query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return on
}

export function ProjectList({ t, locale }) {
  const motion = useMotion()

  return (
    <section id="proyectos" className="work">
      <h2>{t.projectsTitle}</h2>
      <ol>
        {t.projects.map((project) => (
          <li key={project.id} className={`piece piece-${project.id}${project.feature ? ' piece-feature' : ''}`}>
            <a href={`#${project.id}`}>
              {project.feature && motion ? (
                <video className="piece-media" autoPlay muted loop playsInline poster={project.images[0].src}>
                  <source src={project.video} type="video/mp4" />
                </video>
              ) : (
                <img className="piece-media" src={project.images[0].src} alt={caption(project.images[0], locale)} />
              )}
              <span className="index">{project.index}</span>
              <span className="piece-copy">
                <strong>{project.name}</strong>
                <em>{project.stack}</em>
                <span className="piece-line">{project.line}</span>
              </span>
            </a>
            {project.feature && (
              <div className="pitch">
                <p><span>{t.roleLabel}</span> {project.role}</p>
                <p><span>{t.challengeLabel}</span> {project.challenge}</p>
                <p><span>{t.solutionLabel}</span> {project.solution}</p>
                <p className="links"><a href={project.repo} target="_blank" rel="noreferrer">{t.code} ↗</a></p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
