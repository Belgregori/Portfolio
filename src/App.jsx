import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Cover } from './components/Cover'
import { Profile } from './components/Profile'
import { Studio } from './components/Studio'
import { ProjectList } from './components/ProjectList'
import { profile } from './data/content'
import { useLocale } from './hooks/useLocale'

function projectFromHash(projects) {
  const id = window.location.hash.replace('#', '')
  return projects.find((item) => item.id === id) || null
}

export default function App() {
  const { locale, setLocale, t } = useLocale()
  const [project, setProject] = useState(() => projectFromHash(t.projects))

  useEffect(() => {
    const sync = () => {
      const next = projectFromHash(t.projects)
      setProject(next)
      if (!next && window.location.hash.length > 1) {
        const id = window.location.hash.slice(1)
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
      }
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [t.projects])

  return (
    <>
      <a className="skip-link" href={project ? `#${project.id}` : '#proyectos'}>
        {t.skip}
      </a>
      <Header locale={locale} onLocale={setLocale} t={t} />
      <main>
        {project ? (
          <Studio key={project.id} project={project} t={t} locale={locale} />
        ) : (
          <>
            <Cover t={t} />
            <ProjectList t={t} locale={locale} />
            <Profile t={t} />
            <footer id="contacto" className="contact">
              <h2>{t.contactTitle}</h2>
              <p>{t.contactLead}</p>
              <ul>
                <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
                <li><a href={`tel:${profile.phoneHref}`}>{profile.phone}</a></li>
                <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
                <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
                <li><a href={profile.cv} download>{t.cv}</a></li>
              </ul>
            </footer>
          </>
        )}
      </main>
    </>
  )
}
