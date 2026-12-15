/* ==========================================================
   playas.js
   Pagina de playas: busqueda en vivo, filtro por distrito,
   orden y panel de filtros plegable.
   ========================================================== */

(function () {
  const tbody = document.querySelector("#tabla-playas tbody");
  const filas = Array.from(tbody.querySelectorAll("tr"));
  const buscador = document.getElementById("buscar");
  const selectDistrito = document.getElementById("distrito");
  const selectOrden = document.getElementById("orden");
  const contador = document.getElementById("contador");
  const sinResultados = document.getElementById("sin-resultados");
  const tabla = document.getElementById("tabla-playas");
  const botonFiltros = document.getElementById("btn-filtros");
  const panelFiltros = document.getElementById("panel-filtros");

  /* Quita tildes y pasa a minusculas: "Sebastia" encuentra "Sebastià" */
  function normalizar(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  }

  function comparar(orden) {
    return function (a, b) {
      if (orden === "longitud-asc") {
        return Number(a.dataset.longitud) - Number(b.dataset.longitud);
      }
      if (orden === "longitud-desc") {
        return Number(b.dataset.longitud) - Number(a.dataset.longitud);
      }
      return a.dataset.nombre.localeCompare(b.dataset.nombre, idiomaActivo);
    };
  }

  function actualizar() {
    const texto = normalizar(buscador.value);
    const distrito = selectDistrito.value;

    /* 1. Orden: reinsertamos las filas en el orden elegido */
    filas.slice().sort(comparar(selectOrden.value)).forEach(function (fila) {
      tbody.appendChild(fila);
    });

    /* 2. Filtro: ocultamos las que no coinciden */
    let visibles = 0;
    filas.forEach(function (fila) {
      const coincideTexto = normalizar(fila.dataset.nombre).indexOf(texto) !== -1;
      const coincideDistrito = distrito === "todos" || fila.dataset.distrito === distrito;
      const mostrar = coincideTexto && coincideDistrito;
      fila.hidden = !mostrar;
      if (mostrar) {
        visibles += 1;
      }
    });

    /* 3. Mensajes */
    contador.textContent = t("beaches.count", { n: visibles, total: filas.length });
    sinResultados.hidden = visibles !== 0;
    tabla.hidden = visibles === 0;
  }

  /* Panel de filtros: plegar / desplegar */
  function etiquetaBoton() {
    const abierto = botonFiltros.getAttribute("aria-expanded") === "true";
    botonFiltros.textContent = t(abierto ? "beaches.filters.hide" : "beaches.filters.show");
    botonFiltros.dataset.i18n = abierto ? "beaches.filters.hide" : "beaches.filters.show";
  }

  botonFiltros.addEventListener("click", function () {
    const abierto = botonFiltros.getAttribute("aria-expanded") === "true";
    botonFiltros.setAttribute("aria-expanded", String(!abierto));
    panelFiltros.hidden = abierto;
    etiquetaBoton();
  });

  /* Eventos de filtrado: "input" reacciona en cada tecla */
  buscador.addEventListener("input", actualizar);
  selectDistrito.addEventListener("change", actualizar);
  selectOrden.addEventListener("change", actualizar);

  /* Al cambiar de idioma hay que regenerar los textos dinamicos */
  document.addEventListener("idioma-cambiado", function () {
    etiquetaBoton();
    actualizar();
  });

  actualizar();
})();
