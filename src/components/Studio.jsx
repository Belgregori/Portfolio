import { useEffect, useState } from 'react'
import { studioCopy, systems } from '../data/systems'

function altOf(image, locale) {
  if (typeof image.alt === 'string') return image.alt
  return image.alt[locale] || image.alt.es
}

function Frame({ image, route, caption, onOpen, zoom }) {
  return (
    <figure className="frame">
      <div className="frame-bar">
        <span /><span /><span />
        <em>{route}</em>
      </div>
      <button type="button" className="frame-shot" onClick={onOpen}>
        <img src={image.src} alt={caption} />
        <span className="zoom">{zoom} ↗</span>
      </button>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function Lightbox({ images, routes, index, setIndex, onClose, copy, locale }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') setIndex((value) => (value + 1) % images.length)
      if (event.key === 'ArrowLeft') setIndex((value) => (value - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [images.length, onClose, setIndex])

  const image = images[index]
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={altOf(image, locale)}>
      <div className="lightbox-bar">
        <p>{routes[index]}</p>
        <div>
          <button type="button" onClick={() => setIndex((value) => (value - 1 + images.length) % images.length)}>← {copy.prev}</button>
          <button type="button" onClick={() => setIndex((value) => (value + 1) % images.length)}>{copy.next} →</button>
          <button type="button" onClick={onClose}>{copy.close}</button>
        </div>
      </div>
      <img src={image.src} alt={altOf(image, locale)} />
      <p>{altOf(image, locale)}</p>
    </div>
  )
}

export function Studio({ project, t, locale }) {
  const copy = studioCopy[locale]
  const system = systems[locale][project.id]
  const [tab, setTab] = useState('vista')
  const [layerId, setLayerId] = useState(system.layers[0].id)
  const [endpoint, setEndpoint] = useState(0)
  const [light, setLight] = useState(null)
  const layer = system.layers.find((item) => item.id === layerId) || system.layers[0]
  const current = system.endpoints[endpoint] || system.endpoints[0]

  return (
    <article className={`studio studio-${project.id}`} id={project.id}>
      <a className="back" href="#proyectos">← {t.back}</a>
      <header className="studio-head">
        <p className="index">{project.index}</p>
        <h1>{project.name}</h1>
        <p className="stack">{project.stack}</p>
        <p className="links">
          <a href={project.repo} target="_blank" rel="noreferrer">{t.repo} ↗</a>
        </p>
      </header>
      <div className="tabs" role="tablist">
        {copy.tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${project.id}-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${project.id}-${id}`}
            className={tab === id ? 'is-on' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'vista' && (
        <div key="vista" role="tabpanel" id={`panel-${project.id}-vista`} className="panel">
          <div className="split">
            <section className="card">
              <h2>{copy.problem}</h2>
              <p>{project.problem}</p>
            </section>
            <section className="card">
              <h2>{copy.solution}</h2>
              <p>{project.build}</p>
            </section>
          </div>
          <h2 className="section-label">{copy.features}</h2>
          <div className="modules">
            {system.modules.map((item, index) => (
              <section key={item.title} className="card">
                <h3>0{index + 1} / {item.title}</h3>
                <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
              </section>
            ))}
          </div>
          <h2 className="section-label">{copy.media}</h2>
          <Frame
            image={project.images[0]}
            route={system.routes[0] || project.name}
            caption={altOf(project.images[0], locale)}
            zoom={copy.zoom}
            onOpen={() => setLight(0)}
          />
          <div className="gallery">
            {project.images.slice(1).map((image, index) => (
              <Frame
                key={image.src}
                image={image}
                route={system.routes[index + 1] || project.name}
                caption={altOf(image, locale)}
                zoom={copy.zoom}
                onOpen={() => setLight(index + 1)}
              />
            ))}
          </div>
          {project.video && (
            <figure className="frame video-frame">
              <div className="frame-bar"><span /><span /><span /><em>{copy.video}</em></div>
              <video controls preload="metadata" playsInline>
                <source src={project.video} type="video/mp4" />
              </video>
            </figure>
          )}
        </div>
      )}

      {tab === 'arquitectura' && (
        <div key="arquitectura" role="tabpanel" id={`panel-${project.id}-arquitectura`} className="panel">
          <ol className="diagram">
            {system.diagram.map((name, index) => (
              <li key={name}>
                <span>{name}</span>
                {index < system.diagram.length - 1 && <i aria-hidden="true">→</i>}
              </li>
            ))}
          </ol>
          <div className="tabs subtabs" role="tablist">
            {system.layers.map((item) => (
              <button key={item.id} type="button" className={item.id === layer.id ? 'is-on' : ''} aria-pressed={item.id === layer.id} onClick={() => setLayerId(item.id)}>
                {item.name}
              </button>
            ))}
          </div>
          <section className="card layer">
            <p className="file">{layer.folder}</p>
            <h2>{layer.name}</h2>
            <h3>{copy.pattern}</h3>
            <p>{layer.pattern}</p>
            <h3>{copy.why}</h3>
            <p>{layer.why}</p>
            <ul>{layer.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </section>
        </div>
      )}

      {tab === 'api' && (
        <div key="api" role="tabpanel" id={`panel-${project.id}-api`} className="panel api">
          <div className="api-layout">
            <table>
              <tbody>
                {system.endpoints.map((item, index) => (
                  <tr key={item.method + item.path}>
                    <td>
                      <button type="button" className={index === endpoint ? 'is-on' : ''} onClick={() => setEndpoint(index)}>
                        <b className={`verb verb-${item.method.toLowerCase()}`}>{item.method}</b>
                        <code>{item.path}</code>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <section className="card">
              <h2>{current.purpose}</h2>
              <p><span>{copy.auth}</span> {current.auth}</p>
              <p><span>{copy.file}</span> {current.file}</p>
              <p><span>{copy.errors}</span> {current.errors}</p>
              <h3>{copy.request}</h3>
              <pre>{current.request}</pre>
              <h3>{copy.response}</h3>
              <pre>{current.response}</pre>
            </section>
          </div>
        </div>
      )}

      {tab === 'seguridad' && (
        <div key="seguridad" role="tabpanel" id={`panel-${project.id}-seguridad`} className="panel cards-2">
          {system.security.map((item, index) => (
            <section key={item.title} className="card">
              <h2>0{index + 1} / {item.title}</h2>
              <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </section>
          ))}
        </div>
      )}

      {tab === 'pruebas' && (
        <div key="pruebas" role="tabpanel" id={`panel-${project.id}-pruebas`} className="panel">
          <section className="card">
            <h2>{copy.written}</h2>
            <p>{system.tests.stack}</p>
          </section>
          <table className="tests">
            <tbody>
              {system.tests.rows.map((item) => (
                <tr key={item.file}>
                  <th>{item.file}</th>
                  <td>{item.check}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <section className="card">
            <p className="file">{system.tests.snippetFile}</p>
            <pre>{system.tests.snippet}</pre>
          </section>
        </div>
      )}

      {tab === 'datos' && (
        <div key="datos" role="tabpanel" id={`panel-${project.id}-datos`} className="panel schema">
          {system.entities.map((entity) => (
            <section key={entity.name} className="card">
              <h2>{entity.name}</h2>
              <p className="file">{entity.rel}</p>
              <ul>
                {entity.fields.map(([name, type, key]) => (
                  <li key={name}><code>{name}</code> <span>{type}</span> {key && <em>{key}</em>}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {light !== null && (
        <Lightbox
          images={project.images}
          routes={system.routes}
          index={light}
          setIndex={setLight}
          onClose={() => setLight(null)}
          copy={copy}
          locale={locale}
        />
      )}
    </article>
  )
}
