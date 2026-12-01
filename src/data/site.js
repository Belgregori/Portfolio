const withBase = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export const profile = {
  name: 'Romina Gregori',
  firstName: 'Romina',
  lastName: 'Gregori',
  shortName: 'RG',
  role: 'Desarrolladora Backend junior',
  location: 'Córdoba, Argentina',
  headline:
    'Diseño APIs y persistencia en Java y Python. Cuando el producto lo pide, cierro el ciclo en React.',
  summary:
    'Estudiante de Ingeniería en Sistemas de Información. Trabajo el ciclo completo —modelo, implementación, pruebas y despliegue— con criterio de junior: documentar lo que hago, no inflar lo que todavía estoy aprendiendo.',
  email: 'gregoribeleen@gmail.com',
  phone: '351 590-6607',
  phoneHref: '+543515906607',
  github: 'https://github.com/Belgregori',
  linkedin: 'https://www.linkedin.com/in/rominabelengregori',
  cv: withBase('cv/Romina-Gregori-CV.pdf'),
  prompt: 'rg@backend:~$',
  spec: [
    ['status', 'disponible'],
    ['focus', 'backend'],
    ['langs', 'java · python'],
    ['ui', 'react'],
    ['base', 'córdoba'],
  ],
}

export const about = {
  kicker: '01 / perfil',
  title: 'Me interesa que un sistema se entienda: datos, contratos y fallos.',
  paragraphs: [
    'Soy Romina, desarrolladora junior con orientación a backend. Me siento cómoda pensando en APIs REST, autenticación, modelado de bases y el camino hasta un entorno que otra persona pueda levantar.',
    'Estudio Ingeniería en Sistemas de Información en la UTN Facultad Regional Córdoba. En paralelo cursé Fullstack Profesional y Backend Developer en Digital House: ahí armé los tres sistemas que muestro abajo.',
    'No me presento como experta en cloud. Sí tengo curiosidad técnica —Docker, GitHub Actions, fundamentos de AWS— y el hábito de leer el código que dejo, no solo de que “ande”.',
  ],
  education: [
    {
      title: 'Ingeniería en Sistemas de Información',
      place: 'UTN — Facultad Regional Córdoba',
      period: 'En curso',
    },
    {
      title: 'Desarrolladora Fullstack Profesional',
      place: 'Digital House',
      period: '2025 — 2026',
    },
    {
      title: 'Backend Developer',
      place: 'Digital House',
      period: 'Ene 2026 — Nov 2026',
    },
  ],
  experience: {
    title: 'Pago Fácil — Western Union',
    period: '2021 — 2024',
    note: 'Experiencia operativa, no un rol de desarrollo.',
    items: [
      'Operación de sistemas de gestión financiera de alta concurrencia.',
      'Incidencias técnicas y operativas bajo presión.',
      'Auditorías diarias de datos para el cierre de operaciones.',
    ],
  },
  interests: [
    'APIs REST y autenticación JWT',
    'Persistencia relacional y migraciones',
    'Docker y arranque reproducible',
    'Calidad: tests y lectura de logs',
  ],
}

export const techGroups = [
  {
    id: 'lenguajes',
    code: '01',
    title: 'Lenguajes',
    items: ['Java', 'Python', 'JavaScript'],
  },
  {
    id: 'backend',
    code: '02',
    title: 'Backend',
    items: [
      'Spring Boot',
      'FastAPI',
      'Spring Security',
      'Spring Data JPA',
      'Hibernate',
      'REST API',
      'JWT',
      'Maven',
      'Microservicios',
    ],
  },
  {
    id: 'frontend',
    code: '03',
    title: 'Frontend',
    items: ['React', 'Vite', 'React Router', 'Hooks', 'HTML / CSS', 'Axios'],
  },
  {
    id: 'datos',
    code: '04',
    title: 'Datos',
    items: ['MySQL', 'PostgreSQL', 'pgvector', 'Alembic', 'Modelado relacional'],
  },
  {
    id: 'herramientas',
    code: '05',
    title: 'Herramientas',
    items: [
      'Git',
      'Docker',
      'Docker Compose',
      'GitHub Actions',
      'JUnit',
      'Mockito',
      'Jira',
      'Trello',
      'AWS (fundamentos)',
    ],
  },
]

export const projects = [
  {
    id: 'datuvia',
    index: '01',
    layout: 'image-first',
    name: 'Datuvia',
    subtitle: 'AI Knowledge Hub',
    tag: 'RAG · FastAPI · PostgreSQL',
    cover: withBase('projects/datuvia/datuvia-docs.png'),
    coverAlt: 'Pantalla de documentos de Datuvia, con un archivo PDF en procesamiento.',
    note: 'evidencia, no alucinación',
    extra: {
      src: withBase('projects/datuvia/datuvia-chat.png'),
      alt: 'Chat de Datuvia con fuentes recuperadas.',
      caption: 'chat + fuentes',
    },
    lead: 'Un workspace carga documentos. El modelo solo responde con evidencia recuperada de esos archivos.',
    problem:
      'Consultar un corpus propio con un LLM suele mezclar conocimiento general y alucinaciones. Hacía falta un hub que recorte el contexto a lo que el usuario subió.',
    objective:
      'Construir un knowledge hub con recuperación aumentada: fragmentar, embeber, buscar por workspace y streamer la respuesta.',
    role: 'Diseñé e implementé el backend en FastAPI, el esquema con Alembic, el frontend en React 19 + TypeScript y el arranque con Docker Compose.',
    architecture:
      'React PWA → FastAPI (JWT) → BackgroundTasks para ingestión → PostgreSQL 16 + pgvector. Ranking híbrido (coseno + full-text ES). SSE para el chat. Embeddings: OpenAI si hay clave; si no, vector local de la misma dimensión.',
    description:
      'Los documentos se fragmentan, se embeben y se recuperan por workspace. El modelo responde solo con esa evidencia.',
    technologies: [
      'Python',
      'FastAPI',
      'PostgreSQL 16',
      'pgvector',
      'SQLAlchemy',
      'Alembic',
      'Docker Compose',
      'JWT',
      'React 19',
      'Vite',
      'TypeScript',
    ],
    features: [
      'Procesamiento asíncrono de documentos con estados procesando / listo / error.',
      'Búsqueda híbrida: similitud vectorial y full-text en español.',
      'Re-ranking que descarta evidencia débil antes del prompt.',
      'Streaming por SSE (session, sources, token, done).',
      'Reescritura de consultas cuando hay historial.',
      'Workspaces y autenticación JWT.',
      'Frontend mobile-first, PWA instalable.',
    ],
    gallery: [
      {
        src: withBase('projects/datuvia/datuvia-workspaces.png'),
        alt: 'Inicio de sesión de Datuvia.',
      },
      {
        src: withBase('projects/datuvia/datuvia-chat.png'),
        alt: 'Espacios de trabajo de Datuvia.',
      },
      {
        src: withBase('projects/datuvia/datuvia-docs.png'),
        alt: 'Carga de documentos en un workspace de Datuvia.',
      },
    ],
    video: {
      src: withBase('projects/datuvia/demo.mp4'),
      caption: 'Demostración de Datuvia.',
    },
    repo: 'https://github.com/Belgregori/Datuvia',
  },
  {
    id: 'autorent',
    index: '02',
    layout: 'text-first',
    name: 'AutoRent',
    subtitle: 'Alquiler de vehículos',
    tag: 'Spring Boot · React · MySQL',
    cover: withBase('projects/autorent/ui-cover.jpg'),
    coverAlt: 'Carrusel de inicio de AutoRent con un Ford Mustang GT.',
    note: 'disponibilidad real',
    extra: {
      src: withBase('projects/autorent/ui-home.jpg'),
      alt: 'Búsqueda de vehículos en el inicio de AutoRent.',
      caption: 'búsqueda',
    },
    lead: 'Usuarios reservan. Admin gestiona flota, roles y permisos. El calendario dice si el auto está libre.',
    problem:
      'Un alquiler no es un CRUD de autos: hay disponibilidad, roles distintos y un historial de acciones que no puede quedar implícito.',
    objective:
      'Una plataforma full stack con JWT, reservas, reseñas, favoritos y panel administrativo con permisos dinámicos.',
    role: 'Desarrollé backend (Java 17, Spring Boot, JPA, MySQL) y frontend (React 19, Vite), incluyendo mail, tests y contenedorización.',
    architecture:
      'React 19 + Vite (proxy) → Spring Boot 3 + Spring Security + JWT → MySQL. Módulos: usuarios, productos, reservas, favoritos, reseñas, categorías, características, admin y correo. Auditoría en audit_log.',
    description:
      'Plataforma de alquiler de vehículos con autenticación JWT, reservas, reseñas, favoritos y administración de roles.',
    technologies: [
      'Java 17',
      'Spring Boot',
      'Spring Security',
      'Spring Data JPA',
      'Hibernate',
      'MySQL',
      'JWT',
      'Spring Mail',
      'Maven',
      'React 19',
      'Vite',
      'React Router',
      'CSS Modules',
      'Jest',
      'Docker',
    ],
    features: [
      'Registro, login JWT, perfil.',
      'Reservas y calendario de disponibilidad.',
      'Favoritos, valoraciones y reseñas.',
      'Admin: usuarios, roles y permisos dinámicos.',
      'CRUD de productos, categorías y características.',
      'Auditoría de acciones administrativas.',
      'Notificaciones por correo.',
    ],
    gallery: [
      {
        src: withBase('projects/autorent/ui-home.jpg'),
        alt: 'Búsqueda de vehículos en el inicio de AutoRent.',
      },
      {
        src: withBase('projects/autorent/ui-cover.jpg'),
        alt: 'Carrusel de inicio de AutoRent con un Ford Mustang GT.',
      },
      {
        src: withBase('projects/autorent/ui-admin.jpg'),
        alt: 'Listado de vehículos por categoría, con favoritos y reservas.',
      },
      {
        src: withBase('projects/autorent/ui-list.jpg'),
        alt: 'Formulario de registro de AutoRent.',
      },
    ],
    video: {
      src: withBase('projects/autorent/demo.mp4'),
      caption: 'Recorrido recortado de AutoRent.',
    },
    repo: 'https://github.com/Belgregori/AutoRent',
  },
  {
    id: 'cherry',
    index: '03',
    layout: 'stack',
    name: 'CherrySkincare',
    subtitle: 'E-commerce del emprendimiento',
    tag: 'Spring Boot · React · MySQL',
    cover: withBase('projects/cherry/ui-featured.jpg'),
    coverAlt: 'Carrusel de productos destacados en Cherry Skincare.',
    note: 'emprendimiento propio',
    extra: {
      src: withBase('projects/cherry/producto-1.jpg'),
      alt: 'Producto de Cherry Skincare.',
      caption: 'producto',
    },
    lead: 'Tienda real de un emprendimiento propio: catálogo, carrito, pedidos y un admin que carga productos.',
    problem:
      'El negocio necesitaba vender online con roles de cliente y administrador, no una landing estática de catálogo.',
    objective:
      'Una tienda con autenticación, catálogo, carrito, checkout y panel para productos, órdenes, usuarios y mensajes.',
    role: 'Diseñé e implementé backend Spring Boot 3.2 (Security, JPA, JWT, Cloudinary) y frontend React 19 con i18next.',
    architecture:
      'React 19 + Vite + Axios → Spring Boot + Spring Security + JWT → MySQL. Imágenes en Cloudinary. Flujos: auth, catálogo, carrito, checkout, mayorista, envíos, contacto y dashboard admin.',
    description:
      'Tienda online de Cherry Skincare: Spring Boot + React, con carrito, checkout y panel de administración.',
    technologies: [
      'Java 17',
      'Spring Boot 3.2',
      'Spring Security',
      'Spring Data JPA',
      'MySQL',
      'JWT',
      'Cloudinary',
      'React 19',
      'Vite',
      'React Router',
      'Axios',
      'i18next',
    ],
    features: [
      'Catálogo, categorías y ficha de detalle.',
      'Registro, login, recuperación de contraseña y perfil.',
      'Carrito, checkout y confirmación de pedido.',
      'Mayorista, envíos, medios de pago, nosotros y contacto.',
      'Admin: productos, órdenes, usuarios y mensajes.',
      'Imágenes con Cloudinary e i18n con i18next.',
    ],
    gallery: [
      {
        src: withBase('projects/cherry/ui-featured.jpg'),
        alt: 'Carrusel de productos destacados en Cherry Skincare.',
      },
      {
        src: withBase('projects/cherry/ui-categories.jpg'),
        alt: 'Categorías de la tienda: maquillaje, skincare, complementos y más.',
      },
      {
        src: withBase('projects/cherry/ui-products.jpg'),
        alt: 'Listado de productos con búsqueda y filtros.',
      },
      {
        src: withBase('projects/cherry/ui-home.jpg'),
        alt: 'Catálogo de productos de Cherry Skincare.',
      },
      {
        src: withBase('projects/cherry/ui-login.jpg'),
        alt: 'Inicio de sesión de Cherry Skincare.',
      },
    ],
    video: {
      src: withBase('projects/cherry/demo.mp4'),
      caption: 'Recorrido recortado de Cherry Skincare.',
    },
    repo: 'https://github.com/Belgregori/cherryskincare',
  },
]

export const deskIndex = [
  { id: 'datuvia', label: '01  Datuvia', hint: 'RAG · FastAPI' },
  { id: 'autorent', label: '02  AutoRent', hint: 'Java · Spring' },
  { id: 'cherry', label: '03  Cherry', hint: 'tienda real' },
  { id: 'perfil', label: 'Cuaderno', hint: 'perfil y stack' },
  { id: 'contacto', label: 'Sobre', hint: 'escribir' },
]
