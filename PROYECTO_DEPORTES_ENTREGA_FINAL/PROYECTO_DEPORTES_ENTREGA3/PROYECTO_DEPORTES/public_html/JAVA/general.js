/* =====================================================================
   GENERAL.JS - NEXO SPORT AQP
   Script compartido por TODAS las páginas (archivo externo, sin librerías).
   Contenido:
     1. Constantes y utilidades
     2. Menú responsivo con submenú desplegable
     3. Ventanas flotantes (modal) reutilizables: abrirVentana()
     4. Botón "volver arriba" y panel de ayuda flotante
     5. Saludo según la hora y estado de atención (DOM + Date)
     6. Ventana de bienvenida (solo en Inicio)
   ===================================================================== */
"use strict";

/* ---------- 1. CONSTANTES Y UTILIDADES ---------- */
const RAIZ = document.body.dataset.raiz || "";          // "" en index, "../" en /paginas
const RUTA_PAGINAS = RAIZ === "" ? "paginas/" : "";       // para armar enlaces internos
const HORA_APERTURA = 7;                                  // 7:00 am
const HORA_CIERRE = 21;                                   // 9:00 pm

/** Escapa texto del usuario antes de insertarlo con innerHTML (evita inyectar HTML). */
function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = String(texto);
    return div.innerHTML;
}

/* ---------- 2. MENÚ RESPONSIVO Y SUBMENÚ ---------- */
function cerrarSubmenus(excepto) {
    document.querySelectorAll(".submenu.abierto").forEach(function (li) {
        if (li !== excepto) {
            li.classList.remove("abierto");
            li.firstElementChild.setAttribute("aria-expanded", "false");
        }
    });
}

function iniciarMenu() {
    const check = document.getElementById("menu-check");
    const boton = document.querySelector(".menu-boton");

    // Submenú: clic para abrir/cerrar (en escritorio también funciona con hover por CSS)
    document.querySelectorAll(".submenu-toggle").forEach(function (enlace) {
        enlace.addEventListener("click", function (evento) {
            evento.preventDefault();
            const li = enlace.parentElement;
            const abierto = li.classList.toggle("abierto");
            enlace.setAttribute("aria-expanded", String(abierto));
        });
    });

    // Clic fuera del menú: cierra el submenú
    document.addEventListener("click", function (evento) {
        const dentro = evento.target.closest(".submenu");
        cerrarSubmenus(dentro);
    });

    // Al elegir una opción en móvil, se cierra el menú hamburguesa
    document.querySelectorAll(".menu-principal a:not(.submenu-toggle)").forEach(function (a) {
        a.addEventListener("click", function () {
            if (check) check.checked = false;
        });
    });

    // Si la pantalla se agranda, se cierra el menú móvil
    window.addEventListener("resize", function () {
        if (window.innerWidth > 1240 && check) {
            check.checked = false;
            cerrarSubmenus(null);
        }
    });

    // Accesibilidad: el botón hamburguesa también responde al teclado
    if (boton && check) {
        boton.setAttribute("tabindex", "0");
        boton.setAttribute("role", "button");
        boton.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                check.checked = !check.checked;
            }
        });
    }
}

/* ---------- 3. VENTANAS FLOTANTES (MODAL) ---------- */
let ventanaActual = null;   // contenedor (fondo) de la ventana abierta
let focoPrevio = null;      // elemento que tenía el foco antes de abrir

/**
 * Abre una ventana flotante responsiva.
 * opciones = {
 *   titulo: "Texto del encabezado",
 *   contenido: "<p>HTML</p>" o un nodo DOM,
 *   botones: [{ texto, clase ("interno" | "externo"), cerrar (true por defecto), accion: function }],
 *   ancho: "520px" (opcional, máximo)
 * }
 * Devuelve el elemento .ventana para poder modificarlo.
 */
function abrirVentana(opciones) {
    const cfg = Object.assign({ titulo: "", contenido: "", botones: [], ancho: "" }, opciones);
    cerrarVentana();
    focoPrevio = document.activeElement;

    const fondo = document.createElement("div");
    fondo.className = "ventana-fondo";
    fondo.addEventListener("click", function (evento) {
        if (evento.target === fondo) cerrarVentana();   // clic fuera = cerrar
    });

    const ventana = document.createElement("div");
    ventana.className = "ventana";
    ventana.setAttribute("role", "dialog");
    ventana.setAttribute("aria-modal", "true");
    ventana.setAttribute("aria-label", cfg.titulo);
    ventana.tabIndex = -1;
    if (cfg.ancho) ventana.style.maxWidth = cfg.ancho;

    const cabecera = document.createElement("div");
    cabecera.className = "ventana-cabecera";
    const titulo = document.createElement("h3");
    titulo.textContent = cfg.titulo;
    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "ventana-cerrar";
    cerrar.setAttribute("aria-label", "Cerrar ventana");
    cerrar.innerHTML = "&times;";
    cerrar.addEventListener("click", cerrarVentana);
    cabecera.append(titulo, cerrar);

    const cuerpo = document.createElement("div");
    cuerpo.className = "ventana-cuerpo";
    if (typeof cfg.contenido === "string") cuerpo.innerHTML = cfg.contenido;
    else cuerpo.append(cfg.contenido);

    ventana.append(cabecera, cuerpo);

    if (cfg.botones.length > 0) {
        const pie = document.createElement("div");
        pie.className = "ventana-pie";
        cfg.botones.forEach(function (b) {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "btn " + (b.clase === "externo" ? "btn-externo" : "btn-interno");
            boton.textContent = b.texto;
            boton.addEventListener("click", function () {
                if (typeof b.accion === "function") b.accion(ventana);
                if (b.cerrar !== false) cerrarVentana();
            });
            pie.append(boton);
        });
        ventana.append(pie);
    }

    fondo.append(ventana);
    document.body.append(fondo);
    document.body.classList.add("sin-scroll");
    ventana.focus();
    ventanaActual = fondo;
    return ventana;
}

function cerrarVentana() {
    if (ventanaActual === null) return;
    ventanaActual.remove();
    ventanaActual = null;
    document.body.classList.remove("sin-scroll");
    if (focoPrevio && typeof focoPrevio.focus === "function") focoPrevio.focus();
    document.dispatchEvent(new CustomEvent("ventana-cerrada"));
}

/* ---------- 4. BOTÓN SUBIR Y AYUDA FLOTANTE ---------- */
function crearBotonSubir() {
    const subir = document.createElement("button");
    subir.type = "button";
    subir.className = "btn-subir";
    subir.setAttribute("aria-label", "Volver arriba");
    subir.innerHTML = "&#9650;";
    subir.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.append(subir);

    window.addEventListener("scroll", function () {
        // operador lógico + comparación: visible solo si se bajó más de 300px
        subir.classList.toggle("visible", window.scrollY > 300);
    });
}

function crearAyudaFlotante() {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "ayuda-boton";
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-controls", "ayuda-panel");
    boton.textContent = "Ayuda";

    const panel = document.createElement("div");
    panel.id = "ayuda-panel";
    panel.className = "ayuda-panel";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Ayuda rápida");
    panel.hidden = true;
    panel.innerHTML =
        "<h4>¿Necesitas ayuda?</h4>" +
        "<ul>" +
        '<li><a href="' + RUTA_PAGINAS + 'inscripcion-interactiva.html">Inscribirme a una academia</a></li>' +
        '<li><a href="' + RUTA_PAGINAS + 'calculadora-matricula.html">Calcular mi matrícula</a></li>' +
        '<li><a href="' + RUTA_PAGINAS + 'contacto.html">Escribirnos un mensaje</a></li>' +
        '<li><a href="' + RUTA_PAGINAS + 'reclamos.html">Libro de reclamaciones</a></li>' +
        '<li><a href="tel:+51987654321">Llamar: 987 654 321</a></li>' +
        "</ul>";

    boton.addEventListener("click", function (evento) {
        evento.stopPropagation();
        panel.hidden = !panel.hidden;
        boton.setAttribute("aria-expanded", String(!panel.hidden));
    });
    // Clic fuera del panel lo cierra
    document.addEventListener("click", function (evento) {
        if (!panel.hidden && !panel.contains(evento.target)) {
            panel.hidden = true;
            boton.setAttribute("aria-expanded", "false");
        }
    });
    document.body.append(panel, boton);
}

/* ---------- 5. SALUDO Y ESTADO DE ATENCIÓN ---------- */
function mostrarSaludo() {
    const etiqueta = document.getElementById("saludo-dinamico");
    if (etiqueta === null) return;
    const hora = new Date().getHours();
    let saludo;
    if (hora < 12) {
        saludo = "¡Buenos días, deportista!";
    } else if (hora < 19) {
        saludo = "¡Buenas tardes, deportista!";
    } else {
        saludo = "¡Buenas noches, deportista!";
    }
    etiqueta.textContent = saludo;
}

function mostrarEstadoAtencion() {
    const etiqueta = document.getElementById("estado-atencion");
    if (etiqueta === null) return;
    const ahora = new Date();
    const dia = ahora.getDay();       // 0 = domingo ... 6 = sábado
    const hora = ahora.getHours();
    const diaLaboral = dia >= 1 && dia <= 6;
    const enHorario = hora >= HORA_APERTURA && hora < HORA_CIERRE;
    const abierto = diaLaboral && enHorario;

    etiqueta.textContent = abierto
        ? "Abierto ahora (hasta las 9:00 pm)"
        : "Cerrado ahora. Atendemos de lunes a sábado de 7:00 am a 9:00 pm";
    etiqueta.classList.add(abierto ? "estado-abierto" : "estado-cerrado");
}

/* ---------- 6. VENTANA DE BIENVENIDA (solo Inicio) ---------- */
function mostrarBienvenida() {
    if (document.body.dataset.pagina !== "inicio") return;
    let yaVista = false;
    try { yaVista = sessionStorage.getItem("nexo_bienvenida") === "si"; } catch (e) { /* sin almacenamiento */ }
    if (yaVista) return;

    setTimeout(function () {
        abrirVentana({
            titulo: "¡Bienvenido a NEXO SPORT AQP!",
            contenido:
                "<p>Este mes tenemos <strong>20% de descuento</strong> en la matrícula de Básquet, Fútbol y Aeróbicos.</p>" +
                "<p>Calcula cuánto pagarías o inscríbete en línea en pocos pasos.</p>",
            botones: [
                { texto: "Calcular mi matrícula", accion: function () { window.location.href = RUTA_PAGINAS + "calculadora-matricula.html"; } },
                { texto: "Inscribirme", accion: function () { window.location.href = RUTA_PAGINAS + "inscripcion-interactiva.html"; } },
                { texto: "Ahora no", clase: "externo" }
            ]
        });
        try { sessionStorage.setItem("nexo_bienvenida", "si"); } catch (e) { /* ignorar */ }
    }, 1500);
}

/* ---------- ARRANQUE ---------- */
document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
        cerrarVentana();
        cerrarSubmenus(null);
        const panel = document.getElementById("ayuda-panel");
        if (panel && !panel.hidden) panel.hidden = true;
    }
});

document.addEventListener("DOMContentLoaded", function () {
    iniciarMenu();
    crearBotonSubir();
    crearAyudaFlotante();
    mostrarSaludo();
    mostrarEstadoAtencion();
    mostrarBienvenida();
});
