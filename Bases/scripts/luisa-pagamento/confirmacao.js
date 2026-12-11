/* BANDy - Confirmação */

let bilheteId = null;

// Regista a compra concluída para aparecer em "Os meus bilhetes"
(function registarCompra() {
    try {
        const guardada = sessionStorage.getItem("bandyCompra");

        // Sem compra
        if (!guardada) {
            return;
        }

        // Evita duplicados ao recarregar
        if (sessionStorage.getItem("bandyCompraRegistada") === guardada) {
            bilheteId = sessionStorage.getItem("bandyBilheteId");
            return;
        }

        const compra = JSON.parse(guardada);
        const bilhetes = JSON.parse(localStorage.getItem("bilhetesComprados")) || [];

        // Guarda o ID do novo bilhete
        bilheteId = Date.now();

        bilhetes.push({
            id: bilheteId,
            festival: compra.festival,
            tipo: compra.tipo,
            preco: Number(compra.preco),
            quantidade: Number(compra.quantidade),
            total: Number(compra.total) || Number(compra.preco) * Number(compra.quantidade)
        });

        localStorage.setItem("bilhetesComprados", JSON.stringify(bilhetes));
        sessionStorage.setItem("bandyBilheteId", bilheteId);
        sessionStorage.setItem("bandyCompraRegistada", guardada);

    } catch (erro) {
        console.error("Não foi possível registar a compra", erro);
    }
})();

// Ver o bilhete digital
document.getElementById("verBilhete").addEventListener("click", function() {
    if (bilheteId !== null) {
        window.location.href = "../catia/bilhete_digital.html?id=" + bilheteId;
    } else {
        window.location.href = "../catia/bilhetes.html";
    }
});

// Ver a lista de bilhetes
document.getElementById("verFestivais").addEventListener("click", function() {
    window.location.href = "../catia/bilhetes.html";
});
