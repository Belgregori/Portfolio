const datuviaEs = {
  routes: ['sesión / documentos', 'sesión / chat', 'sesión / workspaces'],
  modules: [
    {
      title: 'Cuenta',
      points: [
        'App.tsx muestra Login o Register si no hay token en localStorage.',
        'Login guarda el access token. Dashboard llama a GET /api/auth/me y, si falla, borra el token.',
        'El logout solo elimina la clave local. No hay endpoint de cierre de sesión.',
      ],
    },
    {
      title: 'Espacios y archivos',
      points: [
        'Workspaces.tsx lista, crea y borra espacios del usuario.',
        'Documents.tsx manda el archivo en multipart con workspace_id. La respuesta llega con estado procesando.',
        'El PDF se lee página por página. txt, md, csv y json entran como texto. Tope de 20 MB.',
      ],
    },
    {
      title: 'Chat',
      points: [
        'Chat.tsx manda la pregunta y lee el stream de eventos.',
        'La búsqueda mezcla similitud de vectores y texto en español, y descarta vectores por debajo de 0.22.',
        'La respuesta cita los fragmentos usados. No responde con el documento entero.',
      ],
    },
  ],
  layers: [
    {
      id: 'front',
      name: 'Frontend',
      folder: 'frontend/src/',
      pattern: 'Componentes por pantalla y estado local. Sin router: un token decide entre auth y Dashboard.',
      why: 'La interfaz es una sola sesión de trabajo: espacios, carga y chat. React alcanza para ese estado y para leer el stream.',
      points: [
        'App.tsx, components/Auth/Login.tsx y Register.tsx.',
        'Dashboard.tsx tiene tres pestañas reales: workspaces, docs y chat.',
        'El token viaja en Authorization: Bearer. La base de la API en el código de desarrollo es http://localhost:8000.',
      ],
    },
    {
      id: 'api',
      name: 'Backend / API',
      folder: 'backend/app/api/',
      pattern: 'Routers de FastAPI colgados de /api: auth, workspaces, docs y chat.',
      why: 'FastAPI deja tipar el cuerpo, devolver 201 y abrir un stream de texto sin armar un servidor aparte.',
      points: [
        'main.py agrega CORS y GET /health. router.py reúne los módulos.',
        'auth.py registra, hace login con formulario OAuth2 y expone /me.',
        'El dueño de un espacio se filtra por owner_id. Si no coincide, 404.',
      ],
    },
    {
      id: 'job',
      name: 'Procesamiento',
      folder: 'backend/app/api/docs.py',
      pattern: 'La petición responde primero. BackgroundTasks llama a process_document con su propia sesión.',
      why: 'Partir un PDF y calcular vectores no puede bloquear el 201. La sesión del request ya no existe cuando corre la tarea.',
      points: [
        'chunk_text corta en piezas de 800 caracteres con solapamiento de 120, en app/services/chunking.py.',
        'embed_texts usa OpenAI si hay OPENAI_API_KEY. Si no, arma un vector local de 1536.',
        'El documento pasa a listo. Si falla, queda en error. El chat no espera a que termine la carga.',
      ],
    },
    {
      id: 'db',
      name: 'Base de datos',
      folder: 'backend/app/db/models.py',
      pattern: 'SQLAlchemy y pgvector. Alembic aplica el esquema. Docker Compose levanta Postgres 16.',
      why: 'El fragmento necesita un tipo vector y una búsqueda por similitud. pgvector lo resuelve dentro de Postgres.',
      points: [
        'users, workspaces, documents, document_chunks, chat_sessions y chat_messages.',
        'embedding es Vector(1536). email es único. workspace_id y session_id están indexados.',
        'Borrar un espacio arrastra documentos y sesiones por cascade.',
      ],
    },
  ],
  diagram: ['React', 'FastAPI', 'process_document', 'PostgreSQL'],
  endpoints: [
    { method: 'POST', path: '/api/auth/register', auth: 'No', purpose: 'Crea el usuario.', request: '{ "email": "persona@ejemplo.com", "password": "********" }', response: '201 { "id": "<uuid>", "email": "persona@ejemplo.com" }', errors: '400 email o contraseña inválidos. 409 email repetido.', file: 'app/api/auth.py' },
    { method: 'POST', path: '/api/auth/login', auth: 'No', purpose: 'Devuelve el JWT.', request: 'form username=persona@ejemplo.com&password=********', response: '200 { "access_token": "<jwt>", "token_type": "bearer" }', errors: '401 si no coinciden.', file: 'app/api/auth.py' },
    { method: 'GET', path: '/api/auth/me', auth: 'Bearer', purpose: 'Lee el usuario del token.', request: 'Authorization: Bearer <jwt>', response: '{ "id": "<uuid>", "email": "persona@ejemplo.com" }', errors: '401 token inválido o vencido.', file: 'app/core/security.py' },
    { method: 'POST', path: '/api/docs', auth: 'Bearer', purpose: 'Sube un archivo y deja el procesamiento en segundo plano.', request: 'multipart file, workspace_id, title opcional', response: '201 status procesando, chunk_count 0', errors: '400 extensión, vacío o más de 20 MB. 404 si el espacio no es del usuario.', file: 'app/api/docs.py' },
    { method: 'POST', path: '/api/chat', auth: 'Bearer', purpose: 'Pregunta sobre los documentos del espacio.', request: '{ "workspace_id": "<uuid>", "question": "texto", "session_id": null }', response: 'text/event-stream: session, sources, token, done', errors: '401 sin token. question va de 1 a 4000 caracteres.', file: 'app/api/chat.py' },
  ],
  security: [
    { title: 'Hash y credenciales', points: ['bcrypt guarda hashed_password. La contraseña en claro no entra a users.', 'Mínimo 8 caracteres y máximo 72 bytes, que es el límite de bcrypt.', 'El email se normaliza antes de buscar duplicados.'] },
    { title: 'Tokens', points: ['HS256. El claim sub es el id y exp son 24 horas.', 'La firma usa SECRET_KEY del entorno. No usa el campo jwt_secret que quedó en la config con un default.', 'No hay refresh token. Al vencer hay que volver a entrar.'] },
    { title: 'Rutas', points: ['get_current_user protege espacios, documentos y chat.', 'Sin token, token vencido o usuario inexistente: 401 "Token inválido".', 'Un espacio de otro usuario responde 404, no el contenido.'] },
    { title: 'Límites', points: ['El JWT no cifra los archivos en disco.', 'Una SECRET_KEY corta permitiría falsificar tokens. Tiene que ser larga y quedar fuera del repo.', 'CORS está abierto para el origen del frontend de desarrollo.'] },
  ],
  tests: {
    stack: 'pytest y TestClient de FastAPI. Cuatro archivos, seis funciones.',
    rows: [
      { file: 'tests/test_auth.py', check: 'Registro 201, email duplicado 409, contraseña corta 400, login con bearer y contraseña incorrecta 401.' },
      { file: 'tests/test_chunking.py', check: 'Solapamiento, texto vacío y corte sin partir una palabra.' },
      { file: 'tests/test_chat.py', check: 'El chat usa un modelo simulado, sin red.' },
      { file: 'tests/test_health.py', check: 'GET /health responde ok.' },
    ],
    snippetFile: 'backend/tests/test_auth.py',
    snippet: `created = client.post("/api/auth/register", json={"email": email, "password": password})
assert created.status_code == 201
logged = client.post("/api/auth/login", data={"username": email, "password": password})
assert logged.json()["token_type"] == "bearer"`,
  },
  entities: [
    { name: 'users', rel: '1 — N workspaces', fields: [['id', 'UUID', 'PK'], ['email', 'String', 'único'], ['hashed_password', 'String', ''], ['full_name', 'String', 'null'], ['created_at', 'DateTime', '']] },
    { name: 'workspaces', rel: '1 — N documents y chat_sessions', fields: [['id', 'UUID', 'PK'], ['name', 'String', ''], ['owner_id', 'UUID', 'FK users'], ['created_at', 'DateTime', '']] },
    { name: 'documents', rel: '1 — N document_chunks', fields: [['id', 'UUID', 'PK'], ['title', 'String', ''], ['file_path', 'String', ''], ['file_type', 'String', ''], ['workspace_id', 'UUID', 'FK'], ['status', 'String', 'procesando | listo | error']] },
    { name: 'document_chunks', rel: 'N — 1 document', fields: [['id', 'UUID', 'PK'], ['document_id', 'UUID', 'FK'], ['content', 'Text', ''], ['page_number', 'Integer', 'null'], ['embedding', 'Vector(1536)', '']] },
    { name: 'chat_sessions', rel: '1 — N chat_messages', fields: [['id', 'UUID', 'PK'], ['workspace_id', 'UUID', 'FK, índice'], ['title', 'String', ''], ['created_at', 'DateTime', '']] },
    { name: 'chat_messages', rel: 'N — 1 session', fields: [['id', 'UUID', 'PK'], ['session_id', 'UUID', 'FK, índice'], ['role', 'String', ''], ['content', 'Text', ''], ['tokens_used', 'Integer', 'null'], ['latency_ms', 'Integer', 'null']] },
  ],
}

const autorentEs = {
  routes: ['/', '/', '/ListaProductos'],
  modules: [
    { title: 'Usuario', points: ['Home, ficha /producto/:id y FormularioReserva.jsx.', 'PrivateRoute cubre perfil, favoritos y mis reservas.', 'El login deja el JWT para las llamadas siguientes.'] },
    { title: 'Reservas', points: ['ReservaService valida fechas, solapamiento y precio.', 'Estados: PENDIENTE, CONFIRMADA, CANCELADA, COMPLETADA.', 'Hay aviso por correo en los flujos que ya usan Spring Mail.'] },
    { title: 'Admin', points: ['Agregar productos, categorías, características y permisos piden requiredRole ADMIN en React.', 'La ruta /admin acepta ADMIN o USER en el guard de React. El backend igual exige ROLE_ADMIN en varias rutas.', 'Las imágenes del vehículo se guardan como bytes en imagenes_producto.'] },
  ],
  layers: [
    { id: 'front', name: 'Frontend', folder: 'frontend/src/', pattern: 'React Router. Páginas de usuario en pagesUser y de admin en pages.', why: 'La reserva y el panel son pantallas distintas, con guardas distintas. El router separa lo público de lo que pide rol.', points: ['App.jsx declara /, /login, /producto/:id, /mis-reservas y las rutas de alta.', 'PrivateRoute.jsx lee el rol antes de montar la página.', 'FormularioReserva.jsx consulta disponibilidad y manda la reserva.'] },
    { id: 'api', name: 'Backend / API', folder: 'com.autoRent.autoRent.controller', pattern: 'Un controlador por recurso. Spring MVC y DTOs de entrada.', why: 'Cada recurso (usuario, producto, reserva, reseña, favorito, admin) cambia por su cuenta. Separar controladores evita un solo archivo enorme.', points: ['UsuarioController: /usuarios/register y /usuarios/login.', 'ReservaController bajo /api/reservas: alta, disponibilidad, cancelar y confirmar.', 'AdminController lista permisos y usuarios.'] },
    { id: 'job', name: 'Servicios', folder: 'com.autoRent.autoRent.service', pattern: 'La regla de negocio vive en el servicio, no en el controlador.', why: 'Disponibilidad y precio se prueban sin levantar HTTP. ReservaServiceTest cubre esos casos.', points: ['Rechaza fecha de inicio en el pasado y inicio posterior al fin.', 'Si hay otra reserva en esas fechas, no crea la nueva.', 'EmailService manda correo donde el flujo ya lo llama.'] },
    { id: 'db', name: 'Base de datos', folder: 'com.autoRent.autoRent.model', pattern: 'JPA / Hibernate sobre MySQL. Claves identity.', why: 'Las relaciones usuario–producto–reserva son tablas clásicas. JPA mapea eso sin escribir el SQL de cada alta.', points: ['Usuario 1—N Reserva. Producto 1—N Reserva.', 'Producto N—1 Categoria y N—N Caracteristica.', 'Favorito une usuario y producto. Las fotos van a un LONGBLOB.'] },
  ],
  diagram: ['React', 'Spring Security', 'ReservaService', 'MySQL'],
  endpoints: [
    { method: 'POST', path: '/usuarios/register', auth: 'No', purpose: 'Alta de usuario.', request: 'nombre, apellido, email, contraseña', response: 'Usuario creado, contraseña ya hasheada.', errors: 'El servicio rechaza datos inválidos.', file: 'UsuarioController.java' },
    { method: 'POST', path: '/usuarios/login', auth: 'No', purpose: 'Login y JWT.', request: 'email y contraseña', response: 'Token firmado por JwtUtil.', errors: '401 si no coinciden.', file: 'UsuarioController.java' },
    { method: 'POST', path: '/api/reservas', auth: 'Autenticado', purpose: 'Crea la reserva.', request: 'producto, fechaInicio, fechaFin', response: 'Reserva en estado PENDIENTE.', errors: '401 sin sesión. Fechas inválidas o solapadas.', file: 'ReservaController.java' },
    { method: 'GET', path: '/api/reservas/producto/{id}/disponibilidad', auth: 'Autenticado', purpose: 'Dice si el vehículo está libre.', request: 'id y rango de fechas', response: 'Disponibilidad según reservas no canceladas.', errors: '401 sin sesión.', file: 'ReservaController.java' },
    { method: 'GET', path: '/api/admin/users-with-permissions', auth: 'No, y es un error', purpose: 'Lista usuarios con roles y permisos.', request: 'Ninguno.', response: 'id, nombre, apellido, email, roles y permisos.', errors: 'Hoy no exige ROLE_ADMIN. Debería responder 403.', file: 'AdminController.java' },
  ],
  security: [
    { title: 'Hash y credenciales', points: ['BCryptPasswordEncoder en WebConfig.', 'La columna se llama contraseña y guarda el hash, no el texto.', 'UsuarioServiceTest cubre el cifrado.'] },
    { title: 'Tokens', points: ['JwtUtil firma el token. La clave está escrita en JwtUtil.java.', 'Eso no es manejo seguro: hay que leerla del entorno y rotarla.'] },
    { title: 'Rutas', points: ['Varias rutas de admin y dos lecturas de reservas piden ROLE_ADMIN.', 'PermissionFilter corre después del filtro JWT.', 'La regla deja /api/favoritos/** público, pero el controlador responde 401 al listar sin usuario. La regla debería pedir autenticación.'] },
    { title: 'Límites', points: ['CSRF está desactivado. El JWT viaja en el header, no en una cookie de sesión.', 'GET /api/admin/users-with-permissions es un filtrado real de datos.', 'El guard de React en /admin acepta ADMIN o USER. La protección que importa es la del backend.'] },
  ],
  tests: {
    stack: 'JUnit. Hay tests de servicio, controlador y repositorio.',
    rows: [
      { file: 'ReservaServiceTest', check: 'Fechas inválidas, solapamiento, precio, confirmar y cancelar.' },
      { file: 'UsuarioServiceTest y UsuarioControllerTests', check: 'Registro, login y hash.' },
      { file: 'PermissionServiceTest', check: 'Permisos de administración.' },
      { file: 'Producto, Categoria, Resena, Favorito', check: 'Servicios, controladores y repositorios de esas piezas.' },
    ],
    snippetFile: 'ReservaServiceTest.java',
    snippet: `void crearReserva_FechaInicioMayorQueFechaFin_DebeLanzarExcepcion()
void crearReserva_HayConflictosEnFechas_DebeLanzarExcepcion()
void verificarDisponibilidad_ConConflictos_DebeRetornarFalse()`,
  },
  entities: [
    { name: 'Usuario', rel: '1 — N Reserva y Favorito', fields: [['id', 'Long', 'PK'], ['nombre', 'String', ''], ['apellido', 'String', ''], ['email', 'String', ''], ['contraseña', 'String', 'hash'], ['roles', 'Set', 'usuario_roles']] },
    { name: 'Producto', rel: 'N — 1 Categoria', fields: [['id', 'Long', 'PK'], ['nombre', 'String', ''], ['descripcion', 'String', ''], ['precio', 'double', ''], ['categoria_id', 'Long', 'FK'], ['imagenes', 'LONGBLOB', 'imagenes_producto']] },
    { name: 'Reserva', rel: 'N — 1 Usuario y Producto', fields: [['id', 'Long', 'PK'], ['usuario_id', 'Long', 'FK'], ['producto_id', 'Long', 'FK'], ['fechaInicio', 'LocalDate', ''], ['fechaFin', 'LocalDate', ''], ['precioTotal', 'BigDecimal', ''], ['estado', 'enum', 'PENDIENTE…']] },
    { name: 'Favorito', rel: 'usuario + producto', fields: [['id', 'Long', 'PK'], ['usuario_id', 'Long', 'FK'], ['producto_id', 'Long', 'FK'], ['fechaCreacion', 'LocalDateTime', '']] },
  ],
}

const cherryEs = {
  routes: ['/', '/products', '/login'],
  modules: [
    { title: 'Catálogo', points: ['Home, Products, Categories y ProductDetail. Varias páginas entran con lazy().', 'CartContext guarda el carrito. Checkout arma el pedido.', 'i18next cambia los textos de la interfaz.'] },
    { title: 'Cuenta', points: ['AuthContext guarda la sesión. ProtectedRoute envuelve perfil.', 'Hay recupero de contraseña: ForgotPassword y ResetPassword.', 'El refresh token se pide a /api/auth/refresh.'] },
    { title: 'Admin', points: ['AdminDashboard exige requireAdmin en React.', 'Productos, categorías, pedidos, usuarios y mensajes cuelgan de /api/admin.', 'Las imágenes pueden subirse a Cloudinary. /api/images/upload pide ADMIN.'] },
  ],
  layers: [
    { id: 'front', name: 'Frontend', folder: 'frontend/src/', pattern: 'React Router, contextos y carga diferida.', why: 'La tienda tiene muchas pantallas. lazy() deja Home y Login inmediatos y el resto se pide al entrar.', points: ['App.jsx: /, /products, /product/:id, /checkout, /profile, /admin/dashboard.', 'AuthContext, CartContext y ToastContext.', 'RoleGuard y ProtectedRoute distinguen sesión de rol ADMIN.'] },
    { id: 'api', name: 'Backend / API', folder: 'com.cherryskincare.controller', pattern: 'Controladores por recurso y DTOs. Spring Security delante.', why: 'El catálogo es público y el pedido no. Separar rutas deja esa diferencia en SecurityConfig.', points: ['AuthController: login, me, refresh, logout, forgot y reset.', 'ProductController en /api/products y OrderController en /api/orders.', 'AdminController repite el alta de productos bajo /api/admin, esta vez con rol.'] },
    { id: 'job', name: 'Servicios', folder: 'com.cherryskincare.service', pattern: 'Pedido, tokens, intentos y límite de peticiones viven en servicios.', why: 'El bloqueo de login y el refresh se pueden testear sin el controlador.', points: ['LoginAttemptService bloquea tras varios fallos y se resetea con un login correcto.', 'RefreshTokenService crea un token y borra el anterior.', 'OrderService arma ítems, total y estado SIN_CONFIRMAR.'] },
    { id: 'db', name: 'Base de datos', folder: 'com.cherryskincare.model', pattern: 'JPA sobre MySQL. El estado del pedido es VARCHAR, no un ENUM nativo.', why: 'Hibernate 6 pedía un ENUM de MySQL. Guardarlo como texto evita esa pelea.', points: ['users, products, categories, orders, order_items, refresh_tokens.', 'Product.version es @Version, un control optimista.', 'OrderItem guarda el precio del momento de la compra.'] },
  ],
  diagram: ['React', 'Spring Security', 'OrderService', 'MySQL'],
  endpoints: [
    { method: 'POST', path: '/api/auth/login', auth: 'No', purpose: 'Login.', request: 'email y contraseña', response: 'Access token.', errors: 'Credenciales malas o identificador bloqueado.', file: 'AuthController.java' },
    { method: 'POST', path: '/api/auth/refresh', auth: 'Refresh token', purpose: 'Pide un access token nuevo.', request: '{ "refreshToken": "<token>" }', response: 'Token nuevo. El refresh anterior se invalida al crear otro.', errors: 'Token ausente, vencido o revocado.', file: 'AuthController.java' },
    { method: 'GET', path: '/api/products', auth: 'No', purpose: 'Lista el catálogo.', request: 'Filtros de la consulta.', response: 'Productos activos con precio y stock.', errors: 'No exige sesión.', file: 'ProductController.java' },
    { method: 'POST', path: '/api/products', auth: 'Hoy no, y es un error', purpose: 'Crea un producto por la ruta pública.', request: 'name, price, category, stockQuantity', response: 'Producto creado.', errors: 'SecurityConfig deja /api/products/** en permitAll para todos los métodos. El alta de admin está en /api/admin/products y sí pide ADMIN.', file: 'SecurityConfig.java' },
    { method: 'POST', path: '/api/orders/user/{userId}', auth: 'Autenticado', purpose: 'Crea el pedido.', request: 'ítems, envío y método de pago', response: 'Pedido con total y estado SIN_CONFIRMAR.', errors: '401 sin sesión.', file: 'OrderController.java' },
  ],
  security: [
    { title: 'Hash y credenciales', points: ['BCryptPasswordEncoder en SecurityConfig.', 'email y phone son únicos.', 'El recupero de contraseña tiene flujo propio, con tests de refresh y de usuario.'] },
    { title: 'Tokens', points: ['Access JWT y refresh token en la tabla refresh_tokens.', 'El secreto se lee de jwt.secret.', 'Logout y revocación ponen revoked en true.'] },
    { title: 'Rutas', points: ['/api/admin/** pide ADMIN, salvo el GET de categorías, público a propósito.', '/api/images/upload pide ADMIN.', 'LoginAttemptService y RateLimitService tienen tests de bloqueo y de ventana.'] },
    { title: 'Límites', points: ['CSRF está apagado porque el token no viaja en cookie.', 'El problema real es otro: POST, PUT y DELETE de /api/products no piden rol.', 'Hay headers de seguridad: nosniff, frame deny, referrer, CSP y HSTS.'] },
  ],
  tests: {
    stack: 'JUnit 5. Servicios con SpringBootTest y controladores de integración.',
    rows: [
      { file: 'LoginAttemptServiceTest', check: 'Permite, bloquea a los 3 intentos de prueba, resetea y normaliza el identificador.' },
      { file: 'RefreshTokenServiceTest', check: 'Crea, reemplaza el anterior, rechaza vencido y revocado.' },
      { file: 'JwtServiceTest y SecurityConfigTest', check: 'Firma, vencimiento y la cadena de filtros.' },
      { file: 'OrderServiceTest y ProductServiceTest', check: 'Pedido y catálogo.' },
    ],
    snippetFile: 'LoginAttemptServiceTest.java',
    snippet: `@DisplayName("Debería bloquear después de múltiples intentos fallidos")
void shouldLockAfterMultipleFailedAttempts() {
  for (int i = 0; i < 3; i++) loginAttemptService.recordFailedAttempt(identifier);
  assertThat(loginAttemptService.isLocked(identifier)).isTrue();
}`,
  },
  entities: [
    { name: 'users', rel: '1 — N orders y refresh_tokens', fields: [['id', 'Long', 'PK'], ['name', 'String', ''], ['email', 'String', 'único'], ['phone', 'String', 'único'], ['password', 'String', 'hash'], ['role', 'VARCHAR', 'USER | ADMIN']] },
    { name: 'products', rel: 'texto de category', fields: [['id', 'Long', 'PK'], ['name', 'String', ''], ['price', 'DECIMAL(10,2)', ''], ['stock_quantity', 'Integer', ''], ['image_url', 'String', ''], ['version', 'Long', '@Version']] },
    { name: 'categories', rel: 'catálogo aparte', fields: [['id', 'Long', 'PK'], ['name', 'String', 'único'], ['image_url', 'VARCHAR(512)', ''], ['display_order', 'Integer', '']] },
    { name: 'orders', rel: '1 — N order_items', fields: [['id', 'Long', 'PK'], ['user_id', 'Long', 'FK'], ['total_amount', 'DECIMAL(10,2)', ''], ['status', 'VARCHAR', 'SIN_CONFIRMAR | PAGADO | ENTREGADO'], ['shipping_method', 'String', ''], ['payment_method', 'String', '']] },
    { name: 'order_items', rel: 'N — 1 order y product', fields: [['id', 'Long', 'PK'], ['order_id', 'Long', 'FK'], ['product_id', 'Long', 'FK'], ['quantity', 'Integer', ''], ['price', 'DECIMAL(10,2)', ''], ['subtotal', 'DECIMAL(10,2)', '']] },
    { name: 'refresh_tokens', rel: 'N — 1 user', fields: [['id', 'Long', 'PK'], ['token', 'VARCHAR(500)', 'único'], ['user_id', 'Long', 'FK'], ['expiry_date', 'Instant', ''], ['revoked', 'Boolean', '']] },
  ],
}

function translate(system, map) {
  return {
    ...system,
    modules: system.modules.map((item, index) => ({ ...item, ...map.modules[index] })),
    layers: system.layers.map((item, index) => ({ ...item, ...map.layers[index], points: map.layers[index].points })),
    endpoints: system.endpoints.map((item, index) => ({ ...item, ...map.endpoints[index] })),
    security: system.security.map((item, index) => ({ title: map.securityTitles[index], points: map.security[index] })),
    tests: { ...system.tests, ...map.tests, rows: map.tests.rows },
    entities: system.entities.map((item, index) => ({ ...item, rel: map.rels[index] })),
  }
}

export const systems = {
  es: { datuvia: datuviaEs, autorent: autorentEs, cherry: cherryEs },
  en: {
    datuvia: translate(datuviaEs, {
      modules: [
        { title: 'Account', points: ['App.tsx shows Login or Register when localStorage has no token.', 'Login stores the access token. Dashboard calls GET /api/auth/me and clears the token if it fails.', 'Logout only removes the local key. There is no logout endpoint.'] },
        { title: 'Workspaces and files', points: ['Workspaces.tsx lists, creates, and deletes the user’s spaces.', 'Documents.tsx sends multipart with workspace_id. The response comes back as processing.', 'PDFs are read page by page. txt, md, csv, and json go in as text. Cap is 20 MB.'] },
        { title: 'Chat', points: ['Chat.tsx sends the question and reads the event stream.', 'Search mixes vector similarity and Spanish full text, and drops vectors under 0.22.', 'The answer cites the chunks it used. It does not return the whole file.'] },
      ],
      layers: [
        { name: 'Frontend', pattern: 'Screen components and local state. No router: a token chooses auth or Dashboard.', why: 'The UI is one working session: spaces, upload, and chat. React is enough for that state and for reading the stream.', points: ['App.tsx, components/Auth/Login.tsx, and Register.tsx.', 'Dashboard.tsx has three real tabs: workspaces, docs, and chat.', 'The token goes in Authorization: Bearer. The dev API base in code is http://localhost:8000.'] },
        { name: 'Backend / API', pattern: 'FastAPI routers under /api: auth, workspaces, docs, and chat.', why: 'FastAPI types the body, returns 201, and opens a text stream without a second server.', points: ['main.py adds CORS and GET /health. router.py gathers the modules.', 'auth.py registers, logs in with an OAuth2 form, and exposes /me.', 'A workspace is filtered by owner_id. A mismatch returns 404.'] },
        { name: 'Processing', pattern: 'The request answers first. BackgroundTasks calls process_document with its own session.', why: 'Splitting a PDF and building vectors cannot block the 201. The request session is gone when the task runs.', points: ['chunk_text cuts 800-character pieces with overlap 120, in app/services/chunking.py.', 'embed_texts uses OpenAI when OPENAI_API_KEY is set. Otherwise it builds a local 1536 vector.', 'The document becomes ready. On failure it stays error. Chat does not wait for the upload to finish.'] },
        { name: 'Database', pattern: 'SQLAlchemy and pgvector. Alembic applies the schema. Docker Compose starts Postgres 16.', why: 'A chunk needs a vector type and a similarity search. pgvector does that inside Postgres.', points: ['users, workspaces, documents, document_chunks, chat_sessions, and chat_messages.', 'embedding is Vector(1536). email is unique. workspace_id and session_id are indexed.', 'Deleting a workspace cascades documents and sessions.'] },
      ],
      endpoints: [
        { purpose: 'Creates the user.', errors: '400 invalid email or password. 409 duplicate email.' },
        { purpose: 'Returns the JWT.', errors: '401 if they do not match.' },
        { purpose: 'Reads the user in the token.', errors: '401 invalid or expired token.' },
        { purpose: 'Uploads a file and processes it in the background.', request: 'multipart file, workspace_id, optional title', response: '201 status processing, chunk_count 0', errors: '400 bad extension, empty, or over 20 MB. 404 if the workspace is not yours.' },
        { purpose: 'Asks about documents in the workspace.', errors: '401 without a token. question length is 1 to 4000.' },
      ],
      securityTitles: ['Hashing', 'Tokens', 'Routes', 'Limits'],
      security: [
        ['bcrypt stores hashed_password. The plain password is not saved.', 'Minimum 8 characters and maximum 72 bytes, the bcrypt limit.', 'Email is normalized before the duplicate check.'],
        ['HS256. sub is the id and exp is 24 hours.', 'The signature uses SECRET_KEY from the environment. It does not use the leftover jwt_secret default in config.', 'There is no refresh token.'],
        ['get_current_user protects workspaces, documents, and chat.', 'Missing, expired, or unknown user: 401 "Token inválido".', 'Someone else’s workspace returns 404, not the content.'],
        ['The JWT does not encrypt files on disk.', 'A short SECRET_KEY could forge tokens. It has to be long and stay out of the repo.', 'CORS is open for the development frontend origin.'],
      ],
      tests: {
        stack: 'pytest and FastAPI TestClient. Four files, six functions.',
        rows: [
          { file: 'tests/test_auth.py', check: 'Register 201, duplicate email 409, short password 400, bearer login, and wrong password 401.' },
          { file: 'tests/test_chunking.py', check: 'Overlap, empty text, and cuts that keep words whole.' },
          { file: 'tests/test_chat.py', check: 'Chat uses a mocked model, with no network.' },
          { file: 'tests/test_health.py', check: 'GET /health returns ok.' },
        ],
      },
      rels: ['1 — N workspaces', '1 — N documents and chat_sessions', '1 — N document_chunks', 'N — 1 document', '1 — N chat_messages', 'N — 1 session'],
    }),
    autorent: translate(autorentEs, {
      modules: [
        { title: 'User', points: ['Home, /producto/:id, and FormularioReserva.jsx.', 'PrivateRoute covers profile, favorites, and my bookings.', 'Login stores the JWT for the next calls.'] },
        { title: 'Bookings', points: ['ReservaService checks dates, overlap, and price.', 'States: PENDIENTE, CONFIRMADA, CANCELADA, COMPLETADA.', 'Mail is sent on the flows that already use Spring Mail.'] },
        { title: 'Admin', points: ['Adding products, categories, features, and permissions uses requiredRole ADMIN in React.', 'The /admin route accepts ADMIN or USER in the React guard. The backend still requires ROLE_ADMIN on several routes.', 'Vehicle images are stored as bytes in imagenes_producto.'] },
      ],
      layers: [
        { name: 'Frontend', pattern: 'React Router. User pages in pagesUser and admin pages in pages.', why: 'Booking and the panel are different screens, with different guards. The router separates public pages from role-gated ones.', points: ['App.jsx declares /, /login, /producto/:id, /mis-reservas, and the create routes.', 'PrivateRoute.jsx reads the role before mounting the page.', 'FormularioReserva.jsx checks availability and sends the booking.'] },
        { name: 'Backend / API', pattern: 'One controller per resource. Spring MVC and input DTOs.', why: 'Each resource changes on its own. Separate controllers avoid one huge file.', points: ['UsuarioController: /usuarios/register and /usuarios/login.', 'ReservaController under /api/reservas: create, availability, cancel, and confirm.', 'AdminController lists permissions and users.'] },
        { name: 'Services', pattern: 'Business rules live in the service, not the controller.', why: 'Availability and price are tested without HTTP. ReservaServiceTest covers those cases.', points: ['Rejects a start date in the past and a start after the end.', 'If another booking covers those dates, it does not create a new one.', 'EmailService sends mail where the flow already calls it.'] },
        { name: 'Database', pattern: 'JPA / Hibernate on MySQL. Identity keys.', why: 'User, product, and booking are ordinary tables. JPA maps that without handwritten SQL for each insert.', points: ['Usuario 1—N Reserva. Producto 1—N Reserva.', 'Producto N—1 Categoria and N—N Caracteristica.', 'Favorito joins user and product. Photos go into a LONGBLOB.'] },
      ],
      endpoints: [
        { purpose: 'Creates a user.', response: 'Created user, password already hashed.', errors: 'The service rejects invalid data.' },
        { purpose: 'Login and JWT.', response: 'Token signed by JwtUtil.', errors: '401 if they do not match.' },
        { purpose: 'Creates the booking.', request: 'product, fechaInicio, fechaFin', response: 'Booking in PENDIENTE.', errors: '401 without a session. Invalid or overlapping dates.' },
        { purpose: 'Says if the vehicle is free.', request: 'id and date range', response: 'Availability from non-cancelled bookings.', errors: '401 without a session.' },
        { auth: 'No, and that is a bug', purpose: 'Lists users with roles and permissions.', response: 'id, name, surname, email, roles, and permissions.', errors: 'It does not require ROLE_ADMIN today. It should return 403.' },
      ],
      securityTitles: ['Hashing', 'Tokens', 'Routes', 'Limits'],
      security: [
        ['BCryptPasswordEncoder in WebConfig.', 'The column is named contraseña and stores the hash, not the text.', 'UsuarioServiceTest covers the encoding.'],
        ['JwtUtil signs the token. The key is hardcoded in JwtUtil.java.', 'That is not safe handling: read it from the environment and rotate it.'],
        ['Several admin routes and two booking reads require ROLE_ADMIN.', 'PermissionFilter runs after the JWT filter.', 'The rule leaves /api/favoritos/** public, but the controller returns 401 when listing without a user. The rule should require authentication.'],
        ['CSRF is disabled. The JWT travels in a header, not in a session cookie.', 'GET /api/admin/users-with-permissions is a real data leak.', 'The React guard on /admin accepts ADMIN or USER. The check that matters is on the backend.'],
      ],
      tests: {
        stack: 'JUnit. Service, controller, and repository tests exist.',
        rows: [
          { file: 'ReservaServiceTest', check: 'Invalid dates, overlap, price, confirm, and cancel.' },
          { file: 'UsuarioServiceTest and UsuarioControllerTests', check: 'Register, login, and hashing.' },
          { file: 'PermissionServiceTest', check: 'Admin permissions.' },
          { file: 'Product, category, review, favorite', check: 'Services, controllers, and repositories for those pieces.' },
        ],
      },
      rels: ['1 — N Reserva and Favorito', 'N — 1 Categoria', 'N — 1 Usuario and Producto', 'user + product'],
    }),
    cherry: translate(cherryEs, {
      modules: [
        { title: 'Catalog', points: ['Home, Products, Categories, and ProductDetail. Several pages load with lazy().', 'CartContext holds the cart. Checkout builds the order.', 'i18next switches interface copy.'] },
        { title: 'Account', points: ['AuthContext stores the session. ProtectedRoute wraps the profile.', 'Password recovery exists: ForgotPassword and ResetPassword.', 'The refresh token is requested at /api/auth/refresh.'] },
        { title: 'Admin', points: ['AdminDashboard requires requireAdmin in React.', 'Products, categories, orders, users, and messages hang off /api/admin.', 'Images can go to Cloudinary. /api/images/upload requires ADMIN.'] },
      ],
      layers: [
        { name: 'Frontend', pattern: 'React Router, contexts, and deferred loading.', why: 'The shop has many screens. lazy() keeps Home and Login immediate and loads the rest on entry.', points: ['App.jsx: /, /products, /product/:id, /checkout, /profile, /admin/dashboard.', 'AuthContext, CartContext, and ToastContext.', 'RoleGuard and ProtectedRoute separate a session from the ADMIN role.'] },
        { name: 'Backend / API', pattern: 'Controllers per resource and DTOs. Spring Security in front.', why: 'The catalog is public and the order is not. Separate routes put that difference in SecurityConfig.', points: ['AuthController: login, me, refresh, logout, forgot, and reset.', 'ProductController on /api/products and OrderController on /api/orders.', 'AdminController repeats product create under /api/admin, this time with a role.'] },
        { name: 'Services', pattern: 'Orders, tokens, attempts, and request limits live in services.', why: 'Login lockout and refresh can be tested without the controller.', points: ['LoginAttemptService blocks after repeated failures and resets after a good login.', 'RefreshTokenService creates a token and deletes the previous one.', 'OrderService builds items, the total, and status SIN_CONFIRMAR.'] },
        { name: 'Database', pattern: 'JPA on MySQL. Order status is VARCHAR, not a native ENUM.', why: 'Hibernate 6 asked for a MySQL ENUM. Storing it as text avoids that.', points: ['users, products, categories, orders, order_items, refresh_tokens.', 'Product.version is @Version, an optimistic lock.', 'OrderItem stores the price at purchase time.'] },
      ],
      endpoints: [
        { purpose: 'Login.', response: 'Access token.', errors: 'Bad credentials or a locked identifier.' },
        { purpose: 'Asks for a new access token.', response: 'A new token. The previous refresh is invalidated when another is created.', errors: 'Missing, expired, or revoked token.' },
        { purpose: 'Lists the catalog.', response: 'Active products with price and stock.', errors: 'No session required.' },
        { auth: 'Not today, and that is a bug', purpose: 'Creates a product on the public route.', request: 'name, price, category, stockQuantity', errors: 'SecurityConfig sets /api/products/** to permitAll for every method. Admin create lives at /api/admin/products and does require ADMIN.' },
        { purpose: 'Creates the order.', request: 'items, shipping, and payment method', response: 'Order with total and status SIN_CONFIRMAR.', errors: '401 without a session.' },
      ],
      securityTitles: ['Hashing', 'Tokens', 'Routes', 'Limits'],
      security: [
        ['BCryptPasswordEncoder in SecurityConfig.', 'email and phone are unique.', 'Password recovery has its own flow, with refresh and user tests.'],
        ['Access JWT and a refresh token in refresh_tokens.', 'The secret is read from jwt.secret.', 'Logout and revocation set revoked to true.'],
        ['/api/admin/** requires ADMIN, except category GET, which is public on purpose.', '/api/images/upload requires ADMIN.', 'LoginAttemptService and RateLimitService have tests for lockout and the time window.'],
        ['CSRF is off because the token is not in a cookie.', 'The real issue is elsewhere: POST, PUT, and DELETE on /api/products do not require a role.', 'Security headers exist: nosniff, frame deny, referrer, CSP, and HSTS.'],
      ],
      tests: {
        stack: 'JUnit 5. SpringBootTest services and integration controllers.',
        rows: [
          { file: 'LoginAttemptServiceTest', check: 'Allows, locks after the 3 test attempts, resets, and normalizes the identifier.' },
          { file: 'RefreshTokenServiceTest', check: 'Creates, replaces the previous token, rejects expired and revoked.' },
          { file: 'JwtServiceTest and SecurityConfigTest', check: 'Signature, expiry, and the filter chain.' },
          { file: 'OrderServiceTest and ProductServiceTest', check: 'Order and catalog.' },
        ],
      },
      rels: ['1 — N orders and refresh_tokens', 'category stored as text', 'separate catalog', '1 — N order_items', 'N — 1 order and product', 'N — 1 user'],
    }),
  },
}

export const studioCopy = {
  es: {
    tabs: [['vista', 'Vista'], ['arquitectura', 'Arquitectura'], ['api', 'API'], ['seguridad', 'Seguridad'], ['pruebas', 'Pruebas'], ['datos', 'Datos']],
    problem: '01 / El problema',
    solution: '02 / La solución',
    features: 'Qué hace cada parte',
    media: 'Pantallas',
    video: 'Recorrido grabado',
    zoom: 'Ampliar',
    close: 'Cerrar',
    prev: 'Anterior',
    next: 'Siguiente',
    auth: 'Auth',
    errors: 'Errores',
    file: 'Código',
    request: 'Request',
    response: 'Response',
    pattern: 'Cómo está partido',
    why: 'Por qué así',
    written: 'Casos escritos',
  },
  en: {
    tabs: [['vista', 'Overview'], ['arquitectura', 'Architecture'], ['api', 'API'], ['seguridad', 'Security'], ['pruebas', 'Tests'], ['datos', 'Data']],
    problem: '01 / The problem',
    solution: '02 / The build',
    features: 'What each part does',
    media: 'Screens',
    video: 'Recorded walkthrough',
    zoom: 'Expand',
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
    auth: 'Auth',
    errors: 'Errors',
    file: 'Code',
    request: 'Request',
    response: 'Response',
    pattern: 'How it is split',
    why: 'Why this way',
    written: 'Written cases',
  },
}
