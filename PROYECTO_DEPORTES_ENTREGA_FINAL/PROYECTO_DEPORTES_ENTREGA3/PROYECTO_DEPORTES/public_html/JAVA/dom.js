/* =====================================================================
   DOM.JS - Explorador DOM y ventanas
   Tema: DOM y propiedades de navegación, atributos, estilos con JavaScript,
   ventanas flotantes, ventana emergente y pantalla completa.
   ===================================================================== */
"use strict";

let nodoReferencia = null;   // nodo elegido con el clic
let nodosDestino = [];       // nodos marcados como resultado

/* ---------- UTILIDADES ---------- */
const NOMBRES = { p: "jugador", li: "reserva", a: "integrante del cuerpo técnico" };
const ETIQ_PROP = { parentElement: "Su grupo", firstElementChild: "Primero del grupo", lastElementChild: "Último del grupo",
    previousElementSibling: "Compañero anterior", nextElementSibling: "Compañero siguiente" };
const TRAD_ATRIB = { type: "tipo", id: "identificador", value: "nombre actual", placeholder: "texto de ayuda", "aria-label": "etiqueta" };
function describir(nodo) {
    if (nodo === null || nodo === undefined) return "nadie";
    const hijos = nodo.children.length;
    if (hijos > 0) {
        const grupo = nodo.id === "grupo1" ? "Delanteros" : nodo.id === "lista" ? "Reservas" : nodo.id === "grupo2" ? "Cuerpo técnico" : "Plantilla completa";
        return "grupo «" + grupo + "» (" + hijos + " integrantes)";
    }
    const nombre = nodo.textContent.trim().replace(/\s+/g, " ");
    return (NOMBRES[nodo.tagName.toLowerCase()] || "elemento") + " «" + nombre + "»";
}

function escribir(idConsola, lineas) {
    const consola = document.getElementById(idConsola);
    consola.innerHTML = lineas.map(function (l) { return escapar(l); }).join("<br>");
}

/* ---------- 1. NAVEGACIÓN ENTRE NODOS ---------- */
function quitarMarcas() {
    if (nodoReferencia) nodoReferencia.classList.remove("nodo-ref");
    nodosDestino.forEach(function (n) { n.classList.remove("nodo-destino"); });
    nodoReferencia = null;
    nodosDestino = [];
    document.getElementById("log-nav").innerHTML = "";
}

function elegirReferencia(evento) {
    const elegido = evento.target;
    if (elegido.id === "arbol") return;          // el contenedor general no cuenta
    evento.preventDefault();                     // evita que los enlaces "#" salten
    if (nodoReferencia) nodoReferencia.classList.remove("nodo-ref");
    nodosDestino.forEach(function (n) { n.classList.remove("nodo-destino"); });
    nodosDestino = [];
    nodoReferencia = elegido;
    nodoReferencia.classList.add("nodo-ref");
    escribir("log-nav", ["Seleccionado: " + describir(nodoReferencia), "Ahora usa los botones para ver quién está a su lado."]);
}

function navegar(propiedad) {
    if (nodoReferencia === null) {
        escribir("log-nav", ["Primero haz clic en un jugador o integrante de la plantilla."]);
        return;
    }
    nodosDestino.forEach(function (n) { n.classList.remove("nodo-destino"); });
    nodosDestino = [];

    const lineas = ["Seleccionado: " + describir(nodoReferencia)];
    if (propiedad === "children") {
        const hijos = nodoReferencia.children;                 // HTMLCollection
        lineas.push(hijos.length === 0 ? "Esto no es un grupo: elige un grupo (por ejemplo, Delanteros) para ver a sus integrantes." : "El grupo tiene " + hijos.length + " integrantes:");
        for (let i = 0; i < hijos.length; i++) {
            hijos[i].classList.add("nodo-destino");
            nodosDestino.push(hijos[i]);
            lineas.push("  " + (i + 1) + ". " + describir(hijos[i]));
        }
    } else {
        const destino = nodoReferencia[propiedad];
        lineas.push(ETIQ_PROP[propiedad] + ": " + describir(destino));
        if (destino === null) {
            lineas.push("No hay nadie en esa posición.");
        } else if (destino.id === "arbol") {
            lineas.push("Es la plantilla completa.");
        } else {
            destino.classList.add("nodo-destino");
            nodosDestino.push(destino);
        }
    }
    escribir("log-nav", lineas);
}

/* ---------- 2. ATRIBUTOS ---------- */
const HREF_ORIGINAL = "../index.html";

function accionAtributos(accion) {
    const enlace = document.getElementById("enlace-demo");
    const entrada = document.getElementById("entrada-demo");

    switch (accion) {
        case "leer":
            escribir("log-attr", [
                "El enlace lleva a: " + enlace.href,
                "Ruta escrita en el enlace: " + enlace.getAttribute("href"),
                "Se abre en: " + (enlace.target === "_blank" ? "una pestaña nueva" : "la misma pestaña")
            ]);
            break;
        case "tiene":
            escribir("log-attr", [
                "¿El nombre del jugador lleva enlace? " + (entrada.hasAttribute("href") ? "Sí" : "No"),
                entrada.hasAttribute("href")
                    ? "Sí tiene enlace."
                    : "Un nombre no puede llevar enlace."
            ]);
            break;
        case "cambiar":
            entrada.setAttribute("value", "Jose Perez");
            entrada.value = "Jose Perez";
            escribir("log-attr", ["Nombre del jugador cambiado a «Jose Perez».", ...listarAtributos(entrada)]);
            break;
        case "quitar":
            enlace.removeAttribute("href");
            escribir("log-attr", [
                "Enlace quitado.",
                "¿El enlace aún tiene dirección? " + (enlace.hasAttribute("href") ? "Sí" : "No"),
                "El enlace ya no es clicable."
            ]);
            break;
        case "restaurar":
            enlace.setAttribute("href", HREF_ORIGINAL);
            entrada.setAttribute("value", "Sin nombre");
            entrada.value = "Sin nombre";
            escribir("log-attr", ["Datos restaurados.", ...listarAtributos(entrada)]);
            break;
    }
}

/** Recorre los atributos de un nodo con for...of. */
function listarAtributos(nodo) {
    const lineas = ["Ficha del jugador:"];
    for (const atributo of nodo.attributes) {
        const valor = atributo.name === "value" ? nodo.value : atributo.value;
        lineas.push("  " + (TRAD_ATRIB[atributo.name] || atributo.name) + ": " + valor);
    }
    return lineas;
}

/* ---------- 3. ESTILOS DESDE JAVASCRIPT ---------- */
function accionEstilos(accion) {
    const caja = document.getElementById("demo-estilos");
    const lineas = caja.children;
    const colores = ["#ffd23f", "#9be8b4", "#a8d4ff"];

    if (accion === "colorear") {
        for (let i = 0; i < lineas.length; i++) {
            lineas[i].style.backgroundColor = colores[i % colores.length];
        }
    } else if (accion === "fondo") {
        caja.style.backgroundColor = caja.style.backgroundColor ? "" : "#0a3d1f";
    } else if (accion === "texto") {
        caja.style.color = caja.style.color ? "" : "#c0392b";
    } else if (accion === "margen") {
        for (const linea of lineas) {
            linea.style.marginLeft = linea.style.marginLeft ? "" : "40px";
        }
    } else if (accion === "ocultar") {
        lineas[2].style.display = lineas[2].style.display === "none" ? "" : "none";
    } else if (accion === "invisible") {
        lineas[1].style.visibility = lineas[1].style.visibility === "hidden" ? "visible" : "hidden";
    } else {
        caja.style.backgroundColor = "";
        caja.style.color = "";
        for (const linea of lineas) {
            linea.style.backgroundColor = "";
            linea.style.marginLeft = "";
            linea.style.display = "";
            linea.style.visibility = "";
        }
    }
}

/* ---------- 4. VENTANAS FLOTANTES Y PANTALLA COMPLETA ---------- */
function alternarPantallaCompleta() {
    const elemento = document.documentElement;
    const activa = document.fullscreenElement || document.webkitFullscreenElement;
    if (!activa) {
        if (elemento.requestFullscreen) elemento.requestFullscreen();
        else if (elemento.webkitRequestFullscreen) elemento.webkitRequestFullscreen();
        else alert("Tu navegador no permite pantalla completa.");
        escribir("log-ventanas", ["Pantalla completa activada. Pulsa Esc o vuelve a usar el botón para salir."]);
    } else {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        escribir("log-ventanas", ["Pantalla completa desactivada."]);
    }
}

function abrirEmergente() {
    const emergente = window.open("", "ayudaNexo", "width=420,height=320,left=120,top=120");
    if (emergente === null) {
        alert("El navegador bloqueó la ventana emergente. Permite las ventanas emergentes para este sitio e inténtalo otra vez.");
        escribir("log-ventanas", ["La ventana emergente fue bloqueada."]);
        return;
    }
    emergente.document.write(
        "<!DOCTYPE html><html lang='es'><head><meta charset='UTF-8'><title>Ayuda NEXO SPORT</title>" +
        "<style>body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f2f5f3}" +
        "h1{margin:0;padding:14px;background:#0a3d1f;color:#ffd23f;font-size:1.2rem}" +
        "p{padding:0 14px}</style></head><body>" +
        "<h1>NEXO SPORT AQP</h1>" +
        "<p>Esta es una ventana emergente de NEXO SPORT AQP.</p>" +
        "<p>Horario: lunes a sábado, 7:00 am - 9:00 pm.</p>" +
        "<p><button onclick='window.close()'>Cerrar ventana</button></p></body></html>"
    );
    emergente.document.close();
    escribir("log-ventanas", ["Se abrió una ventana emergente de 420 x 320 px."]);
}

function accionVentanas(tipo) {
    if (tipo === "info") {
        abrirVentana({
            titulo: "Aviso del club",
            contenido: "<p>¡Inscripciones abiertas! Matricúlate en Básquet, Fútbol o Aeróbicos.</p>" +
                "<p>Se adapta al tamaño de la pantalla. Ciérrala con la X, con <strong>Esc</strong> o haciendo clic afuera.</p>",
            botones: [{ texto: "Entendido" }]
        });
        escribir("log-ventanas", ["Aviso del club abierto."]);
    } else if (tipo === "confirmar") {
        abrirVentana({
            titulo: "¿Qué deseas hacer?",
            contenido: "<p>¿Qué quieres hacer ahora?</p>",
            botones: [
                { texto: "Ir a Academias", accion: function () { window.location.href = "academias.html"; } },
                { texto: "Ver mi tamaño de pantalla", cerrar: false, accion: function (ventana) {
                    const p = ventana.querySelector(".ventana-cuerpo");
                    p.innerHTML = "<p>Tu ventana mide <strong>" + window.innerWidth + " x " + window.innerHeight + "</strong> píxeles.</p>";
                } },
                { texto: "Cerrar", clase: "externo" }
            ]
        });
        escribir("log-ventanas", ["Aviso con opciones abierto."]);
    } else if (tipo === "emergente") {
        abrirEmergente();
    } else if (tipo === "pantalla") {
        alternarPantallaCompleta();
    }
}

/* ---------- 5. PROPIEDADES DEL NAVEGADOR ---------- */
function mostrarNavegador() {
    const datos = [
        ["Título de la página", document.title],
        ["Ruta de la página", window.location.pathname],
        ["Tamaño de la ventana", window.innerWidth + " x " + window.innerHeight + " px"],
        ["Tamaño de tu pantalla", window.screen.width + " x " + window.screen.height + " px"],
        ["Idioma del navegador", navigator.language],
        ["Conexión a internet", navigator.onLine ? "Con conexión" : "Sin conexión"],
        ["Páginas visitadas en esta pestaña", window.history.length],
        ["Tipo de documento", "Página web"]
    ];
    let html = '<table class="tabla-datos"><tr class="fila-encabezado"><td>Dato</td><td>Valor</td></tr>';
    for (let i = 0; i < datos.length; i++) {
        html += '<tr><td class="izq">' + escapar(datos[i][0]) + "</td><td>" + escapar(datos[i][1]) + "</td></tr>";
    }
    document.getElementById("tabla-navegador").innerHTML = html + "</table>";
}

/* ---------- ARRANQUE ---------- */
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("arbol").addEventListener("click", elegirReferencia);

    document.getElementById("botonera-nav").addEventListener("click", function (e) {
        const boton = e.target.closest("button");
        if (boton === null) return;
        if (boton.id === "btn-limpiar-nav") quitarMarcas();
        else navegar(boton.dataset.prop);
    });
    document.getElementById("botonera-attr").addEventListener("click", function (e) {
        const boton = e.target.closest("button");
        if (boton) accionAtributos(boton.dataset.accion);
    });
    document.getElementById("botonera-estilos").addEventListener("click", function (e) {
        const boton = e.target.closest("button");
        if (boton) accionEstilos(boton.dataset.estilo);
    });
    document.getElementById("botonera-ventanas").addEventListener("click", function (e) {
        const boton = e.target.closest("button");
        if (boton) accionVentanas(boton.dataset.ventana);
    });

    // Al escribir en el input, la lista de atributos se actualiza en vivo (evento "input")
    document.getElementById("entrada-demo").addEventListener("input", function (e) {
        escribir("log-attr", listarAtributos(e.target));
    });

    mostrarNavegador();
    window.addEventListener("resize", mostrarNavegador);   // se actualiza al redimensionar
});
