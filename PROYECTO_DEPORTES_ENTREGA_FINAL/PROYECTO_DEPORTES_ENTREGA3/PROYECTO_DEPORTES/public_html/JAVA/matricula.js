/* =====================================================================
   MATRICULA.JS - Calculadora de matrícula y mensualidades
   Tema: tipos de datos y operadores (constantes, variables, arreglos
   unidimensionales y bidimensionales, operadores lógicos y aritméticos).
   ===================================================================== */
"use strict";

/* ---------- CONSTANTES (const) ---------- */
const IGV = 0.18;                 // 18% de impuesto
const MATRICULA_BASE = 50;        // S/ 50 de matrícula
const DESC_HERMANOS = 0.10;       // 10%
const DESC_ADELANTADO = 0.05;     // 5%
const DESC_PROMO_MATRICULA = 0.20;// 20% sobre la matrícula
const MESES_MIN_DESCUENTO = 3;    // los descuentos por mensualidad exigen 3 meses o más

/* ---------- ARREGLO UNIDIMENSIONAL ---------- */
const academias = ["Básquet", "Fútbol", "Aeróbicos"];
const niveles = ["Inicial", "Intermedio", "Avanzado"];

/* ---------- ARREGLO BIDIMENSIONAL: tarifas[academia][nivel] ---------- */
const tarifas = [
    [90, 120, 150],   // Básquet
    [85, 110, 140],   // Fútbol
    [70, 95, 120]     // Aeróbicos
];

/* ---------- UTILIDADES ---------- */
function soles(numero) {
    return "S/ " + numero.toFixed(2);
}

function llenarSelect(select, lista) {
    for (let i = 0; i < lista.length; i++) {
        const opcion = document.createElement("option");
        opcion.value = i;                // el valor es la posición en el arreglo
        opcion.textContent = lista[i];
        select.append(opcion);
    }
}

function fila(columnas, esEncabezado) {
    let html = esEncabezado ? '<tr class="fila-encabezado">' : "<tr>";
    for (let j = 0; j < columnas.length; j++) {
        html += "<td" + (j === 0 && !esEncabezado ? ' class="izq"' : "") + ">" + (columnas[j] === true ? "Sí" : columnas[j] === false ? "No" : columnas[j]) + "</td>";
    }
    return html + "</tr>";
}

/* ---------- 3. TABLA DE TARIFAS (recorre la matriz con 2 ciclos for) ---------- */
function mostrarTarifas() {
    let html = '<table class="tabla-datos">';
    html += fila(["Academia / Nivel"].concat(niveles), true);
    for (let i = 0; i < tarifas.length; i++) {
        const columnas = [academias[i]];
        for (let j = 0; j < tarifas[i].length; j++) {
            columnas.push(soles(tarifas[i][j]));
        }
        html += fila(columnas, false);
    }
    html += "</table>";
    document.getElementById("tabla-tarifas").innerHTML = html;
}

/* ---------- 4. TIPOS DE DATOS ---------- */
function mostrarTipos() {
    // Variables y constantes de distinto tipo
    const nombreClub = "NEXO SPORT AQP";   // string
    let socios = 250;                       // number (entero)
    let promedioAsistencia = 87.5;          // number (decimal)
    let abierto = true;                     // boolean
    let sinDefinir;                         // undefined
    let vacio = null;                       // null (typeof devuelve "object")
    const deportes = ["Básquet", "Fútbol"]; // array (typeof devuelve "object")
    const entrenador = { nombre: "Carlos", edad: 35 }; // object
    const saludar = function () { return "Hola"; };    // function

    // Arreglo bidimensional con [descripción, valor mostrado, tipo]
    const ejemplos = [
        ["Nombre del club", nombreClub, "Texto"],
        ["Socios inscritos", socios, "Número entero"],
        ["Promedio de asistencia (%)", promedioAsistencia, "Número decimal"],
        ["¿Abierto hoy?", abierto ? "Sí" : "No", "Verdadero / Falso"],
        ["Dato pendiente", sinDefinir === undefined ? "Aún sin registrar" : sinDefinir, "Sin definir"],
        ["Descuento especial", vacio === null ? "Ninguno" : vacio, "Vacío"],
        ["Disciplinas", deportes.join(", "), "Lista"],
        ["Entrenador", entrenador.nombre + ", " + entrenador.edad + " años", "Ficha"],
        ["Saludo del club", saludar() + ", bienvenido", "Acción"]
    ];

    let html = '<table class="tabla-datos">' + fila(["Dato", "Valor", "Tipo"], true);
    for (let i = 0; i < ejemplos.length; i++) {
        html += fila(ejemplos[i], false);
    }
    document.getElementById("tabla-tipos").innerHTML = html + "</table>";
}

/* ---------- 1. SIMULADOR DE MATRÍCULA ---------- */
function mostrarMensaje(id, html, claseExtra) {
    const caja = document.getElementById(id);
    caja.className = "resultado" + (claseExtra ? " " + claseExtra : "");
    caja.innerHTML = html;
}

function calcularMatricula(evento) {
    evento.preventDefault();

    // Entradas
    const iAcademia = parseInt(document.getElementById("academia").value, 10);
    const iNivel = parseInt(document.getElementById("nivel").value, 10);
    const meses = parseInt(document.getElementById("meses").value, 10);
    const cuotas = parseInt(document.getElementById("cuotas").value, 10);
    const hermanos = document.getElementById("hermanos").checked;
    const adelantado = document.getElementById("adelantado").checked;
    const promo = document.getElementById("promo").checked;

    // Validación con operadores lógicos
    const mesesValidos = Number.isInteger(meses) && meses >= 1 && meses <= 12;
    const cuotasValidas = Number.isInteger(cuotas) && cuotas >= 1 && cuotas <= 12;
    if (!mesesValidos || !cuotasValidas) {
        mostrarMensaje("resultado-matricula", "<p>Ingresa meses y cuotas entre 1 y 12.</p>", "aviso-error");
        return;
    }
    if (cuotas > meses) {
        mostrarMensaje("resultado-matricula", "<p>Las cuotas no pueden ser más que los meses contratados.</p>", "aviso-error");
        return;
    }

    // Operadores aritméticos
    const tarifa = tarifas[iAcademia][iNivel];
    const subtotalMensual = tarifa * meses;

    // Operadores lógicos: los descuentos por mensualidad solo aplican con 3 meses o más
    const cumpleMeses = meses >= MESES_MIN_DESCUENTO;
    let porcentajeDescuento = 0;
    if (hermanos && cumpleMeses) porcentajeDescuento += DESC_HERMANOS;
    if (adelantado && cumpleMeses) porcentajeDescuento += DESC_ADELANTADO;
    const descuentoMensual = subtotalMensual * porcentajeDescuento;

    const matricula = promo ? MATRICULA_BASE * (1 - DESC_PROMO_MATRICULA) : MATRICULA_BASE;
    const baseImponible = subtotalMensual - descuentoMensual + matricula;
    const igv = baseImponible * IGV;
    const total = baseImponible + igv;

    // Reparto en cuotas con división y módulo (trabajamos en céntimos para no perder decimales)
    const totalCentimos = Math.round(total * 100);
    const cuotaCentimos = Math.floor(totalCentimos / cuotas);   // división entera
    const sobrante = totalCentimos % cuotas;                    // módulo
    const cuotaNormal = cuotaCentimos / 100;
    const ultimaCuota = (cuotaCentimos + sobrante) / 100;

    let html = '<table class="tabla-datos">';
    html += fila(["Concepto", "Monto"], true);
    html += fila([academias[iAcademia] + " - " + niveles[iNivel] + " (" + soles(tarifa) + " x " + meses + " meses)", soles(subtotalMensual)], false);
    html += fila(["Descuento mensualidad (" + Math.round(porcentajeDescuento * 100) + "%)", "- " + soles(descuentoMensual)], false);
    html += fila(["Matrícula" + (promo ? " (con 20% dscto.)" : ""), soles(matricula)], false);
    html += fila(["Base imponible", soles(baseImponible)], false);
    html += fila(["IGV (18%)", soles(igv)], false);
    html += "</table>";
    html += '<p class="total">Total a pagar: ' + soles(total) + "</p>";
    html += "<p>Pagarías " + cuotas + (cuotas === 1 ? " cuota" : " cuotas") + " de <strong>" + soles(cuotaNormal) + "</strong>";
    html += sobrante > 0 ? " (la última será de " + soles(ultimaCuota) + " por el redondeo)." : ".";
    html += "</p>";
    if ((hermanos || adelantado) && !cumpleMeses) {
        html += "<p><em>Los descuentos por hermanos y pago adelantado requieren " + MESES_MIN_DESCUENTO + " meses o más.</em></p>";
    }
    mostrarMensaje("resultado-matricula", html, "aviso-ok");
}

function limpiarMatricula() {
    document.getElementById("form-matricula").reset();
    mostrarMensaje("resultado-matricula", "", "");
}

/* ---------- 2. LABORATORIO DE OPERADORES ---------- */
function operar(evento) {
    evento.preventDefault();
    let a = parseFloat(document.getElementById("num-a").value);
    let b = parseFloat(document.getElementById("num-b").value);

    if (Number.isNaN(a) || Number.isNaN(b)) {
        mostrarMensaje("resultado-operadores", "<p>Ingresa dos números válidos.</p>", "aviso-error");
        return;
    }

    const division = b !== 0 ? (a / b).toFixed(2) : "No definida (B es 0)";
    const modulo = b !== 0 ? a % b : "No definido (B es 0)";
    let incremento = a; incremento++;     // operador ++
    let decremento = b; decremento--;     // operador --

    let html = "<p><strong>Operaciones</strong></p>";
    html += '<table class="tabla-datos">' + fila(["Operación", "Resultado"], true);
    html += fila(["Suma (A + B)", a + b], false);
    html += fila(["Resta (A - B)", a - b], false);
    html += fila(["Multiplicación (A × B)", a * b], false);
    html += fila(["División (A ÷ B)", division], false);
    html += fila(["Residuo de la división", modulo], false);
    html += fila(["A elevado a B", a ** b], false);
    html += fila(["A aumentado en 1", incremento], false);
    html += fila(["B disminuido en 1", decremento], false);
    html += "</table>";

    html += "<p><strong>Comparaciones</strong></p>";
    html += '<table class="tabla-datos">' + fila(["Pregunta", "Respuesta"], true);
    html += fila(["¿A es mayor que B?", a > b], false);
    html += fila(["¿A es igual a B?", a === b], false);
    html += fila(["¿Ambos son positivos?", a > 0 && b > 0], false);
    html += fila(["¿Alguno es positivo?", a > 0 || b > 0], false);
    html += fila(["¿A NO es mayor que B?", !(a > b)], false);
    html += "</table>";
    mostrarMensaje("resultado-operadores", html, "aviso-ok");
}

/* ---------- ARRANQUE ---------- */
document.addEventListener("DOMContentLoaded", function () {
    llenarSelect(document.getElementById("academia"), academias);
    llenarSelect(document.getElementById("nivel"), niveles);
    mostrarTarifas();
    mostrarTipos();
    document.getElementById("form-matricula").addEventListener("submit", calcularMatricula);
    document.getElementById("btn-limpiar").addEventListener("click", limpiarMatricula);
    document.getElementById("form-operadores").addEventListener("submit", operar);
});
