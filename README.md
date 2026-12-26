# MÉXICO SIGNATURE

Propuesta privada de Innova Network para presentar viajes, hospitalidad y eventos personalizados en México. El nombre es provisional. La demostración se sirve en español en la raíz y en inglés en `/en/`.

## Presentar el sitio

La carpeta `dist/` incluye la versión compilada, las fuentes y las fotografías. En macOS, con Python 3 instalado, abre `Presentar.command` para iniciar la presentación en tu navegador. También puedes ejecutar `python3 Presentar.command` en la terminal.

Para usar un puerto fijo, abre una terminal en la carpeta del proyecto y ejecuta lo siguiente.

```sh
python3 -m http.server 4321 --bind 127.0.0.1 --directory dist
```

Abre [la presentación local](http://127.0.0.1:4321/). El servidor debe permanecer activo durante la presentación. Si ese puerto está ocupado, cambia el número en el comando y en la dirección. El sitio funciona sin conexión a internet una vez descargado. Los créditos enlazan a las fichas originales cuando hay conexión.

## Instalar y desarrollar

Entorno de verificación con Node.js 22.19 y npm 11. El archivo de bloqueo fija las versiones.

```sh
npm ci
cp .env.example .env
npm run dev
```

Abre la dirección que indique Astro en la terminal. Después de editar, comprueba los tipos, el código y la compilación.

```sh
npm run check
npm run lint
npm run build
npm test
npm run preview
```

Playwright utiliza el canal Chrome. Si tu equipo no cuenta con Google Chrome, ejecuta `npx playwright install chrome` antes de las pruebas. La suite arranca la vista previa si el puerto 4321 está libre. Si hay un servidor activo en ese puerto, asegúrate de que sirva esta compilación.

## Arquitectura

Astro genera HTML estático a partir de TypeScript. Esta elección permite navegar por el catálogo sin hidratar toda la aplicación y presentar el proyecto sin depender de un servidor comercial. La capa interactiva comprende el atlas WebGL, los mapas de cada estado, las fichas del catálogo, la galería y el configurador. El atlas nacional y los mapas estatales emplean geometría extruida con Three.js. Se pueden girar con el cursor o el teclado y acercar con los controles. El directorio y las fichas conservan una vista plana navegable. Con movimiento reducido se abre el mapa plano y el visitante puede activar el relieve explícitamente. La portada y las fotografías son estáticas. En la portada, los servicios destacados se recorren de arriba abajo.

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `src/data/company.ts` | Identidad, paleta, idiomas, perfil corporativo, contactos, siete buzones, perfiles sociales y colecciones autorizadas |
| `src/data/catalog.ts` | Colección original de servicios y destinos destacados |
| `src/data/states.ts` | Fichas y lugares de referencia de las 32 entidades |
| `src/data/offers.ts` | Familias, servicios de operación, formatos locales y claves del cotizador |
| `src/data/mexico-states.json` | Contornos cartográficos para el directorio y los modelos extruidos |
| `src/scripts/terrain.ts` | Geometría WebGL, giro, selección, zoom y cambio entre vistas |
| `src/styles/spatial.css` | Presentación y controles del relieve y los mapas |
| `src/components/FeaturedServices.astro` | Recorrido vertical de servicios destacados en la portada |
| `src/data/pages.ts` | Rutas equivalentes, textos de metadatos y catálogo de páginas |
| `src/data/photos.json` | Inventario de fotografías, archivos, procedencia, licencias, descripciones accesibles y ubicación editorial |
| `src/data/offer-photos.ts` y `src/data/offer-photos.json` | Selección por actividad, registro de fotografías del catálogo, créditos y resoluciones |
| `src/data/planner.ts` | Tipos de proyecto del cotizador |
| `src/pages/[...route].astro` | Generación de las rutas en ambos idiomas |
| `src/components/` | Marco compartido, portada, páginas interiores, galería, componentes de imagen y formulario |
| `src/scripts/planner.ts` | Precarga del catálogo, validación, borrador por correo y descarga de la solicitud |
| `src/styles/site.css` | Tipografía, composición, interacción, adaptación móvil y movimiento reducido |
| `public/fotos/` | Fotografías WebP y AVIF en varios tamaños y encuadres de portada |
| `public/catalogo-fotos/` | Miniaturas, vistas de ficha y ampliaciones en alta resolución del catálogo |
| `tests/platform.spec.ts` | Pruebas de navegador con Playwright |
| `docs/` | Créditos, licencias tipográficas, capturas y resultados reales |

## Actualizar la presentación

**Identidad.** La paleta usa azul tinta, blanco cálido, gris pizarra y ámbar suave. Edita `company.name`, `tagline` y `colors`. El encabezado compone el primer término del nombre sobre el resto. Para un logotipo definitivo, sustituye la marca en `public/marca.svg` o cambia la ruta en `company.logo`. Si el nuevo logotipo incluye su propio nombre, adapta el bloque `.brand` en `Frame.astro`. Los tonos de fondo, bordes y foco se controlan en `src/styles/site.css`.

**Idiomas.** Los contenidos de catálogo emplean `bi(es, en)`. Los textos propios de cada componente usan `local(lang)` con ambas versiones juntas. Los segmentos ingleses se mapean en `enSlug`. Al añadir una página, completa el título, descripción, contenido y equivalente en ambos idiomas. El selector conserva la página y, dentro del configurador, las respuestas.

**Catálogo.** Cada destino tiene un identificador estable, región, portada, galería, servicios relacionados y estado `active`. Con `active: false` desaparece del catálogo, el configurador y las rutas generadas. Sus recorridos asociados también se ocultan. Al crear un servicio, completa el texto en ambos idiomas y asocia su identificador a los destinos aplicables. Los campos opcionales de duración y capacidad se muestran únicamente cuando existen.

**Fotografías.** Comprueba la licencia individual y la correspondencia geográfica antes de sustituir un recurso. Crea archivos WebP de 480, 960 y 1920 píxeles de ancho cuando la resolución original lo permita. Añade las variantes AVIF declaradas en Photo.astro. Registra créditos, archivos y textos alternativos en `photos.json`. La portada carga distintas resoluciones AVIF. Al sustituir la imagen de Bellas Artes, actualiza también la precarga en `Frame.astro`. Las imágenes son referencias editoriales. Las galerías de cada destino se forman con sus identificadores.

**Restaurantes, equipo y testimonios.** Completa las colecciones tipadas en `company.ts` con material autorizado. La página de gastronomía presenta los establecimientos activados. El perfil permite añadir misión, visión, valores y equipo. La página de testimonios está construida y queda fuera de la navegación comercial mientras faltan reseñas aprobadas. Revisa las autorizaciones y añade el enlace a la navegación cuando haya contenido para presentar.

**Contacto.** El buzón de la portada y de la página de contacto pide nombre, correo, mensaje y aceptación de privacidad. Los demás datos de contacto y del proyecto se pueden añadir de forma opcional. El correo provisional de atención se configura en `src/data/company.ts` y se puede sustituir con `PUBLIC_CONTACT_EMAIL` en `.env` al compilar. El visitante revisa y envía el mensaje desde su propia aplicación de correo. Si `PUBLIC_CONTACT_EMAIL` se configura vacío, el formulario descarga un borrador local. Los canales adicionales se leen de la configuración de empresa. Introduce el teléfono de WhatsApp Business con prefijo internacional y solo dígitos.

## Catálogo nacional y proyectos empresariales

- `/estados/` y `/en/states/` ofrecen un mapa 3D con selección de entidades y un directorio por nombre, región o lugar. Cada entidad tiene su ruta bilingüe y su relieve individual.
- Las fichas de estado incluyen accesos directos a lugares de referencia. Los títulos de las actividades abren una ficha con detalle, ubicación y control de selección. El catálogo también se puede manejar desde el listado.
- Los accesos con foto filtran eventos corporativos, celebraciones privadas y experiencias al aire libre. Se sincronizan con el selector de categoría y se pueden desactivar con un segundo clic. Al preparar la cotización, el destino y los tipos de servicio elegidos pasan a la solicitud.
- Cada entidad contiene **48 opciones**, incluidas 16 experiencias ligadas a ocho referencias del estado y 32 servicios de operación que el visitante puede combinar con ellas. Las ocho familias son transportación, reuniones e incentivos, producción, hospedaje y atención, gastronomía, cultura, naturaleza y celebraciones.
- Las **1,536 opciones** abren fichas con dos o tres fotografías reales. El listado carga miniaturas y la ficha ofrece una ampliación local de hasta 4,096 píxeles de lado largo, según el original. Cada imagen muestra su autor, licencia y origen. Las fotografías ilustrativas se identifican y pueden compartirse entre estados. [Créditos del catálogo](docs/FOTOGRAFIAS-CATALOGO.md)
- `/empresas/` y `/en/corporate/` presentan formatos para congresos, incentivos, retiros ejecutivos y lanzamientos. Cada formato lleva al configurador con el tipo de proyecto indicado.
- La selección del catálogo admite hasta 12 conceptos de uno o varios estados. Guarda sus claves de catálogo en el navegador cuando el almacenamiento está disponible. Las claves pasan al configurador para conservar las actividades en el cambio de idioma y en el resumen. Este mecanismo no guarda datos de contacto.
- Revisa cada concepto con el cliente antes de habilitar disponibilidad comercial. El catálogo ofrece ideas y servicios cotizables sujetos a confirmación de cobertura, operador, acceso, temporada, capacidad y tarifas.

## Recorrido del cotizador

1. Escribe tu nombre, correo y tipo de proyecto. El destino es opcional.
2. Describe lo que necesitas. Puedes incluir fechas, número de personas y servicios en el mismo mensaje. Las opciones seleccionadas en el catálogo se añaden al borrador.
3. Marca la casilla de privacidad y prepara el borrador. Con un correo de atención configurado, la solicitud se abre en la aplicación de correo para que el visitante la revise y la envíe. El borrador también se puede descargar.

Al cambiar de idioma, los campos se transfieren mediante almacenamiento de sesión y la copia temporal se retira al cargar la página equivalente. El cotizador funciona como formulario de consulta por correo. Las tarifas, la disponibilidad y las reservas se confirman con el equipo.

## Preparar el despliegue

1. Mantén `PUBLIC_INDEXABLE=false` para la presentación privada. Para restringir el acceso, configura autenticación en el alojamiento. La directiva de indexación controla rastreadores, no el acceso al sitio.
2. Configura `SITE_URL` con el origen real y HTTPS antes de compilar para ese dominio. El valor de desarrollo es `http://localhost:4321`. Astro utiliza ese origen para canonical, Open Graph, sitemap y las versiones por idioma.
3. Ejecuta las comprobaciones y publica el **contenido de `dist/`** en la raíz de un alojamiento estático con soporte para archivos `index.html` por directorio. Evita redirigir todas las rutas a la portada.
4. Usa caché larga e inmutable para `/_astro/`, cuyos archivos llevan identificador de contenido. En `/fotos/`, `/catalogo-fotos/` y las páginas HTML, usa revalidación o purga la caché al cambiar recursos con el mismo nombre.
5. Revisa enlaces, idiomas, formularios, privacidad y fotografías en el dominio final. Activa `PUBLIC_INDEXABLE=true` y recompila solo después de autorizar la publicación. Ambos valores de indexación conservan el cotizador en modo demostración.
6. Para recibir solicitudes reales, implementa un endpoint con validación en servidor, consentimiento aprobado, medidas antispam, límites de frecuencia, tratamiento de fallos y política de retención. Conecta el CRM o el correo autorizado y prueba la entrega antes de actualizar la confirmación al usuario.

## Información para solicitar al cliente

- Nombre definitivo, archivos de marca, eslogan y aprobación de colores y tipografías.
- Identidad jurídica, responsable de privacidad, domicilio aplicable y textos legales revisados.
- Dominio, proveedor de alojamiento, proveedor de correo y responsables de atención.
- Destinos operativos, alcance de cada servicio, condiciones, proveedores y establecimientos autorizados.
- Itinerarios, capacidades, horarios, políticas y precios cuando estén confirmados.
- Fotografías propias con permisos, imágenes del equipo y autorizaciones de testimonios.
- Buzones, teléfono, WhatsApp Business y URLs oficiales de las redes sociales.
- Flujo real de solicitudes, destinatarios, plazo de conservación y aprobaciones para publicar.

## Buzones corporativos

Adquiere o confirma el dominio y elige un proveedor de correo. Define con el cliente qué direcciones serán buzones y cuáles serán alias. La configuración contempla info, reservas, eventos, tours, ventas, administracion y concierge. Crea las cuentas en el proveedor, asigna responsables y configura los registros MX, SPF, DKIM y DMARC según sus instrucciones. Comprueba envío y recepción antes de publicar las direcciones. El código de la web prepara su presentación y no aprovisiona cuentas.

Consulta [los créditos de los recursos](docs/RECURSOS.md), [los resultados de verificación](docs/VERIFICACION.md) y [las capturas de presentación](docs/capturas/).

Consulta [las referencias de contenido empresarial y turístico](docs/REFERENCIAS.md).
