/* BANDy - Chat */

/* =====================================================
   1. Identificar o contacto
===================================================== */

const params = new URLSearchParams(window.location.search);
let user = params.get("user");

if (user == null) {
    user = "maria";
}

/* Informações dos contactos */
let userName = "Maria";
let userAvatar = "M";

if (user === "maria") {
    userName = "Maria";
    userAvatar = "M";
} else if (user === "filipe") {
    userName = "Filipe";
    userAvatar = "F";
} else if (user === "ana") {
    userName = "Ana";
    userAvatar = "A";
} else if (user === "santiago") {
    userName = "Santiago";
    userAvatar = "S";
} else if (user === "martim") {
    userName = "Martim";
    userAvatar = "M";
}

/* Identificar contactos adicionados recentemente */
try {
    const novosContactos = JSON.parse(
        localStorage.getItem("bandy_novos_contactos") || "[]"
    );

    if (Array.isArray(novosContactos)) {
        const contactoAtual = novosContactos.find(
            contacto => String(contacto.id) === String(user)
        );

        if (contactoAtual) {
            userName = String(
                contactoAtual.nome || contactoAtual.name || "Novo contacto"
            );
            userAvatar = userName.trim().charAt(0).toUpperCase() || "?";
        }
    }
} catch (error) {
    console.error("Erro ao identificar contacto:", error);
}

/* Atualizar o cabeçalho */
document.getElementById("userName").textContent = userName;
document.getElementById("userAvatar").textContent = userAvatar;
document.getElementById("profileLink").href =
    "perfil_users.html?user=" + encodeURIComponent(user);

document.title = "Chat - " + userName;


/* =====================================================
   2. Festival atual
===================================================== */

const festivaisValidos = [
    "alive",
    "kalorama",
    "primavera",
    "sumol"
];

const festivalURL = params.get("festival");

if (festivaisValidos.includes(festivalURL)) {
    localStorage.setItem("festivalMapa", festivalURL);
}

let festivalAtualChat =
    festivaisValidos.includes(festivalURL)
        ? festivalURL
        : (
            festivaisValidos.includes(
                localStorage.getItem("festivalMapa")
            )
                ? localStorage.getItem("festivalMapa")
                : "alive"
        );


/* Correspondência entre palcos e mapa */

const pontosMapa = {
    "Palco X": "palco-x",
    "Side Stage": "side-stage",
    "Palco Y": "palco-y",
    "Palco Z": "palco-z"
};


/* =====================================================
   3. Elementos HTML
===================================================== */

const messages = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");

const attachmentMenu = document.getElementById("attachmentMenu");
const festivalOverlay = document.getElementById("festivalOverlay");
const pointOverlay = document.getElementById("pointOverlay");
const inviteOverlay = document.getElementById("inviteOverlay");

/* Chave única para cada conversa */
const storageKey = "bandy_messages_" + user;


/* =====================================================
   4. Mensagens iniciais
===================================================== */

function createInitialMessages() {
    const now = Date.now();

    if (user === "maria") {
        return [
            {
                type: "received",
                text: "Olá! Tudo bem?",
                time: "19:30",
                timestamp: now - 9 * 60000
            },
            {
                type: "sent",
                text: "Olá Maria! Sim, e contigo?",
                time: "19:32",
                timestamp: now - 8 * 60000
            },
            {
                type: "received",
                text: "Também estou bem! Já viste o cartaz do festival deste fim de semana?",
                time: "19:33",
                timestamp: now - 7 * 60000
            },
            {
                type: "sent",
                text: "Sim! Há vários artistas que quero ver!",
                time: "19:35",
                timestamp: now - 6 * 60000
            },
            {
                type: "received",
                text: "Podíamos ir juntas. O que achas?",
                time: "19:36",
                timestamp: now - 5 * 60000
            },
            {
                type: "sent",
                text: "Adorava! Já compraste os bilhetes?",
                time: "19:38",
                timestamp: now - 4 * 60000
            },
            {
                type: "received",
                text: "Ainda não, estava à espera de combinar contigo 😊",
                time: "19:40",
                timestamp: now - 3 * 60000
            },
            {
                type: "sent",
                text: "Então vamos comprar hoje!",
                time: "19:42",
                timestamp: now - 2 * 60000
            },
            {
                type: "received",
                text: "Perfeito! Até lá! 💚",
                time: "19:43",
                timestamp: now - 1 * 60000
            }
        ];
    }

    if (user === "filipe") {
        return [
            {
                type: "received",
                text: "Olá! Como estás?",
                time: "18:15",
                timestamp: now - 3 * 60000
            },
            {
                type: "sent",
                text: "Estou bem, e tu?",
                time: "18:18",
                timestamp: now - 2 * 60000
            },
            {
                type: "received",
                text: "Estás bem?",
                time: "18:20",
                timestamp: now - 1 * 60000
            }
        ];
    }

    if (user === "ana") {
        return [
            {
                type: "received",
                text: "Olá!",
                time: "17:30",
                timestamp: now - 2 * 60000
            },
            {
                type: "sent",
                text: "Olá Ana!",
                time: "17:32",
                timestamp: now - 1 * 60000
            }
        ];
    }

    if (user === "santiago") {
        return [
            {
                type: "received",
                text: "Como estás?",
                time: "16:00",
                timestamp: now - 2 * 60000
            },
            {
                type: "sent",
                text: "Tudo bem!",
                time: "16:05",
                timestamp: now - 1 * 60000
            }
        ];
    }

    if (user === "martim") {
        return [
            {
                type: "received",
                text: "Olá, tudo bem?",
                time: "15:25",
                timestamp: now - 2 * 60000
            },
            {
                type: "sent",
                text: "Sim!",
                time: "15:28",
                timestamp: now - 1 * 60000
            },
            {
                type: "received",
                text: "Ok!",
                time: "15:30",
                timestamp: now - 1 * 30000
            }
        ];
    }

    return [];
}


/* =====================================================
   5. Carregar e guardar mensagens
===================================================== */

function loadMessages() {
    try {
        const saved = localStorage.getItem(storageKey);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Erro ao carregar mensagens:", error);
    }

    const initialMessages = createInitialMessages();

    saveMessages(initialMessages);

    return initialMessages;
}


function saveMessages(list) {
    try {
        const formattedMessages = list.map(item => {
            let text = "";

            if (item.type === "photo") {
                text = "📷 Fotografia";
            } else if (item.type === "invitation") {
                text = "📍 Convite: " + item.place;
            } else {
                text = item.text || "";
            }

            return {
                ...item,
                text: text,
                timestamp: item.timestamp || Date.now(),
                sender: item.type === "sent" ? "me" : "contact"
            };
        });

        localStorage.setItem(
            storageKey,
            JSON.stringify(formattedMessages)
        );

        window.dispatchEvent(
            new Event("mensagensAtualizadas")
        );

    } catch (error) {
        console.error("Erro ao guardar mensagens:", error);
    }
}


let chatMessages = loadMessages();


/* =====================================================
   6. Hora atual
===================================================== */

function getCurrentTime() {
    return new Date().toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit"
    });
}


function acompanharLeitura(mensagem) {
    mensagem.readStatus = "Enviada";

    saveMessages(chatMessages);
    showMessages();

    setTimeout(function() {
        mensagem.readStatus = "Lida";

        saveMessages(chatMessages);
        showMessages();
    }, 3000);
}


/* =====================================================
   7. Mostrar mensagens
===================================================== */

function showMessages() {
    messages.innerHTML = "";

    for (let i = 0; i < chatMessages.length; i++) {
        const item = chatMessages[i];
        const message = document.createElement("div");

        if (item.type === "photo") {
            message.className = "message sent photo-message";

            const image = document.createElement("img");
            image.src = item.photo;
            image.alt = "Fotografia enviada";

            message.appendChild(image);

            const photoStatus = document.createElement("span");
            photoStatus.className = "read-status";
            photoStatus.textContent =
                (item.time ? item.time + " · " : "") +
                (item.readStatus || "");

            message.appendChild(photoStatus);

        } else if (item.type === "invitation") {
            message.className = "message sent point-message";

            const content = document.createElement("div");
            content.className = "point-invitation";

            const title = document.createElement("strong");
            title.textContent = "Ponto de encontro";

            const festival = document.createElement("p");
            festival.textContent = "Festival: " + item.festival;

            const place = document.createElement("h3");
            place.textContent = item.place;

            const description = document.createElement("p");
            description.textContent =
                "Convite enviado a " + userName + ".";

            const status = document.createElement("span");
            status.className = "invitation-status";
            status.textContent = item.status;

            if (item.accepted === true) {
                status.classList.add("accepted");
            }

            content.appendChild(title);
            content.appendChild(festival);
            content.appendChild(place);
            content.appendChild(description);
            content.appendChild(status);

            /* Botão Ver Percurso - abrir Mapa 2D */
            const routeButton = document.createElement("a");
            routeButton.className = "botao-ver-percurso";

            const destino = new URL(
                "../luisa-mapa/mapa2d.html",
                window.location.href
            );

            destino.searchParams.set(
                "festival",
                item.festival || festivalAtualChat
            );

            const ponto = pontosMapa[item.place];

            if (ponto) {
                destino.searchParams.set("ponto", ponto);
            }

            destino.searchParams.set("origem", "chat");
            destino.searchParams.set("user", user);

            routeButton.href = destino.href;
            routeButton.textContent = "Ver Percurso";

            content.appendChild(routeButton);
            message.appendChild(content);

        } else {
            message.className = "message " + item.type;

            const paragraph = document.createElement("p");
            paragraph.textContent = item.text || "";

            const time = document.createElement("span");
            time.textContent = (item.time || "") +
                (item.readStatus ? " · " + item.readStatus : "");

            if (item.readStatus === "Lida") {
                time.classList.add("read-status", "read");
            }

            message.appendChild(paragraph);
            message.appendChild(time);
        }

        messages.appendChild(message);
    }

    messages.scrollTop = messages.scrollHeight;
}


showMessages();


/* =====================================================
   8. Enviar mensagem
===================================================== */

messageForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = messageInput.value.trim();

    if (text === "") {
        return;
    }

    const newMessage = {
        type: "sent",
        text: text,
        time: getCurrentTime(),
        timestamp: Date.now(),
        readStatus: "Enviada"
    };

    chatMessages.push(newMessage);

    saveMessages(chatMessages);
    acompanharLeitura(newMessage);
    showMessages();

    messageInput.value = "";
});


/* =====================================================
   9. Menu de anexos
===================================================== */

document.getElementById("attachButton")
    .addEventListener("click", function() {
        attachmentMenu.classList.toggle("show");
    });


/* =====================================================
   10. Abrir álbum
===================================================== */

document.getElementById("sendPhotoOption")
    .addEventListener("click", function() {
        sessionStorage.setItem(
            "bandyReturnUser",
            user
        );

        window.location.href =
            "album.html?return=chat.html";
    });


/* =====================================================
   11. Receber fotografia do álbum
===================================================== */

const selectedPhoto =
    sessionStorage.getItem("bandySelectedPhoto");

const returnUser =
    sessionStorage.getItem("bandyReturnUser");

if (
    selectedPhoto !== null &&
    (returnUser === null || returnUser === user)
) {
    const photoMessage = {
        type: "photo",
        photo: selectedPhoto,
        time: getCurrentTime(),
        timestamp: Date.now(),
        readStatus: "Enviada"
    };

    chatMessages.push(photoMessage);

    saveMessages(chatMessages);
    acompanharLeitura(photoMessage);
    showMessages();

    sessionStorage.removeItem("bandySelectedPhoto");
    sessionStorage.removeItem("bandyReturnUser");
}


/* =====================================================
   12. Escolher Festival - sincronizado com os bilhetes
===================================================== */

// Normalizar os nomes dos festivais guardados nos bilhetes
function normalizarFestival(nome) {
    const nomeNormalizado = String(nome || "")
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const equivalencias = {
        "nos alive": "NOS Alive",
        "meo alive": "MEO Alive",
        "alive": "NOS Alive",
        "kalorama": "Meo Kalorama",
        "meo kalorama": "Meo Kalorama",
        "sumol": "Sumol Summer Fest",
        "sumol summer fest": "Sumol Summer Fest",
        "primavera": "Primavera Sound",
        "primavera sound": "Primavera Sound"
    };

    return equivalencias[nomeNormalizado] || null;
}


// Ler os festivais que têm bilhetes comprados
function obterFestivaisComBilhete() {
    try {
        const bilhetes = JSON.parse(
            localStorage.getItem("bilhetesComprados") || "[]"
        );

        if (!Array.isArray(bilhetes)) {
            return [];
        }

        const festivais = bilhetes
            .filter(bilhete => {
                return Number(bilhete.quantidade) > 0;
            })
            .map(bilhete => normalizarFestival(bilhete.festival))
            .filter(Boolean);

        // Cada festival aparece apenas uma vez, mesmo com vários bilhetes
        return [...new Set(festivais)];

    } catch (error) {
        console.error("Erro ao carregar bilhetes:", error);
        return [];
    }
}


// Gerar as opções do modal a partir dos bilhetes
function carregarFestivaisDisponiveis() {
    const festivalList = document.getElementById("festivalList");
    const confirmButton = document.getElementById("confirmFestival");

    if (!festivalList) {
        console.error(
            "Elemento festivalList não encontrado. Verifica o chat.html."
        );
        return;
    }

    festivalList.innerHTML = "";

    const festivais = obterFestivaisComBilhete();

    if (confirmButton) {
        confirmButton.disabled = festivais.length === 0;
    }

    if (festivais.length === 0) {
        const mensagem = document.createElement("p");
        mensagem.className = "no-festivals-message";
        mensagem.textContent =
            "Ainda não tens bilhetes. Compra um bilhete para escolher um festival.";

        festivalList.appendChild(mensagem);
        return;
    }

    festivais.forEach(festival => {
        const label = document.createElement("label");
        label.className = "festival-option";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "festival";
        input.value = festival;

        const span = document.createElement("span");
        span.textContent = festival;

        label.appendChild(input);
        label.appendChild(span);
        festivalList.appendChild(label);
    });
}


// Abrir a seleção de festivais
document.getElementById("markPointOption")
    .addEventListener("click", function() {
        attachmentMenu.classList.remove("show");
        carregarFestivaisDisponiveis();
        festivalOverlay.classList.add("show");
    });


// Fechar Festival
function closeFestival() {
    festivalOverlay.classList.remove("show");
}

document.getElementById("closeFestival")
    .addEventListener("click", closeFestival);

document.getElementById("cancelFestival")
    .addEventListener("click", closeFestival);


// Confirmar Festival e abrir a escolha do ponto de encontro
document.getElementById("confirmFestival")
    .addEventListener("click", function() {
        const selectedFestival = document.querySelector(
            'input[name="festival"]:checked'
        );

        if (!selectedFestival) {
            alert("Escolhe primeiro um festival onde tens bilhete.");
            return;
        }

        sessionStorage.setItem(
            "festivalSelecionado",
            selectedFestival.value
        );

        closeFestival();

        // Limpar uma seleção de local anterior
        document.querySelectorAll('input[name="meetingPoint"]')
            .forEach(input => {
                input.checked = false;
            });

        pointOverlay.classList.add("show");
    });


/* =====================================================
   13. Escolher ponto de encontro
===================================================== */

/* Fechar painel de Palco */
function closePoint() {
    pointOverlay.classList.remove("show");
}

document.getElementById("closePoint")
    .addEventListener("click", closePoint);

document.getElementById("cancelPoint")
    .addEventListener("click", closePoint);


/* Enviar convite */
document.getElementById("confirmPoint")
    .addEventListener("click", function() {
        const selected = document.querySelector(
            'input[name="meetingPoint"]:checked'
        );

        if (selected === null) {
            alert("Escolhe primeiro um local.");
            return;
        }

        const selectedFestival =
            sessionStorage.getItem("festivalSelecionado");

        if (selectedFestival === null) {
            alert("Escolhe primeiro um festival.");

            closePoint();

            carregarFestivaisDisponiveis();
            festivalOverlay.classList.add("show");

            return;
        }

        const invitation = {
            type: "invitation",
            festival: selectedFestival,
            place: selected.value,
            status: "A aguardar confirmação...",
            accepted: false,
            time: getCurrentTime(),
            timestamp: Date.now()
        };

        chatMessages.push(invitation);

        saveMessages(chatMessages);
        showMessages();

        closePoint();

        sessionStorage.removeItem("festivalSelecionado");


        /* Simular aceitação do convite */
        setTimeout(function() {
            invitation.status = "✓ Convite aceite!";
            invitation.accepted = true;

            saveMessages(chatMessages);
            showMessages();

            inviteOverlay.classList.add("show");

            let seconds = 3;

            const countdown =
                document.getElementById("countdown");

            countdown.textContent = seconds;

            const timer = setInterval(function() {
                seconds--;

                countdown.textContent = seconds;

                if (seconds <= 0) {
                    clearInterval(timer);

                    inviteOverlay.classList.remove("show");

                    invitation.status =
                        "✓ Encontro confirmado!";

                    invitation.time = getCurrentTime();
                    invitation.timestamp = Date.now();

                    saveMessages(chatMessages);
                    showMessages();
                }
            }, 1000);

        }, 3000);
    });