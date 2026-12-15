/* ==========================================================
   main.js
   Comportamiento comun a todas las paginas: menu plegable,
   tema claro/oscuro, tamano de letra, selector de idioma y
   marca de la pagina actual en el menu.
   Depende de i18n.js (se carga antes con defer).
   ========================================================== */

/* localStorage puede fallar (modo privado, cookies bloqueadas): lo envolvemos. */
function leerAjuste(clave) {
  try {
    return localStorage.getItem(clave);
  } catch (error) {
    return null;
  }
}

function guardarAjuste(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch (error) {
    /* sin almacenamiento: el ajuste dura solo mientras la pagina esta abierta */
  }
}

/* ---------- Menu plegable (movil) ---------- */
function iniciarMenu() {
  const boton = document.getElementById("btn-menu");
  const menu = document.getElementById("menu-principal");
  if (!boton || !menu) {
    return;
  }

  function alternar(abrir) {
    menu.classList.toggle("abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
  }

  boton.addEventListener("click", function () {
    alternar(boton.getAttribute("aria-expanded") !== "true");
  });

  /* Escape cierra el menu y devuelve el foco al boton */
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
      alternar(false);
      boton.focus();
    }
  });

  /* Marca el enlace de la pagina actual */
  const actual = location.pathname.split("/").pop() || "index.html";
  menu.querySelectorAll("a").forEach(function (enlace) {
    if (enlace.getAttribute("href") === actual) {
      enlace.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- Tema claro / oscuro ---------- */
function iniciarTema() {
  const boton = document.getElementById("btn-tema");
  const guardado = leerAjuste("onada-tema");
  const prefiereOscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let tema = guardado || (prefiereOscuro ? "oscuro" : "claro");

  function aplicar() {
    document.documentElement.dataset.tema = tema;
    if (boton) {
      boton.setAttribute("aria-pressed", String(tema === "oscuro"));
    }
  }

  aplicar();
  if (boton) {
    boton.addEventListener("click", function () {
      tema = tema === "oscuro" ? "claro" : "oscuro";
      guardarAjuste("onada-tema", tema);
      aplicar();
    });
  }
}

/* ---------- Tamano de letra (A- / A+) ---------- */
/* El cuerpo de texto no baja de 16px (100%): A- solo deshace un A+ previo */
const NIVELES_LETRA = [100, 112.5, 125, 150];

function iniciarTamanoLetra() {
  const menos = document.getElementById("btn-letra-menos");
  const mas = document.getElementById("btn-letra-mas");
  let nivel = parseInt(leerAjuste("onada-letra"), 10);
  if (isNaN(nivel) || nivel < 0 || nivel >= NIVELES_LETRA.length) {
    nivel = 0;
  }

  function aplicar() {
    document.documentElement.style.fontSize = NIVELES_LETRA[nivel] + "%";
    if (menos) {
      menos.disabled = nivel === 0;
    }
    if (mas) {
      mas.disabled = nivel === NIVELES_LETRA.length - 1;
    }
  }

  function cambiar(delta) {
    nivel = Math.min(NIVELES_LETRA.length - 1, Math.max(0, nivel + delta));
    guardarAjuste("onada-letra", String(nivel));
    aplicar();
  }

  aplicar();
  if (menos) {
    menos.addEventListener("click", function () {
      cambiar(-1);
    });
  }
  if (mas) {
    mas.addEventListener("click", function () {
      cambiar(1);
    });
  }
}

/* ---------- Idioma ---------- */
function iniciarIdioma() {
  const selector = document.getElementById("idioma");
  const inicial = idiomaInicial();
  if (selector) {
    selector.value = inicial;
    selector.addEventListener("change", function () {
      aplicarIdioma(selector.value);
    });
  }
  aplicarIdioma(inicial);
}

iniciarMenu();
iniciarTema();
iniciarTamanoLetra();
iniciarIdioma();
