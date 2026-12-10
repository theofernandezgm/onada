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
| **Despliegue Vercel** | Pendiente del primer despliegue. |

Bocetos de las cuatro páginas, en móvil y escritorio: [`assets/bocetos/boceto-mobile.jpg`](assets/bocetos/boceto-mobile.jpg) y [`assets/bocetos/boceto-desktop.jpg`](assets/bocetos/boceto-desktop.jpg).

![Boceto móvil](assets/bocetos/boceto-mobile.jpg)
![Boceto escritorio](assets/bocetos/boceto-desktop.jpg)
