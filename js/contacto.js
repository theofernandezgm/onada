/* ==========================================================
   contacto.js
   Validacion del formulario de contacto sin librerias:
   mensajes propios y traducidos, aria-invalid, foco en el
   primer error y contador de caracteres. No envia nada.
   ========================================================== */

(function () {
  const formulario = document.getElementById("formulario");
  const exito = document.getElementById("exito");
  const contadorMensaje = document.getElementById("contador-mensaje");
  const campoMensaje = document.getElementById("mensaje");

  /* Validacion NATIVA: los atributos del HTML (required, type=email, pattern, minlength)
     deciden si el campo es valido a traves de la API campo.validity.
     Este script solo traduce el motivo a un mensaje propio (por eso el form lleva novalidate). */
  const CAMPOS = ["nombre", "correo", "tipo", "mensaje", "acepto"];

  function errorDe(campo) {
    const v = campo.validity;
    const esTexto = campo.tagName === "TEXTAREA" || (campo.tagName === "INPUT" && campo.type !== "checkbox");

    if (campo.type === "checkbox") {
      return v.valueMissing ? { clave: "err.consent" } : null;
    }
    if (campo.tagName === "SELECT") {
      return v.valueMissing ? { clave: "err.select" } : null;
    }
    /* Un campo solo con espacios cuenta como vacio */
    if (v.valueMissing || (campo.required && esTexto && campo.value.trim() === "")) {
      return { clave: "err.required" };
    }
    if (v.typeMismatch || v.patternMismatch) {
      return { clave: "err.email" };
    }
    /* tooShort solo salta con escritura del usuario; comparamos tambien a mano con minLength */
    if (campo.minLength > 0 && (v.tooShort || campo.value.trim().length < campo.minLength)) {
      return { clave: "err.min", valores: { min: campo.minLength } };
    }
    return null;
  }

  const erroresActuales = {};   /* campo -> { clave, valores } para poder retraducir */

  function pintarError(nombre) {
    const campo = document.getElementById(nombre);
    const parrafo = document.getElementById("error-" + nombre);
    const error = erroresActuales[nombre];
    if (error) {
      parrafo.textContent = t(error.clave, error.valores);
      campo.setAttribute("aria-invalid", "true");
      campo.setAttribute("aria-describedby", "error-" + nombre);
    } else {
      parrafo.textContent = "";
      campo.removeAttribute("aria-invalid");
      campo.removeAttribute("aria-describedby");
    }
  }

  function validarCampo(nombre) {
    const campo = document.getElementById(nombre);
    erroresActuales[nombre] = errorDe(campo);
    pintarError(nombre);
    return erroresActuales[nombre] === null;
  }

  function actualizarContador() {
    contadorMensaje.textContent = t("form.count", { n: campoMensaje.value.length });
  }

  /* Validacion en vivo: al salir del campo, y al escribir si ya habia error */
  CAMPOS.forEach(function (nombre) {
    const campo = document.getElementById(nombre);
    const evento = campo.type === "checkbox" || campo.tagName === "SELECT" ? "change" : "blur";
    campo.addEventListener(evento, function () {
      validarCampo(nombre);
    });
    campo.addEventListener("input", function () {
      if (erroresActuales[nombre]) {
        validarCampo(nombre);
      }
    });
  });

  campoMensaje.addEventListener("input", actualizarContador);

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    exito.hidden = true;

    const invalidos = CAMPOS.filter(function (nombre) {
      return !validarCampo(nombre);
    });

    if (invalidos.length > 0) {
      document.getElementById(invalidos[0]).focus();
      return;
    }

    const nombre = document.getElementById("nombre").value.trim();

    /* Primero vaciamos el formulario (el evento reset oculta el aviso) y despues mostramos el exito.
       textContent (no innerHTML): el nombre escrito nunca se interpreta como HTML. */
    formulario.reset();
    exito.dataset.nombre = nombre;
    exito.textContent = t("form.ok", { nombre: nombre });
    exito.hidden = false;
    actualizarContador();
  });

  formulario.addEventListener("reset", function () {
    CAMPOS.forEach(function (nombre) {
      erroresActuales[nombre] = null;
      pintarError(nombre);
    });
    exito.hidden = true;
    /* El reset del navegador se aplica despues del evento: esperamos al siguiente ciclo */
    setTimeout(actualizarContador, 0);
  });

  /* Al cambiar de idioma, retraducimos errores, contador y mensaje de exito */
  document.addEventListener("idioma-cambiado", function () {
    CAMPOS.forEach(pintarError);
    actualizarContador();
    if (!exito.hidden && exito.dataset.nombre) {
      exito.textContent = t("form.ok", { nombre: exito.dataset.nombre });
    }
  });

  actualizarContador();
})();
