
"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const ticketList = document.getElementById("ticketList");
    const selectButton = document.getElementById("selectButton");

    const selectionBar = document.getElementById("selectionBar");
    const cancelSelection = document.getElementById("cancelSelection");
    const deleteSelected = document.getElementById("deleteSelected");
    const selectedCount = document.getElementById("selectedCount");

    const ticketSearch = document.getElementById("ticketSearch");


    const deleteModal = document.getElementById("deleteModal");
    const cancelDelete = document.getElementById("cancelDelete");
    const confirmDelete = document.getElementById("confirmDelete");

    const successModal = document.getElementById("successModal");
    const successButton = document.getElementById("successButton");

    const emptyMessage = document.getElementById("emptyMessage");

    // 状态
    let selectionMode = false;
    let currentMonth = "all";

 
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

    // 统一音乐名称，避免大小写或者重音符号什么的
    function normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase();
    }

    // 得到音乐节信息
    function obterInfoFestival(nome) {

        const chave = normalizar(nome);

        // 跟之前的代码保持一致，如果是 meo alive，就返回 nos alive 的信息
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

    // 阅读已经购买的票
    function lerBilhetes() {

        try {

            const dados =
                JSON.parse(localStorage.getItem("bilhetesComprados")) || [];

            if (!Array.isArray(dados)) {
                return [];
            }

            let foiAtualizado = false;

            // 确保每一个id都不一样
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

    // 下载已经购买的票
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

            // link
            const link = document.createElement("a");

            link.href =
                "bilhete_digital.html?id=" +
                encodeURIComponent(String(b.id));

            link.className = "ticket-link";

            
            const imagem = document.createElement("div");

            imagem.className =
                "ticket-image " + info.imagem;

            imagem.innerHTML = "<span>♫</span>";

            // 细节
            const detalhes = document.createElement("div");

            detalhes.className = "ticket-details";

            // 票种
            const tipo = document.createElement("span");

            tipo.className = "ticket-type";

            tipo.textContent =
                String(b.tipo || "Bilhete").toUpperCase() +
                (Number(b.quantidade) > 1
                    ? " · ×" + b.quantidade
                    : "");

            
            const nome = document.createElement("h3");

            nome.textContent = info.nome;

            // 跟html保持一致，显示日期和价格
            const data = document.createElement("p");

            data.textContent = info.data;

            // 已经购买的票没有价格信息，所以这里显示总价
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

            // 箭头
            const seta = document.createElement("span");

            seta.className = "ticket-arrow";

            seta.textContent = "›";

            // 创造结构
            link.append(imagem, detalhes, seta);

            artigo.append(circulo, link);

            ticketList.appendChild(artigo);

        });
    }

    // 获得选中的票
    function getSelectedTickets() {

        return ticketList.querySelectorAll(
            ".ticket-item.selected"
        );
    }

    // 更新选中票的数量和删除按钮状态
    function atualizarSelecao() {

        const quantidade = getSelectedTickets().length;

        selectedCount.textContent =
            quantidade +
            (quantidade === 1
                ? " selecionado"
                : " selecionados");

        deleteSelected.disabled = quantidade === 0;
    }

    // 开启/关闭选择模式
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

        // 清理选中的票
        if (!selectionMode) {

            ticketList.querySelectorAll(
                ".ticket-item.selected"
            ).forEach(function (ticket) {

                ticket.classList.remove("selected");

            });
        }

        atualizarSelecao();

    });

    // 选择票
    ticketList.addEventListener("click", function (event) {

        const ticket = event.target.closest(".ticket-item");

        if (!ticket) {
            return;
        }

        // 正常打开票的链接
        if (!selectionMode) {
            return;
        }

        // 阻止默认行为，避免打开链接
        event.preventDefault();

        // 无视隐藏的票
        if (ticket.style.display === "none") {
            return;
        }

        ticket.classList.toggle("selected");

        atualizarSelecao();

    });

    // 取消 seleção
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

    // 取消删除
    cancelDelete.addEventListener("click", function () {

        deleteModal.classList.remove("show");

    });

    // 确认删除
    confirmDelete.addEventListener("click", function () {

        const selecionados = getSelectedTickets();

        if (selecionados.length === 0) {
            return;
        }

        // 删除的id
        const idsRemovidos = Array.from(selecionados).map(
            function (ticket) {
                return String(ticket.dataset.id);
            }
        );

        try {

            // 只删选中的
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

        // 删除选中的票
        selecionados.forEach(function (ticket) {

            ticket.remove();

        });

        deleteModal.classList.remove("show");

        // 退出选择模式
        selectionMode = false;

        document.body.classList.remove("selection-mode");

        selectionBar.classList.remove("show");

        selectButton.textContent = "Selecionar";

        atualizarLista();

        // 展示sucesso
        successModal.classList.add("show");

    });

    // 关闭 modal de sucesso
    successButton.addEventListener("click", function () {

        successModal.classList.remove("show");

    });

    // 在点击背景的时候关闭 modal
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

    // 月赛选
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

    // 按照名字搜索
    ticketSearch.addEventListener("input", atualizarLista);

    // 更新列表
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

        // 不存在的时候的信息
        emptyMessage.hidden = visiveis !== 0;

        atualizarSelecao();

    }

    // Inicializar página
    carregarBilhetes();

    atualizarLista();

});
