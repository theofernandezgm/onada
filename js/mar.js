/* ==========================================================
   mar.js
   Pagina "El mar hoy": pide a Open-Meteo el tiempo (forecast)
   y el oleaje (marine) con fetch + async/await + try/catch,
   mostrando estados de carga y de error.
   APIs publicas, sin clave:
   https://open-meteo.com/en/docs
   https://open-meteo.com/en/docs/marine-weather-api
   ========================================================== */

(function () {
  /* lat/lon aproximadas de cada playa. La API marina responde con la celda de mar mas cercana
     (varios km mar adentro), asi que el oleaje es una referencia para la zona, no de la playa exacta. */
  const PLAYAS = {
    "sant-sebastia":  { nombre: "Sant Sebastià",  lat: 41.3730, lon: 2.1895 },
    "barceloneta":    { nombre: "Barceloneta",    lat: 41.3785, lon: 2.1925 },
    "nova-icaria":    { nombre: "Nova Icària",    lat: 41.3893, lon: 2.2048 },
    "bogatell":       { nombre: "Bogatell",       lat: 41.3945, lon: 2.2090 },
    "mar-bella":      { nombre: "Mar Bella",      lat: 41.4008, lon: 2.2166 },
    "nova-mar-bella": { nombre: "Nova Mar Bella", lat: 41.4040, lon: 2.2200 }
  };

  const URL_TIEMPO = "https://api.open-meteo.com/v1/forecast";
  const URL_MAR = "https://marine-api.open-meteo.com/v1/marine";
  const ESPERA_MAXIMA_MS = 10000;

  const selector = document.getElementById("playa");
  const botonActualizar = document.getElementById("btn-actualizar");
  const estado = document.getElementById("estado");
  const resultado = document.getElementById("resultado");
  const nombrePlaya = document.getElementById("nombre-playa");
  const horaDatos = document.getElementById("hora-datos");
  const chipMar = document.getElementById("estado-mar");

  const campos = {
    aire: document.getElementById("v-aire"),
    viento: document.getElementById("v-viento"),
    cielo: document.getElementById("v-cielo"),
    ola: document.getElementById("v-ola"),
    periodo: document.getElementById("v-periodo"),
    agua: document.getElementById("v-agua")
  };

  let ultimosDatos = null;   /* para repintar al cambiar de idioma sin volver a pedir */
  let peticionActual = 0;    /* evita que una respuesta lenta pise a una mas reciente */

  /* ---------- Utilidades ---------- */

  /* Pide una URL como JSON con tiempo limite. Lanza error si algo falla. */
  async function pedirJSON(url, parametros) {
    const control = new AbortController();
    const temporizador = setTimeout(function () {
      control.abort();
    }, ESPERA_MAXIMA_MS);
    try {
      const respuesta = await fetch(url + "?" + new URLSearchParams(parametros), { signal: control.signal });
      if (!respuesta.ok) {
        throw new Error("HTTP " + respuesta.status);
      }
      return await respuesta.json();
    } finally {
      clearTimeout(temporizador);
    }
  }

  function numero(valor, decimales) {
    return Number(valor).toLocaleString(idiomaActivo, {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    });
  }

  /* Grados -> punto cardinal (8 direcciones) */
  function direccion(grados) {
    const puntos = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return t("dir." + puntos[Math.round(grados / 45) % 8]);
  }

  /* Codigo WMO -> clave de traduccion */
  function claveCielo(codigo) {
    if (codigo === 0) { return "sky.clear"; }
    if (codigo <= 2) { return "sky.partly"; }
    if (codigo === 3) { return "sky.overcast"; }
    if (codigo === 45 || codigo === 48) { return "sky.fog"; }
    if (codigo >= 51 && codigo <= 57) { return "sky.drizzle"; }
    if (codigo >= 61 && codigo <= 67) { return "sky.rain"; }
    if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) { return "sky.snow"; }
    if (codigo >= 80 && codigo <= 82) { return "sky.showers"; }
    if (codigo >= 95) { return "sky.storm"; }
    return "sky.overcast";
  }

  /* Altura de ola -> estado orientativo (no sustituye a la bandera) */
  function estadoDelMar(alturaOla) {
    if (alturaOla < 0.5) { return { clase: "chip--calma", clave: "sea.state.calm" }; }
    if (alturaOla < 1.25) { return { clase: "chip--moderada", clave: "sea.state.moderate" }; }
    return { clase: "chip--agitada", clave: "sea.state.rough" };
  }

  /* ---------- Estados de la interfaz ---------- */
  function mostrarEstado(tipo, clave) {
    estado.hidden = false;
    estado.className = "estado estado--" + tipo;
    estado.dataset.clave = clave;
    estado.textContent = t(clave);
  }

  function ocultarEstado() {
    estado.hidden = true;
    estado.dataset.clave = "";
  }

  /* ---------- Pintar datos ---------- */
  function pintar() {
    if (!ultimosDatos) {
      return;
    }
    const { playa, tiempo, mar } = ultimosDatos;
    const actual = tiempo.current;

    nombrePlaya.textContent = playa.nombre;
    horaDatos.textContent = t("sea.updated", { hora: actual.time.slice(11, 16) });

    campos.aire.textContent = numero(actual.temperature_2m, 1) + " °C";
    campos.viento.textContent = numero(actual.wind_speed_10m, 0) + " km/h " + direccion(actual.wind_direction_10m);
    campos.cielo.textContent = t(claveCielo(actual.weather_code));

    if (mar) {
      campos.ola.textContent = numero(mar.altura, 1) + " m";
      campos.periodo.textContent = mar.periodo === null ? "-" : numero(mar.periodo, 0) + " s";
      campos.agua.textContent = mar.agua === null ? "-" : numero(mar.agua, 1) + " °C";
      const veredicto = estadoDelMar(mar.altura);
      chipMar.hidden = false;
      chipMar.className = "chip " + veredicto.clase;
      chipMar.textContent = t("sea.state.label") + ": " + t(veredicto.clave);
    } else {
      campos.ola.textContent = "-";
      campos.periodo.textContent = "-";
      campos.agua.textContent = "-";
      chipMar.hidden = false;
      chipMar.className = "chip";
      chipMar.textContent = t("sea.nowaves");
    }
    resultado.hidden = false;
  }

  /* ---------- Carga ---------- */
  async function cargar() {
    const playa = PLAYAS[selector.value];
    const numeroPeticion = ++peticionActual;

    resultado.hidden = true;
    botonActualizar.disabled = true;
    mostrarEstado("cargando", "sea.loading");

    try {
      /* El tiempo es imprescindible: si falla, mostramos el error. */
      const tiempo = await pedirJSON(URL_TIEMPO, {
        latitude: playa.lat,
        longitude: playa.lon,
        current: "temperature_2m,weather_code,wind_speed_10m,wind_direction_10m",
        timezone: "Europe/Madrid"
      });

      /* El oleaje es opcional: si falla, seguimos sin el. */
      let mar = null;
      try {
        const datosMar = await pedirJSON(URL_MAR, {
          latitude: playa.lat,
          longitude: playa.lon,
          hourly: "wave_height,wave_period,sea_surface_temperature",
          forecast_days: 1,
          timezone: "Europe/Madrid"
        });
        const hora = tiempo.current.time.slice(0, 13);   /* "2026-12-09T10" */
        let indice = datosMar.hourly.time.findIndex(function (h) {
          return h.slice(0, 13) === hora;
        });
        if (indice === -1) {
          indice = 0;
        }
        const altura = datosMar.hourly.wave_height[indice];
        if (altura !== null && altura !== undefined) {
          const periodo = datosMar.hourly.wave_period[indice];
          const agua = datosMar.hourly.sea_surface_temperature[indice];
          mar = {
            altura: altura,
            periodo: periodo === undefined ? null : periodo,
            agua: agua === undefined ? null : agua
          };
        }
      } catch (errorMar) {
        mar = null;
      }

      if (numeroPeticion !== peticionActual) {
        return;   /* ya se pidio otra playa mientras esta cargaba */
      }
      ultimosDatos = { playa: playa, tiempo: tiempo, mar: mar };
      ocultarEstado();
      pintar();
    } catch (error) {
      if (numeroPeticion !== peticionActual) {
        return;
      }
      ultimosDatos = null;
      mostrarEstado("error", "sea.error");
    } finally {
      if (numeroPeticion === peticionActual) {
        botonActualizar.disabled = false;
      }
    }
  }

  /* ---------- Eventos ---------- */
  selector.addEventListener("change", cargar);
  botonActualizar.addEventListener("click", cargar);

  /* Repinta los textos dinamicos con el nuevo idioma, sin volver a pedir datos */
  document.addEventListener("idioma-cambiado", function () {
    if (!estado.hidden && estado.dataset.clave) {
      estado.textContent = t(estado.dataset.clave);
    }
    pintar();
  });

  /* Playa inicial: la de ?playa=... si es valida */
  const pedida = new URLSearchParams(location.search).get("playa");
  if (pedida && PLAYAS[pedida]) {
    selector.value = pedida;
  }
  cargar();
})();
