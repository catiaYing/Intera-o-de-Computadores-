"use strict";

window.addEventListener("load", principal);

function principal() {

    let cartazes = [
        "../media/cartaz1.png",
        "../media/cartaz2.png",
        "../media/cartaz3.png",
        "../media/cartaz4.png"
    ];

    let imagem = document.getElementById("cartaz");
    let pontos = document.querySelectorAll(".pontos span");
    let btnAnterior = document.getElementById("btn-anterior");
    let btnSeguinte = document.getElementById("btn-seguinte");

    let indiceAtual = 0;
    let inicioX = 0;
    let fimX = 0;

    function mudarCartaz(indice) {
        indiceAtual = (indice + cartazes.length) % cartazes.length;

        imagem.src = cartazes[indiceAtual];

        for (let j = 0; j < pontos.length; j++) {
            pontos[j].classList.remove("ativo");
        }

        pontos[indiceAtual].classList.add("ativo");
    }

    // Setas < e >
    if (btnAnterior) {
        btnAnterior.addEventListener("click", function () {
            mudarCartaz(indiceAtual - 1);
        });
    }

    if (btnSeguinte) {
        btnSeguinte.addEventListener("click", function () {
            mudarCartaz(indiceAtual + 1);
        });
    }

    // Clicar nos pontos para mudar de cartaz
    for (let i = 0; i < pontos.length; i++) {
        pontos[i].addEventListener("click", function () {
            mudarCartaz(i);
        });
    }

    // Guardar a posição inicial do toque
    imagem.addEventListener("touchstart", function (event) {
        inicioX = event.touches[0].clientX;
    });

    // Mudar de cartaz ao deslizar
    imagem.addEventListener("touchend", function (event) {
        fimX = event.changedTouches[0].clientX;

        if (inicioX - fimX > 50) {
            mudarCartaz(indiceAtual + 1);
        } else if (fimX - inicioX > 50) {
            mudarCartaz(indiceAtual - 1);
        }
    });

}