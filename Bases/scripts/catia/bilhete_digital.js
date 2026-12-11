
document.addEventListener("DOMContentLoaded", function () {

    const ticketBanner = document.getElementById("ticketBanner");
    const ticketBannerImage = document.getElementById("ticketBannerImage");

    const festivalName = document.getElementById("festivalName");
    const ticketType = document.getElementById("ticketType");
    const ticketDate = document.getElementById("ticketDate");
    const ticketQuantity = document.getElementById("ticketQuantity");
    const ticketTotal = document.getElementById("ticketTotal");

    const ticketCode = document.getElementById("ticketCode");
    const qrCode = document.getElementById("qrCode");

    const infoFestivalName = document.getElementById("infoFestivalName");
    const infoFestivalDescription = document.getElementById("infoFestivalDescription");
    const infoFestivalDate = document.getElementById("infoFestivalDate");
    const infoTicketType = document.getElementById("infoTicketType");

    const downloadButton = document.getElementById("downloadButton");
    const infoButton = document.getElementById("infoButton");
    const infoModal = document.getElementById("infoModal");
    const closeModal = document.getElementById("closeModal");
    const modalOk = document.getElementById("modalOk");

    const deleteButton = document.getElementById("deleteButton");
    const deleteModal = document.getElementById("deleteModal");
    const cancelDelete = document.getElementById("cancelDelete");
    const confirmDelete = document.getElementById("confirmDelete");

    // Datas dos festivais
    const FESTIVAIS = {
        "nos alive": {
            nome: "NOS Alive",
            data: "10 – 12 Junho 2027",
            descricao: "Bilhete para o NOS Alive.",
            imagem: "../../media/catia/fundobilhete.png"
        },

        "meo alive": {
            nome: "NOS Alive",
            data: "10 – 12 Junho 2027",
            descricao: "Bilhete para o NOS Alive.",
            imagem: "../../media/catia/fundobilhete.png"
        },

        "primavera sound": {
            nome: "Primavera Sound",
            data: "12 – 14 Junho 2027",
            descricao: "Bilhete para o Primavera Sound.",
            imagem: ""
        },

        "sumol summer fest": {
            nome: "Sumol Summer Fest",
            data: "3 – 4 Julho 2027",
            descricao: "Bilhete para o Sumol Summer Fest.",
            imagem: ""
        },

        "meo kalorama": {
            nome: "MEO Kalorama",
            data: "29 Agosto 2027",
            descricao: "Bilhete para o MEO Kalorama.",
            imagem: ""
        }
    };

    function normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase();
    }

    function lerBilhetes() {
        try {
            const dados = JSON.parse(
                localStorage.getItem("bilhetesComprados")
            ) || [];

            return Array.isArray(dados) ? dados : [];

        } catch (erro) {
            console.error("Erro ao ler os bilhetes:", erro);
            return [];
        }
    }

    function mostrarBilheteNaoEncontrado() {

        document.title = "Bilhete não encontrado - BANDy";

        festivalName.textContent = "Bilhete não encontrado";
        ticketType.textContent = "SEM BILHETE";
        ticketDate.textContent = "Não disponível";
        ticketQuantity.textContent = "—";
        ticketTotal.textContent = "—";

        ticketCode.textContent = "—";
        qrCode.textContent = "Bilhete não encontrado";

        infoFestivalName.textContent = "Bilhete não encontrado";
        infoFestivalDescription.textContent =
            "Não foi possível encontrar esta compra.";

        infoFestivalDate.textContent = "—";
        infoTicketType.textContent = "—";
    }

    // Identificar o bilhete selecionado
    const parametros = new URLSearchParams(window.location.search);
    const idBilhete = parametros.get("id");

    const bilhetes = lerBilhetes();

    const bilhete = bilhetes.find(function (item) {
        return String(item.id) === String(idBilhete);
    });

    if (!idBilhete || !bilhete) {

        mostrarBilheteNaoEncontrado();

    } else {

        const chaveFestival = normalizar(bilhete.festival);
        const info = FESTIVAIS[chaveFestival] || {};

        const nomeFestival = info.nome || bilhete.festival || "Festival";
        const data = bilhete.data || bilhete.dataFestival ||
            info.data || "Não indicada";

        const tipoOriginal = bilhete.tipo || "Bilhete";
        const quantidade = Number(bilhete.quantidade) || 1;

        const total = Number(bilhete.total) ||
            Number(bilhete.preco) * quantidade || 0;

        const tipoCompleto = String(tipoOriginal) +
            (quantidade > 1 ? " · ×" + quantidade : "");

        // Nome do festival
        document.title = "Bilhete Digital - " + nomeFestival + " | BANDy";

        festivalName.textContent = nomeFestival;
        infoFestivalName.textContent = nomeFestival;

        // Informações da compra
        ticketType.textContent = tipoCompleto.toUpperCase();
        ticketDate.textContent = data;
        ticketQuantity.textContent = quantidade;

        ticketTotal.textContent = total.toLocaleString("pt-PT", {
            style: "currency",
            currency: "EUR"
        });

        // Código individual
        const codigoExistente =
            bilhete.codigo || bilhete.codigoBilhete || bilhete.code;

        const codigo = codigoExistente
            ? String(codigoExistente)
            : "BANDY-" + String(bilhete.id)
                .replace(/[^a-zA-Z0-9]/g, "")
                .toUpperCase();

        ticketCode.textContent = codigo;

        // Imagem do festival
        if (info.imagem) {

            ticketBannerImage.src = info.imagem;
            ticketBannerImage.alt = nomeFestival;
            ticketBannerImage.style.display = "block";
            ticketBanner.style.background = "";

        } else {

            ticketBannerImage.style.display = "none";

            ticketBanner.style.background =
                "linear-gradient(135deg, #242735, #50556a)";
        }

        // Informações do modal
        infoFestivalDescription.textContent =
            info.descricao || "Bilhete para " + nomeFestival + ".";

        infoFestivalDate.textContent = data;
        infoTicketType.textContent = tipoCompleto;

        // QR Code individual da compra
        const dadosQR = JSON.stringify({
            plataforma: "BANDy",
            bilheteId: String(bilhete.id),
            festival: nomeFestival,
            tipo: String(tipoOriginal),
            quantidade: quantidade,
            total: total
        });

        qrCode.innerHTML = "";

        if (typeof QRCode !== "undefined") {

            new QRCode(qrCode, {
                text: dadosQR,
                width: 149,
                height: 149,
                colorDark: "#171923",
                colorLight: "#FFFFFF",
                correctLevel: QRCode.CorrectLevel.M
            });

        } else {

            qrCode.textContent = codigo;
        }
    }

    // Descarregar PDF
    downloadButton.addEventListener("click", function () {
        window.print();
    });

    // Abrir informações
    infoButton.addEventListener("click", function () {
        infoModal.classList.add("show");
    });

    // Fechar modal
    closeModal.addEventListener("click", function () {
        infoModal.classList.remove("show");
    });

    modalOk.addEventListener("click", function () {
        infoModal.classList.remove("show");
    });

    infoModal.addEventListener("click", function (event) {
        if (event.target === infoModal) {
            infoModal.classList.remove("show");
        }
    });

// Abrir modal de eliminação
    if (deleteButton && deleteModal) {
        deleteButton.addEventListener("click", function () {
            deleteModal.classList.add("show");
        });
    }

    // Cancelar eliminação
    if (cancelDelete && deleteModal) {
        cancelDelete.addEventListener("click", function () {
            deleteModal.classList.remove("show");
        });
    }

    deleteModal.addEventListener("click", function (event) {
        if (event.target === deleteModal) {
            deleteModal.classList.remove("show");
        }
    });

    // Confirmar eliminação e voltar para "Os meus bilhetes"
    if (confirmDelete) {
        confirmDelete.addEventListener("click", function () {
            try {
                const restantes = lerBilhetes().filter(function (item) {
                    return String(item.id) !== String(idBilhete);
                });

                localStorage.setItem(
                    "bilhetesComprados",
                    JSON.stringify(restantes)
                );
            } catch (erro) {
                console.error("Erro ao eliminar bilhete:", erro);
            }

            window.location.href = "bilhetes.html";
        });
    }

});