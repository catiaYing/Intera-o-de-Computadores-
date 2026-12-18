
 // BANDy 聊天

// 1. 识别联系人

const params = new URLSearchParams(window.location.search);
let user = params.get("user");

if (user == null) {
    user = "maria";
}

// 联系人信息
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

// 识别新添加的联系人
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

// 更新聊天顶部
document.getElementById("userName").textContent = userName;
document.getElementById("userAvatar").textContent = userAvatar;

document.getElementById("profileLink").href =
    "perfil_users.html?user=" + encodeURIComponent(user);

document.title = "Chat - " + userName;


// 2. 当前音乐节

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

// 舞台和地图的对应关系
const pontosMapa = {
    "Palco X": "palco-x",
    "Side Stage": "side-stage",
    "Palco Y": "palco-y",
    "Palco Z": "palco-z"
};


// 3. 获取页面元素

const messages = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");

const attachmentMenu = document.getElementById("attachmentMenu");
const festivalOverlay = document.getElementById("festivalOverlay");
const pointOverlay = document.getElementById("pointOverlay");
const inviteOverlay = document.getElementById("inviteOverlay");

// 每个联系人使用独立的保存名称
const storageKey = "bandy_messages_" + user;


// 4. 加载和保存聊天记录

// 加载已经保存的消息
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

    // 没有记录时显示空白聊天
    return [];
}

// 保存消息，方便联系人页面读取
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

// 加载当前联系人的聊天记录
let chatMessages = loadMessages();


// 5. 获取当前时间

function getCurrentTime() {
    return new Date().toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// 更新消息的已读状态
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


// 6. 显示聊天消息

function showMessages() {
    messages.innerHTML = "";

    for (let i = 0; i < chatMessages.length; i++) {
        const item = chatMessages[i];
        const message = document.createElement("div");

        // 照片消息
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

        // 见面邀请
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

            // 打开地图路线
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

        // 普通文字消息
        } else {
            message.className = "message " + item.type;

            const paragraph = document.createElement("p");
            paragraph.textContent = item.text || "";

            const time = document.createElement("span");

            time.textContent = (item.time || "") +
                (item.readStatus ? " · " + item.readStatus : "");

            // 已读时保留原来的颜色效果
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

// 打开聊天时显示已有消息
showMessages();


// 7. 发送文字消息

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

    // 保存消息
    saveMessages(chatMessages);

    // 更新已读状态
    acompanharLeitura(newMessage);

    showMessages();

    messageInput.value = "";
});


// 8. 附件菜单

document.getElementById("attachButton")
    .addEventListener("click", function() {
        attachmentMenu.classList.toggle("show");
    });


// 9. 打开相册

document.getElementById("sendPhotoOption")
    .addEventListener("click", function() {
        sessionStorage.setItem(
            "bandyReturnUser",
            user
        );

        window.location.href =
            "album.html?return=chat.html";
    });


// 10. 接收相册照片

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


// 11. 根据购买的票券选择音乐节

// 统一音乐节名称
function normalizarFestival(nome) {
    const nomeNormalizado = String(nome || "")
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const equivalencias = {
        "nos alive": "MEO Alive",
        "meo alive": "MEO Alive",
        "alive": "MEO Alive",
        "kalorama": "Meo Kalorama",
        "meo kalorama": "Meo Kalorama",
        "sumol": "Sumol Summer Fest",
        "sumol summer fest": "Sumol Summer Fest",
        "primavera": "Primavera Sound",
        "primavera sound": "Primavera Sound"
    };

    return equivalencias[nomeNormalizado] || null;
}

// 获取已经购买票券的音乐节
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

        // 相同音乐节只显示一次
        return [...new Set(festivais)];

    } catch (error) {
        console.error("Erro ao carregar bilhetes:", error);
        return [];
    }
}

// 根据票券生成音乐节选项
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


// 打开音乐节选择窗口后menu关掉

document.getElementById("markPointOption")
    .addEventListener("click", function() {
        attachmentMenu.classList.remove("show");

        carregarFestivaisDisponiveis();

        festivalOverlay.classList.add("show");
    });


// 关闭音乐节窗口

function closeFestival() {
    festivalOverlay.classList.remove("show");
}

document.getElementById("closeFestival")
    .addEventListener("click", closeFestival);

document.getElementById("cancelFestival")
    .addEventListener("click", closeFestival);


// 确认音乐节并选择见面地点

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

        // 清除之前选择的地点
        document.querySelectorAll('input[name="meetingPoint"]')
            .forEach(input => {
                input.checked = false;
            });

        pointOverlay.classList.add("show");
    });


// 12. 选择见面地点

// 关闭地点窗口
function closePoint() {
    pointOverlay.classList.remove("show");
}

document.getElementById("closePoint")
    .addEventListener("click", closePoint);

document.getElementById("cancelPoint")
    .addEventListener("click", closePoint);


// 发送见面邀请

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

        // 模拟对方接受邀请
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


