# Historial de cambios

Todos los cambios relevantes de este proyecto se documentan en este archivo siguiendo versionado semántico.

## [Sin publicar]

## [0.5.1] - 2026-12-14

### CHANGE
- Resuelve la organización de quien publica a partir de su membresía, con respaldo si la lista llega vacía.
- Corrige la pantalla Publicar para que el editor de una fundación quede asociado a su organización sin elegirla a mano.

## [0.5.0] - 2026-12-14

### ADD
- Agrega la función Lambda de revisión de fotos con Amazon Rekognition y Bedrock opcional detrás de API Gateway en AWS SAM.
- Incorpora el cliente de revisión de fotos por HTTPS sin caché local ni bloqueo en caso de falla de red.

### CHANGE
- Activa el botón "Revisar foto" en Publicar cuando existe VITE_IA_FOTO_URL, impide publicar portadas inapropiadas y documenta el despliegue en CloudShell.

## [0.4.0] - 2026-12-13

### ADD
- Agrega el componente táctil de firma electrónica adaptado al tema noche y el armazón de navegación para fundaciones.
- Construye la zona operativa de fundaciones en tema noche con tablero semáforo explicativo, firma de acta sin conexión, consulta del Escudo y publicación rápida.
- Incorpora las pruebas de arquitectura, lógica de permisos por rol y suite extremo a extremo de la zona del equipo.

### CHANGE
- Desacopla el motor de recálculo del semáforo y las guardas de membresía en módulos compartidos con pruebas unitarias.
- Centraliza el sellado criptográfico de actas y la gestión de borradores locales de publicación.

## [0.3.1] - 2026-12-13

### CHANGE
- Se ajusta versión a Node 22.14.0 para Amplify (EBADENGINE).
  
## [0.3.0] - 2026-12-13

### ADD
- Incorpora el sistema visual Aleya 2.0 con tipografías locales, anillo de afinidad, mascota ilustrada y botón de lectura en voz alta.
- Agrega la nueva página de inicio adaptable con historias de adopción en WebP sin EXIF, aviso antiestafas e ingreso por código.
- Implementa la experiencia interactiva del cuestionario con opción de escucha por voz, progreso visual y pantalla empática de pausa.
- Construye el catálogo V2 ordenado por porcentaje de afinidad con explicación de resultados y ficha detallada.
- Integra la postulación guiada en tres pasos con pantalla de confirmación y pruebas automatizadas con Playwright.
- Configura el despliegue en AWS Amplify Hosting con cabeceras de seguridad CSP para API Gateway, reescrituras SPA y diagrama de arquitectura.
- Incorpora los verificadores de presupuesto de arranque, aislamiento de recursos V2, escáner previo de publicación y pipeline CI.

### REMOVE
- Retira el archivo estático de cabeceras heredado de Cloudflare a favor de la configuración nativa de AWS Amplify.

## [0.2.0] - 2026-12-13

### ADD
- Incorpora el generador de razones de afinidad comprensibles para cada persona sin utilizar lenguaje de rechazo.
- Agrega la guarda que exige completar el cuestionario antes de abrir el catálogo y la política estructurada de datos.
- Incorpora el panel de semáforo para fundaciones, el acta con firma táctil sin señal y el Escudo seudonimizado.
- Agrega el paquete automatizado de datos ficticios verificados para pruebas y demostraciones seguras.

### CHANGE
- Refuerza el esquema SQL con validación completa del triaje, retención de actas y aislamiento de reportes por organización.

### REMOVE
- Elimina la persistencia local del número de WhatsApp en el navegador después de postular.

## [0.1.0] - 2026-12-13

### ADD
- Agrega los tipos centrales del dominio, generadores de identificadores y validación de teléfonos colombianos.
- Incorpora el cuestionario psicométrico de siete situaciones cotidianas con su validador automático.
- Implementa el motor de compatibilidad ética en cinco dimensiones con pruebas unitarias.
- Agrega la bóveda local en IndexedDB, el almacenamiento seguro y el compresor ligero de fotografías.
- Incorpora los estilos base de alto contraste, el selector binario de ciudad y las barras comparativas.
- Incorpora la guía de acompañamiento 3-3-3, las etiquetas observables y el clausulado base del acta.
- Agrega el catálogo semilla para Modo Demo y los mensajes orientativos de contacto por WhatsApp.
- Define el esquema PostgreSQL inicial con políticas RLS, funciones RPC seguras y Escudo HMAC.
- Implementa la capa híbrida de datos con respaldo en Modo Demo y cola de sincronización local.
- Construye el asistente interactivo del test, el catálogo filtrable por ciudad y la ficha de postulación.
- Habilita la navegación principal adaptable a móviles con soporte base de aplicación instalable.
