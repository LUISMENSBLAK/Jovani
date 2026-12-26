# Verificación de entrega

Se verificó la compilación estática de presentación con Chrome, Playwright y Lighthouse. Las fotografías y las fuentes se sirven desde el propio proyecto.

## Compilación y controles

| Comprobación | Resultado |
| --- | --- |
| Astro, compilación de producción | 126 páginas HTML, 63 por idioma, además del sitemap y robots.txt |
| TypeScript y plantillas Astro | 0 errores, 0 advertencias, 0 sugerencias |
| ESLint | Finalización correcta |
| Playwright | 22 pruebas aprobadas |
| Fotografías | 79 fotografías y 353 variantes locales decodificadas en Chrome |
| Capturas de presentación | 78 vistas en escritorio y móvil |

## Cobertura de navegador

- Respuesta HTTP y encabezado principal de las 126 páginas. Comprobación de los enlaces internos de navegación y referencias a archivos de imagen. Revisión de errores de consola y excepciones de página durante el recorrido.
- Comprobación de las 32 entidades y de sus 48 opciones en cada uno de los dos idiomas. Por entidad se verificaron 16 experiencias ligadas a referencias locales y 32 servicios de operación.
- Comprobación de dos o tres fotografías acreditadas por cada una de las 1,536 opciones. En móvil se verificaron la ruta privada entre ciudades, el filtro en el enlace, la ampliación, la navegación con flechas y la selección desde la ficha.
- Revisión de la ficha de Álamos en escritorio, móvil y panel estrecho. Se comprobó que la imagen ocupa todo el ancho de la galería, que el botón de selección queda a la vista y que el foco vuelve a la ficha del catálogo al cerrar.
- Medición de las 48 fichas de cada estado en español e inglés a 320, 390, 510, 700, 768, 801, 1024 y 1440 píxeles. Se comprobó que la miniatura, el texto y el control de selección ocupan columnas independientes y que las páginas no desbordan horizontalmente.
- Selección y desactivación del filtro de eventos corporativos, incorporación de un congreso a la solicitud y verificación del destino, tipo de proyecto y avance en el cotizador.
- Búsqueda sin acentos y con apóstrofos equivalentes, activación con teclado de una entidad en el mapa, filtro por región y filtro de actividades locales.
- Selección de servicios en dos estados, precarga en cotizador y traducción de los conceptos seleccionados. Cambio de formato corporativo, cotización con el tipo correcto y acceso móvil al resumen de selección.
- Decodificación real en Chrome de cada variante de fotografía registrada en el inventario.
- Menú de servicios, navegación entre destinos y servicios, recorrido de experiencia y cambio de idioma. Selección de lugares desde los puntos del Atlas con teclado y comprobación del relieve al mover el cursor.
- Atlas de portada con 96 puntos y una fotografía por entidad. Se verificaron la rotación cada diez segundos, la estabilidad del enlace con foco de teclado y la carga de las 32 fotos. El mapa ocupa el ancho disponible en móvil y se ajusta junto a la galería en escritorio.
- Comprobación de la foto fija y el degradado de Bellas Artes, los cinco servicios destacados en orden vertical y sus enlaces a 390, 510 y 1440 píxeles.
- Buzón bilingüe de portada con campos alineados y borrador de correo que incluye los datos opcionales del proyecto. Se comprobó a seis anchos en Chrome y WebKit.
- Cotizador de una sola vista con campos de altura uniforme, estado visual del botón y mensajes de validación. Comprobación en Chrome y WebKit.
- Selección de los cuatro formatos empresariales con sus vistas previas fotográficas en español e inglés. Verificación de las flechas de teclado, el enlace al cotizador y el nombre del formato en la solicitud.
- Apertura y cierre del menú móvil. El menú se muestra por encima del encabezado del cotizador y sus enlaces reciben el clic. Se verificaron el cierre con Escape o al pulsar fuera y el retorno del foco con Escape.
- Filtros de galería, apertura de fotografía ampliada, avance con flechas de teclado, cierre y recuperación del foco.
- Solicitud con tipo, destino y selección del catálogo precargados. Se comprobaron el cambio de idioma, los datos del borrador de correo, la descarga de texto y el reinicio.
- Ausencia de desbordamiento horizontal en portada española e inglesa, configurador, destinos, galería y transportación a 320, 375, 390, 430, 768, 1024, 1280, 1440 y 1920 píxeles. Caso adicional horizontal a 844 × 390. Recorrido móvil con movimiento reducido.
- Colección de siete servicios con fotos a todo el ancho de cada tarjeta, enlaces individuales y disposición vertical en pantallas estrechas. Se comprobó en cinco anchos, incluido 320 píxeles.

## Revisión visual e interacción

Se revisaron la portada fotográfica, la sección vertical de servicios, el atlas, las fichas de estado, el detalle de una actividad, la galería y el configurador en escritorio y móvil. El mapa nacional y cada mapa de estado tienen geometría extruida en WebGL. Se comprobó el giro por arrastre, las teclas de dirección, el zoom, el cambio de alcance y el regreso al mapa plano.

Desde el catálogo se comprobó la selección dentro de una ficha de actividad, el retorno del foco al cerrar y la búsqueda directa por lugar. Con movimiento reducido se comprobó el mapa plano navegable y la opción de activar el 3D de forma explícita. [Capturas de revisión](capturas/)

## Lighthouse

Mediciones históricas de la portada con atlas 3D y transiciones espaciales, anteriores al rediseño del catálogo y el cotizador. Se ejecutaron en Chrome Headless y Lighthouse 12.8.2, con perfil móvil simulado sobre el servidor local.

| Métrica | Primera medición | Repetición |
| --- | ---: | ---: |
| Rendimiento | 65 | 96 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 69 | 69 |
| Largest Contentful Paint | 2.1 s | 2.1 s |
| Total Blocking Time | 4,270 ms | 40 ms |
| Cumulative Layout Shift | 0.105 | 0.105 |

La comprobación automática de accesibilidad cubre una parte de WCAG. La compilación de entrega conserva `noindex,nofollow` y el bloqueo de rastreadores en `robots.txt`, lo que afecta la puntuación de SEO. [Mediciones de laboratorio](mediciones.json)

## Alcance comprobado

La suite usa Chrome de escritorio y emulación de tamaños móviles. También se probó en WebKit la ficha de ruta privada, su galería y la precarga del cotizador a 320, 390, 510, 801 y 1440 píxeles. Quedan fuera de esta medición las pruebas con dispositivos físicos, Safari de aplicación, Firefox y lectores de pantalla reales. Los envíos comerciales y reservas requieren un proveedor autorizado y una integración posterior. El paquete permite recorrer y presentar la demostración sin credenciales.
