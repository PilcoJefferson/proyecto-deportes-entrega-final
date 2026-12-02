/* =====================================================================
   INSCRIPCION.JS - Asistente de inscripción
   Tema: estructuras de control y operaciones
     - secuencial, decisión simple / doble / anidada (if - else, else if, switch - case)
     - repetitivas (for, forEach, while)
     - funciones y métodos de entrada/salida: prompt, confirm, alert
   ===================================================================== */
"use strict";

const EDAD_MINIMA = 4;
const EDAD_MAXIMA = 90;
const INTENTOS_EDAD = 3;

let inscritos = [];   // arreglo de objetos {nombre, edad, academia, categoria, cuota}

/* ---------- FUNCIONES AUXILIARES ---------- */

/** switch - case: devuelve los datos de la academia según el código ingresado. */
function datosAcademia(codigo) {
    switch (codigo) {
        case "1":
            return { nombre: "Básquet", cuota: 120 };
        case "2":
            return { nombre: "Fútbol", cuota: 110 };
        case "3":
            return { nombre: "Aeróbicos", cuota: 90 };
        default:
            return null;       // código no válido
    }
}

/** if anidados: clasifica por edad. */
function clasificarCategoria(edad) {
    let categoria;
    if (edad < 18) {
        if (edad <= 10) {
            categoria = "Sub-10";
        } else if (edad <= 13) {
            categoria = "Sub-13";
        } else if (edad <= 15) {
            categoria = "Sub-15";
        } else {
            categoria = "Sub-18";
        }
    } else {
        if (edad < 40) {
            categoria = "Libre";
        } else {
            categoria = "Máster";
        }
    }
    return categoria;
}

/** if - else if: descuento por edad (niños y adultos mayores pagan menos). */
function descuentoPorEdad(edad) {
    if (edad < 12) {
        return 0.15;
    } else if (edad >= 60) {
        return 0.20;
    } else {
        return 0;
    }
}

function mostrar(id, html, clase) {
    const caja = document.getElementById(id);
    caja.className = "resultado" + (clase ? " " + clase : "");
    caja.innerHTML = html;
}

/* ---------- 1. INSCRIPCIÓN (secuencial + decisiones + while) ---------- */
function iniciarInscripcion() {
    // Paso 1 (secuencial): pedir el nombre
    let nombre = prompt("Paso 1 de 3. Escribe el nombre completo del deportista:");
    if (nombre === null) {                       // decisión simple
        alert("Inscripción cancelada.");
        return;
    }
    nombre = nombre.trim();
    if (nombre.length < 3) {                     // decisión doble
        alert("El nombre debe tener al menos 3 letras.");
        return;
    }

    // Paso 2: edad, con while y máximo 3 intentos
    let edad = NaN;
    let intentos = 0;
    while (intentos < INTENTOS_EDAD && (Number.isNaN(edad) || edad < EDAD_MINIMA || edad > EDAD_MAXIMA)) {
        const respuesta = prompt(
            "Paso 2 de 3. Ingresa la edad (de " + EDAD_MINIMA + " a " + EDAD_MAXIMA + " años).\nIntento " + (intentos + 1) + " de " + INTENTOS_EDAD + ":"
        );
        if (respuesta === null) break;           // el usuario canceló
        edad = parseInt(respuesta, 10);
        intentos++;
    }
    if (Number.isNaN(edad) || edad < EDAD_MINIMA || edad > EDAD_MAXIMA) {
        alert("No se pudo validar la edad. Inscripción cancelada.");
        return;
    }

    // Paso 3: academia con switch - case
    const codigo = prompt("Paso 3 de 3. Elige la academia escribiendo el número:\n1 = Básquet (S/ 120)\n2 = Fútbol (S/ 110)\n3 = Aeróbicos (S/ 90)");
    if (codigo === null) {
        alert("Inscripción cancelada.");
        return;
    }
    const academia = datosAcademia(codigo.trim());
    if (academia === null) {
        alert("Opción no válida. Debes escribir 1, 2 o 3.");
        return;
    }

    // Cálculos
    const categoria = clasificarCategoria(edad);
    const descuento = descuentoPorEdad(edad);
    const cuotaFinal = academia.cuota * (1 - descuento);

    // confirm: decisión doble
    const resumen =
        "Resumen de inscripción\n\n" +
        "Deportista: " + nombre + "\n" +
        "Edad: " + edad + " años\n" +
        "Academia: " + academia.nombre + "\n" +
        "Categoría: " + categoria + "\n" +
        "Descuento por edad: " + Math.round(descuento * 100) + "%\n" +
        "Cuota mensual: S/ " + cuotaFinal.toFixed(2) + "\n\n" +
        "¿Confirmas la inscripción?";

    if (confirm(resumen)) {
        inscritos.push({ nombre: nombre, edad: edad, academia: academia.nombre, categoria: categoria, cuota: cuotaFinal });
        alert("¡Inscripción registrada! Bienvenido(a) a NEXO SPORT AQP, " + nombre + ".");
        mostrarInscritos();
    } else {
        alert("La inscripción fue cancelada. No se guardó ningún dato.");
    }
}

/* ---------- forEach + for: lista de inscritos y total ---------- */
function mostrarInscritos() {
    if (inscritos.length === 0) {
        mostrar("resultado-inscripcion", "", "");
        return;
    }

    let html = '<div class="tabla-scroll"><table class="tabla-datos">';
    html += '<tr class="fila-encabezado"><td>N°</td><td>Deportista</td><td>Edad</td><td>Academia</td><td>Categoría</td><td>Cuota</td><td>Acción</td></tr>';

    inscritos.forEach(function (persona, posicion) {
        html += "<tr>" +
            "<td>" + (posicion + 1) + "</td>" +
            "<td>" + escapar(persona.nombre) + "</td>" +
            "<td>" + persona.edad + "</td>" +
            "<td>" + persona.academia + "</td>" +
            "<td>" + persona.categoria + "</td>" +
            "<td>S/ " + persona.cuota.toFixed(2) + "</td>" +
            '<td><button type="button" class="mini" data-quitar="' + posicion + '">Quitar</button></td>' +
            "</tr>";
    });
    html += "</table></div>";

    // for clásico: suma de las cuotas
    let totalMensual = 0;
    for (let i = 0; i < inscritos.length; i++) {
        totalMensual += inscritos[i].cuota;
    }
    html += "<p class=\"total\">Inscritos: " + inscritos.length + " | Ingreso mensual: S/ " + totalMensual.toFixed(2) + "</p>";
    mostrar("resultado-inscripcion", html, "aviso-ok");
}

function quitarInscrito(posicion) {
    const persona = inscritos[posicion];
    if (persona === undefined) return;
    if (confirm("¿Quitar a " + persona.nombre + " de la lista?")) {
        inscritos.splice(posicion, 1);
        mostrarInscritos();
    }
}

function vaciarLista() {
    if (inscritos.length === 0) {
        alert("La lista ya está vacía.");
        return;
    }
    if (confirm("Se borrarán " + inscritos.length + " inscripciones. ¿Continuar?")) {
        inscritos = [];
        mostrarInscritos();
    }
}

/* ---------- 2. PLAN DE ENTRENAMIENTO (for + else if) ---------- */
function intensidadSemana(semana, total) {
    const avance = semana / total;
    if (avance <= 0.25) {
        return "Adaptación (baja)";
    } else if (avance <= 0.60) {
        return "Desarrollo (media)";
    } else if (avance <= 0.90) {
        return "Fuerza y velocidad (alta)";
    } else {
        return "Competencia (descarga)";
    }
}

function generarPlan() {
    const respuesta = prompt("¿Cuántas semanas durará el plan? (1 a 12)");
    if (respuesta === null) return;
    const semanas = parseInt(respuesta, 10);
    if (Number.isNaN(semanas) || semanas < 1 || semanas > 12) {
        alert("Ingresa un número entero entre 1 y 12.");
        return;
    }

    let html = '<div class="tabla-scroll"><table class="tabla-datos">';
    html += '<tr class="fila-encabezado"><td>Semana</td><td>Sesiones</td><td>Minutos por sesión</td><td>Intensidad</td></tr>';
    for (let semana = 1; semana <= semanas; semana++) {
        const sesiones = semana % 4 === 0 ? 2 : 3;          // cada 4ª semana se descansa más
        const minutos = 45 + semana * 3;
        html += "<tr><td>" + semana + "</td><td>" + sesiones + "</td><td>" + minutos + "</td><td>" + intensidadSemana(semana, semanas) + "</td></tr>";
    }
    html += "</table></div>";
    mostrar("resultado-plan", html, "aviso-ok");
}

/* ---------- 3. CONTROL DE ASISTENCIA (while) ---------- */
function registrarAsistencia() {
    if (!confirm("Vas a registrar la asistencia por día. Escribe 0 o cancela para terminar.\n¿Empezar?")) {
        return;
    }
    const asistencias = [];
    let dia = 1;
    let continuar = true;

    while (continuar && dia <= 31) {
        const respuesta = prompt("Día " + dia + ": ¿cuántos deportistas asistieron? (0 para terminar)");
        if (respuesta === null) {
            continuar = false;
        } else {
            const cantidad = parseInt(respuesta, 10);
            if (Number.isNaN(cantidad) || cantidad < 0) {
                alert("Escribe un número entero mayor o igual a 0.");
            } else if (cantidad === 0) {
                continuar = false;
            } else {
                asistencias.push(cantidad);
                dia++;
            }
        }
    }

    if (asistencias.length === 0) {
        mostrar("resultado-asistencia", "<p>No se registraron asistencias.</p>", "aviso-error");
        return;
    }

    let suma = 0;
    let mayor = asistencias[0];
    let html = "<ul class=\"lista-pasos\">";
    asistencias.forEach(function (cantidad, i) {
        suma += cantidad;
        if (cantidad > mayor) mayor = cantidad;
        html += "<li>Día " + (i + 1) + ": " + cantidad + " deportistas</li>";
    });
    html += "</ul>";
    html += "<p class=\"total\">Promedio: " + (suma / asistencias.length).toFixed(1) + " | Máximo: " + mayor + "</p>";
    mostrar("resultado-asistencia", html, "aviso-ok");
    alert("Asistencia registrada: " + asistencias.length + " días, promedio " + (suma / asistencias.length).toFixed(1) + ".");
}

/* ---------- ARRANQUE ---------- */
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("btn-inscribir").addEventListener("click", iniciarInscripcion);
    document.getElementById("btn-vaciar").addEventListener("click", vaciarLista);
    document.getElementById("btn-plan").addEventListener("click", generarPlan);
    document.getElementById("btn-asistencia").addEventListener("click", registrarAsistencia);

    // Delegación de eventos: un solo "click" atiende todos los botones "Quitar"
    document.getElementById("resultado-inscripcion").addEventListener("click", function (evento) {
        const boton = evento.target.closest("[data-quitar]");
        if (boton) quitarInscrito(parseInt(boton.dataset.quitar, 10));
    });
});
