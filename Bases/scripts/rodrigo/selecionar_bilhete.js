/* Selecionar Bilhete com ligação à página de Pagamento */

/* 1. IDENTIFICAR FESTIVAL */

const params = new URLSearchParams(window.location.search);

const nome = params.get("festival") || "NOS Alive";


/* 2. DADOS DOS FESTIVAIS */

const dados = {

    "NOS Alive": {
        local: "Algés, Lisboa",
        data: "10 – 12 Junho 2027",
        dias: ["10 Junho 2027", "11 Junho 2027", "12 Junho 2027"],
        precos: [45, 120, 190]
    },

    "Primavera Sound": {
        local: "Porto",
        data: "12 – 14 Junho 2027",
        dias: ["12 Junho 2027", "13 Junho 2027", "14 Junho 2027"],
        precos: [75, 180, 250]
    },

    "Sumol Summer Fest": {
        local: "Ericeira",
        data: "3 – 4 Julho 2027",
        dias: ["3 Julho 2027", "4 Julho 2027"],
        precos: [45, 80, 120]
    },

    "Meo Kalorama": {
        local: "Lisboa",
        data: "29 Agosto 2027",
        dias: ["29 Agosto 2027"],
        precos: [65, 110, 170]
    }

};


/* 3. VERIFICAR FESTIVAL */

const festival = dados[nome];

if (!festival) {

    window.location.replace("pesquisar.html");

} else {

    iniciarSelecao();

}


/* 4. INICIAR SELEÇÃO */

function iniciarSelecao() {

    /* Mostrar nome e informações do festival */

    document.getElementById("nome-festival").textContent = nome;

    document.getElementById("info-festival").textContent =
        festival.local + " · " + festival.data;


    /* Voltar à página Detalhes */

    document.getElementById("voltar-detalhes").href =
        "../detalhes.html?festival=" +
        encodeURIComponent(nome);


    const opcoes = document.querySelectorAll(".opcao");

    const secaoDia = document.getElementById("secao-dia");

    const opcoesDia = document.getElementById("opcoes-dia");

    const quantidadeTexto = document.getElementById("quantidade");

    const diminuir = document.getElementById("diminuir");

    const totalTexto = document.getElementById("total");

    const continuar = document.getElementById("continuar");

    const mensagem = document.getElementById("mensagem");


    /* 5. DADOS DA SELEÇÃO */

    let quantidade = 1;

    let tipo = null;

    let preco = 0;

    let diaSelecionado = null;


    /* 6. FORMATAR PREÇO */

    function formatar(valor) {

        return valor.toFixed(2).replace(".", ",") + " €";

    }


    /* 7. ATUALIZAR TOTAL */

    function atualizarTotal() {

        quantidadeTexto.textContent = quantidade;

        totalTexto.textContent = formatar(preco * quantidade);

        /* Ocultar o botão de diminuir quando a quantidade é 1 */

        diminuir.style.visibility = quantidade === 1 ? "hidden" : "visible";

        diminuir.disabled = quantidade === 1;
        
    }


    /* 8. DIAS DO FESTIVAL */

    function mostrarDias() {

        opcoesDia.innerHTML = "";

        diaSelecionado = null;

        festival.dias.forEach(function (dia) {

            const botaoDia = document.createElement("button");

            botaoDia.type = "button";

            botaoDia.className = "opcao-dia";

            botaoDia.dataset.dia = dia;

            botaoDia.textContent = dia;

            botaoDia.setAttribute("aria-pressed", "false");


            botaoDia.addEventListener("click", function () {

                opcoesDia.querySelectorAll(".opcao-dia")
                    .forEach(function (item) {

                        item.classList.remove("ativo");

                        item.setAttribute("aria-pressed", "false");

                    });


                botaoDia.classList.add("ativo");

                botaoDia.setAttribute("aria-pressed", "true");

                diaSelecionado = dia;

                continuar.disabled = false;

                mensagem.textContent = "";

            });

            opcoesDia.appendChild(botaoDia);

        });

        secaoDia.hidden = false;


        /* Se o festival só tiver um dia, selecionar automaticamente */

        if (festival.dias.length === 1) {

            opcoesDia.querySelector(".opcao-dia").click();

        } else {

            continuar.disabled = true;

        }

    }


    /* 9. ESCOLHER TIPO DE BILHETE */

    opcoes.forEach(function (opcao, index) {

        const valor = festival.precos[index];

        opcao.dataset.preco = valor;

        opcao.querySelector(".opcao-preco").textContent =
            formatar(valor);


        opcao.addEventListener("click", function () {

            /* Remover seleção anterior */

            opcoes.forEach(function (item) {

                item.classList.remove("ativo");

                item.setAttribute("aria-pressed", "false");

            });


            /* Selecionar bilhete */

            opcao.classList.add("ativo");

            opcao.setAttribute("aria-pressed", "true");

            tipo = opcao.dataset.tipo;

            preco = Number(opcao.dataset.preco);

            mensagem.textContent = "";


            /* Mostrar escolha de dia no Passe 1 dia */

            if (tipo === "Passe 1 dia") {

                mostrarDias();

            } else {

                secaoDia.hidden = true;

                diaSelecionado = null;

                continuar.disabled = false;

            }

            atualizarTotal();

        });

    });


    /* 10. AUMENTAR QUANTIDADE */

    document.getElementById("aumentar").onclick = function () {

        if (quantidade < 10) {

            quantidade++;

            atualizarTotal();

        }

    };


    /* 11. DIMINUIR QUANTIDADE */

    diminuir.onclick = function () {

        if (quantidade > 1) {

            quantidade--;

            atualizarTotal();

        }

    };


    /* 12. CONTINUAR PARA PAGAMENTO */

    continuar.onclick = function () {

        /* Verificar se existe um bilhete selecionado */

        if (!tipo || preco <= 0) {

            mensagem.textContent =
                "Seleciona um tipo de bilhete.";

            return;

        }


        /* Verificar se escolheu o dia */

        if (tipo === "Passe 1 dia" && !diaSelecionado) {

            mensagem.textContent =
                "Seleciona o dia do festival.";

            return;

        }


        /* Criar dados da compra */

        const compra = {

            festival: nome,

            tipo: tipo,

            preco: preco,

            quantidade: quantidade,

            total: preco * quantidade

        };


        if (diaSelecionado) {

            compra.dia = diaSelecionado;

        }


        /* Guardar dados para a página Pagamento */

        sessionStorage.setItem(
            "bandyCompra",
            JSON.stringify(compra)
        );


        /* Abrir página de pagamento */

        const destino = new URL(
            "../luisa-pagamento/pagamento.html",
            window.location.href
        );


        /* Enviar dados pelo URL */

        Object.entries(compra).forEach(function ([chave, valor]) {

            destino.searchParams.set(chave, valor);

        });

        window.location.href = destino.href;

    };


    /* 13. REMOVER BILHETES */

    const botaoRemover = document.getElementById("remover");


    /* Normalizar o nome do festival */

    function normalizarNome(texto) {

        let n = String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase();

        return n === "meo alive" ? "nos alive" : n;

    }


    /* Ler bilhetes guardados */

    function lerBilhetesComprados() {

        try {

            const lista = JSON.parse(
                localStorage.getItem("bilhetesComprados")
            );

            return Array.isArray(lista) ? lista : [];

        } catch (erro) {

            return [];

        }

    }


    /* Verificar se o bilhete pertence ao festival */

    function bilheteDoFestival(bilhete) {

        return normalizarNome(bilhete.festival) ===
            normalizarNome(nome);

    }


    /* Mostrar botão apenas se existirem bilhetes */

    botaoRemover.hidden =
        !lerBilhetesComprados().some(bilheteDoFestival);


    /* 14. JANELA DE CONFIRMAÇÃO */

    const janela = document.createElement("dialog");

    janela.id = "confirmar-remocao";

    janela.setAttribute("aria-labelledby", "titulo-remocao");

    janela.setAttribute("aria-describedby", "texto-remocao");


    janela.innerHTML = `

        <h2 id="titulo-remocao">
            Remover festival?
        </h2>

        <p id="texto-remocao"></p>

        <div class="acoes-remocao">

            <button type="button"
                    id="cancelar-remocao"
                    autofocus>
                Cancelar
            </button>

            <button type="button"
                    id="confirmar-remover">
                Remover
            </button>

        </div>

    `;


    /* Estilo da janela de confirmação */

    const estilo = document.createElement("style");

    estilo.textContent = `

        #confirmar-remocao {

            position: fixed;
            inset: 0;
            margin: auto;
            width: min(320px, calc(100% - 48px));
            padding: 24px;
            border: none;
            border-radius: 20px;
            background: #FFFFFF;
            color: #171923;
            box-shadow: 0 12px 35px rgba(0,0,0,.2);

        }

        #confirmar-remocao::backdrop {

            background: rgba(23,25,35,.45);

        }

        #titulo-remocao {

            font-size: 20px;
            text-align: center;
            margin-bottom: 12px;

        }

        #texto-remocao {

            font-size: 14px;
            color: #6B7280;
            line-height: 1.5;
            text-align: center;
            margin-bottom: 20px;

        }

        .acoes-remocao {

            display: flex;
            gap: 10px;

        }

        .acoes-remocao button {

            flex: 1;
            min-height: 48px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;

        }

        #cancelar-remocao {

            background: #FFFFFF;
            border: 1px solid #E5E7EB;
            color: #171923;

        }

        #confirmar-remover {

            background: #D7FF00;
            border: none;
            color: #171923;

        }

        #confirmar-remover:hover {

            background: #BFE600;

        }

    `;


    document.head.appendChild(estilo);

    document.body.appendChild(janela);


    const cancelarRemocao =
        janela.querySelector("#cancelar-remocao");

    const confirmarRemocao =
        janela.querySelector("#confirmar-remover");


    /* Abrir janela de confirmação */

    botaoRemover.onclick = function () {

        janela.querySelector("#texto-remocao").textContent =
            "Tens a certeza de que pretendes remover " +
            nome + " dos teus bilhetes?";

        janela.showModal();

    };


    /* Cancelar remoção */

    cancelarRemocao.onclick = function () {

        janela.close();

    };


    /* Confirmar remoção */

    confirmarRemocao.onclick = function () {

        localStorage.setItem(

            "bilhetesComprados",

            JSON.stringify(

                lerBilhetesComprados().filter(function (bilhete) {

                    return !bilheteDoFestival(bilhete);

                })

            )

        );

        janela.close();

        botaoRemover.hidden = true;

        mensagem.textContent =
            "Festival removido dos teus bilhetes.";

    };


    /* 15. MOSTRAR TOTAL INICIAL */

    atualizarTotal();

}