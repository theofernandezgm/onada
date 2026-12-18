# Onada · el mar de Barcelona, hoy

Web interactiva (HTML, CSS y JavaScript puros, sin librerías ni frameworks) que reúne las playas urbanas de Barcelona y muestra el tiempo, el oleaje y la temperatura del agua en tiempo real. Proyecto final del módulo M04 Lenguajes de marcas · La Salle FP Online.

## 1. Planificación

| Apartado | Decisión |
|---|---|
| **Temática** | Información útil de las playas de Barcelona y del estado del mar, para decidir antes de ir. |
| **Objetivo** | Que cualquier persona compare las seis playas urbanas y consulte en pocos segundos el viento, el oleaje y la temperatura del agua. |
| **Target** | Surfistas y nadadores que miran el mar antes de bajar, familias que quieren una playa tranquila y turistas que no conocen la costa. Se usa sobre todo desde el móvil, en la propia playa. |
| **Alcance** | Cuatro páginas: Inicio, Playas (tabla con búsqueda, filtro y orden), Mar hoy (datos en vivo) y Contacto (formulario). Seis playas de Ciutat Vella y Sant Martí. Tres idiomas (ES, CA, EN). Sin cuentas de usuario ni base de datos. Fuera de alcance: previsión a varios días, mapa y banderas oficiales en tiempo real. |
| **Nombre del sitio** | Onada («ola» en catalán). |
| **Logo del sitio** | `assets/logo.svg`: círculo con degradado turquesa, sol naranja y dos olas. Vectorial, 64×64. |
| **Paleta de colores** | Tonos cian/teal en la línea de materialpalette.com, ajustados para cumplir contraste AA. Principal `#006C77`, principal oscuro `#004D56`, acento `#FF9800`, fondo `#E0F7FA` → `#FFF8EC`, superficie `#FFFFFF`, texto `#11262B`, texto suave `#3C5A60`, borde `#B6D6DA`. Tema oscuro: fondo `#04181C` → `#0B2B33`, superficie `#10343C`, principal `#4DD0E1`, texto `#E6F5F7`, acento `#FFB74D`. |
| **Nombre y URL de API externa** | Open-Meteo, API de previsión (`https://api.open-meteo.com/v1/forecast`) y API marina (`https://marine-api.open-meteo.com/v1/marine`). Gratuitas, sin clave, licencia CC BY 4.0. Documentación: https://open-meteo.com/en/docs |
| **Tipografía principal (títulos)** | Montserrat 700. h1 de página: 40 px en escritorio y 30 px en móvil (titular del inicio: 48 y 34 px); h2: 23 px; h3: 18 px. |
| **Tipografía secundaria (cuerpo)** | Roboto 400/500/700, 16 px como mínimo (el botón A- nunca baja de ahí). |
| **Repositorio GitHub** | https://github.com/theofernandezgm/onada |
| **Despliegue Vercel** | https://onada-wine.vercel.app |

Bocetos de las cuatro páginas, en móvil y escritorio: [`assets/bocetos/boceto-mobile.jpg`](assets/bocetos/boceto-mobile.jpg) y [`assets/bocetos/boceto-desktop.jpg`](assets/bocetos/boceto-desktop.jpg).

![Boceto móvil](assets/bocetos/boceto-mobile.jpg)
![Boceto escritorio](assets/bocetos/boceto-desktop.jpg)

## 2. Estructura del proyecto

```
index.html  playas.html  mar.html  contacto.html
css/styles.css          reset, variables, layout, componentes, responsive
js/i18n.js              diccionario ES/CA/EN y traducción de la página
js/main.js              menú, tema claro/oscuro, tamaño de letra, idioma
js/playas.js            búsqueda, filtro y orden en vivo, panel plegable
js/mar.js               fetch a Open-Meteo (async/await, try/catch, carga y error)
js/contacto.js          validación del formulario y contador
assets/logo.svg         logo
assets/img/             ilustración y olas (SVG)
assets/bocetos/         bocetos móvil y escritorio
assets/capturas/        capturas de este README
```

## 3. Cómo funciona

Las capturas de «Mar hoy» usan respuestas reales de Open-Meteo guardadas el 9 de diciembre de 2026 a las 11:00 (hora de Madrid).

**Inicio.** Presentación, tres pasos y aviso de seguridad. Hero con degradado y olas animadas (CSS, se detienen si el sistema pide menos movimiento).

![Inicio en escritorio](assets/capturas/01-inicio-escritorio.jpg)

**Playas.** Tabla de seis playas con búsqueda en vivo (sin distinguir tildes), filtro por distrito, orden por nombre o longitud y panel de filtros plegable. En móvil cada fila se convierte en una tarjeta.

![Playas, búsqueda «bo» ordenada por longitud](assets/capturas/04-playas-busqueda-escritorio.jpg)

**Mar hoy.** Al elegir playa se piden a Open-Meteo el tiempo y el oleaje. Mientras carga aparece un indicador; si la petición falla, un mensaje claro y el botón «Actualizar datos» para reintentar. Si solo falla el oleaje, se sigue mostrando el tiempo.

![Mar hoy en escritorio](assets/capturas/05-mar-escritorio.jpg)

**Contacto.** Formulario con nombre, correo, tipo de consulta (desplegable), mensaje con contador y casilla de consentimiento. Valida en vivo y mantiene los mensajes en el idioma elegido. Es una demo: no envía datos.

![Validación del formulario](assets/capturas/07-contacto-errores-escritorio.jpg)

**Móvil.** Menú plegable, tarjetas en lugar de tabla y objetivos táctiles de al menos 48 px.

![Menú móvil](assets/capturas/09-menu-movil.jpg)
![Inicio en móvil](assets/capturas/02-inicio-movil.jpg)
![Playas en móvil, búsqueda «mar»](assets/capturas/10-playas-movil.jpg)
![Mar hoy en móvil](assets/capturas/11-mar-movil.jpg)

**Controles de vista.** Tema claro/oscuro, tamaño de letra (A-/A+) e idioma, recordados en `localStorage`.

![Tema oscuro](assets/capturas/08-inicio-oscuro-escritorio.jpg)
![Idioma inglés](assets/capturas/06-mar-ingles-escritorio.jpg)

### Requisitos técnicos de JavaScript

| Requisito | Dónde |
|---|---|
| Búsqueda, filtro y orden en vivo | `js/playas.js` (evento `input` y `change`; la tabla se reordena y filtra sin recargar) |
| Plegar y desplegar | Panel de filtros (`js/playas.js`) y menú móvil (`js/main.js`), con `aria-expanded` |
| Control de vista y accesibilidad | Tema claro/oscuro y tamaño de letra (`js/main.js`) |
| API externa con `fetch()` y `async/await` | `js/mar.js`: cada llamada dentro de `try…catch`, indicador de carga, mensaje de error y tiempo máximo de 10 s |

### Idiomas

Español, catalán e inglés en todo el sitio: textos, `placeholder`, `aria-label`, `alt`, título de la pestaña, descripción, mensajes de error y datos del mar (cielo, viento, estado). El idioma se elige al principio con el del navegador y se recuerda.

## 4. Calidad y pruebas

- **Validación W3C:** las cuatro páginas HTML y `css/styles.css` pasan el validador Nu (el motor de validator.w3.org) con 0 errores.
- **Accesibilidad:** auditoría axe-core (WCAG 2.1 AA) con 0 violaciones en las cuatro páginas, en tema claro y oscuro y en móvil. Foco visible en todos los elementos interactivos (`:focus-visible`) y enlace «Saltar al contenido».
- **Pruebas funcionales automáticas** (Playwright) en tres motores: idioma, tema, tamaño de letra, filtros, estados de carga y error, formulario, menú móvil y ausencia de scroll horizontal a 375 px. Todas pasan.
- **Tres navegadores** (capturas de «Mar hoy» con datos reales; motores de Playwright: Chromium 158, Firefox 155 y WebKit 26.6):

| Chromium | Firefox | WebKit |
|---|---|---|
| ![Chromium](assets/capturas/navegador-chromium.jpg) | ![Firefox](assets/capturas/navegador-firefox.jpg) | ![WebKit](assets/capturas/navegador-webkit.jpg) |

## 5. Datos y límites

- Tiempo y oleaje: Open-Meteo (CC BY 4.0). El modelo marino tiene una resolución de varios kilómetros: la API devuelve la celda de mar más cercana, así que el oleaje y la temperatura del agua son una referencia para la zona, no una medición de cada playa. La web lo avisa.
- Longitudes de las playas aproximadas; las fuentes consultadas difieren en algunos metros.
- Los datos son orientativos. La bandera de la playa y los socorristas siempre tienen prioridad.

## 6. Ejecutar en local

No hay compilación. Basta un servidor estático, por ejemplo `python -m http.server` en la raíz del proyecto, y abrir `http://localhost:8000`. En Vercel se despliega tal cual (sitio estático, sin configuración).

## 7. Licencias y créditos

Datos: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Tipografías: Montserrat y Roboto, de Google Fonts (SIL Open Font License). Logo e ilustraciones: archivos SVG en `assets/`.

## 8. Declaración Transparente de IA

**Herramienta:** Claude (Anthropic).

Se ha utilizado **Claude** como herramienta de apoyo durante el desarrollo del proyecto. Su uso ha incluido la limpieza y mejora del código, la revisión de linting y la detección y corrección de errores, la depuración (_debugging_), la búsqueda de posibles soluciones e ideas, la resolución de dudas técnicas y el apoyo general durante el proceso de desarrollo. También se ha utilizado como recurso de consulta para estas tareas, en lugar de recurrir habitualmente a Stack Overflow, foros o tutoriales.

Además, los archivos `assets/logo.svg` y los cuatro bocetos (`assets/bocetos/boceto-mobile.jpg`, `assets/bocetos/boceto-mobile.svg`, `assets/bocetos/boceto-desktop.jpg` y `assets/bocetos/boceto-desktop.svg`) contienen un bloque **Content Credentials (C2PA)** integrado en sus metadatos que indica la participación de Claude en esos archivos. Esta información puede consultarse mediante herramientas compatibles con la verificación de Content Credentials.
