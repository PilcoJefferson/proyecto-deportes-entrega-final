/* =====================================================================
   INVENTARIO.JS - Inventario de artículos deportivos
   Tema: clases, arreglos uni y bidimensionales, método burbuja, funciones,
   DOM y barra de navegación responsiva.
   ===================================================================== */
"use strict";

const STOCK_BAJO = 5;

/* ---------- CLASE ---------- */
class Articulo {
    constructor(codigo, nombre, categoria, stock, precio) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.categoria = categoria;
        this.stock = stock;
        this.precio = precio;
    }
    valorTotal() {
        return this.stock * this.precio;
    }
    tieneStockBajo() {
        return this.stock < STOCK_BAJO;
    }
}

/* ARRAY01: artículos en el orden en que se ingresaron (arreglo unidimensional de objetos) */
let ARRAY01 = [
    new Articulo("A001", "Balón de Básquet talla 5", "Balones", 25, 45),
    new Articulo("A002", "Balón de Básquet talla 7", "Balones", 18, 65),
    new Articulo("A003", "Zapatillas Running", "Zapatillas", 3, 120),
    new Articulo("A004", "Zapatillas de Básquet", "Zapatillas", 12, 180),
    new Articulo("A005", "Camiseta + Short dry-fit", "Indumentaria", 30, 70)
];
/* ARRAY02: copia ordenada con el método burbuja */
let ARRAY02 = [];

/* ---------- UTILIDADES ---------- */
function soles(numero) {
    return "S/ " + numero.toFixed(2);
}

function mostrar(html, clase) {
    const caja = document.getElementById("resultado-inventario");
    caja.className = "resultado" + (clase ? " " + clase : "");
    caja.innerHTML = html;
}

function tablaArticulos(lista, titulo, resaltarCodigo) {
    if (lista.length === 0) {
        return "<p>No hay artículos para mostrar.</p>";
    }
    let html = titulo ? "<p><strong>" + titulo + "</strong></p>" : "";
    html += '<div class="tabla-scroll"><table class="tabla-datos">';
    html += '<tr class="fila-encabezado"><td>Código</td><td>Nombre</td><td>Categoría</td><td>Stock</td><td>Precio</td><td>Valor</td></tr>';
    lista.forEach(function (a) {
        let clases = "";
        if (a.tieneStockBajo()) clases += "stock-bajo ";
        if (a.codigo === resaltarCodigo) clases += "fila-nueva";
        html += '<tr class="' + clases.trim() + '">' +
            "<td>" + escapar(a.codigo) + "</td><td>" + escapar(a.nombre) + "</td><td>" + escapar(a.categoria) + "</td>" +
            "<td>" + a.stock + "</td><td>" + soles(a.precio) + "</td><td>" + soles(a.valorTotal()) + "</td></tr>";
    });
    return html + "</table></div>";
}

/* ---------- RESUMEN (tarjetas superiores) ---------- */
function actualizarResumen() {
    let unidades = 0;
    let valor = 0;
    let bajos = 0;
    for (let i = 0; i < ARRAY01.length; i++) {
        unidades += ARRAY01[i].stock;
        valor += ARRAY01[i].valorTotal();
        if (ARRAY01[i].tieneStockBajo()) bajos++;
    }
    document.getElementById("res-articulos").textContent = ARRAY01.length;
    document.getElementById("res-unidades").textContent = unidades;
    document.getElementById("res-valor").textContent = soles(valor);
    document.getElementById("res-bajo").textContent = bajos;
}

/* ---------- INGRESAR ---------- */
function buscarPorCodigo(codigo) {
    return ARRAY01.find(function (a) { return a.codigo.toLowerCase() === codigo.toLowerCase(); });
}

function ingresarArticulo(evento) {
    evento.preventDefault();
    const codigo = document.getElementById("in-codigo").value.trim().toUpperCase();
    const nombre = document.getElementById("in-nombre").value.trim();
    const categoria = document.getElementById("in-categoria").value;
    const stock = parseInt(document.getElementById("in-stock").value, 10);
    const precio = parseFloat(document.getElementById("in-precio").value);

    if (codigo === "" || nombre === "" || Number.isNaN(stock) || Number.isNaN(precio)) {
        mostrar("<p>Completa todos los campos del artículo.</p>", "aviso-error");
        return;
    }
    if (stock < 0 || precio <= 0) {
        mostrar("<p>El stock no puede ser negativo y el precio debe ser mayor a 0.</p>", "aviso-error");
        return;
    }
    if (buscarPorCodigo(codigo) !== undefined) {
        mostrar("<p>Ya existe un artículo con el código <strong>" + escapar(codigo) + "</strong>.</p>", "aviso-error");
        return;
    }

    ARRAY01.push(new Articulo(codigo, nombre, categoria, stock, precio));
    ARRAY02 = [];                              // el orden anterior ya no es válido
    document.getElementById("form-ingresar").reset();
    actualizarResumen();

    let html = "<p>Artículo <strong>" + escapar(nombre) + "</strong> guardado correctamente.</p>";
    if (stock < STOCK_BAJO) html += "<p>Atención: el stock ingresado es bajo.</p>";
    html += tablaArticulos(ARRAY01, "Lista original (orden de ingreso)", codigo);
    mostrar(html, "aviso-ok");
}

/* ---------- BUSCAR ---------- */
function buscarArticulo(evento) {
    evento.preventDefault();
    const criterio = document.getElementById("bus-criterio").value;
    const texto = document.getElementById("bus-texto").value.trim().toLowerCase();
    if (texto === "") {
        mostrar("<p>Escribe el dato que deseas buscar.</p>", "aviso-error");
        return;
    }

    let encontrados;
    if (criterio === "codigo") {
        encontrados = ARRAY01.filter(function (a) { return a.codigo.toLowerCase() === texto; });
    } else {
        encontrados = ARRAY01.filter(function (a) { return a.nombre.toLowerCase().includes(texto); });
    }

    if (encontrados.length === 0) {
        mostrar("<p>No se encontraron artículos con ese dato.</p>", "aviso-error");
    } else {
        mostrar(tablaArticulos(encontrados, "Se encontraron " + encontrados.length + " artículo(s):"), "aviso-ok");
    }
}

/* ---------- ELIMINAR ---------- */
function eliminarArticulo(evento) {
    evento.preventDefault();
    const codigo = document.getElementById("el-codigo").value.trim();
    const articulo = buscarPorCodigo(codigo);
    if (codigo === "" || articulo === undefined) {
        mostrar("<p>No existe un artículo con ese código.</p>", "aviso-error");
        return;
    }

    abrirVentana({
        titulo: "Eliminar artículo",
        contenido: "<p>¿Seguro que deseas eliminar <strong>" + escapar(articulo.nombre) + "</strong> (" + escapar(articulo.codigo) + ")?</p>" +
            "<p>Esta acción no se puede deshacer.</p>",
        botones: [
            {
                texto: "Sí, eliminar",
                accion: function () {
                    const posicion = ARRAY01.indexOf(articulo);
                    ARRAY01.splice(posicion, 1);
                    ARRAY02 = [];
                    document.getElementById("form-eliminar").reset();
                    actualizarResumen();
                    mostrar(tablaArticulos(ARRAY01, "Artículo eliminado. Lista actualizada:"), "aviso-ok");
                }
            },
            { texto: "Cancelar", clase: "externo" }
        ]
    });
}

/* ---------- ORDENAR: MÉTODO BURBUJA ---------- */
/** Devuelve true si "a" debe ir después de "b" según el criterio y el sentido. */
function debeIntercambiar(a, b, criterio, sentido) {
    let comparacion;
    if (criterio === "precio" || criterio === "stock") {
        comparacion = a[criterio] - b[criterio];
    } else {
        comparacion = a[criterio].localeCompare(b[criterio], "es");
    }
    return sentido === "asc" ? comparacion > 0 : comparacion < 0;
}

function ordenarBurbuja(lista, criterio, sentido) {
    const n = lista.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (debeIntercambiar(lista[j], lista[j + 1], criterio, sentido)) {
                const temporal = lista[j];
                lista[j] = lista[j + 1];
                lista[j + 1] = temporal;
            }
        }
    }
    return lista;
}

function ordenarArticulos(evento) {
    evento.preventDefault();
    if (ARRAY01.length === 0) {
        mostrar("<p>El inventario está vacío.</p>", "aviso-error");
        return;
    }
    const criterio = document.getElementById("ord-criterio").value;
    const sentido = document.getElementById("ord-sentido").value;

    ARRAY02 = ARRAY01.slice();                 // copia: ARRAY01 no se modifica
    ordenarBurbuja(ARRAY02, criterio, sentido);

    mostrar(
        tablaArticulos(ARRAY01, "Lista original (orden de ingreso)") +
        tablaArticulos(ARRAY02, "Lista ordenada (por " + criterio + ", " + (sentido === "asc" ? "ascendente" : "descendente") + ")"),
        "aviso-ok"
    );
}

/* ---------- ARREGLO BIDIMENSIONAL (MATRIZ) ---------- */
function generarMatriz() {
    if (ARRAY01.length === 0) {
        mostrar("<p>El inventario está vacío.</p>", "aviso-error");
        return;
    }

    // Fila 0: encabezados; filas siguientes: un artículo por fila
    const matriz = [["Código", "Nombre", "Categoría", "Stock", "Precio", "Valor"]];
    ARRAY01.forEach(function (a) {
        matriz.push([a.codigo, a.nombre, a.categoria, a.stock, soles(a.precio), soles(a.valorTotal())]);
    });

    let html = "<p><strong>Tabla resumen de " + (matriz.length - 1) + " artículos</strong></p>";
    html += '<div class="tabla-scroll"><table class="tabla-datos">';
    for (let i = 0; i < matriz.length; i++) {
        const bajo = i > 0 && ARRAY01[i - 1].tieneStockBajo();
        html += i === 0 ? '<tr class="fila-encabezado">' : (bajo ? '<tr class="stock-bajo">' : "<tr>");
        for (let j = 0; j < matriz[i].length; j++) {
            html += "<td>" + escapar(matriz[i][j]) + "</td>";
        }
        html += "</tr>";
    }
    html += "</table></div>";
    mostrar(html, "aviso-ok");
}

/* ---------- BARRA DE NAVEGACIÓN RESPONSIVA ---------- */
function cambiarVista(nombre) {
    document.querySelectorAll(".vista").forEach(function (seccion) {
        seccion.classList.toggle("activa", seccion.id === "vista-" + nombre);
    });
    document.querySelectorAll("#barra-botones button").forEach(function (boton) {
        boton.classList.toggle("activo", boton.dataset.vista === nombre);
    });
    mostrar("", "");
}

function iniciarBarra() {
    const icono = document.getElementById("barra-icono");
    const botones = document.getElementById("barra-botones");

    icono.addEventListener("click", function () {
        const abierta = botones.classList.toggle("abierta");
        icono.setAttribute("aria-expanded", String(abierta));
    });

    botones.addEventListener("click", function (evento) {
        const boton = evento.target.closest("button[data-vista]");
        if (boton === null) return;
        cambiarVista(boton.dataset.vista);
        // En pantallas pequeñas la barra se cierra al elegir
        botones.classList.remove("abierta");
        icono.setAttribute("aria-expanded", "false");
    });
}

/* ---------- ARRANQUE ---------- */
document.addEventListener("DOMContentLoaded", function () {
    actualizarResumen();
    iniciarBarra();
    mostrar(tablaArticulos(ARRAY01, "Inventario inicial"), "");
    document.getElementById("form-ingresar").addEventListener("submit", ingresarArticulo);
    document.getElementById("form-buscar").addEventListener("submit", buscarArticulo);
    document.getElementById("form-eliminar").addEventListener("submit", eliminarArticulo);
    document.getElementById("form-ordenar").addEventListener("submit", ordenarArticulos);
    document.getElementById("btn-matriz").addEventListener("click", generarMatriz);
});
