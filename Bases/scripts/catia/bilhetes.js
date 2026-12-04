
"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // Elementos principais
    const ticketList = document.getElementById("ticketList");
    const selectButton = document.getElementById("selectButton");

    const selectionBar = document.getElementById("selectionBar");
    const cancelSelection = document.getElementById("cancelSelection");
    const deleteSelected = document.getElementById("deleteSelected");
    const selectedCount = document.getElementById("selectedCount");

    const ticketSearch = document.getElementById("ticketSearch");

    // Modais
    const deleteModal = document.getElementById("deleteModal");
    const cancelDelete = document.getElementById("cancelDelete");
    const confirmDelete = document.getElementById("confirmDelete");

    const successModal = document.getElementById("successModal");
    const successButton = document.getElementById("successButton");

    const emptyMessage = document.getElementById("emptyMessage");

    // Estado
    let selectionMode = false;
    let currentMonth = "all";

    // Dados sincronizados com pesquisar.html
    const FESTIVAIS = {

        "nos alive": {
            nome: "NOS Alive",
            data: "10 – 12 Junho 2027",
            mes: "6",
            zona: "lisboa",
            local: "Algés, Lisboa",
            precoDesde: 45,
            imagem: "image-one"
        },

        "primavera sound": {
            nome: "Primavera Sound",
            data: "12 – 14 Junho 2027",
            mes: "6",
            zona: "porto",
            local: "Porto",
            precoDesde: 75,
            imagem: "image-four"
        },

        "sumol summer fest": {
            nome: "Sumol Summer Fest",
            data: "3 – 4 Julho 2027",
            mes: "7",
            zona: "oeste",
            local: "Ericeira",
            precoDesde: 45,
            imagem: "image-three"
        },

        "meo kalorama": {
            nome: "MEO Kalorama",
            data: "29 Agosto 2027",
            mes: "8",
            zona: "lisboa",
            local: "Lisboa",
            precoDesde: 65,
            imagem: "image-two"
        }
    };

    // Normalizar nomes para evitar diferenças entre maiúsculas
    function normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase();
    }

    // Obter informação do festival
    function obterInfoFestival(nome) {

        const chave = normalizar(nome);

        // Compatibilidade com registos antigos
        if (chave === "meo alive") {
            return FESTIVAIS["nos alive"];
        }

        return FESTIVAIS[chave] || {
            nome: nome || "Festival",
            data: "Data não indicada",
            mes: "",
            zona: "",
            local: "Não indicado",
            precoDesde: null,
            imagem: "image-one"
        };
    }

    // Ler bilhetes comprados
    function lerBilhetes() {

        try {

            const dados =
                JSON.parse(localStorage.getItem("bilhetesComprados")) || [];

            if (!Array.isArray(dados)) {
                return [];
            }

            let foiAtualizado = false;

            // Garantir que cada bilhete tem um ID individual
            dados.forEach(function (bilhete, indice) {

                if (
                    bilhete.id === undefined ||
                    bilhete.id === null ||
                    bilhete.id === ""
                ) {

                    bilhete.id =
                        "bilhete-" + Date.now() + "-" + indice;

                    foiAtualizado = true;
                }

            });

            if (foiAtualizado) {

                localStorage.setItem(
                    "bilhetesComprados",
                    JSON.stringify(dados)
                );

            }

            return dados;

        } catch (erro) {

            console.error("Erro ao ler bilhetes:", erro);

            return [];
        }
    }

    // Carregar bilhetes comprados
    function carregarBilhetes() {

        ticketList.innerHTML = "";

        const bilhetes = lerBilhetes();

        bilhetes.forEach(function (b) {

            const info = obterInfoFestival(b.festival);

            const artigo = document.createElement("article");

            artigo.className = "ticket-item";

            artigo.dataset.month = info.mes;

            artigo.dataset.id = String(b.id);

            // Círculo de seleção
            const circulo = document.createElement("div");

            circulo.className = "select-circle";

            // Link individual de cada bilhete
            const link = document.createElement("a");

            link.href =
                "bilhete_digital.html?id=" +
                encodeURIComponent(String(b.id));

            link.className = "ticket-link";

            // Imagem
            const imagem = document.createElement("div");

            imagem.className =
                "ticket-image " + info.imagem;

            imagem.innerHTML = "<span>♫</span>";

            // Detalhes
            const detalhes = document.createElement("div");

            detalhes.className = "ticket-details";

            // Tipo de bilhete
            const tipo = document.createElement("span");

            tipo.className = "ticket-type";

            tipo.textContent =
                String(b.tipo || "Bilhete").toUpperCase() +
                (Number(b.quantidade) > 1
                    ? " · ×" + b.quantidade
                    : "");

            // Nome do festival
            const nome = document.createElement("h3");

            nome.textContent = info.nome;

            // Data sincronizada com pesquisar.html
            const data = document.createElement("p");

            data.textContent = info.data;

            // Preço efetivamente pago
            const preco = document.createElement("span");

            preco.className = "ticket-price";

            const total = Number(b.total);

            preco.textContent = Number.isFinite(total)
                ? total.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "EUR"
                })
                : "";

            detalhes.append(tipo, nome, data, preco);

            // Seta
            const seta = document.createElement("span");

            seta.className = "ticket-arrow";

            seta.textContent = "›";

            // Construir cartão
            link.append(imagem, detalhes, seta);

            artigo.append(circulo, link);

            ticketList.appendChild(artigo);

        });
    }

    // Obter bilhetes selecionados
    function getSelectedTickets() {

        return ticketList.querySelectorAll(
            ".ticket-item.selected"
        );
    }

    // Atualizar contador
    function atualizarSelecao() {

        const quantidade = getSelectedTickets().length;

        selectedCount.textContent =
            quantidade +
            (quantidade === 1
                ? " selecionado"
                : " selecionados");

        deleteSelected.disabled = quantidade === 0;
    }

    // Ativar ou desativar modo de seleção
    selectButton.addEventListener("click", function () {

        selectionMode = !selectionMode;

        document.body.classList.toggle(
            "selection-mode",
            selectionMode
        );

        selectionBar.classList.toggle(
            "show",
            selectionMode
        );

        selectButton.textContent =
            selectionMode ? "Fechar" : "Selecionar";

        // Limpar seleções ao sair
        if (!selectionMode) {

            ticketList.querySelectorAll(
                ".ticket-item.selected"
            ).forEach(function (ticket) {

                ticket.classList.remove("selected");

            });
        }

        atualizarSelecao();

    });

    // Selecionar ou desselecionar bilhetes
    ticketList.addEventListener("click", function (event) {

        const ticket = event.target.closest(".ticket-item");

        if (!ticket) {
            return;
        }

        // Abrir bilhete normalmente
        if (!selectionMode) {
            return;
        }

        // No modo selecionar, impedir navegação
        event.preventDefault();

        // Ignorar bilhetes escondidos
        if (ticket.style.display === "none") {
            return;
        }

        ticket.classList.toggle("selected");

        atualizarSelecao();

    });

    // Cancelar seleção
    cancelSelection.addEventListener("click", function () {

        selectionMode = false;

        document.body.classList.remove("selection-mode");

        selectionBar.classList.remove("show");

        selectButton.textContent = "Selecionar";

        ticketList.querySelectorAll(
            ".ticket-item.selected"
        ).forEach(function (ticket) {

            ticket.classList.remove("selected");

        });

        atualizarSelecao();

    });

    // Abrir modal de eliminação
    deleteSelected.addEventListener("click", function () {

        const quantidade = getSelectedTickets().length;

        if (quantidade === 0) {
            return;
        }

        document.getElementById("deleteTitle").textContent =
            quantidade === 1
                ? "Remover 1 bilhete?"
                : "Remover " + quantidade + " bilhetes?";

        document.getElementById("deleteDescription").textContent =
            "Tens a certeza de que queres eliminar os bilhetes selecionados?";

        deleteModal.classList.add("show");

    });

    // Cancelar eliminação
    cancelDelete.addEventListener("click", function () {

        deleteModal.classList.remove("show");

    });

    // Confirmar eliminação
    confirmDelete.addEventListener("click", function () {

        const selecionados = getSelectedTickets();

        if (selecionados.length === 0) {
            return;
        }

        // IDs dos bilhetes eliminados
        const idsRemovidos = Array.from(selecionados).map(
            function (ticket) {
                return String(ticket.dataset.id);
            }
        );

        try {

            // Remover apenas os bilhetes selecionados
            const restantes = lerBilhetes().filter(
                function (bilhete) {

                    return !idsRemovidos.includes(
                        String(bilhete.id)
                    );

                }
            );

            localStorage.setItem(
                "bilhetesComprados",
                JSON.stringify(restantes)
            );

        } catch (erro) {

            console.error("Erro ao eliminar bilhetes:", erro);

        }

        // Remover cartões da página
        selecionados.forEach(function (ticket) {

            ticket.remove();

        });

        deleteModal.classList.remove("show");

        // Sair do modo seleção
        selectionMode = false;

        document.body.classList.remove("selection-mode");

        selectionBar.classList.remove("show");

        selectButton.textContent = "Selecionar";

        atualizarLista();

        // Mostrar sucesso
        successModal.classList.add("show");

    });

    // Fechar modal de sucesso
    successButton.addEventListener("click", function () {

        successModal.classList.remove("show");

    });

    // Fechar modal ao clicar no fundo
    deleteModal.addEventListener("click", function (event) {

        if (event.target === deleteModal) {

            deleteModal.classList.remove("show");

        }

    });

    successModal.addEventListener("click", function (event) {

        if (event.target === successModal) {

            successModal.classList.remove("show");

        }

    });

    // Filtro por mês
    document.querySelectorAll(".category").forEach(
        function (button) {

            button.addEventListener("click", function () {

                document.querySelectorAll(".category").forEach(
                    function (item) {

                        item.classList.remove("active");

                    }
                );

                this.classList.add("active");

                currentMonth = this.dataset.month;

                atualizarLista();

            });

        }
    );

    // Pesquisa por nome do festival
    ticketSearch.addEventListener("input", atualizarLista);

    // Atualizar lista de bilhetes
    function atualizarLista() {

        const pesquisa = ticketSearch.value
            .toLocaleLowerCase("pt-PT")
            .trim();

        const tickets =
            ticketList.querySelectorAll(".ticket-item");

        let visiveis = 0;

        tickets.forEach(function (ticket) {

            const nome = ticket.textContent.toLowerCase();

            const mes = ticket.dataset.month;

            const correspondeMes =
                currentMonth === "all" ||
                mes === currentMonth;

            const correspondePesquisa =
                nome.includes(pesquisa);

            const mostrar =
                correspondeMes && correspondePesquisa;

            ticket.style.display = mostrar ? "flex" : "none";

            if (mostrar) {
                visiveis++;
            }

        });

        // Mensagem quando não existem resultados
        emptyMessage.hidden = visiveis !== 0;

        atualizarSelecao();

    }

    // Inicializar página
    carregarBilhetes();

    atualizarLista();

});
