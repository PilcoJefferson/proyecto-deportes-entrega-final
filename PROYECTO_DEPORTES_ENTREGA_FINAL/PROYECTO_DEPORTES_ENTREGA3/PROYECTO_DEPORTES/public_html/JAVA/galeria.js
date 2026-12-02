/* =====================================================================
   GALERIA.JS - Visor de fotos en ventana flotante
   Usa: DOM, eventos de clic y teclado, propiedades de navegación.
   ===================================================================== */
"use strict";

let fotos = [];
let indiceFoto = 0;

function renderizarFoto(ventana) {
    const imagen = ventana.querySelector("img");
    const pie = ventana.querySelector(".contador-ventana");
    const foto = fotos[indiceFoto];
    imagen.src = foto.src;
    imagen.alt = foto.alt;
    pie.textContent = foto.alt + "  (" + (indiceFoto + 1) + " de " + fotos.length + ")";
    ventana.querySelector("h3").textContent = "Foto " + (indiceFoto + 1);
}

function moverFoto(paso) {
    // aritmética modular para dar la vuelta al llegar al principio o al final
    indiceFoto = (indiceFoto + paso + fotos.length) % fotos.length;
    const ventana = document.querySelector(".ventana");
    if (ventana) renderizarFoto(ventana);
}

function abrirFoto(indice) {
    indiceFoto = indice;
    const contenido = document.createElement("div");
    contenido.innerHTML = '<img src="" alt=""><p class="contador-ventana"></p>';
    const ventana = abrirVentana({
        titulo: "Foto",
        contenido: contenido,
        ancho: "760px",
        botones: [
            { texto: "Anterior", cerrar: false, accion: function () { moverFoto(-1); } },
            { texto: "Siguiente", cerrar: false, accion: function () { moverFoto(1); } },
            { texto: "Cerrar", clase: "externo" }
        ]
    });
    renderizarFoto(ventana);
}

document.addEventListener("DOMContentLoaded", function () {
    fotos = Array.from(document.querySelectorAll(".grid-galeria img"));
    fotos.forEach(function (foto, i) {
        foto.style.cursor = "zoom-in";
        foto.addEventListener("click", function () { abrirFoto(i); });
    });

    document.addEventListener("keydown", function (evento) {
        if (document.querySelector(".ventana img") === null) return;   // solo si el visor está abierto
        if (evento.key === "ArrowRight") moverFoto(1);
        else if (evento.key === "ArrowLeft") moverFoto(-1);
    });
});
