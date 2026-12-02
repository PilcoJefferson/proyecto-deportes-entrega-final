/* =====================================================================
   FORMULARIOS.JS - Validación de los formularios de Contacto y Reclamos
   Usa: expresiones regulares, operadores lógicos, confirm, alert y DOM.
   ===================================================================== */
"use strict";

const LIMITE_TEXTO = 300;
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.-]{2,}$/;
const TELEFONO = /^\+?[0-9\s-]{7,15}$/;
const DNI = /^[0-9]{8}$/;

function generarNumeroReclamo() {
    return "RC-" + String(Date.now()).slice(-6);
}

/** Devuelve la lista de errores del formulario (vacía si todo está bien). */
function validarFormulario(formulario) {
    const errores = [];
    const valor = function (nombre) {
        const campo = formulario.elements[nombre];
        return campo ? campo.value.trim() : null;
    };

    ["nombre", "apellidos", "nombres"].forEach(function (nombre) {
        const dato = valor(nombre);
        if (dato !== null && !SOLO_LETRAS.test(dato)) {
            errores.push("El campo \"" + nombre + "\" solo debe tener letras (mínimo 2).");
        }
    });

    const dni = valor("dni");
    if (dni !== null && !DNI.test(dni)) {
        errores.push("El DNI debe tener exactamente 8 números.");
    }

    const telefono = valor("telefono");
    if (telefono !== null && telefono !== "" && !TELEFONO.test(telefono)) {
        errores.push("El teléfono debe tener entre 7 y 15 dígitos (puede incluir + y espacios).");
    }

    const mensaje = valor("mensaje");
    const descripcion = valor("descripcion");
    if (mensaje !== null && mensaje.length < 10) {
        errores.push("El mensaje debe tener al menos 10 caracteres.");
    }
    if (descripcion !== null && descripcion.length < 10) {
        errores.push("La descripción del reclamo debe tener al menos 10 caracteres.");
    }

    const fecha = valor("fecha_incidente");
    if (fecha !== null && fecha !== "" && new Date(fecha) > new Date()) {
        errores.push("La fecha del incidente no puede ser futura.");
    }
    return errores;
}

/** Agrega un contador de caracteres debajo de cada textarea. */
function activarContadores(formulario) {
    formulario.querySelectorAll("textarea").forEach(function (area) {
        area.maxLength = LIMITE_TEXTO;
        const contador = document.createElement("small");
        contador.className = "contador";
        area.after(contador);

        const actualizar = function () {
            const usados = area.value.length;
            contador.textContent = usados + " / " + LIMITE_TEXTO + " caracteres";
            contador.classList.toggle("limite", usados >= LIMITE_TEXTO - 20);
        };
        area.addEventListener("input", actualizar);
        formulario.addEventListener("reset", function () { setTimeout(actualizar, 0); });
        actualizar();
    });
}

document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.querySelector("form.formulario");
    if (formulario === null) return;

    activarContadores(formulario);

    // N° de reclamo autogenerado (solo existe en la página de Reclamos)
    const campoReclamo = formulario.elements["num_reclamo"];
    if (campoReclamo) {
        campoReclamo.value = generarNumeroReclamo();
        formulario.addEventListener("reset", function () {
            setTimeout(function () { campoReclamo.value = generarNumeroReclamo(); }, 0);
        });
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();       // no hay servidor: se simula el envío

        const errores = validarFormulario(formulario);
        if (errores.length > 0) {
            abrirVentana({
                titulo: "Revisa tus datos",
                contenido: "<ul class=\"lista-pasos\">" + errores.map(function (e) { return "<li>" + escapar(e) + "</li>"; }).join("") + "</ul>",
                botones: [{ texto: "Corregir" }]
            });
            return;
        }

        if (confirm("¿Deseas enviar el formulario ahora?")) {
            const esReclamo = campoReclamo !== undefined && campoReclamo !== null;
            alert(esReclamo
                ? "Tu reclamo " + campoReclamo.value + " fue registrado. Te responderemos en un máximo de 30 días calendario."
                : "¡Gracias! Recibimos tu mensaje y te responderemos en menos de 24 horas hábiles.");
            formulario.reset();
        }
    });
});
